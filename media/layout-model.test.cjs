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
  assert.match(command.title, /Run or Reopen/);
  assert.ok(manifest.contributes.commands.some((item) => item.command === 'trace.runFreshCurrentFile'));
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


test('webview vertical layout uses explicit grid rows so the workspace fills available height', () => {
  const fs = require('node:fs');
  const css = fs.readFileSync(require('node:path').join(__dirname, 'main.css'), 'utf8');
  assert.match(css, /\.app\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /grid-template-rows:\s*auto\s+minmax\(0,\s*1fr\)\s+8px\s+minmax\(80px,\s*var\(--console-height,\s*132px\)\)\s+auto/s);
  assert.match(css, /\.workspace\s*\{[^}]*grid-row:\s*2/s);
  assert.match(css, /\.splitter-console\s*\{[^}]*grid-row:\s*3/s);
  assert.match(css, /\.output-panel\s*\{[^}]*grid-row:\s*4/s);
  assert.match(css, /\.timeline-panel\s*\{[^}]*grid-row:\s*5/s);
});

test('last trace can be reopened after the webview is closed', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const manifest = require('../package.json');
  const extension = fs.readFileSync(path.join(__dirname, '..', 'extension', 'src', 'extension.ts'), 'utf8');
  assert.ok(manifest.contributes.commands.some((item) => item.command === 'trace.reopenLastTrace'));
  assert.match(extension, /workspaceState\.update\('trace\.lastTracePath', tracePath\)/);
  assert.match(extension, /workspaceState\.get<string>\('trace\.lastTracePath'\)/);
  assert.match(extension, /registerCommand\('trace\.reopenLastTrace'/);
  assert.match(extension, /if \(!editor\) \{[\s\S]*?reopenLastTrace\(context\)/);
});


test('responsive workspace reflows below 900px and uses the vertical source splitter', () => {
  const fs = require('node:fs');
  const css = fs.readFileSync(require('node:path').join(__dirname, 'main.css'), 'utf8');
  const main = fs.readFileSync(require('node:path').join(__dirname, 'main.js'), 'utf8');
  const responsiveAt = css.lastIndexOf('@media (max-width: 900px)');
  assert.ok(responsiveAt >= 0, 'final responsive rule should exist');
  const responsiveCss = css.slice(responsiveAt);
  assert.match(responsiveCss, /\.workspace\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)[^}]*grid-template-rows:/s);
  assert.match(responsiveCss, /\.splitter-source\s*\{[^}]*grid-column:\s*1;\s*grid-row:\s*2;\s*cursor:\s*row-resize/s);
  assert.match(responsiveCss, /\.right-column\s*\{[^}]*grid-column:\s*1;\s*grid-row:\s*3/s);
  assert.match(main, /matchMedia\('\(max-width: 900px\)'\)/);
  assert.doesNotMatch(responsiveCss, /grid-template-columns:\s*minmax\(180px,[^}]*8px[^}]*minmax\(180px/s);
});

test('history virtual scrolling preserves horizontal and vertical offsets', () => {
  const fs = require('node:fs');
  const main = fs.readFileSync(require('node:path').join(__dirname, 'main.js'), 'utf8');
  assert.match(main, /const preservedScrollLeft = scroll\.scrollLeft/);
  assert.match(main, /scroll\.scrollLeft = preservedScrollLeft/);
  assert.match(main, /scroll\.scrollTop = preservedScrollTop/);
  assert.match(main, /history-cols/);
  const css = fs.readFileSync(require('node:path').join(__dirname, 'main.css'), 'utf8');
  assert.match(css, /\.history-scroll\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.history-table\s*\{[^}]*table-layout:\s*fixed/s);
});
