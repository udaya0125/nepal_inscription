<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Manuscript;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ManuscriptController extends Controller
{
    // // Display all manuscripts
    // public function index()
    // {
    //     $manuscripts = Manuscript::latest()->get();

    //     return response()->json([
    //         'status' => true,
    //         'manuscripts' => $manuscripts,
    //     ]);
    // }

    // Display all manuscripts with pagination

    //  public function index()
    // {
    //     $manuscripts = Manuscript::latest()->paginate(10);

    //     return response()->json([
    //         'status' => true,
    //         'manuscripts' => $manuscripts,
    //     ]);
    // }

    public function index(Request $request)
{
    $manuscripts = Manuscript::latest()->paginate($request->integer('per_page', 10));

    return response()->json([
        'status' => true,
        'manuscripts' => $manuscripts,
    ]);
}

    // Store a new manuscript
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'beginning' => 'nullable|string',
            'ending' => 'nullable|string',
            'note' => 'nullable|string',
            'status' => 'nullable|in:draft,published',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'subject' => 'nullable|string|max:255',
            'collection' => 'nullable|string|max:255',
            'script' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('manuscripts', 'public');
        }

        $manuscript = Manuscript::create($validated);

        return response()->json([
            'status' => true,
            'message' => 'Manuscript created successfully.',
            'manuscript' => $manuscript,
        ], 201);
    }

    // Update an existing manuscript
    public function update(Request $request, $id)
    {
        $manuscript = Manuscript::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'beginning' => 'nullable|string',
            'ending' => 'nullable|string',
            'note' => 'nullable|string',
            'status' => 'nullable|in:draft,published',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'subject' => 'nullable|string|max:255',
            'collection' => 'nullable|string|max:255',
            'script' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('image')) {

            // Delete previous image
            if ($manuscript->image && Storage::disk('public')->exists($manuscript->image)) {
                Storage::disk('public')->delete($manuscript->image);
            }

            // Upload new image
            $validated['image'] = $request->file('image')
                ->store('manuscripts', 'public');
        }

        $manuscript->update($validated);

        return response()->json([
            'status' => true,
            'message' => 'Manuscript updated successfully.',
            'manuscript' => $manuscript->fresh(),
        ]);
    }

    // Delete a manuscript
    public function destroy($id)
    {
        $manuscript = Manuscript::findOrFail($id);

        // Delete associated image
        if ($manuscript->image && Storage::disk('public')->exists($manuscript->image)) {
            Storage::disk('public')->delete($manuscript->image);
        }

        $manuscript->delete();

        return response()->json([
            'status' => true,
            'message' => 'Manuscript deleted successfully.',
        ]);
    }
}