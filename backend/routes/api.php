<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CertificationController;
use App\Http\Controllers\Api\V1\EducationController;
use App\Http\Controllers\Api\V1\ExperienceController;
use App\Http\Controllers\Api\V1\LanguageController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\SkillController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public auth route
    Route::post('login', [AuthController::class, 'login']);

    // Public read-only portfolio routes
    Route::apiResource('projects', ProjectController::class)->only(['index', 'show']);
    Route::apiResource('experiences', ExperienceController::class)->only(['index', 'show']);
    Route::apiResource('educations', EducationController::class)->only(['index', 'show']);
    Route::apiResource('certifications', CertificationController::class)->only(['index', 'show']);
    Route::apiResource('skills', SkillController::class)->only(['index', 'show']);
    Route::apiResource('languages', LanguageController::class)->only(['index', 'show']);

    // Protected admin routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);

        Route::apiResource('projects', ProjectController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('experiences', ExperienceController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('educations', EducationController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('certifications', CertificationController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('skills', SkillController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('languages', LanguageController::class)->only(['store', 'update', 'destroy']);
    });
});
