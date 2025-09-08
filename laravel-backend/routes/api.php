<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\JournalistController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\DeskController;
use App\Http\Controllers\Api\AuthController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('clients', ClientController::class);
    Route::apiResource('media', MediaController::class);
    Route::apiResource('journalists', JournalistController::class);
    Route::apiResource('events', EventController::class);
    Route::apiResource('desks', DeskController::class);
});
