<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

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
            'embargo_date' => 'nullable|date',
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
        return \App\Models\Event::with('client', 'journalists', 'coverage')->findOrFail($id);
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
            'embargo_date' => 'nullable|date',
            'file' => 'nullable|file',
        ]);

        if ($request->hasFile('file')) {
            // TODO: Delete old file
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
        // TODO: Delete associated file from storage
        $event->delete();

        return response()->json(null, 204);
    }
}
