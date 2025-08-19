<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = \App\Models\Categorie::all();

    foreach ($categories as $cat) {
        \App\Models\Produit::factory()->count(3)->create([
            'categorie_id' => $cat->id,
        ]);
    }
    }
}
