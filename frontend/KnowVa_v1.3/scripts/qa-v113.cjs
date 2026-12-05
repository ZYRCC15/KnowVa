const fs=require('fs');
const src=fs.readFileSync('src/App.jsx','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const checks=[
['Manuscript header count removed',!src.includes('className="manuscript-search-count"')],
['Manuscript search still filters by query',src.includes('aria-label="Search manuscripts"')&&src.includes('onChange={e=>setQuery(e.target.value)}')],
['Unified research filter group',src.includes('className="research-filter-combined"')],
['Research type and status filters are siblings in one container',src.includes('</select></div><div className="tabs filter-tabs" role="group" aria-label="Research status filters">')],
['Research status filter remains interactive',src.includes('onClick={()=>{setFilter(f);setPage(1)}}')],
['Author category group right aligned',src.includes('className="filter-box author-tab-filter"')&&css.includes('.page-area .author-tab-filter{')],
['Search width expanded',css.includes('width:clamp(270px,25vw,390px)')],
['Smaller header height and gap',css.includes('min-height:52px;')&&css.includes('.main-wrap>.page-area{padding-top:3px;}')],
['Horizontal status overflow supported',css.includes('.research-filter-combined .filter-tabs{')&&css.includes('overflow-x:auto;')],
['Role-based navigation maintained',src.includes('const NAV={')&&src.includes('HeaderActionsContext.Provider')],
['Published read-only protections retained',src.includes('isFinalRecord(p)')],
['Demo/final mode retained',src.includes('IS_DEMO')]
];let fail=0;for(const [name,pass] of checks){console.log(`${pass?'PASS':'FAIL'} ${name}`);if(!pass)fail++;}console.log(`${checks.length-fail}/${checks.length} v1.13 source checks passed`);if(fail)process.exit(1);
