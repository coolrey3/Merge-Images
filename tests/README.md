# Test Suite

This directory contains the test suite for Merge-Images.

## Overview

The test suite covers:

- **JavaScript** (Vitest + happy-dom): Tests for `picmerge.module.js` canvas merging
- **PHP** (PHPUnit): Tests for `ImageMerger` class image operations

## Running Tests

### All Tests

```bash
npm run test:all
```

### JavaScript Tests Only

```bash
npm test                # Run once
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage report
```

### PHP Tests Only

```bash
npm run test:php        # via npm
composer test           # via composer
vendor/bin/phpunit      # direct
```

## Test Coverage

### JavaScript Tests (`tests/picmerge.test.js`)

- ✅ Canvas element validation
- ✅ Image merging with default options
- ✅ Image merging with custom positioning
- ✅ Image load error handling
- ✅ Data URL generation
- ✅ Dimension validation
- ✅ Image element creation

### PHP Tests (`tests/ImageMergerTest.php`)

- ✅ Hex to RGB color conversion
- ✅ Two-image merging with alpha transparency
- ✅ Three-image composite merging
- ✅ Custom overlay positioning
- ✅ Image path validation
- ✅ Dimension validation
- ✅ Error handling for invalid inputs

## Test Files

```
tests/
├── README.md              # This file
├── picmerge.test.js       # JavaScript/Canvas tests
└── ImageMergerTest.php    # PHP/GD tests
```

## CI Integration

Tests run automatically on every push and PR via GitHub Actions:

- JavaScript tests run on Node.js 20
- PHP tests run on PHP 8.1, 8.2, and 8.3
- Coverage reports are uploaded as artifacts

## Writing New Tests

### JavaScript Tests

```javascript
import { describe, it, expect } from "vitest";
import { myFunction } from "../my-module.js";

describe("myFunction", () => {
  it("should do something", () => {
    expect(myFunction()).toBe(expected);
  });
});
```

### PHP Tests

```php
namespace MergeImages\Tests;

use PHPUnit\Framework\TestCase;

class MyTest extends TestCase
{
    public function testSomething(): void
    {
        $this->assertEquals($expected, $actual);
    }
}
```

## Requirements

### JavaScript

- Node.js 18+
- Vitest
- happy-dom (for DOM simulation)

### PHP

- PHP 8.1+
- PHPUnit 10.5+
- GD extension (for image operations)

## Coverage Goals

- **Minimum**: 60% coverage on critical paths
- **Target**: 80%+ coverage overall
- Focus on edge cases and error handling

## Notes

- JavaScript tests use `happy-dom` for lightweight DOM simulation
- PHP tests create temporary images in `sys_get_temp_dir()`
- All test images are cleaned up automatically
- Coverage reports are generated in the `coverage/` directory (gitignored)
