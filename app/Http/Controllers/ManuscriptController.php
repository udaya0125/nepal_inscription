<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Manuscript;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ManuscriptController extends Controller
{
    // Display all manuscripts
    public function indexShow()
    {
        return response()->json([
            'status' => true,
            'manuscripts' => Manuscript::latest()->get(),
        ]);
    }

    // Display manuscripts with pagination
    public function index(Request $request)
    {
        return response()->json([
            'status' => true,
            'manuscripts' => Manuscript::latest()->paginate($request->integer('per_page', 10)),
        ]);
    }

    // Store a new manuscript
    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());

        // status column is not nullable
        $validated['status'] = $validated['status'] ?? 'draft';

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('manuscripts', 'public');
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

        $validated = $request->validate($this->rules());

        if ($request->hasFile('image')) {
            $this->deleteImage($manuscript);
            $validated['image'] = $request->file('image')->store('manuscripts', 'public');
        } else {
            unset($validated['image']);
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

        $this->deleteImage($manuscript);
        $manuscript->delete();

        return response()->json([
            'status' => true,
            'message' => 'Manuscript deleted successfully.',
        ]);
    }

    private function rules(): array
    {
        $short = 'nullable|string|max:255';
        $long = 'nullable|string';

        return [
            'title' => 'required|string|max:255',
            'description' => $long,
            'beginning' => $long,
            'ending' => $long,
            'note' => $long,
            'colophon' => $long,
            'status' => 'nullable|in:draft,published',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'subject' => $short,
            'collection' => $short,
            'script' => $short,
            'writing_Support' => $short,
            'dimensions' => $short,
            'scribe' => $short,
            'date' => $short,
            'place_of_creation' => $short,
            'donor' => $short,
            'shelf_mark' => $short,
            'wchn_id' => $short,
        ];
    }

    private function deleteImage(Manuscript $manuscript): void
    {
        if ($manuscript->image && Storage::disk('public')->exists($manuscript->image)) {
            Storage::disk('public')->delete($manuscript->image);
        }
    }
}