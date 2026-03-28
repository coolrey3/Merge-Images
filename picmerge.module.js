// picmerge.module.js — Testable version of picmerge.js
// Exports functions for canvas-based image merging with error handling

/**
 * @typedef {Object} MergeOptions
 * @property {number} [img1X=0] - X position for first image
 * @property {number} [img1Y=0] - Y position for first image
 * @property {number} [img1Width=328] - Width for first image
 * @property {number} [img1Height=526] - Height for first image
 * @property {number} [img2X=15] - X position for second image
 * @property {number} [img2Y=85] - Y position for second image
 * @property {number} [img2Width=300] - Width for second image
 * @property {number} [img2Height=300] - Height for second image
 * @property {string} [format="image/png"] - Output format (e.g., "image/png", "image/jpeg")
 */

/**
 * Merges two images on a canvas and returns the result as a data URL
 * @param {HTMLCanvasElement} canvas - The canvas element to draw on
 * @param {string} img1Src - Source URL for background image
 * @param {string} img2Src - Source URL for overlay image
 * @param {MergeOptions} [options={}] - Merge options
 * @returns {Promise<string>} - Data URL of merged image
 */
export function mergeImages(canvas, img1Src, img2Src, options = {}) {
  return new Promise((resolve, reject) => {
    if (!canvas || !canvas.getContext) {
      return reject(new Error("Invalid canvas element"));
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return reject(new Error("Failed to get 2D context"));
    }

    const imageObj1 = new Image();
    const imageObj2 = new Image();

    const config = {
      img1X: options.img1X ?? 0,
      img1Y: options.img1Y ?? 0,
      img1Width: options.img1Width ?? 328,
      img1Height: options.img1Height ?? 526,
      img2X: options.img2X ?? 15,
      img2Y: options.img2Y ?? 85,
      img2Width: options.img2Width ?? 300,
      img2Height: options.img2Height ?? 300,
      format: options.format ?? "image/png",
    };

    imageObj1.onerror = () => reject(new Error("Failed to load image 1"));
    imageObj2.onerror = () => reject(new Error("Failed to load image 2"));

    imageObj1.onload = function () {
      try {
        ctx.drawImage(
          imageObj1,
          config.img1X,
          config.img1Y,
          config.img1Width,
          config.img1Height,
        );

        imageObj2.onload = function () {
          try {
            ctx.drawImage(
              imageObj2,
              config.img2X,
              config.img2Y,
              config.img2Width,
              config.img2Height,
            );

            const dataUrl = canvas.toDataURL(config.format);
            resolve(dataUrl);
          } catch (error) {
            const err = /** @type {Error} */ (error);
            reject(new Error(`Failed to draw image 2: ${err.message}`));
          }
        };

        imageObj2.src = img2Src;
      } catch (error) {
        const err = /** @type {Error} */ (error);
        reject(new Error(`Failed to draw image 1: ${err.message}`));
      }
    };

    imageObj1.src = img1Src;
  });
}

/**
 * Creates an image element from a data URL
 * @param {string} dataUrl - Data URL of the image
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {HTMLImageElement} - The created image element
 */
export function createImageElement(dataUrl, width, height) {
  const img = document.createElement("img");
  img.src = dataUrl;
  img.width = width;
  img.height = height;
  return img;
}

/**
 * Validates canvas dimensions
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @throws {Error} - If dimensions are invalid
 * @returns {void}
 */
export function validateDimensions(width, height) {
  if (!width || !height || width <= 0 || height <= 0) {
    throw new Error("Canvas dimensions must be positive numbers");
  }
  if (width > 4096 || height > 4096) {
    throw new Error("Canvas dimensions exceed maximum (4096x4096)");
  }
}
