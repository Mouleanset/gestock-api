<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ventes', function (Blueprint $table) {
        $table->id();
        $table->date('date_vente');
        $table->string('client_nom');
        $table->string('client_contact')->nullable();
        $table->decimal('montant_total', 10, 2)->default(0);
        $table->enum('statut', ['paye', 'en_attente', 'annule'])->default('en_attente');
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ventes');
    }
};
