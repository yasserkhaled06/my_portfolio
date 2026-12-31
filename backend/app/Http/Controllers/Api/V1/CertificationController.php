<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCertificationRequest;
use App\Http\Requests\Api\V1\UpdateCertificationRequest;
use App\Http\Resources\Api\V1\CertificationResource;
use App\Models\Certification;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class CertificationController extends Controller
{
    public function __construct(
        private readonly ImageService $imageService
    ) {}

    public function index(): AnonymousResourceCollection
    {
        $certifications = Certification::orderByDesc('issue_date')->get();

        return CertificationResource::collection($certifications);
    }

    public function show(Certification $certification): CertificationResource
    {
        return new CertificationResource($certification);
    }

    public function store(StoreCertificationRequest $request): JsonResponse
    {
        $data = $request->safe()->except('image');

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->imageService->upload($request->file('image'), 'certifications');
        }

        $certification = Certification::create($data);

        return (new CertificationResource($certification))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateCertificationRequest $request, Certification $certification): CertificationResource
    {
        $data = $request->safe()->except('image');

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->imageService->replace(
                $request->file('image'),
                $certification->image_path,
                'certifications'
            );
        }

        $certification->update($data);

        return new CertificationResource($certification);
    }

    public function destroy(Certification $certification): JsonResponse
    {
        $this->imageService->delete($certification->image_path);
        $certification->delete();

        return response()->json([
            'message' => 'Certification deleted successfully.',
        ]);
    }
}
