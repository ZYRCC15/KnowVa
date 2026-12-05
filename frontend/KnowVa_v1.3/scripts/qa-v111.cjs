const fs = require('fs');
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'src', 'App.jsx'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const cases = [
 ['Header contains a subtitle directly beneath the title', app.includes('className="workspace-subtitle"') && css.includes('.workspace-heading{display:flex;flex-direction:column')],
 ['Student, Faculty, Admin all share the same header component', app.includes('<Shell ctx={ctx}') && app.includes('workspaceSubtitles={')],
 ['Admin dashboard subtitle remains present', app.includes('Manage user accounts, research screening, reviewer access, and university records.')],
 ['Settings actions stay right aligned', css.includes('.page-area .page-intro > .inline-actions,') && css.includes('justify-content:flex-end;')],
 ['Page-specific primary buttons align under bell', css.includes('.page-area .page-intro > .btn,') && css.includes('margin-left:auto;')],
 ['Duplicate page titles suppressed', css.includes('.page-area .page-intro > h1,')],
 ['Validation Desk has no Admin back arrow', app.includes("!(session.role==='admin' && route==='validation')")],
 ['Admin research filters share one container', app.includes('className="filter-bar admin-research-filters"')],
 ['Research type filter is included', app.includes('aria-label="Research type"')],
 ['Department and stage filters are included', app.includes('aria-label="Department"') && app.includes('aria-label="Stage"')],
 ['Research status filter is included', app.includes('aria-label="Status"')],
 ['Desktop filters use one grid row', css.includes('grid-template-columns:repeat(4,minmax(0,1fr))')],
 ['Mobile filter layout remains responsive', css.includes('.admin-research-filters{grid-template-columns:repeat(2,minmax(0,1fr))')],
 ['Published/Completed research remains locked for editing', app.includes('isFinalRecord(p)') && app.includes('readOnly={readonly}')],
 ['Existing sidebar scrolling remains functional', css.includes('.sidebar nav{flex:1 1 auto;min-height:0;overflow-y:auto')]
];
let failures=0;
for (const [name, ok] of cases){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok) failures++;}
if(failures){console.error(`${failures}/${cases.length} tests failed`);process.exit(1)}
console.log(`${cases.length}/${cases.length} KnowVa v1.11 source checks passed`);
