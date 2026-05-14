/**
 * lighthouserc.js
 * ============================================================
 * Lighthouse CI Configuration File
 * Documentation: https://github.com/GoogleChrome/lighthouse-ci
 *
 * This file defines:
 *   1. Which URLs to audit
 *   2. Collection settings (how to run Chrome)
 *   3. Upload/storage settings for reports
 *   4. ASSERTIONS — the "pass/fail" rules (core of our test automation)
 *
 * Run locally:  npx lhci autorun
 * Run in CI:    See .github/workflows/lighthouse.yml
 * ============================================================
 */

module.exports = {

  // ─── CI SETTINGS ──────────────────────────────────────────
  ci: {

    // ─── COLLECTION: How to run the audits ──────────────────
    collect: {
      // Number of Lighthouse runs per URL (results are averaged)
      // 3 runs reduces measurement variance from background processes
      numberOfRuns: 3,

      // ✅ URLs to audit — relative to staticDistDir server root
      url: [
        'http://localhost:8080/',             // Homepage
        'http://localhost:8080/good-version/' // Optimized version (optional second target)
      ],

      // ✅ Headless Chrome settings for CI environment
      settings: {
        // Chrome flags passed to the browser during audit
        chromeFlags: [
          '--headless',           // No GUI — essential for CI runners
          '--no-sandbox',         // Required inside Docker/GitHub Actions containers
          '--disable-gpu',        // Disable GPU acceleration in headless mode
          '--disable-dev-shm-usage', // Prevents /dev/shm out-of-memory in containers
        ],

        // Emulate mobile throttling (Lighthouse default: Moto G4 3G)
        // Use 'desktop' for a desktop audit profile
        preset: 'desktop',  // Options: 'perf', 'desktop', 'experimental'

        // Network throttling simulation:
        // Set to 'devtools' to use actual Chrome DevTools throttling
        throttlingMethod: 'simulate',

        // Specific throttling values (simulated):
        throttling: {
          rttMs: 40,                       // Round-trip time: 40ms (broadband)
          throughputKbps: 10240,           // Download: 10 Mbps
          uploadThroughputKbps: 10240,     // Upload: 10 Mbps
          cpuSlowdownMultiplier: 1,        // No CPU slowdown (desktop profile)
          requestLatencyMs: 0,
          downloadThroughputKbps: 10240
        },

        // Screen emulation (desktop)
        screenEmulation: {
          mobile: false,
          width: 1350,
          height: 940,
          deviceScaleFactor: 1,
          disabled: false
        },

        // Only run specific auditing categories
        onlyCategories: [
          'performance',
          'accessibility',
          'best-practices',
          'seo'
        ],

        // Skip time-sensitive audits that are irrelevant in CI
        skipAudits: [
          'uses-http2',       // CI servers often don't run HTTP/2
          'redirects-http',   // Not applicable in local server context
        ]
      }
    },

    // ─── UPLOAD: Where to store reports ─────────────────────
    upload: {
      // 'filesystem' stores HTML/JSON reports to a local directory
      // Alternative: 'lhci' uses a dedicated LHCI server
      // Alternative: 'temporary-public-storage' for quick sharing
      target: 'filesystem',
      outputDir: './lighthouse-reports',

      // Report file formats to generate
      // 'html' = human-readable visual report
      // 'json' = machine-readable for programmatic analysis
      // 'csv'  = for spreadsheet import
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%-report.%%EXTENSION%%',
    },

    // ─── ASSERTIONS: The Heart of Test Automation ───────────
    // ============================================================
    //   This section defines PASS/FAIL conditions for your tests.
    //   Lighthouse CI will exit with a non-zero code (failing the
    //   CI pipeline) if any assertion is not met.
    //
    //   Assertion levels:
    //     'error'   → marks audit as FAILED (blocks merge/deploy)
    //     'warn'    → logs a warning (does not fail the pipeline)
    //     'off'     → assertion disabled
    //
    //   Numeric assertions:
    //     minScore: 0–1 (e.g., 0.9 = 90/100)
    //
    //   Audit-level assertions (specific checks):
    //     [auditId]: ['level', { comparator: 'value' }]
    //     comparators: <=, >=, <, >, ===
    // ============================================================
    assert: {

      // ── SCORE-LEVEL ASSERTIONS ────────────────────────────
      // Fail the pipeline if category scores fall below thresholds
      assertions: {

        // 🔴 PERFORMANCE: Must score ≥ 80
        // Failing score triggers a pipeline error
        'categories:performance': ['error', { minScore: 0.80 }],

        // 🔴 ACCESSIBILITY: Must score ≥ 90
        // High threshold — accessibility is non-negotiable
        'categories:accessibility': ['error', { minScore: 0.90 }],

        // 🟡 BEST PRACTICES: Warn if below 85 (doesn't fail pipeline)
        'categories:best-practices': ['warn', { minScore: 0.85 }],

        // 🔴 SEO: Must score ≥ 80
        'categories:seo': ['error', { minScore: 0.80 }],

        // ── AUDIT-LEVEL ASSERTIONS ────────────────────────────
        // Fine-grained rules for specific Lighthouse audits

        // ── PERFORMANCE AUDITS ──

        // Largest Contentful Paint: must be under 2500ms (Good threshold per Google)
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],

        // Total Blocking Time: must be under 300ms
        // (This catches render-blocking scripts like in our bad-version)
        'total-blocking-time': ['error', { maxNumericValue: 300 }],

        // Cumulative Layout Shift: must be under 0.1 (Google's "Good" threshold)
        // (This catches missing width/height on images)
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],

        // First Contentful Paint: warn if over 1800ms
        'first-contentful-paint': ['warn', { maxNumericValue: 1800 }],

        // Speed Index: warn if over 3400ms
        'speed-index': ['warn', { maxNumericValue: 3400 }],

        // Images should be in next-gen formats (WebP/AVIF)
        'uses-webp-images': ['warn', {}],

        // Images should be appropriately sized (not 4K images at 400px display)
        'uses-responsive-images': ['error', {}],

        // Eliminate render-blocking resources
        'render-blocking-resources': ['error', {}],

        // ── ACCESSIBILITY AUDITS ──

        // All images must have alt text
        'image-alt': ['error', {}],

        // Color contrast must meet WCAG AA (4.5:1 for normal text)
        'color-contrast': ['error', {}],

        // Document must have a <title>
        'document-title': ['error', {}],

        // HTML must have lang attribute
        'html-has-lang': ['error', {}],

        // Interactive elements must have accessible names
        'button-name': ['error', {}],

        // Links must have discernible text
        'link-name': ['error', {}],

        // Headings must be in logical order (h1 → h2 → h3)
        'heading-order': ['warn', {}],

        // ── SEO AUDITS ──

        // Meta description must be present
        'meta-description': ['error', {}],

        // Viewport meta tag must be present
        'viewport': ['error', {}],

        // Page must have a valid hreflang (warn only)
        'hreflang': ['warn', {}],

        // ── BEST PRACTICES ──

        // No browser errors in console
        'errors-in-console': ['warn', {}],

        // Images must have explicit width and height
        'unsized-images': ['error', {}],

        // Deprecated APIs should not be used
        'deprecations': ['warn', {}],
      },

      // ── PRESET (optional) ─────────────────────────────────
      // You can extend a built-in preset instead of writing all assertions:
      // preset: 'lighthouse:recommended'  ← strict mode, fails on most audits
      // preset: 'lighthouse:no-pwa'       ← ignores PWA-related assertions
    }
  }
};
