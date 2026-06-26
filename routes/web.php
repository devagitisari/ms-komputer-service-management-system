<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'Admin dashboard API'
    ]);
});

Route::get('/test-db', function () {
    DB::connection()->getPdo();
    return "Database connected successfully!";
});