<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vente extends Model
{
    protected $fillable = [
        'date_vente', 'client_nom', 'client_contact', 'montant_total', 'statut'
    ];

    public function produits()
    {
        return $this->hasMany(VenteProduit::class);
    }
}
