import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  mergeImages,
  createImageElement,
  validateDimensions,
} from "../picmerge.module.js";

describe("picmerge.module.js", () => {
  describe("validateDimensions", () => {
    it("should accept valid dimensions", () => {
      expect(() => validateDimensions(100, 100)).not.toThrow();
      expect(() => validateDimensions(1920, 1080)).not.toThrow();
    });

    it("should reject zero dimensions", () => {
      expect(() => validateDimensions(0, 100)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
      expect(() => validateDimensions(100, 0)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
    });

    it("should reject negative dimensions", () => {
      expect(() => validateDimensions(-100, 100)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
      expect(() => validateDimensions(100, -100)).toThrow(
        "Canvas dimensions must be positive numbers",
      );
    });

    it("should reject dimensions exceeding maximum", () => {
      expect(() => validateDimensions(5000, 100)).toThrow(
        "Canvas dimensions exceed maximum (4096x4096)",
      );
      expect(() => validateDimensions(100, 5000)).toThrow(
        "Canvas dimensions exceed maximum (4096x4096)",
      );
    });
  });

  describe("createImageElement", () => {
    it("should create an image element with correct properties", () => {
      const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA";
      const width = 328;
      const height = 526;

      const img = createImageElement(dataUrl, width, height);

      expect(img).toBeInstanceOf(HTMLImageElement);
      expect(img.src).toBe(dataUrl);
      expect(img.width).toBe(width);
      expect(img.height).toBe(height);
    });

    it("should handle different dimensions", () => {
      const dataUrl = "data:image/png;base64,test";
      const img = createImageElement(dataUrl, 100, 200);

      expect(img.width).toBe(100);
      expect(img.height).toBe(200);
    });
  });

  describe("mergeImages", () => {
    let mockCanvas;
    let mockContext;

    beforeEach(() => {
      // Create a mock canvas with necessary methods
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

    it("should reject with invalid canvas", async () => {
      await expect(mergeImages(null, "test1.png", "test2.png")).rejects.toThrow(
        "Invalid canvas element",
      );

      await expect(
        mergeImages({}, "test1.png", "test2.png"),
      ).rejects.toThrow("Invalid canvas element");
    });

    it("should merge images with default options", async () => {
      // Mock Image constructor
      const originalImage = global.Image;
      let imageInstances = [];

      global.Image = class MockImage {
        constructor() {
          this._onload = null;
          this._onerror = null;
          this._src = null;
          imageInstances.push(this);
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
          // Simulate async load
          setTimeout(() => {
            if (this._onload) this._onload();
          }, 0);
        }

        get src() {
          return this._src;
        }
      };

      const result = await mergeImages(mockCanvas, "img1.png", "img2.png");

      expect(result).toBe("data:image/png;base64,mockedData");
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/png");

      global.Image = originalImage;
    });

    it("should use custom merge options", async () => {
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

      const options = {
        img1X: 10,
        img1Y: 20,
        img1Width: 300,
        img1Height: 400,
        img2X: 50,
        img2Y: 60,
        img2Width: 100,
        img2Height: 150,
        format: "image/jpeg",
      };

      await mergeImages(mockCanvas, "img1.png", "img2.png", options);

      // Verify drawImage was called with correct parameters
      expect(mockContext.drawImage).toHaveBeenCalledTimes(2);

      // Check first image call
      const firstCall = mockContext.drawImage.mock.calls[0];
      expect(firstCall[1]).toBe(10); // x
      expect(firstCall[2]).toBe(20); // y
      expect(firstCall[3]).toBe(300); // width
      expect(firstCall[4]).toBe(400); // height

      // Check second image call
      const secondCall = mockContext.drawImage.mock.calls[1];
      expect(secondCall[1]).toBe(50); // x
      expect(secondCall[2]).toBe(60); // y
      expect(secondCall[3]).toBe(100); // width
      expect(secondCall[4]).toBe(150); // height

      // Verify format
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith("image/jpeg");

      global.Image = originalImage;
    });

    it("should handle image load errors", async () => {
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
          // Simulate load failure
          setTimeout(() => {
            if (this._onerror) this._onerror();
          }, 0);
        }

        get src() {
          return this._src;
        }
      };

      await expect(
        mergeImages(mockCanvas, "invalid.png", "img2.png"),
      ).rejects.toThrow("Failed to load image 1");

      global.Image = originalImage;
    });

    it("should handle drawing errors", async () => {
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

      // Make drawImage throw an error
      mockContext.drawImage = vi.fn(() => {
        throw new Error("Drawing failed");
      });

      await expect(
        mergeImages(mockCanvas, "img1.png", "img2.png"),
      ).rejects.toThrow("Failed to draw image 1");

      global.Image = originalImage;
    });
  });
});
