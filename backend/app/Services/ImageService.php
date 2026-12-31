<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ImageService
{
    public function upload(UploadedFile $file, string $directory): string
    {
        return $file->store(trim($directory, '/'), 'public');
    }

    public function replace(UploadedFile $file, ?string $oldPath, string $directory): string
    {
        $this->delete($oldPath);

        return $this->upload($file, $directory);
    }

    public function delete(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
