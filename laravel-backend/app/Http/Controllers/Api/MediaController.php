<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return \App\Models\Media::with('mediaGroup', 'desks')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'nullable|string|max:255',
            'headquarters' => 'nullable|string|max:255',
            'founded' => 'nullable|string|max:255',
            'focus' => 'nullable|string',
            'website' => 'nullable|string|max:255',
            'redaksiEmail' => 'nullable|email|max:255',
            'notes' => 'nullable|string',
            'phone' => 'nullable|string|max:255',
            'social_media' => 'nullable|string',
            'distribution_area' => 'nullable|string|max:255',
            'media_group_id' => 'nullable|exists:media_groups,id',
            'desks' => 'nullable|array',
        ]);

        // Handle file uploads
        if ($request->hasFile('logo')) {
            $validated['logo'] = $request->file('logo')->store('logos', 'public');
        }
        if ($request->hasFile('media_profile')) {
            $validated['profile_path'] = $request->file('media_profile')->store('profiles', 'public');
        }

        $media = \App\Models\Media::create($validated);

        if ($request->has('desks')) {
            $deskIds = \App\Models\Desk::whereIn('name', $request->desks)->pluck('id');
            $media->desks()->sync($deskIds);
        }

        return response()->json($media->load('desks', 'mediaGroup'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return \App\Models\Media::with('mediaGroup', 'desks')->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $media = \App\Models\Media::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'nullable|string|max:255',
            'headquarters' => 'nullable|string|max:255',
            'founded' => 'nullable|string|max:255',
            'focus' => 'nullable|string',
            'website' => 'nullable|string|max:255',
            'redaksiEmail' => 'nullable|email|max:255',
            'notes' => 'nullable|string',
            'phone' => 'nullable|string|max:255',
            'social_media' => 'nullable|string',
            'distribution_area' => 'nullable|string|max:255',
            'media_group_id' => 'nullable|exists:media_groups,id',
            'desks' => 'nullable|array',
        ]);

        // Handle file uploads
        if ($request->hasFile('logo')) {
            // TODO: Delete old logo
            $validated['logo'] = $request->file('logo')->store('logos', 'public');
        }
        if ($request->hasFile('media_profile')) {
            // TODO: Delete old profile
            $validated['profile_path'] = $request->file('media_profile')->store('profiles', 'public');
        }

        $media->update($validated);

        if ($request->has('desks')) {
            $deskIds = \App\Models\Desk::whereIn('name', $request->desks)->pluck('id');
            $media->desks()->sync($deskIds);
        }

        return response()->json($media->load('desks', 'mediaGroup'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $media = \App\Models\Media::findOrFail($id);
        // TODO: Delete associated files from storage
        $media->delete();

        return response()->json(null, 204);
    }
}
