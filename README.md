# Merge-Images

A PHP/JavaScript toolkit for merging and overlaying images on the server side and in the browser.

[![CI](https://github.com/coolrey3/Merge-Images/actions/workflows/ci.yml/badge.svg)](https://github.com/coolrey3/Merge-Images/actions/workflows/ci.yml)

---

## Overview

Merge-Images provides two approaches to combining images:

| Approach | Files | Description |
|---|---|---|
| **Server-side (PHP)** | `images.php`, `sample.php`, `sample2.php`, `imageresults.php`, `src/ImageMerger.php` | Uses GD library to composite images and generate PNG output |
| **Client-side (JS)** | `picmerge.js`, `picmerge.module.js`, `test js.html` | Uses the HTML5 Canvas API to draw and export merged images |

The `imageresults.php` file demonstrates a real-world use case: overlaying a device + repair-type icon on top of a phone image for a mobile repair business.

---

## Requirements

### Server-side
- **PHP 7.4+** (PHP 8.x recommended)
- **GD extension** enabled (`php -m | grep gd`)
- A TrueType font file (`arial.ttf`) in the project root for text-overlay features

### Client-side
- Any modern browser with Canvas API support (Chrome, Firefox, Safari, Edge)

### Development
- **Node.js 18+** (for JavaScript testing and linting)
- **Composer** (for PHP dependency management)
- **PHPUnit 10.5+** (for PHP testing)

---

## Quick Start

### Development server

```bash
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### File Reference

| File | Purpose |
|---|---|
| `images.php` | Core PHP image-creation experiments using `imagecreate` / `imageline` |
| `sample.php` | Dynamic heading generator — renders text as a PNG via GD |
| `sample2.php` | Merges three PNG images into a composite with text overlay |
| `imageresults.php` | Phone repair visualizer — overlays repair icons on phone images |
| `test-images.php` | Merges two PNGs using `imagecopy` / `imagesavealpha` |
| `src/ImageMerger.php` | Refactored, testable image merging class |
| `picmerge.js` | Browser-side canvas image merger (legacy) |
| `picmerge.module.js` | ES6 module version with error handling |
| `test js.html` | HTML test harness for `picmerge.js` |

---

## Usage Examples

### Server-side: Merge PNG images (new API)

```php
<?php
require 'vendor/autoload.php';

use MergeImages\ImageMerger;

$merger = new ImageMerger();

// Merge three images
$result = $merger->mergeThreeImages(
    'img1.png',
    'img2.png',
    'img3.png',
    600,
    600,
    ['x' => 200, 'y' => 200, 'w' => 100, 'h' => 100]
);

header('Content-Type: image/png');
imagepng($result);
imagedestroy($result);
```

### Server-side: Merge with alpha transparency

```php
<?php
use MergeImages\ImageMerger;

$merger = new ImageMerger();

$result = $merger->mergeTwoImagesWithAlpha(
    'base.png',
    'overlay.png',
    10,
    10
);

imagepng($result, 'merged.png');
imagedestroy($result);
```

### Client-side: Canvas merge (ES6 module)

```javascript
import { mergeImages } from "./picmerge.module.js";

const canvas = document.getElementById("myCanvas");

mergeImages(canvas, "img1.png", "img2.png", {
  img1Width: 328,
  img1Height: 526,
  img2X: 15,
  img2Y: 85,
  img2Width: 300,
  img2Height: 300,
})
  .then((dataUrl) => {
    const img = document.createElement("img");
    img.src = dataUrl;
    document.body.appendChild(img);
  })
  .catch((error) => {
    console.error("Merge failed:", error);
  });
```

---

## Development

### Install dependencies

```bash
# JavaScript tooling
npm install

# PHP dependencies (PHPUnit)
composer install
```

### Run tests

```bash
# All tests
npm run test:all

# JavaScript tests only
npm test
npm run test:coverage

# PHP tests only (requires PHP + Composer)
npm run test:php
composer test
vendor/bin/phpunit
```

### Lint JavaScript

```bash
npm run lint           # check for issues
npm run lint:fix       # auto-fix where possible
```

### Check formatting

```bash
npm run format:check   # check with Prettier
npm run format         # apply Prettier formatting
```

### Type checking

```bash
npm run type-check     # TypeScript type checking for JavaScript files
```

The project uses TypeScript's type checker to validate JavaScript code via JSDoc comments. Type definitions are in `tsconfig.json`.

### PHP syntax check

```bash
find . -name "*.php" -not -path "./.git/*" -not -path "./vendor/*" -exec php -l {} \;
```

### PHP CodeSniffer (requires `phpcs`)

```bash
composer global require squizlabs/php_codesniffer
phpcs --standard=phpcs.xml.dist
```

---

## Testing

The project has comprehensive test coverage:

### JavaScript Tests (Vitest)
- ✅ Canvas element validation
- ✅ Image merging with default/custom options
- ✅ Image load error handling
- ✅ Dimension validation

### PHP Tests (PHPUnit)
- ✅ Hex to RGB color conversion
- ✅ Two-image merging with alpha transparency
- ✅ Three-image composite merging
- ✅ Image path and dimension validation
- ✅ Error handling for invalid inputs

See [`tests/README.md`](tests/README.md) for detailed testing documentation.

---

## CI/CD

GitHub Actions runs automatically on every push and pull request:

- **JavaScript Tests** — Vitest with coverage reports
- **JavaScript Lint** — ESLint + Prettier
- **TypeScript Type Check** — JSDoc-based type checking with TypeScript compiler
- **PHP Tests** — PHPUnit on PHP 8.1, 8.2, 8.3
- **PHP Syntax Check** — `php -l` across multiple versions
- **PHP CodeSniffer** — PSR-12 style check
- **Security Audit** — `npm audit`

See [`.github/workflows/ci.yml`](.github/workflows/ci.yml) for the full pipeline.

---

## Known Issues / Tech Debt

- External image URLs in `imageresults.php` may be broken (CDN links from ~2017)
- `picmerge.js` uses `document.write` which is deprecated — prefer `document.createElement`
- Hard-coded file paths in `sample2.php` (`/gw/media/uploads/processed/`) need environment configuration
- No input sanitization on `$_GET['text']` beyond `magic_quotes_gpc` (deprecated in PHP 7.4+)

---

## License

No license specified. All rights reserved by the repository owner.
