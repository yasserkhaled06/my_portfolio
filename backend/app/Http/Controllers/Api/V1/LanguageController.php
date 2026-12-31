<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreLanguageRequest;
use App\Http\Requests\Api\V1\UpdateLanguageRequest;
use App\Http\Resources\Api\V1\LanguageResource;
use App\Models\Language;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class LanguageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $languages = Language::orderBy('type')->orderBy('name')->get();

        return LanguageResource::collection($languages);
    }

    public function show(Language $language): LanguageResource
    {
        return new LanguageResource($language);
    }

    public function store(StoreLanguageRequest $request): JsonResponse
    {
        $language = Language::create($request->validated());

        return (new LanguageResource($language))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateLanguageRequest $request, Language $language): LanguageResource
    {
        $language->update($request->validated());

        return new LanguageResource($language);
    }

    public function destroy(Language $language): JsonResponse
    {
        $language->delete();

        return response()->json([
            'message' => 'Language deleted successfully.',
        ]);
    }
}
