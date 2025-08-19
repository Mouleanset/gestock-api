<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index() {
        return response()->json(Produit::with('categorie')->get());
    }

    public function store(Request $request) {
        $validated = $request->validate([
            'code' => 'required|string|unique:produits,code',
            'libelle' => 'required|string',
            'prix' => 'required|numeric',
            'categorie_id' => 'required|exists:categories,id'
        ]);
        $prod = Produit::create($validated);
        return response()->json($prod, 201);
    }

    public function show($id) {
        return response()->json(Produit::with('categorie')->findOrFail($id));
    }

    public function update(Request $request, $id) {
        $prod = Produit::findOrFail($id);
        $validated = $request->validate([
            'code' => 'string|unique:produits,code,'.$prod->id,
            'libelle' => 'string',
            'prix' => 'numeric',
            'categorie_id' => 'exists:categories,id'
        ]);
        $prod->update($validated);
        return response()->json($prod);
    }

    public function destroy($id) {
        Produit::destroy($id);
        return response()->json(['message'=>'Produit supprimé']);
    }
}
