const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const src = readAllSource();
const css = readCss();

const checks = [
  ['Manuscript header count removed', !has(src, 'className="manuscript-search-count"')],
  ['Manuscript search still filters by query', has(src, 'aria-label="Search manuscripts"') && has(src, 'onChange={e=>setQuery(e.target.value)}')],
  ['Unified research filter group', has(src, 'className="research-filter-combined"')],
  ['Research type and status filters are siblings in one container', has(src, '</select></div><div className="tabs filter-tabs" role="group" aria-label="Research status filters">')],
  ['Research status filter remains interactive', has(src, 'onClick={()=>{setFilter(f);setPage(1)}}')],
  ['Author category group right aligned', has(src, 'className="filter-box author-tab-filter"') && has(css, '.page-area .author-tab-filter{')],
  ['Search width expanded', has(css, 'width:clamp(270px,25vw,390px)')],
  ['Smaller header height and gap', has(css, 'min-height:52px;') && has(css, '.main-wrap>.page-area{padding-top:3px;}')],
  ['Horizontal status overflow supported', has(css, '.research-filter-combined .filter-tabs{') && has(css, 'overflow-x:auto;')],
  ['Role-based navigation maintained', has(src, 'const NAV={') && has(src, 'HeaderActionsContext.Provider')],
  ['Published read-only protections retained', has(src, 'isFinalRecord(p)')],
  ['Demo/final mode retained', has(src, 'IS_DEMO')],
];

let fail = 0;
for (const [name, pass] of checks) {
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  if (!pass) fail++;
}
console.log(`${checks.length - fail}/${checks.length} v1.13 source checks passed`);
if (fail) process.exit(1);
