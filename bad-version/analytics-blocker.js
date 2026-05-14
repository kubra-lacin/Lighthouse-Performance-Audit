// ❌ BAD PRACTICE: This script is loaded synchronously in <head>
// It blocks HTML parsing and rendering until this entire file downloads + executes
// In a real scenario, this could be analytics, A/B testing, or tag manager scripts

// Simulates a blocking delay (in real world: large bundle, slow network)
(function() {
  var start = Date.now();
  while (Date.now() - start < 150) {
    // Busy-waiting: blocks main thread for 150ms
    // This directly contributes to Total Blocking Time (TBT)
  }
  console.log('[BAD] Render-blocking script executed. TBT increased.');
})();
