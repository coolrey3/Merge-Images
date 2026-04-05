<?php

namespace MergeImages\Tests;

use InvalidArgumentException;
use MergeImages\ImageMerger;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class ImageMergerTest extends TestCase
{
    private ImageMerger $merger;
    private string $testImagePath;
    private string $testImage2Path;
    private string $testImage3Path;

    protected function setUp(): void
    {
        $this->merger = new ImageMerger();

        // Create temporary test images
        $this->testImagePath = sys_get_temp_dir() . '/test1.png';
        $this->testImage2Path = sys_get_temp_dir() . '/test2.png';
        $this->testImage3Path = sys_get_temp_dir() . '/test3.png';

        $this->createTestImage($this->testImagePath, 100, 100, [255, 0, 0]); // Red
        $this->createTestImage($this->testImage2Path, 100, 100, [0, 255, 0]); // Green
        $this->createTestImage($this->testImage3Path, 50, 50, [0, 0, 255]); // Blue
    }

    protected function tearDown(): void
    {
        // Clean up test images
        foreach ([$this->testImagePath, $this->testImage2Path, $this->testImage3Path] as $path) {
            if (file_exists($path)) {
                unlink($path);
            }
        }
    }

    /**
     * Create a test PNG image with a solid color
     */
    private function createTestImage(string $path, int $width, int $height, array $rgb): void
    {
        $img = imagecreatetruecolor($width, $height);
        $color = imagecolorallocate($img, $rgb[0], $rgb[1], $rgb[2]);
        imagefill($img, 0, 0, $color);

        // Enable alpha for transparency testing
        imagealphablending($img, false);
        imagesavealpha($img, true);

        imagepng($img, $path);
        imagedestroy($img);
    }

    public function testHexToRgbWithFullHex(): void
    {
        $result = $this->merger->hexToRgb('#ffffff');

        $this->assertIsArray($result);
        $this->assertEquals(255, $result['red']);
        $this->assertEquals(255, $result['green']);
        $this->assertEquals(255, $result['blue']);
    }

    public function testHexToRgbWithoutHash(): void
    {
        $result = $this->merger->hexToRgb('000000');

        $this->assertEquals(0, $result['red']);
        $this->assertEquals(0, $result['green']);
        $this->assertEquals(0, $result['blue']);
    }

    public function testHexToRgbWithShortForm(): void
    {
        $result = $this->merger->hexToRgb('f0f');

        $this->assertEquals(255, $result['red']);
        $this->assertEquals(0, $result['green']);
        $this->assertEquals(255, $result['blue']);
    }

    public function testHexToRgbWithVariousColors(): void
    {
        // Test red
        $red = $this->merger->hexToRgb('ff0000');
        $this->assertEquals(255, $red['red']);
        $this->assertEquals(0, $red['green']);
        $this->assertEquals(0, $red['blue']);

        // Test green
        $green = $this->merger->hexToRgb('00ff00');
        $this->assertEquals(0, $green['red']);
        $this->assertEquals(255, $green['green']);
        $this->assertEquals(0, $green['blue']);

        // Test blue
        $blue = $this->merger->hexToRgb('0000ff');
        $this->assertEquals(0, $blue['red']);
        $this->assertEquals(0, $blue['green']);
        $this->assertEquals(255, $blue['blue']);
    }

    public function testHexToRgbWithInvalidHex(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Invalid hex color');

        $this->merger->hexToRgb('invalid');
    }

    public function testHexToRgbWithTooShortHex(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->merger->hexToRgb('ff');
    }

    public function testMergeTwoImagesWithAlpha(): void
    {
        $result = $this->merger->mergeTwoImagesWithAlpha(
            $this->testImagePath,
            $this->testImage2Path,
            10,
            10
        );

        $this->assertIsResource($result);
        $this->assertEquals(100, imagesx($result));
        $this->assertEquals(100, imagesy($result));

        imagedestroy($result);
    }

    public function testMergeTwoImagesWithDefaultPosition(): void
    {
        $result = $this->merger->mergeTwoImagesWithAlpha(
            $this->testImagePath,
            $this->testImage2Path
        );

        $this->assertIsResource($result);
        imagedestroy($result);
    }

    public function testMergeTwoImagesWithNonExistentBase(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Image file not found');

        $this->merger->mergeTwoImagesWithAlpha(
            '/nonexistent/image.png',
            $this->testImage2Path
        );
    }

    public function testMergeTwoImagesWithNonExistentOverlay(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Image file not found');

        $this->merger->mergeTwoImagesWithAlpha(
            $this->testImagePath,
            '/nonexistent/image.png'
        );
    }

    public function testMergeThreeImages(): void
    {
        $result = $this->merger->mergeThreeImages(
            $this->testImagePath,
            $this->testImage2Path,
            $this->testImage3Path,
            200,
            200
        );

        $this->assertIsResource($result);
        $this->assertEquals(200, imagesx($result));
        $this->assertEquals(200, imagesy($result));

        imagedestroy($result);
    }

    public function testMergeThreeImagesWithDefaultDimensions(): void
    {
        $result = $this->merger->mergeThreeImages(
            $this->testImagePath,
            $this->testImage2Path,
            $this->testImage3Path
        );

        $this->assertIsResource($result);
        $this->assertEquals(600, imagesx($result));
        $this->assertEquals(600, imagesy($result));

        imagedestroy($result);
    }

    public function testMergeThreeImagesWithCustomOverlay(): void
    {
        $result = $this->merger->mergeThreeImages(
            $this->testImagePath,
            $this->testImage2Path,
            $this->testImage3Path,
            300,
            300,
            ['x' => 50, 'y' => 50, 'w' => 75, 'h' => 75]
        );

        $this->assertIsResource($result);
        imagedestroy($result);
    }

    public function testMergeThreeImagesWithInvalidPath(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Image file not found');

        $this->merger->mergeThreeImages(
            '/invalid/path.png',
            $this->testImage2Path,
            $this->testImage3Path
        );
    }

    public function testMergeThreeImagesWithInvalidDimensions(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Dimensions must be positive integers');

        $this->merger->mergeThreeImages(
            $this->testImagePath,
            $this->testImage2Path,
            $this->testImage3Path,
            0,
            100
        );
    }

    public function testMergeThreeImagesWithExcessiveDimensions(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Dimensions exceed maximum');

        $this->merger->mergeThreeImages(
            $this->testImagePath,
            $this->testImage2Path,
            $this->testImage3Path,
            5000,
            5000
        );
    }
}
