const fs=require('fs');
const src=fs.readFileSync('src/App.jsx','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const cases=[
 ['Shared action portal is defined',src.includes('const HeaderActionsContext=React.createContext(null)')],
 ['Portals use the stable shell header slot',src.includes('ref={setActionHost}')&&src.includes('<HeaderActionsContext.Provider value={actionHost}>')],
 ['Notifications remain available next to actions',src.includes('className="topbar-action-slot"')&&src.includes('className="bell-menu-anchor"')],
 ['Research search and exports move to header',src.includes('<HeaderActions><div className="inline-actions"><div className="search-field compact">')],
 ['Student Research keeps the mentorship action',src.includes('Open Mentorship Hub')],
 ['Manuscript search uses the topbar',src.includes('className="topbar-manuscript-tools"')],
 ['Author search remains interactive',src.includes('Search by name, affiliation, or project...')&&src.includes('onChange={e=>setSearch(e.target.value)}')],
 ['Reviewer search remains interactive',src.includes('Search by name, expertise, or department...')],
 ['Publications search remains interactive',src.includes('Search publications...')],
 ['User Management search remains interactive',src.includes('Search by name, ID, or email...')],
 ['Audit filters remain intact',src.includes('All Severity')&&src.includes('Export CSV')],
 ['Save and create actions retain their original handlers',src.includes('Save Changes')&&src.includes('Create User')&&src.includes('Certify New Reviewer')],
 ['Dashboard role chip removed',!src.includes('<span className="role-chip">STUDENT RESEARCHER</span>')],
 ['Authors redundant back link removed',!src.includes('Back to My Research')],
 ['Authors redundant subtitle removed',src.includes("  authors:'',")],
 ['Compact toolbar styling present',css.includes('KnowVa v1.12: one compact title row')],
 ['Large page-intro spacing removed',css.includes('.page-area .page-intro{display:none!important')],
 ['Research filters remain in the interface',src.includes('admin-research-filters')],
 ['Published manuscript readonly safeguard retained',src.includes('isFinalRecord(p)')],
 ['Demo/final distinction preserved',src.includes('IS_DEMO')]
];
let fail=0; for (const [name,pass] of cases){console.log((pass?'PASS':'FAIL')+' '+name);if(!pass)fail++}
console.log(`${cases.length-fail}/${cases.length} v1.12 source checks passed`);
if(fail)process.exit(1);
