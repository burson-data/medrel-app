<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Support\Arr;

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

        if (isset($validated['avatar']) && Str::startsWith($validated['avatar'], 'data:image')) {
            @list($type, $file_data) = explode(';', $validated['avatar']);
            @list(, $file_data) = explode(',', $file_data); 
            $extension = explode('/', explode(':', substr($validated['avatar'], 0, strpos($validated['avatar'], ';')))[1])[1];
            $imageName = Str::random(10).'.'.$extension;
            Storage::disk('public')->put($imageName, base64_decode($file_data));
            $validated['avatar'] = Storage::url($imageName);
        }

        $journalist = \App\Models\Journalist::create(Arr::except($validated, ['media', 'desks']));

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

        if (isset($validated['avatar']) && Str::startsWith($validated['avatar'], 'data:image')) {
            if ($journalist->avatar) {
                $oldAvatarPath = str_replace('/storage', '', $journalist->avatar);
                if(Storage::disk('public')->exists($oldAvatarPath)) {
                    Storage::disk('public')->delete($oldAvatarPath);
                }
            }

            @list($type, $file_data) = explode(';', $validated['avatar']);
            @list(, $file_data) = explode(',', $file_data); 
            $extension = explode('/', explode(':', substr($validated['avatar'], 0, strpos($validated['avatar'], ';')))[1])[1];
            $imageName = Str::random(10).'.'.$extension;
            Storage::disk('public')->put($imageName, base64_decode($file_data));
            $validated['avatar'] = Storage::url($imageName);
        }

        $journalist->update(Arr::except($validated, ['media', 'desks']));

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
        if ($journalist->avatar) {
            $oldAvatarPath = str_replace('/storage', '', $journalist->avatar);
            if(Storage::disk('public')->exists($oldAvatarPath)) {
                Storage::disk('public')->delete($oldAvatarPath);
            }
        }
        $journalist->delete();

        return response()->json(null, 204);
    }
}
