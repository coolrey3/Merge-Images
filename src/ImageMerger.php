<?php

namespace MergeImages;

use InvalidArgumentException;
use RuntimeException;

/**
 * ImageMerger - Testable class for merging and manipulating images using GD
 */
class ImageMerger
{
    /**
     * Merge multiple PNG images into a single composite image
     *
     * @param string $img1Path Path to first image (background)
     * @param string $img2Path Path to second image (overlay 1)
     * @param string $img3Path Path to third image (overlay 2)
     * @param int $width Output width in pixels
     * @param int $height Output height in pixels
     * @param array $overlay Options for third image positioning
     * @return resource GD image resource
     * @throws InvalidArgumentException If image paths are invalid
     * @throws RuntimeException If image operations fail
     */
    public function mergeThreeImages(
        string $img1Path,
        string $img2Path,
        string $img3Path,
        int $width = 600,
        int $height = 600,
        array $overlay = ['x' => 200, 'y' => 200, 'w' => 100, 'h' => 100]
    ) {
        // Validate inputs
        $this->validateImagePath($img1Path);
        $this->validateImagePath($img2Path);
        $this->validateImagePath($img3Path);
        $this->validateDimensions($width, $height);

        // Create output canvas
        $output = imagecreatetruecolor($width, $height);
        if (!$output) {
            throw new RuntimeException('Failed to create output image');
        }

        // Set white background
        $white = imagecolorallocate($output, 255, 255, 255);
        imagefill($output, 0, 0, $white);

        // Load source images
        $first = imagecreatefrompng($img1Path);
        $second = imagecreatefrompng($img2Path);
        $third = imagecreatefrompng($img3Path);

        if (!$first || !$second || !$third) {
            throw new RuntimeException('Failed to load one or more images');
        }

        // Merge images
        imagecopyresized($output, $first, 0, 0, 0, 0, $width, $height, $width, $height);
        imagecopyresized($output, $second, 0, 0, 0, 0, $width, $height, $width, $height);

        // Get original dimensions of third image
        $thirdWidth = imagesx($third);
        $thirdHeight = imagesy($third);

        // Overlay third image
        imagecopyresized(
            $output,
            $third,
            $overlay['x'],
            $overlay['y'],
            0,
            0,
            $overlay['w'],
            $overlay['h'],
            $thirdWidth,
            $thirdHeight
        );

        // Cleanup source images
        imagedestroy($first);
        imagedestroy($second);
        imagedestroy($third);

        return $output;
    }

    /**
     * Merge two PNG images with alpha transparency support
     *
     * @param string $basePath Path to base image
     * @param string $overlayPath Path to overlay image
     * @param int $x X position for overlay
     * @param int $y Y position for overlay
     * @return resource GD image resource
     * @throws InvalidArgumentException If image paths are invalid
     * @throws RuntimeException If image operations fail
     */
    public function mergeTwoImagesWithAlpha(
        string $basePath,
        string $overlayPath,
        int $x = 10,
        int $y = 9
    ) {
        $this->validateImagePath($basePath);
        $this->validateImagePath($overlayPath);

        $base = imagecreatefrompng($basePath);
        $overlay = imagecreatefrompng($overlayPath);

        if (!$base || !$overlay) {
            throw new RuntimeException('Failed to load images');
        }

        // Enable alpha blending
        imagealphablending($base, true);
        imagesavealpha($base, true);

        // Get overlay dimensions
        $overlayWidth = imagesx($overlay);
        $overlayHeight = imagesy($overlay);

        // Copy overlay onto base
        imagecopy($base, $overlay, $x, $y, 0, 0, $overlayWidth, $overlayHeight);

        // Cleanup
        imagedestroy($overlay);

        return $base;
    }

    /**
     * Convert hex color to RGB array
     *
     * @param string $hex Hex color (e.g., '#ffffff', 'fff')
     * @return array ['red' => int, 'green' => int, 'blue' => int]
     * @throws InvalidArgumentException If hex color is invalid
     */
    public function hexToRgb(string $hex): array
    {
        // Remove '#' if present
        $hex = ltrim($hex, '#');

        // Expand short form (e.g., 'fff' -> 'ffffff')
        if (strlen($hex) === 3) {
            $hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
        }

        if (strlen($hex) !== 6) {
            throw new InvalidArgumentException("Invalid hex color: {$hex}");
        }

        return [
            'red' => hexdec(substr($hex, 0, 2)),
            'green' => hexdec(substr($hex, 2, 2)),
            'blue' => hexdec(substr($hex, 4, 2)),
        ];
    }

    /**
     * Validate that an image file exists and is readable
     *
     * @param string $path Path to image file
     * @throws InvalidArgumentException If file doesn't exist or isn't readable
     */
    private function validateImagePath(string $path): void
    {
        if (!file_exists($path)) {
            throw new InvalidArgumentException("Image file not found: {$path}");
        }

        if (!is_readable($path)) {
            throw new InvalidArgumentException("Image file not readable: {$path}");
        }
    }

    /**
     * Validate image dimensions
     *
     * @param int $width Width in pixels
     * @param int $height Height in pixels
     * @throws InvalidArgumentException If dimensions are invalid
     */
    private function validateDimensions(int $width, int $height): void
    {
        if ($width <= 0 || $height <= 0) {
            throw new InvalidArgumentException('Dimensions must be positive integers');
        }

        if ($width > 4096 || $height > 4096) {
            throw new InvalidArgumentException('Dimensions exceed maximum (4096x4096)');
        }
    }
}
