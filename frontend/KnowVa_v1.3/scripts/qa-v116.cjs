const assert = require('assert');
const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();

const checks = [
  ['Admin validation heading is suppressed', has(app, "!(session.role==='admin'&&route==='validation')")],
  ['Validator controls stay present', has(app, 'Run Readiness Check')],
  ['Portal selection stays present', has(app, 'Choose Your KnowVa Workspace')],
  ['Portal contains three roles', ['STUDENT PORTAL', 'FACULTY PORTAL', 'ADMIN PORTAL'].every(x => has(app, x))],
  ['Footer Option 1 stays present', has(app, 'POWERED BY KNOWVA') && has(app, 'Centralized Research Publication Management Platform')],
  ['Filter wrappers styled transparent', has(css, '.page-area .filter-box,') && has(css, 'background: transparent;')],
  ['Research status filter remains', has(app, 'research-filter-combined')],
  ['Admin filters remain', has(app, 'admin-research-filters')],
  ['Portal compact layout is present', has(css, '.portal-page > .portal-center') && has(css, '.portal-center > .portal-cards')],
  ['Desktop portal cards retained', has(css, 'grid-template-columns: repeat(3, minmax(0, 255px))')],
  ['Responsive portal behavior retained', has(css, '@media (max-width: 620px)')],
];

for (const [name, pass] of checks) {
  assert.ok(pass, name);
  console.log('PASS', name);
}
console.log(`${checks.length} v1.16 source checks passed`);
