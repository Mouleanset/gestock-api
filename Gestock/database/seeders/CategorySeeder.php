<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Création manuelle pour codes lisibles
    $c1 = \App\Models\Categorie::create(['code'=>'CAT01','libelle'=>'Électronique']);
    $c2 = \App\Models\Categorie::create(['code'=>'CAT02','libelle'=>'Vêtements']);
    $c3 = \App\Models\Categorie::create(['code'=>'CAT03','libelle'=>'Alimentation']);
    }
}
