<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vente;
use App\Models\VenteProduit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VenteController extends Controller
{
    public function index()
    {
        return Vente::with('produits.produit')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date_vente' => 'required|date',
            'client_nom' => 'required|string',
            'client_contact' => 'nullable|string',
            'statut' => 'required|in:paye,en_attente,annule',
            'produits' => 'required|array',
            'produits.*.produit_id' => 'required|exists:produits,id',
            'produits.*.quantite' => 'required|integer|min:1',
            'produits.*.prix_unit' => 'required|numeric|min:0'
        ]);

        return DB::transaction(function () use ($validated) {
            $vente = Vente::create([
                'date_vente' => $validated['date_vente'],
                'client_nom' => $validated['client_nom'],
                'client_contact' => $validated['client_contact'] ?? null,
                'statut' => $validated['statut'],
                'montant_total' => 0
            ]);

            $total = 0;
            foreach ($validated['produits'] as $p) {
                $sousTotal = $p['prix_unit'] * $p['quantite'];
                VenteProduit::create([
                    'vente_id' => $vente->id,
                    'produit_id' => $p['produit_id'],
                    'quantite' => $p['quantite'],
                    'prix_unit' => $p['prix_unit'],
                    'sous_total' => $sousTotal
                ]);
                $total += $sousTotal;
            }

            $vente->update(['montant_total' => $total]);

            return $vente->load('produits.produit');
        });
    }
    public function recu($id)
{
    $vente = Vente::with('produits.produit')->findOrFail($id);

    return response()->json([
        'id' => $vente->id,
        'date_vente' => $vente->date_vente,
        'client_nom' => $vente->client_nom,
        'client_contact' => $vente->client_contact,
        'produits' => $vente->produits->map(function ($p) {
            return [
                'nom' => $p->produit->nom,
                'quantite' => $p->quantite,
                'prix_unit' => $p->prix_unit,
                'total' => $p->quantite * $p->prix_unit
            ];
        }),
        'total_general' => $vente->produits->sum(function ($p) {
            return $p->quantite * $p->prix_unit;
        }),
    ]);
}

}

