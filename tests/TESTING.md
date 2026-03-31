# Testing Documentation

## Overview

This project has comprehensive test coverage for all testable JavaScript modules using **Vitest** as the testing framework.

## Test Statistics

- **Total Tests**: 110
- **Test Files**: 4
- **Coverage**: 100% on `picmerge.module.js` (the main module)

## Test Files

### 1. `picmerge.test.js` (11 tests)
Basic unit tests covering:
- Dimension validation (valid/invalid cases)
- Image element creation
- Canvas validation
- Image merging with default options
- Image merging with custom options
- Error handling for image load failures
- Error handling for drawing failures

### 2. `picmerge.enhanced.test.js` (27 tests)
Extended coverage including:
- Edge cases for dimension validation (boundary values, 1x1, 4096x4096)
- Different image formats (PNG, JPEG, WebP)
- Error scenarios (second image failures, drawing errors)
- Partial options (mixing defaults and custom values)
- Negative positions and very large dimensions
- Empty/invalid image sources
- Default option verification

### 3. `picmerge.integration.test.js` (15 tests) **[NEW]**
Real-world integration scenarios:
- YouTube thumbnail with logo overlay
- Social media post with centered overlay
- Phone repair visualization (matching imageresults.php use case)
- Sequential merges on the same canvas
- Data URL sources instead of file paths
- Blob URLs
- Same image source for both images
- Very small overlays (1x1 pixel)
- Overlays positioned outside canvas
- Maximum canvas size (4096x4096)
- Multiple rapid sequential merges
- Error recovery and resilience

### 4. `picmerge.boundary.test.js` (57 tests) **[NEW]**
Comprehensive boundary condition testing:

#### Dimension Validation
- Valid boundaries (1x1, 4096x4096)
- Common display resolutions (HD, Full HD, 4K, Instagram, Stories)
- Float values
- Invalid cases (zero, negative, exceeding maximum)
- Type coercion (null, undefined, NaN, Infinity, strings, booleans, objects, arrays)

#### Image Element Creation
- All image formats (PNG, JPEG, WebP, GIF)
- Dimension extremes (1x1, 8192x8192, zero dimensions)
- Asymmetric dimensions
- Float dimensions (browser rounds to integers)
- Edge cases with data URLs (empty, very long, with charset)
- Relative and absolute URLs
- Blob URLs
- Negative and invalid dimensions
- Type coercion for dimensions
- Common aspect ratios (16:9, 4:3, 1:1, 9:16)

#### Cross-function Integration
- Validating dimensions before creating elements
- Maximum valid dimensions in both functions

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage report
npm run test:coverage

# Run PHP tests
npm run test:php

# Run all tests (JavaScript + PHP)
npm run test:all
```

## Coverage Report

After running `npm run test:coverage`, a detailed HTML report is generated in the `coverage/` directory.

```
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    88.4 |    96.96 |    87.5 |    88.4 |                   
 picmerge.js       |       0 |        0 |       0 |       0 | 1-16              
 picmerge.module.js |     100 |      100 |     100 |     100 |                   
-------------------|---------|----------|---------|---------|-------------------
```

### Why is `picmerge.js` not tested?

`picmerge.js` is legacy browser code that:
- Uses `document.write` (deprecated)
- Relies on global `window` object
- Is designed for inline browser execution, not module testing
- Has been superseded by `picmerge.module.js`

The refactored `picmerge.module.js` is fully testable and has **100% coverage**.

## Testing Environment

- **Framework**: [Vitest](https://vitest.dev/) v1.6.1
- **Environment**: [happy-dom](https://github.com/capricorn86/happy-dom) (lightweight DOM simulation)
- **Coverage Provider**: v8
- **Mocking**: Vitest's built-in mocking capabilities

## Testing Strategy

### 1. Unit Tests
Each function is tested in isolation:
- `validateDimensions()` - Ensures canvas dimensions are valid
- `createImageElement()` - Verifies image element creation
- `mergeImages()` - Tests the main image merging logic

### 2. Integration Tests
Real-world workflows that combine multiple operations:
- Creating thumbnails with overlays
- Watermarking images
- Phone repair visualizations
- Sequential operations on the same canvas

### 3. Boundary Tests
Edge cases and extreme inputs:
- Minimum and maximum values
- Type coercion scenarios
- Invalid inputs
- Browser-specific behavior differences

### 4. Error Handling Tests
Ensures proper error messages and recovery:
- Invalid canvas elements
- Image load failures
- Drawing errors
- Missing or malformed inputs

## Image Mocking

Since we're testing in a Node.js environment without real image loading, we mock the `Image` class:

```javascript
global.Image = class MockImage {
  constructor() {
    this._onload = null;
    this._onerror = null;
  }
  
  set src(value) {
    this._src = value;
    setTimeout(() => {
      if (this._onload) this._onload();
    }, 0);
  }
};
```

This allows us to test:
- Successful image loads
- Image load failures
- Async behavior
- Error callbacks

## CI/CD Integration

Tests run automatically on every push and pull request via GitHub Actions:

```yaml
- name: JavaScript Tests
  run: npm test
  
- name: JavaScript Coverage
  run: npm run test:coverage
```

See [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) for the full CI pipeline.

## Adding New Tests

When adding new functionality:

1. Add unit tests in `picmerge.test.js` or `picmerge.enhanced.test.js`
2. Add integration tests in `picmerge.integration.test.js` for real-world scenarios
3. Add boundary tests in `picmerge.boundary.test.js` for edge cases
4. Run `npm run test:coverage` to ensure coverage remains at 100%
5. Document any new testing patterns in this file

## Known Limitations

### happy-dom vs Real Browser Behavior

Some tests account for differences between happy-dom (our test environment) and real browsers:

- **Dimension coercion**: happy-dom may preserve float values where browsers round to integers
- **Invalid dimensions**: happy-dom may allow NaN, null, or undefined where browsers handle them differently
- **Type coercion**: JavaScript's type coercion in comparisons can produce unexpected results

These tests are documented with comments explaining the behavior and why we test it that way.

## PHP Tests

PHP tests are located in `ImageMergerTest.php` and use PHPUnit. They test:
- Hex to RGB conversion
- Two-image merging with alpha transparency
- Three-image composite merging
- Image path and dimension validation

See [`tests/ImageMergerTest.php`](./ImageMergerTest.php) for details.

## Future Improvements

Potential enhancements to the test suite:

1. **Visual regression testing** - Compare actual image outputs
2. **Performance benchmarks** - Track merge operation speed
3. **Browser compatibility tests** - Test in real browsers (Playwright/Puppeteer)
4. **Snapshot testing** - Verify data URL outputs
5. **Memory leak detection** - Ensure proper cleanup in long-running scenarios

## Troubleshooting

### Tests fail with "toDataURL is not a function"

Ensure happy-dom is installed and configured in `vitest.config.js`:

```javascript
export default defineConfig({
  test: {
    environment: "happy-dom",
  },
});
```

### Coverage report not generating

Install the coverage provider:

```bash
npm install -D @vitest/coverage-v8
```

### "Cannot find module" errors

Run `npm install` to ensure all dependencies are installed.

---

**Last Updated**: March 31, 2026  
**Total Tests**: 110  
**Coverage**: 100% on main module
