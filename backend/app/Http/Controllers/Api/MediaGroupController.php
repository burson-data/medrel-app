<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\MediaGroup;
use Illuminate\Support\Facades\Storage;

class MediaGroupController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return MediaGroup::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'profile' => 'nullable|file|mimes:doc,docx,pdf|max:2048',
        ]);

        $data = $request->only('name');

        if ($request->hasFile('profile')) {
            $path = $request->file('profile')->store('group_profiles', 'public');
            $data['profile_path'] = $path;
        }

        $mediaGroup = MediaGroup::create($data);

        return response()->json($mediaGroup, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, MediaGroup $mediaGroup)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'profile' => 'nullable|file|mimes:doc,docx,pdf|max:2048',
        ]);

        $data = $request->only('name');

        if ($request->hasFile('profile')) {
            if ($mediaGroup->profile_path) {
                Storage::disk('public')->delete($mediaGroup->profile_path);
            }
            $path = $request->file('profile')->store('group_profiles', 'public');
            $data['profile_path'] = $path;
        }

        $mediaGroup->update($data);

        return response()->json($mediaGroup);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(MediaGroup $mediaGroup)
    {
        if ($mediaGroup->profile_path) {
            Storage::disk('public')->delete($mediaGroup->profile_path);
        }
        $mediaGroup->delete();

        return response()->json(null, 204);
    }

    public function groups()
    {
        return MediaGroup::all();
    }

    public function downloadProfile(MediaGroup $mediaGroup)
    {
        if ($mediaGroup->profile_path && Storage::disk('public')->exists($mediaGroup->profile_path)) {
            return Storage::disk('public')->download($mediaGroup->profile_path);
        }

        return response()->json(['message' => 'Profile not found.'], 404);
    }
}
