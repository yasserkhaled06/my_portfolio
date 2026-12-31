<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProjectRequest;
use App\Http\Requests\Api\V1\UpdateProjectRequest;
use App\Http\Resources\Api\V1\ProjectResource;
use App\Models\Project;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ProjectController extends Controller
{
    public function __construct(
        private readonly ImageService $imageService
    ) {}

    public function index(): AnonymousResourceCollection
    {
        $projects = Project::latest()->get();

        return ProjectResource::collection($projects);
    }

    public function show(Project $project): ProjectResource
    {
        return new ProjectResource($project);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $data = $request->safe()->except(['image', 'images']);

        $uploadedPaths = [];

        if ($request->hasFile('image')) {
            $uploadedPaths[] = $this->imageService->upload($request->file('image'), 'projects');
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $uploadedPaths[] = $this->imageService->upload($file, 'projects');
            }
        }

        if (count($uploadedPaths) > 0) {
            $data['images'] = $uploadedPaths;
            $data['image_path'] = $uploadedPaths[0];
        }

        $project = Project::create($data);

        return (new ProjectResource($project))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        $data = $request->safe()->except(['image', 'images', 'existing_images', 'keep_existing_images']);

        $currentPaths = is_array($project->images) && count($project->images) > 0
            ? $project->images
            : ($project->image_path ? [$project->image_path] : []);

        $shouldSyncExisting = $request->has('existing_images') || $request->boolean('keep_existing_images');

        if ($shouldSyncExisting) {
            $retainedUrls = $request->input('existing_images', []);
            $retainedPaths = array_values(array_filter(
                $currentPaths,
                fn (string $path) => in_array(asset('storage/' . $path), $retainedUrls, true)
                    || in_array($path, $retainedUrls, true)
            ));

            foreach (array_diff($currentPaths, $retainedPaths) as $removedPath) {
                $this->imageService->delete($removedPath);
            }

            $finalPaths = $retainedPaths;
        } else {
            $finalPaths = $currentPaths;
        }

        if ($request->hasFile('image')) {
            $finalPaths[] = $this->imageService->upload($request->file('image'), 'projects');
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $finalPaths[] = $this->imageService->upload($file, 'projects');
            }
        }

        if ($shouldSyncExisting || $request->hasFile('image') || $request->hasFile('images')) {
            $data['images'] = array_values($finalPaths);
            $data['image_path'] = $data['images'][0] ?? null;
        }

        $project->update($data);

        return new ProjectResource($project);
    }

    public function destroy(Project $project): JsonResponse
    {
        $allPaths = array_unique(array_filter([
            $project->image_path,
            ...(is_array($project->images) ? $project->images : []),
        ]));

        foreach ($allPaths as $path) {
            $this->imageService->delete($path);
        }

        $project->delete();

        return response()->json([
            'message' => 'Project deleted successfully.',
        ]);
    }
}
