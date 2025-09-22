<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DeskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return \App\Models\Desk::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:desks',
        ]);

        $desk = \App\Models\Desk::create($validated);

        return response()->json($desk, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return \App\Models\Desk::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $desk = \App\Models\Desk::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:desks,name,' . $id,
        ]);

        $desk->update($validated);

        return response()->json($desk);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $desk = \App\Models\Desk::findOrFail($id);
        $desk->delete();

        return response()->json(null, 204);
    }

    public function names()
    {
        return \App\Models\Desk::pluck('name');
    }
}
