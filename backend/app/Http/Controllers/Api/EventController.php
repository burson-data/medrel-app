<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventCoverage;
use App\Models\Journalist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\CoverageExport;
use PhpOffice\PhpSpreadsheet\IOFactory;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return \App\Models\Event::with('client')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'date' => 'nullable|date',
            'client_id' => 'nullable|exists:clients,id',
            'type' => 'nullable|string|max:255',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'release_date' => 'nullable|date',
            'file' => 'nullable|file',
        ]);

        if ($request->hasFile('file')) {
            $validated['file_path'] = $request->file('file')->store('events', 'public');
        }

        $event = \App\Models\Event::create($validated);

        return response()->json($event, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            return \App\Models\Event::with('client', 'journalists.media', 'journalists.desks', 'coverage.journalist.media.mediaGroup')->findOrFail($id);
        } catch (\Exception $e) {
            Log::error($e);
            return response()->json(['message' => 'Error fetching event details'], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $event = \App\Models\Event::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'date' => 'nullable|date',
            'client_id' => 'nullable|exists:clients,id',
            'type' => 'nullable|string|max:255',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'release_date' => 'nullable|date',
            'file' => 'nullable|file',
        ]);

        if ($request->hasFile('file')) {
            if ($event->file_path) {
                Storage::disk('public')->delete($event->file_path);
            }
            $validated['file_path'] = $request->file('file')->store('events', 'public');
        }

        $event->update($validated);

        return response()->json($event);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $event = \App\Models\Event::findOrFail($id);
        if ($event->file_path) {
            Storage::disk('public')->delete($event->file_path);
        }
        $event->delete();

        return response()->json(null, 204);
    }

    public function journalists(string $id)
    {
        $event = \App\Models\Event::findOrFail($id);
        return $event->journalists;
    }

    public function coverage(string $id)
    {
        $event = \App\Models\Event::findOrFail($id);
        return $event->coverage;
    }

    public function assignJournalists(Request $request, string $id)
    {
        $event = \App\Models\Event::findOrFail($id);
        $journalistIds = $request->input('journalistIds');
        $event->journalists()->syncWithoutDetaching($journalistIds);

        return response()->json(['message' => 'Journalists assigned successfully']);
    }

    public function sendInvites(Request $request, string $id)
    {
        // Placeholder for sending invites
        return response()->json(['message' => 'Invitations sent successfully']);
    }

    public function sendReminders(Request $request, string $id)
    {
        // Placeholder for sending reminders
        return response()->json(['message' => 'Reminders sent successfully']);
    }

    public function updateJournalistStatus(Request $request, string $eventId, string $journalistId)
    {
        $event = \App\Models\Event::findOrFail($eventId);
        $status = $request->input('status');
        $event->journalists()->updateExistingPivot($journalistId, ['status' => $status]);

        return response()->json(['message' => 'Journalist status updated successfully']);
    }

    public function removeJournalist(string $eventId, string $journalistId)
    {
        $event = \App\Models\Event::findOrFail($eventId);
        $event->journalists()->detach($journalistId);

        return response()->json(['message' => 'Journalist removed successfully']);
    }

    public function storeCoverage(Request $request, string $id)
    {
        $validated = $request->validate([
            'journalist_id' => 'required|exists:journalists,id',
            'title' => 'required|string|max:255',
            'url' => 'nullable|url',
            'file' => 'nullable|file',
        ]);

        $coverage = new EventCoverage($validated);
        $coverage->event_id = $id;

        if ($request->hasFile('file')) {
            $coverage->file_path = $request->file('file')->store('coverage', 'public');
        }

        $coverage->save();

        return response()->json($coverage, 201);
    }

    public function storeBulkCoverage(Request $request, string $id)
    {
        $validated = $request->validate([
            'coverages' => 'required|array',
            'coverages.*.journalist_id' => 'required|exists:journalists,id',
            'coverages.*.title' => 'required|string|max:255',
            'coverages.*.url' => 'nullable|url',
        ]);

        $createdCoverages = [];

        foreach ($validated['coverages'] as $coverageData) {
            try {
                $coverage = EventCoverage::create([
                    'event_id' => $id,
                    'journalist_id' => $coverageData['journalist_id'],
                    'title' => $coverageData['title'],
                    'url' => $coverageData['url'] ?? null,
                ]);
                $createdCoverages[] = $coverage;
            } catch (\Exception $e) {
                Log::error('Error creating coverage record: ' . $e->getMessage());
            }
        }

        return response()->json($createdCoverages, 201);
    }

    public function uploadCoverage(Request $request, string $id)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls',
        ]);

        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getPathname());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray();

        $createdCount = 0;
        $errors = [];

        // Skip header row
        foreach (array_slice($rows, 1) as $index => $row) {
            $journalistName = $row[0];
            $title = $row[1];
            $url = $row[2];

            if (empty($journalistName) || empty($title)) {
                $errors[] = "Skipping row " . ($index + 2) . ": Journalist name and title are required.";
                continue;
            }

            $journalist = Journalist::where('name', $journalistName)->first();

            if (!$journalist) {
                $errors[] = "Skipping row " . ($index + 2) . ": Journalist '{$journalistName}' not found.";
                continue;
            }

            EventCoverage::create([
                'event_id' => $id,
                'journalist_id' => $journalist->id,
                'title' => $title,
                'url' => $url,
            ]);

            $createdCount++;
        }

        if ($createdCount > 0) {
            return response()->json([
                'message' => "Successfully imported {$createdCount} coverage records.",
                'errors' => $errors
            ], 201);
        }

        return response()->json([
            'message' => 'No coverage records were imported.',
            'errors' => $errors
        ], 400);
    }

    public function downloadCoverage(string $id)
    {
        return Excel::download(new CoverageExport($id), 'coverage.xlsx');
    }
}
