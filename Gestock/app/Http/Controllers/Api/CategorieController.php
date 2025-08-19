<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Categorie;
use Illuminate\Http\Request;

class CategorieController extends Controller
{
    public function index() {
        return response()->json(Categorie::all());
    }

    public function store(Request $request) {
        $validated = $request->validate([
            'code' => 'required|string|unique:categories,code',
            'libelle' => 'required|string',
        ]);
        $cat = Categorie::create($validated);
        return response()->json($cat, 201);
    }

    public function show($id) {
        $cat = Categorie::with('produits')->findOrFail($id);
        return response()->json($cat);
    }

    public function update(Request $request, $id) {
        $cat = Categorie::findOrFail($id);
        $validated = $request->validate([
            'code' => 'string|unique:categories,code,'.$cat->id,
            'libelle' => 'string',
        ]);
        $cat->update($validated);
        return response()->json($cat);
    }

    public function destroy($id) {
        Categorie::destroy($id);
        return response()->json(['message'=>'Catégorie supprimée']);
    }
}
