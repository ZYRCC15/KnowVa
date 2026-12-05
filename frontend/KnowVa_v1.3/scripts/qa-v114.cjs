const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const jsx = readAllSource();
const css = readCss();

const checks = [
  ['Audit filter is a standalone compact selector', has(jsx, 'className="filter-box filter-box--compact" aria-label="Audit severity filter"')],
  ['Severity still changes the audit list', has(jsx, "severity==='All Severity'||x.severity===severity")],
  ['Publication filter is a standalone compact selector', has(jsx, 'className="filter-box filter-box--compact" aria-label="Publication status filter"')],
  ['Publication filter still changes displayed records', has(jsx, "status==='All'||p.status===status")],
  ['Compact filter container has no full-width card', has(css, '.page-area .filter-box.filter-box--compact{') && has(css, 'width:max-content;')],
  ['Compact selector retains a visible focusable input', has(css, '.page-area .filter-box.filter-box--compact select{')],
  ['Header vertical padding increased', has(css, 'min-height:66px;') && has(css, 'padding:13px 22px 11px;')],
  ['Content top padding increased', has(css, 'padding-top:15px;')],
  ['Small screens have their own spacing', has(css, '@media (max-width:620px){')],
  ['Existing search and export controls preserved', has(jsx, 'Export CSV') && has(jsx, 'Search publications...')],
  ['Read-only finished manuscripts maintained', has(jsx, 'isFinalRecord(p)')],
  ['Role-based paths maintained', has(jsx, 'const NAV={')],
];

let failed = 0;
for (const [name, pass] of checks) {
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  if (!pass) failed++;
}
console.log(`${checks.length - failed}/${checks.length} v1.14 source checks passed`);
if (failed) process.exit(1);
