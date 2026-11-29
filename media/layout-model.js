(() => {
  'use strict';

  const DEFAULT_LAYOUT = Object.freeze({
    sourcePaneWidth: 48,
    sourcePaneHeight: 38,
    visualizationPaneHeight: 55,
    consoleHeight: 132,
  });

  const LIMITS = Object.freeze({
    sourcePaneWidth: [28, 68],
    sourcePaneHeight: [25, 68],
    visualizationPaneHeight: [25, 72],
    consoleHeight: [80, 320],
  });

  function clamp(value, minimum, maximum, fallback) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return fallback;
    return Math.max(minimum, Math.min(maximum, numeric));
  }

  function normalizeLayout(value) {
    const input = value && typeof value === 'object' ? value : {};
    return {
      sourcePaneWidth: clamp(input.sourcePaneWidth, ...LIMITS.sourcePaneWidth, DEFAULT_LAYOUT.sourcePaneWidth),
      sourcePaneHeight: clamp(input.sourcePaneHeight, ...LIMITS.sourcePaneHeight, DEFAULT_LAYOUT.sourcePaneHeight),
      visualizationPaneHeight: clamp(input.visualizationPaneHeight, ...LIMITS.visualizationPaneHeight, DEFAULT_LAYOUT.visualizationPaneHeight),
      consoleHeight: clamp(input.consoleHeight, ...LIMITS.consoleHeight, DEFAULT_LAYOUT.consoleHeight),
    };
  }

  function setPaneSize(layout, pane, value) {
    const normalized = normalizeLayout(layout);
    if (!Object.prototype.hasOwnProperty.call(LIMITS, pane)) return normalized;
    const [minimum, maximum] = LIMITS[pane];
    normalized[pane] = clamp(value, minimum, maximum, DEFAULT_LAYOUT[pane]);
    return normalized;
  }

  function adjustPane(layout, pane, direction, step) {
    const normalized = normalizeLayout(layout);
    if (!Object.prototype.hasOwnProperty.call(LIMITS, pane)) return normalized;
    const amount = Number.isFinite(Number(step)) ? Number(step) : 2;
    return setPaneSize(normalized, pane, normalized[pane] + Math.sign(direction) * amount);
  }

  function resetLayout() {
    return { ...DEFAULT_LAYOUT };
  }

  const api = Object.freeze({ DEFAULT_LAYOUT, LIMITS, normalizeLayout, setPaneSize, adjustPane, resetLayout });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.TraceLayoutModel = api;
})();
