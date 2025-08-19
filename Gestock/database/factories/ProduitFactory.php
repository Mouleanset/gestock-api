<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Produit>
 */
class ProduitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper($this->faker->unique()->bothify('P###')),
        'libelle' => $this->faker->productName ?? $this->faker->word,
        'prix' => $this->faker->randomFloat(2, 1, 500),
        // categorie_id will be provided by seeder
        ];
    }
}
