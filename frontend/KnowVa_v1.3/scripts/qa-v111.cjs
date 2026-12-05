const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();

const cases = [
  ['Header contains a subtitle directly beneath the title', has(app, 'className="workspace-subtitle"') && has(css, '.workspace-heading{display:flex;flex-direction:column')],
  ['Student, Faculty, Admin all share the same header component', has(app, '<Shell ctx={ctx}') && has(app, 'workspaceSubtitles={')],
  ['Admin dashboard subtitle remains present', has(app, 'Manage user accounts, research screening, reviewer access, and university records.')],
  ['Settings actions stay right aligned', has(css, '.page-area .page-intro > .inline-actions,') && has(css, 'justify-content:flex-end;')],
  ['Page-specific primary buttons align under bell', has(css, '.page-area .page-intro > .btn,') && has(css, 'margin-left:auto;')],
  ['Duplicate page titles suppressed', has(css, '.page-area .page-intro > h1,')],
  ['Validation Desk has no Admin back arrow', has(app, "!(session.role==='admin' && route==='validation')")],
  ['Admin research filters share one container', has(app, 'className="filter-bar admin-research-filters"')],
  ['Research type filter is included', has(app, 'aria-label="Research type"')],
  ['Department and stage filters are included', has(app, 'aria-label="Department"') && has(app, 'aria-label="Stage"')],
  ['Research status filter is included', has(app, 'aria-label="Status"')],
  ['Desktop filters use one grid row', has(css, 'grid-template-columns:repeat(4,minmax(0,1fr))')],
  ['Mobile filter layout remains responsive', has(css, '.admin-research-filters{grid-template-columns:repeat(2,minmax(0,1fr))')],
  ['Published/Completed research remains locked for editing', has(app, 'isFinalRecord(p)') && has(app, 'readOnly={readonly}')],
  ['Existing sidebar scrolling remains functional', has(css, '.sidebar nav{flex:1 1 auto;min-height:0;overflow-y:auto')],
];

let failures = 0;
for (const [name, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failures++;
}
if (failures) {
  console.error(`${failures}/${cases.length} tests failed`);
  process.exit(1);
}
console.log(`${cases.length}/${cases.length} KnowVa v1.11 source checks passed`);
