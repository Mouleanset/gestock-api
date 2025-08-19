<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\ProduitController;
use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\VenteController;



Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

// Routes publiques (lecture)
Route::get('categories', [CategorieController::class,'index']);
Route::get('categories/{id}', [CategorieController::class,'show']);
Route::get('produits', [ProduitController::class,'index']);
Route::get('produits/{id}', [ProduitController::class,'show']);

// Routes protégées (création / modification / suppression)
Route::middleware('auth:sanctum')->group(function(){
    Route::post('categories', [CategorieController::class,'store']);
    Route::put('categories/{id}', [CategorieController::class,'update']);
    Route::delete('categories/{id}', [CategorieController::class,'destroy']);

    Route::post('produits', [ProduitController::class,'store']);
    Route::put('produits/{id}', [ProduitController::class,'update']);
    Route::delete('produits/{id}', [ProduitController::class,'destroy']);
});


Route::middleware('auth:sanctum')->group(function(){
    Route::get('ventes', [VenteController::class, 'index']);
    Route::post('ventes', [VenteController::class, 'store']);
});
Route::get('/ventes/{id}/recu', [VenteController::class, 'recu']);

