<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\JournalistController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\DeskController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MediaGroupController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->name('login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [AuthController::class, 'logout']);
});



Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('media/names', [MediaController::class, 'names']);
    Route::apiResource('clients', ClientController::class);
    Route::get('clients/{client}/events', [ClientController::class, 'events']);
    Route::apiResource('media', MediaController::class);
    Route::apiResource('journalists', JournalistController::class);
    Route::apiResource('events', EventController::class);
    Route::get('events/{event}/journalists', [EventController::class, 'journalists']);
    Route::get('events/{event}/coverage', [EventController::class, 'coverage']);
    Route::post('events/{event}/coverage', [EventController::class, 'storeCoverage']);
    Route::post('events/{event}/coverage/bulk', [EventController::class, 'storeBulkCoverage']);
    Route::post('events/{event}/coverage/upload', [EventController::class, 'uploadCoverage']);
    Route::get('events/{event}/coverage/download', [EventController::class, 'downloadCoverage']);
    Route::post('events/{event}/assign', [EventController::class, 'assignJournalists']);
    Route::post('events/{event}/send-invites', [EventController::class, 'sendInvites']);
    Route::post('events/{event}/send-reminders', [EventController::class, 'sendReminders']);
    Route::put('events/{event}/journalists/{journalist}', [EventController::class, 'updateJournalistStatus']);
    Route::delete('events/{event}/journalists/{journalist}', [EventController::class, 'removeJournalist']);
    Route::apiResource('desks', DeskController::class);
    Route::get('desks/names', [DeskController::class, 'names']);
    Route::apiResource('media-groups', MediaGroupController::class);
    Route::get('media-groups/{media_group}/profile', [MediaGroupController::class, 'downloadProfile']);
    Route::get('media/groups', [MediaGroupController::class, 'groups']);
});
