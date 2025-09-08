<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class JournalistController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return \App\Models\Journalist::with('media', 'desks')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'position' => 'nullable|string|max:255',
            'avatar' => 'nullable|string',
            'media' => 'required|array',
            'desks' => 'required|array',
        ]);

        $journalist = \App\Models\Journalist::create($validated);

        if ($request->has('media')) {
            $mediaIds = \App\Models\Media::whereIn('name', $request->media)->pluck('id');
            $journalist->media()->sync($mediaIds);
        }

        if ($request->has('desks')) {
            $deskIds = \App\Models\Desk::whereIn('name', $request->desks)->pluck('id');
            $journalist->desks()->sync($deskIds);
        }

        return response()->json($journalist->load('media', 'desks'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return \App\Models\Journalist::with('media', 'desks')->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $journalist = \App\Models\Journalist::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'position' => 'nullable|string|max:255',
            'avatar' => 'nullable|string',
            'media' => 'required|array',
            'desks' => 'required|array',
        ]);

        $journalist->update($validated);

        if ($request->has('media')) {
            $mediaIds = \App\Models\Media::whereIn('name', $request->media)->pluck('id');
            $journalist->media()->sync($mediaIds);
        }

        if ($request->has('desks')) {
            $deskIds = \App\Models\Desk::whereIn('name', $request->desks)->pluck('id');
            $journalist->desks()->sync($deskIds);
        }

        return response()->json($journalist->load('media', 'desks'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $journalist = \App\Models\Journalist::findOrFail($id);
        $journalist->delete();

        return response()->json(null, 204);
    }
}
