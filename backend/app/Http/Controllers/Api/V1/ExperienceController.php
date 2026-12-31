<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreExperienceRequest;
use App\Http\Requests\Api\V1\UpdateExperienceRequest;
use App\Http\Resources\Api\V1\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ExperienceController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $experiences = Experience::orderByDesc('start_date')->get();

        return ExperienceResource::collection($experiences);
    }

    public function show(Experience $experience): ExperienceResource
    {
        return new ExperienceResource($experience);
    }

    public function store(StoreExperienceRequest $request): JsonResponse
    {
        $experience = Experience::create($request->validated());

        return (new ExperienceResource($experience))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateExperienceRequest $request, Experience $experience): ExperienceResource
    {
        $experience->update($request->validated());

        return new ExperienceResource($experience);
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json([
            'message' => 'Experience deleted successfully.',
        ]);
    }
}
