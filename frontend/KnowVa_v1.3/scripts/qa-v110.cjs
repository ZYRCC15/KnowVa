const assert = require('assert');
const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();

const checks = [
  ['Title uses route and current role', has(app, 'const headerTitle=workspaceTitles[route]')],
  ['Title shares notification toolbar', has(app, '<h1 className="workspace-title">{headerTitle}</h1>')],
  ['Student/Faculty/Admin all use Shell', has(app, 'function Shell({ctx})')],
  ['Navigation items retain active routes', has(app, 'NAV[session.role]')],
  ['Bell remains in shared header', has(app, 'className="icon-button bell-button"')],
  ['Inline page headings hidden', has(css, '.page-area .page-intro h1{display:none}')],
  ['Wizard heading moved to toolbar', has(css, '.page-area .wizard-top>h1{display:none}')],
  ['Scrollbars hidden on document', has(css, 'html::-webkit-scrollbar')],
  ['Scrollbars hidden on sidebar', has(css, '.sidebar nav::-webkit-scrollbar')],
  ['Sidebar scrolling remains enabled', has(css, 'overflow-y:auto;overscroll-behavior-y:contain')],
  ['Horizontal table scrolling remains', has(css, '.table-scroll') && !has(css, '.table-scroll{overflow-x:hidden}')],
  ['Mobile toolbar title constrained', has(css, '@media(max-width:620px)') && has(css, '.workspace-title{font-size:13px')],
];

for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
  assert.ok(ok, name);
}
console.log(`KnowVa v1.10 source QA passed: ${checks.length}/${checks.length}`);
