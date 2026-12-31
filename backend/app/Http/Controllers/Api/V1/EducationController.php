<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreEducationRequest;
use App\Http\Requests\Api\V1\UpdateEducationRequest;
use App\Http\Resources\Api\V1\EducationResource;
use App\Models\Education;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class EducationController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $educations = Education::orderByDesc('start_date')->get();

        return EducationResource::collection($educations);
    }

    public function show(Education $education): EducationResource
    {
        return new EducationResource($education);
    }

    public function store(StoreEducationRequest $request): JsonResponse
    {
        $education = Education::create($request->validated());

        return (new EducationResource($education))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateEducationRequest $request, Education $education): EducationResource
    {
        $education->update($request->validated());

        return new EducationResource($education);
    }

    public function destroy(Education $education): JsonResponse
    {
        $education->delete();

        return response()->json([
            'message' => 'Education deleted successfully.',
        ]);
    }
}
