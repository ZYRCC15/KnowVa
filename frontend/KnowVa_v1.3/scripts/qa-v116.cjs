const fs = require('node:fs');
const assert = require('node:assert/strict');
const app = fs.readFileSync('src/App.jsx', 'utf8');
const css = fs.readFileSync('src/styles.css', 'utf8');
const checks = [
  ['Admin validation heading is suppressed', app.includes("!(session.role==='admin'&&route==='validation')")],
  ['Validator controls stay present', app.includes('Run Readiness Check')],
  ['Portal selection stays present', app.includes('Choose Your KnowVa Workspace')],
  ['Portal contains three roles', ['STUDENT PORTAL', 'FACULTY PORTAL', 'ADMIN PORTAL'].every(x=>app.includes(x))],
  ['Footer Option 1 stays present', app.includes('POWERED BY KNOWVA')&&app.includes('Centralized Research Publication Management Platform')],
  ['Filter wrappers styled transparent', css.includes('.page-area .filter-box,')&&css.includes('background: transparent;')],
  ['Research status filter remains', app.includes('research-filter-combined')],
  ['Admin filters remain', app.includes('admin-research-filters')],
  ['Portal compact layout is present', css.includes('.portal-page > .portal-center')&&css.includes('.portal-center > .portal-cards')],
  ['Desktop portal cards retained', css.includes('grid-template-columns: repeat(3, minmax(0, 255px))')],
  ['Responsive portal behavior retained', css.includes('@media (max-width: 620px)')]
];
for (const [name, pass] of checks) { assert.ok(pass, name); console.log('PASS', name); }
console.log(`${checks.length} v1.16 source checks passed`);
