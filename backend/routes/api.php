<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DosenController;
use App\Http\Controllers\Api\LogbookController;
use App\Http\Controllers\Api\MahasiswaController;
use App\Http\Controllers\Api\ProgramStudiController;
use App\Http\Controllers\Api\SeminarProposalController;
use App\Http\Controllers\Api\SidangMunaqosahController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public routes
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Protected routes (Sanctum)
    Route::middleware('auth:sanctum')->group(function () {
        // Auth User
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::put('/auth/change-password', [AuthController::class, 'changePassword']);

        // Program Studi
        Route::get('/prodi', [ProgramStudiController::class, 'index']);

        // Dashboard
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/dashboard/monitoring', [DashboardController::class, 'monitoring']);

        // Dosen
        Route::post('/dosen/sync-sheets', [DosenController::class, 'syncSheets']);
        Route::get('/dosen/{id}/mahasiswa', [DosenController::class, 'mahasiswaBimbingan']);
        Route::apiResource('/dosen', DosenController::class);

        // Mahasiswa
        Route::post('/mahasiswa/generate-nim', [MahasiswaController::class, 'generateNim']);
        Route::put('/mahasiswa/{id}/step', [MahasiswaController::class, 'updateStep']);
        Route::put('/mahasiswa/{id}/plotting-dospem', [MahasiswaController::class, 'plottingDospem']);
        Route::apiResource('/mahasiswa', MahasiswaController::class);

        // Logbook
        Route::get('/logbook/check-eligibility/{mahasiswaId}', [LogbookController::class, 'checkEligibility']);
        Route::apiResource('/logbook', LogbookController::class);

        // Seminar Proposal
        Route::put('/seminar-proposal/revisi/{revisiId}', [SeminarProposalController::class, 'updateRevisi']);
        Route::apiResource('/seminar-proposal', SeminarProposalController::class);

        // Sidang Munaqosah
        Route::put('/sidang-munaqosah/{id}/nilai', [SidangMunaqosahController::class, 'updateNilai']);
        Route::put('/sidang-munaqosah/revisi/{revisiId}', [SidangMunaqosahController::class, 'updateRevisi']);
        Route::apiResource('/sidang-munaqosah', SidangMunaqosahController::class);

        // User Management (Admin Fakultas)
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}/toggle-active', [UserController::class, 'toggleActive']);
    });
});
