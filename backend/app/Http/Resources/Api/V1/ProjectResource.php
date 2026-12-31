<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $paths = is_array($this->images) && count($this->images) > 0
            ? $this->images
            : ($this->image_path ? [$this->image_path] : []);

        $imageUrls = array_values(array_map(
            fn (string $path) => asset('storage/' . $path),
            $paths
        ));

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'technologies' => $this->technologies,
            'github_url' => $this->github_url,
            'live_url' => $this->live_url,
            'image_path' => $imageUrls[0] ?? null,
            'images' => $imageUrls,
            'is_featured' => $this->is_featured,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
