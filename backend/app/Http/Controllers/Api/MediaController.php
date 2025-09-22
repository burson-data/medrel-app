<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use App\Models\Media;
use App\Models\Desk;

class MediaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Media::with('mediaGroup', 'desks')->get();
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
            'logo' => 'nullable|file|image',
            'media_profile' => 'nullable|file|mimes:doc,docx,pdf',
        ]);

        $data = $request->except(['desks', 'logo', 'media_profile']);

        if ($request->hasFile('logo')) {
            $data['logo'] = $request->file('logo')->store('logos', 'public');
        }
        if ($request->hasFile('media_profile')) {
            $data['profile_path'] = $request->file('media_profile')->store('profiles', 'public');
        }

        $media = Media::create($data);

        if ($request->has('desks')) {
            $deskIds = Desk::whereIn('name', $request->desks)->pluck('id');
            $media->desks()->sync($deskIds);
        }

        return response()->json($media->load('desks', 'mediaGroup'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Media::with('mediaGroup', 'desks')->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $media = Media::findOrFail($id);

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
            'logo' => 'nullable|file|image',
            'media_profile' => 'nullable|file|mimes:doc,docx,pdf',
        ]);

        $data = $request->except(['desks', 'logo', 'media_profile', '_method']);

        if ($request->hasFile('logo')) {
            if ($media->logo) {
                Storage::disk('public')->delete($media->logo);
            }
            $data['logo'] = $request->file('logo')->store('logos', 'public');
        }

        if ($request->hasFile('media_profile')) {
            if ($media->profile_path) {
                Storage::disk('public')->delete($media->profile_path);
            }
            $data['profile_path'] = $request->file('media_profile')->store('profiles', 'public');
        }

        $media->update($data);

        if ($request->has('desks')) {
            $deskIds = Desk::whereIn('name', $request->desks)->pluck('id');
            $media->desks()->sync($deskIds);
        }

        return response()->json($media->load('desks', 'mediaGroup'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $media = Media::findOrFail($id);
        if ($media->logo) {
            Storage::disk('public')->delete($media->logo);
        }
        if ($media->profile_path) {
            Storage::disk('public')->delete($media->profile_path);
        }
        $media->delete();

        return response()->json(null, 204);
    }

    public function names()
    {
        return Media::pluck('name');
    }
}
