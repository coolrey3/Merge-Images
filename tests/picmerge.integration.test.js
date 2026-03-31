import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  mergeImages,
  createImageElement,
  validateDimensions,
} from "../picmerge.module.js";

describe("picmerge.module.js - Integration Tests", () => {
  describe("Real-world Image Merging Workflows", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 1920,
        height: 1080,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,integratedResult"),
      };
    });

    it("should create a YouTube thumbnail with logo overlay", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(
        mockCanvas,
        "background-1920x1080.jpg",
        "channel-logo.png",
        {
          img1X: 0,
          img1Y: 0,
          img1Width: 1920,
          img1Height: 1080,
          img2X: 1700,
          img2Y: 900,
          img2Width: 200,
          img2Height: 160,
          format: "image/jpeg",
        },
      );

      expect(result).toBeTruthy();
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/jpeg");

      // Verify background placement
      const bgCall = mockContext.drawImage.mock.calls[0];
      expect(bgCall[1]).toBe(0);
      expect(bgCall[2]).toBe(0);
      expect(bgCall[3]).toBe(1920);
      expect(bgCall[4]).toBe(1080);

      // Verify logo placement (bottom-right corner)
      const logoCall = mockContext.drawImage.mock.calls[1];
      expect(logoCall[1]).toBe(1700);
      expect(logoCall[2]).toBe(900);

      global.Image = originalImage;
    });

    it("should create a social media post with centered overlay", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      // 1080x1080 Instagram post with centered text overlay
      mockCanvas.width = 1080;
      mockCanvas.height = 1080;

      const result = await mergeImages(
        mockCanvas,
        "instagram-bg.jpg",
        "quote-overlay.png",
        {
          img1X: 0,
          img1Y: 0,
          img1Width: 1080,
          img1Height: 1080,
          img2X: 140,
          img2Y: 140,
          img2Width: 800,
          img2Height: 800,
          format: "image/jpeg",
        },
      );

      expect(result).toBeTruthy();

      global.Image = originalImage;
    });

    it("should create a phone repair visualization (real use case from imageresults.php)", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      mockCanvas.width = 328;
      mockCanvas.height = 526;

      const result = await mergeImages(
        mockCanvas,
        "phone-device.png",
        "repair-icon.png",
        {
          img1X: 0,
          img1Y: 0,
          img1Width: 328,
          img1Height: 526,
          img2X: 15,
          img2Y: 85,
          img2Width: 300,
          img2Height: 300,
        },
      );

      expect(result).toBeTruthy();
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      global.Image = originalImage;
    });

    it("should handle sequential merges on the same canvas", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      // First merge
      await mergeImages(mockCanvas, "bg1.jpg", "overlay1.png");
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      // Reset mock
      mockContext.drawImage.mockClear();

      // Second merge (simulating reusing the same canvas)
      await mergeImages(mockCanvas, "bg2.jpg", "overlay2.png");
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      global.Image = originalImage;
    });

    it("should handle data URL sources instead of file paths", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(
        mockCanvas,
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA",
      );

      expect(result).toBeTruthy();

      global.Image = originalImage;
    });

    it("should handle blob URLs", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(
        mockCanvas,
        "blob:http://localhost/123e4567-e89b-12d3-a456-426614174000",
        "blob:http://localhost/987f6543-e21c-34d5-b678-123456789abc",
      );

      expect(result).toBeTruthy();

      global.Image = originalImage;
    });
  });

  describe("Edge Case Workflows", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,edgeCaseResult"),
      };
    });

    it("should handle same image source for both images", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(
        mockCanvas,
        "same-image.png",
        "same-image.png",
      );

      expect(result).toBeTruthy();
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      global.Image = originalImage;
    });

    it("should handle very small overlay (1x1 pixel)", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(mockCanvas, "bg.png", "pixel.png", {
        img2Width: 1,
        img2Height: 1,
      });

      expect(result).toBeTruthy();
      const overlayCall = mockContext.drawImage.mock.calls[1];
      expect(overlayCall[3]).toBe(1);
      expect(overlayCall[4]).toBe(1);

      global.Image = originalImage;
    });

    it("should handle overlay positioned completely outside canvas", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(mockCanvas, "bg.png", "overlay.png", {
        img2X: 1000, // Outside 800x600 canvas
        img2Y: 1000,
      });

      expect(result).toBeTruthy();

      global.Image = originalImage;
    });

    it("should validate dimensions before attempting merge", () => {
      expect(() => validateDimensions(800, 600)).not.toThrow();
      expect(() => validateDimensions(4096, 4096)).not.toThrow();
      expect(() => validateDimensions(0, 600)).toThrow();
      expect(() => validateDimensions(5000, 5000)).toThrow();
    });
  });

  describe("Performance and Stress Tests", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 4096,
        height: 4096,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,largeResult"),
      };
    });

    it("should handle maximum canvas size (4096x4096)", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(mockCanvas, "large1.png", "large2.png", {
        img1Width: 4096,
        img1Height: 4096,
        img2Width: 2048,
        img2Height: 2048,
      });

      expect(result).toBeTruthy();

      global.Image = originalImage;
    });

    it("should handle multiple rapid sequential merges", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(mergeImages(mockCanvas, `bg${i}.png`, `overlay${i}.png`));
      }

      const results = await Promise.all(promises);
      expect(results).toHaveLength(10);
      results.forEach((result) => {
        expect(result).toBeTruthy();
      });

      global.Image = originalImage;
    });
  });

  describe("Error Recovery and Resilience", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,resilientResult"),
      };
    });

    it("should provide clear error messages for debugging", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onerror = null;
          this._onload = null;
        }

        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onerror) this._onerror();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      try {
        await mergeImages(mockCanvas, "broken.png", "overlay.png");
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error.message).toBe("Failed to load image 1");
      }

      global.Image = originalImage;
    });

    it("should handle canvas without proper 2D context", async () => {
      const badCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn(() => null),
      };

      await expect(
        mergeImages(badCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Failed to get 2D context");
    });

    it("should reject promise on toDataURL failure", async () => {
      const originalImage = global.Image;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
        }

        set onload(fn) {
          this._onload = fn;
        }
        get onload() {
          return this._onload;
        }
        set onerror(fn) {
          this._onerror = fn;
        }
        get onerror() {
          return this._onerror;
        }
        set src(value) {
          this._src = value;
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      mockCanvas.toDataURL = vi.fn(() => {
        throw new Error("toDataURL failed");
      });

      await expect(
        mergeImages(mockCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow();

      global.Image = originalImage;
    });
  });
});
