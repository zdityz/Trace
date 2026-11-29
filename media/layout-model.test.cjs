const test = require('node:test');
const assert = require('node:assert/strict');
const layout = require('./layout-model.js');

test('layout normalization supplies stable defaults', () => {
  assert.deepEqual(layout.normalizeLayout(), layout.DEFAULT_LAYOUT);
  assert.deepEqual(layout.normalizeLayout({}), layout.DEFAULT_LAYOUT);
});

test('layout normalization clamps persisted values to safe pane limits', () => {
  assert.deepEqual(layout.normalizeLayout({
    sourcePaneWidth: 1000,
    sourcePaneHeight: -10,
    visualizationPaneHeight: 90,
    consoleHeight: 9999,
  }), {
    sourcePaneWidth: 68,
    sourcePaneHeight: 25,
    visualizationPaneHeight: 72,
    consoleHeight: 320,
  });
});

test('setPaneSize clamps all user-driven sizes', () => {
  let next = layout.setPaneSize(layout.DEFAULT_LAYOUT, 'sourcePaneWidth', 15);
  assert.equal(next.sourcePaneWidth, 28);
  next = layout.setPaneSize(next, 'consoleHeight', 400);
  assert.equal(next.consoleHeight, 320);
});

test('keyboard adjustments respect limits and direction', () => {
  const next = layout.adjustPane(layout.DEFAULT_LAYOUT, 'visualizationPaneHeight', 1, 10);
  assert.equal(next.visualizationPaneHeight, 65);
  const minimum = layout.adjustPane(next, 'visualizationPaneHeight', -1, 1000);
  assert.equal(minimum.visualizationPaneHeight, 25);
});

test('unknown pane keys do not mutate layout', () => {
  assert.deepEqual(layout.setPaneSize(layout.DEFAULT_LAYOUT, 'missing', 100), layout.DEFAULT_LAYOUT);
  assert.deepEqual(layout.adjustPane(layout.DEFAULT_LAYOUT, 'missing', 1, 10), layout.DEFAULT_LAYOUT);
});

test('resetLayout returns a fresh default layout', () => {
  const first = layout.resetLayout();
  first.sourcePaneWidth = 65;
  assert.equal(layout.resetLayout().sourcePaneWidth, layout.DEFAULT_LAYOUT.sourcePaneWidth);
});


test('editor toolbar command uses the native play product icon', () => {
  const manifest = require('../package.json');
  const command = manifest.contributes.commands.find((item) => item.command === 'trace.runCurrentFile');
  assert.equal(command.icon, '$(play)');
  assert.ok(manifest.contributes.menus['editor/title'].some((item) => item.command === 'trace.runCurrentFile'));
});

test('webview no longer renders explanatory timing and history helper copy', () => {
  const fs = require('node:fs');
  const main = fs.readFileSync(require('node:path').join(__dirname, 'main.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, 'main.css'), 'utf8');
  assert.doesNotMatch(main, /Snapshot taken before the highlighted line executes/);
  assert.doesNotMatch(main, /Each row is a recorded execution event/);
  assert.doesNotMatch(css, /\.state-timing-note|\.history-note/);
});

test('webview layout model is included before the main application script', () => {
  const fs = require('node:fs');
  const extension = fs.readFileSync(require('node:path').join(__dirname, '..', 'extension', 'src', 'extension.ts'), 'utf8');
  assert.match(extension, /media', 'layout-model\.js'/);
  assert.match(extension, /src="\$\{layoutModelUri\}"[\s\S]*src="\$\{scriptUri\}"/);
  assert.match(extension, /globalState\.update\('trace\.layout'/);
  assert.match(extension, /globalState\.get\('trace\.layout'\)/);
});
