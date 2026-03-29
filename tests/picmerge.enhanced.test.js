import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  mergeImages,
  createImageElement,
  validateDimensions,
} from "../picmerge.module.js";

describe("picmerge.module.js - Enhanced Test Coverage", () => {
  describe("validateDimensions - Extended Edge Cases", () => {
    it("should accept boundary dimensions (1x1)", () => {
      expect(() => validateDimensions(1, 1)).not.toThrow();
    });

    it("should accept maximum valid dimensions (4096x4096)", () => {
      expect(() => validateDimensions(4096, 4096)).not.toThrow();
    });

    it("should reject null or undefined dimensions", () => {
      expect(() => validateDimensions(null, 100)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
      expect(() => validateDimensions(100, undefined)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
    });

    it("should accept numeric string dimensions (coerced to numbers)", () => {
      // JavaScript coerces strings to numbers in comparisons
      expect(() => validateDimensions("100", 100)).not.toThrow();
      expect(() => validateDimensions(100, "100")).not.toThrow();
    });

    it("should accept float dimensions (canvas API allows floats)", () => {
      // Canvas API accepts float dimensions
      expect(() => validateDimensions(100.5, 100)).not.toThrow();
      expect(() => validateDimensions(100, 100.5)).not.toThrow();
    });

    it("should reject exactly at maximum + 1", () => {
      expect(() => validateDimensions(4097, 100)).toThrow(
        "Canvas dimensions exceed maximum (4096x4096)",
      );
      expect(() => validateDimensions(100, 4097)).toThrow(
        "Canvas dimensions exceed maximum (4096x4096)",
      );
    });

    it("should reject very large dimensions", () => {
      expect(() => validateDimensions(10000, 10000)).toThrow(
        "Canvas dimensions exceed maximum (4096x4096)",
      );
    });
  });

  describe("createImageElement - Extended Coverage", () => {
    it("should handle empty data URL", () => {
      const img = createImageElement("", 100, 100);
      expect(img).toBeInstanceOf(HTMLImageElement);
      // Browser normalizes empty src to current location
      expect(img.src).toBeTruthy();
      expect(img.width).toBe(100);
      expect(img.height).toBe(100);
    });

    it("should handle JPEG data URLs", () => {
      const jpegDataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ";
      const img = createImageElement(jpegDataUrl, 200, 150);
      expect(img.src).toBe(jpegDataUrl);
      expect(img.width).toBe(200);
      expect(img.height).toBe(150);
    });

    it("should handle WebP data URLs", () => {
      const webpDataUrl = "data:image/webp;base64,UklGRiQAAABXRUJQ";
      const img = createImageElement(webpDataUrl, 320, 240);
      expect(img.src).toBe(webpDataUrl);
    });

    it("should handle zero dimensions", () => {
      const img = createImageElement("data:image/png;base64,test", 0, 0);
      expect(img.width).toBe(0);
      expect(img.height).toBe(0);
    });

    it("should handle very large dimensions", () => {
      const img = createImageElement("data:image/png;base64,test", 8192, 8192);
      expect(img.width).toBe(8192);
      expect(img.height).toBe(8192);
    });
  });

  describe("mergeImages - Extended Coverage", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 328,
        height: 526,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,mockedData"),
      };
    });

    it("should handle canvas without getContext method", async () => {
      const invalidCanvas = { width: 100, height: 100 };
      await expect(
        mergeImages(invalidCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Invalid canvas element");
    });

    it("should handle getContext returning null", async () => {
      mockCanvas.getContext = vi.fn(() => null);
      await expect(
        mergeImages(mockCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Failed to get 2D context");
    });

    it("should handle getContext returning undefined", async () => {
      mockCanvas.getContext = vi.fn(() => undefined);
      await expect(
        mergeImages(mockCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Failed to get 2D context");
    });

    it("should merge images with JPEG format", async () => {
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

      const result = await mergeImages(mockCanvas, "img1.jpg", "img2.jpg", {
        format: "image/jpeg",
      });

      expect(result).toBe("data:image/png;base64,mockedData");
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/jpeg");

      global.Image = originalImage;
    });

    it("should merge images with WebP format", async () => {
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

      const result = await mergeImages(mockCanvas, "img1.webp", "img2.webp", {
        format: "image/webp",
      });

      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/webp");

      global.Image = originalImage;
    });

    it("should handle second image load failure", async () => {
      const originalImage = global.Image;
      let imageCount = 0;

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
          this.imageIndex = imageCount++;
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
            if (this.imageIndex === 0 && this._onload) {
              this._onload(); // First image succeeds
            } else if (this.imageIndex === 1 && this._onerror) {
              this._onerror(); // Second image fails
            }
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      await expect(
        mergeImages(mockCanvas, "img1.png", "invalid2.png"),
      ).rejects.toThrow("Failed to load image 2");

      global.Image = originalImage;
    });

    it("should handle second image drawing error", async () => {
      const originalImage = global.Image;
      let drawCount = 0;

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

      mockContext.drawImage = vi.fn(() => {
        drawCount++;
        if (drawCount === 2) {
          throw new Error("Second draw failed");
        }
      });

      await expect(
        mergeImages(mockCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Failed to draw image 2");

      global.Image = originalImage;
    });

    it("should handle zero-width images", async () => {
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

      const result = await mergeImages(mockCanvas, "img1.png", "img2.png", {
        img1Width: 0,
        img2Width: 0,
      });

      expect(result).toBe("data:image/png;base64,mockedData");
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      global.Image = originalImage;
    });

    it("should handle negative positions", async () => {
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

      const result = await mergeImages(mockCanvas, "img1.png", "img2.png", {
        img1X: -50,
        img1Y: -50,
        img2X: -25,
        img2Y: -25,
      });

      expect(result).toBe("data:image/png;base64,mockedData");

      const firstCall = mockContext.drawImage.mock.calls[0];
      expect(firstCall[1]).toBe(-50);
      expect(firstCall[2]).toBe(-50);

      global.Image = originalImage;
    });

    it("should handle very large dimensions", async () => {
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

      const result = await mergeImages(mockCanvas, "img1.png", "img2.png", {
        img1Width: 8000,
        img1Height: 8000,
        img2Width: 4000,
        img2Height: 4000,
      });

      expect(result).toBe("data:image/png;base64,mockedData");

      global.Image = originalImage;
    });

    it("should handle empty string image sources", async () => {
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
            if (value === "" && this._onerror) {
              this._onerror();
            }
          }, 0);
        }
        get src() {
          return this._src;
        }
      };

      await expect(mergeImages(mockCanvas, "", "img2.png")).rejects.toThrow(
        "Failed to load image 1",
      );

      global.Image = originalImage;
    });

    it("should handle all default options correctly", async () => {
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

      await mergeImages(mockCanvas, "img1.png", "img2.png");

      // Check default positions and sizes
      const firstCall = mockContext.drawImage.mock.calls[0];
      expect(firstCall[1]).toBe(0); // img1X default
      expect(firstCall[2]).toBe(0); // img1Y default
      expect(firstCall[3]).toBe(328); // img1Width default
      expect(firstCall[4]).toBe(526); // img1Height default

      const secondCall = mockContext.drawImage.mock.calls[1];
      expect(secondCall[1]).toBe(15); // img2X default
      expect(secondCall[2]).toBe(85); // img2Y default
      expect(secondCall[3]).toBe(300); // img2Width default
      expect(secondCall[4]).toBe(300); // img2Height default

      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/png"); // format default

      global.Image = originalImage;
    });

    it("should handle partial options (some defaults, some custom)", async () => {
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

      await mergeImages(mockCanvas, "img1.png", "img2.png", {
        img2X: 100, // Custom
        img2Y: 200, // Custom
        // Other options use defaults
      });

      const secondCall = mockContext.drawImage.mock.calls[1];
      expect(secondCall[1]).toBe(100); // Custom img2X
      expect(secondCall[2]).toBe(200); // Custom img2Y
      expect(secondCall[3]).toBe(300); // Default img2Width
      expect(secondCall[4]).toBe(300); // Default img2Height

      global.Image = originalImage;
    });
  });

  describe("Integration - Real-world Scenarios", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      mockContext = {
        drawImage: vi.fn(),
      };

      mockCanvas = {
        width: 328,
        height: 526,
        getContext: vi.fn(() => mockContext),
        toDataURL: vi.fn(() => "data:image/png;base64,mergedResult"),
      };
    });

    it("should create a thumbnail overlay", async () => {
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
        "background.jpg",
        "logo.png",
        {
          img1X: 0,
          img1Y: 0,
          img1Width: 1920,
          img1Height: 1080,
          img2X: 1720,
          img2Y: 880,
          img2Width: 180,
          img2Height: 180,
        },
      );

      expect(result).toContain("data:image");
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      global.Image = originalImage;
    });

    it("should create a watermarked image", async () => {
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
        "photo.jpg",
        "watermark.png",
        {
          img1X: 0,
          img1Y: 0,
          img1Width: 800,
          img1Height: 600,
          img2X: 650,
          img2Y: 550,
          img2Width: 140,
          img2Height: 40,
          format: "image/jpeg",
        },
      );

      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/jpeg");
      expect(result).toBeTruthy();

      global.Image = originalImage;
    });
  });
});
