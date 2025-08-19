<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // ← IMPORTANT

class User extends Authenticatable
{
    use HasApiTokens, Notifiable; // ← Ajouter HasApiTokens ici

    protected $fillable = [
        'nom',
        'prenom',
        'username',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
}
