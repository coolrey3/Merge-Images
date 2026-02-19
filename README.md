# Merge-Images

A PHP/JavaScript toolkit for merging and overlaying images on the server side and in the browser.

[![CI](https://github.com/coolrey3/Merge-Images/actions/workflows/ci.yml/badge.svg)](https://github.com/coolrey3/Merge-Images/actions/workflows/ci.yml)

---

## Overview

Merge-Images provides two approaches to combining images:

| Approach | Files | Description |
|---|---|---|
| **Server-side (PHP)** | `images.php`, `sample.php`, `sample2.php`, `imageresults.php` | Uses GD library to composite images and generate PNG output |
| **Client-side (JS)** | `picmerge.js`, `test js.html` | Uses the HTML5 Canvas API to draw and export merged images |

The `imageresults.php` file demonstrates a real-world use case: overlaying a device + repair-type icon on top of a phone image for a mobile repair business.

---

## Requirements

### Server-side
- **PHP 7.4+** (PHP 8.x recommended)
- **GD extension** enabled (`php -m | grep gd`)
- A TrueType font file (`arial.ttf`) in the project root for text-overlay features

### Client-side
- Any modern browser with Canvas API support (Chrome, Firefox, Safari, Edge)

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
| `picmerge.js` | Browser-side canvas image merger |
| `test js.html` | HTML test harness for `picmerge.js` |

---

## Usage Examples

### Server-side: Merge PNG images

```php
<?php
// Combine img1.png + img2.png + img3.png into a 600×600 composite
createimageinstantly();
```

See `sample2.php` for the full implementation with text overlay.

### Client-side: Canvas merge

```html
<canvas id="myCanvas" width="328" height="526"></canvas>
<script src="picmerge.js"></script>
```

`picmerge.js` draws `1.png` as the background and composites `2.png` on top, then exports the result as a PNG data URL.

---

## Development

### Install JS tooling

```bash
npm install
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

### PHP syntax check

```bash
find . -name "*.php" -not -path "./.git/*" -exec php -l {} \;
```

### PHP CodeSniffer (requires `phpcs`)

```bash
composer global require squizlabs/php_codesniffer
phpcs --standard=phpcs.xml.dist
```

---

## CI/CD

GitHub Actions runs automatically on every push and pull request:

- **JavaScript Lint** — ESLint + Prettier
- **PHP Syntax Check** — `php -l` across PHP 8.1 / 8.2 / 8.3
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
