const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const src = readAllSource();
const css = readCss();

const cases = [
  ['Shared action portal is defined', has(src, 'const HeaderActionsContext=React.createContext(null)')],
  ['Portals use the stable shell header slot', has(src, 'ref={setActionHost}') && has(src, '<HeaderActionsContext.Provider value={actionHost}>')],
  ['Notifications remain available next to actions', has(src, 'className="topbar-action-slot"') && has(src, 'className="bell-menu-anchor"')],
  ['Research search and exports move to header', has(src, '<HeaderActions><div className="inline-actions"><div className="search-field compact">')],
  ['Student Research keeps the mentorship action', has(src, 'Open Mentorship Hub')],
  ['Manuscript search uses the topbar', has(src, 'className="topbar-manuscript-tools"')],
  ['Author search remains interactive', has(src, 'Search by name, affiliation, or project...') && has(src, 'onChange={e=>setSearch(e.target.value)}')],
  ['Reviewer search remains interactive', has(src, 'Search by name, expertise, or department...')],
  ['Publications search remains interactive', has(src, 'Search publications...')],
  ['User Management search remains interactive', has(src, 'Search by name, ID, or email...')],
  ['Audit filters remain intact', has(src, 'All Severity') && has(src, 'Export CSV')],
  ['Save and create actions retain their original handlers', has(src, 'Save Changes') && has(src, 'Create User') && has(src, 'Certify New Reviewer')],
  ['Dashboard role chip removed', !has(src, '<span className="role-chip">STUDENT RESEARCHER</span>')],
  ['Authors redundant back link removed', !has(src, 'Back to My Research')],
  ['Authors redundant subtitle removed', has(src, "authors:'',")],
  ['Compact toolbar styling present', has(css, 'KnowVa v1.12: one compact title row')],
  ['Large page-intro spacing removed', has(css, '.page-area .page-intro{display:none!important')],
  ['Research filters remain in the interface', has(src, 'admin-research-filters')],
  ['Published manuscript readonly safeguard retained', has(src, 'isFinalRecord(p)')],
  ['Demo/final distinction preserved', has(src, 'IS_DEMO')],
];

let fail = 0;
for (const [name, pass] of cases) {
  console.log((pass ? 'PASS' : 'FAIL') + ' ' + name);
  if (!pass) fail++;
}
console.log(`${cases.length - fail}/${cases.length} v1.12 source checks passed`);
if (fail) process.exit(1);
