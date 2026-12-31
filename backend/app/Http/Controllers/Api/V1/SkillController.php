<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreSkillRequest;
use App\Http\Requests\Api\V1\UpdateSkillRequest;
use App\Http\Resources\Api\V1\SkillResource;
use App\Models\Skill;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class SkillController extends Controller
{
    public function __construct(
        private readonly ImageService $imageService
    ) {}

    public function index(): AnonymousResourceCollection
    {
        $skills = Skill::orderBy('category')->orderBy('name')->get();

        return SkillResource::collection($skills);
    }

    public function show(Skill $skill): SkillResource
    {
        return new SkillResource($skill);
    }

    public function store(StoreSkillRequest $request): JsonResponse
    {
        $data = $request->safe()->except(['icon']);

        if ($request->hasFile('icon')) {
            $data['icon_path'] = $this->imageService->upload($request->file('icon'), 'skills');
        }

        $skill = Skill::create($data);

        return (new SkillResource($skill))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateSkillRequest $request, Skill $skill): SkillResource
    {
        $data = $request->safe()->except(['icon']);

        if ($request->hasFile('icon')) {
            $data['icon_path'] = $this->imageService->replace(
                $request->file('icon'),
                $skill->icon_path,
                'skills'
            );
        }

        $skill->update($data);

        return new SkillResource($skill);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $this->imageService->delete($skill->icon_path);
        $skill->delete();

        return response()->json([
            'message' => 'Skill deleted successfully.',
        ]);
    }
}
