const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../src/App.jsx'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../src/styles.css'), 'utf8');
const checks = [
 ['Portal selection is the initial route',src.includes('<Route path="/" element={<Navigate to="/portal" replace/>}/>')],
 ['Portal header only exposes the clickable logo',src.includes('<header className="portal-header"><Logo dark/></header>')],
 ['Clicking the linked logo opens the Main Website',src.includes("to={dark?'/website':'/app/dashboard'}")],
 ['Sign In card has no Main Website link above it',!src.includes('auth-main-website')],
 ['Student recent progress has no All Projects action',!src.includes('All Projects <ArrowRight')],
 ['Profile link removed from sidebar role menus',!src.includes("['Profile','profile',UserRound]")],
 ['Bottom account summary opens editable profile',src.includes('side-profile-link')&&src.includes("nav('/app/profile')")],
 ['Topbar avatar is no longer rendered',!src.includes('<button className="top-avatar"')],
 ['Author search uses generic prompt',src.includes('Search by name, email, or ID...')&&!src.includes('Search the KnowVa user directory...')],
 ['Invitation contribution role expands within dialog',src.includes('invitation-role-picker')&&src.includes('closest(\'details\').open=false')],
 ['Invitation choices are inside normal document flow',css.includes('.invitation-role-options')&&css.includes('max-height:170px')],
 ['Researcher author page can occupy the full width',src.includes('author-cards-single')&&css.includes('.author-cards-single{grid-template-columns:minmax(0,1fr)!important}')],
 ['Invitation status panel is removed',!src.includes('<Panel title="Invitation Status">')],
 ['Manuscript list no longer has New Manuscript button',!src.includes('New Manuscript</Button>')],
 ['Publication export action is removed',!src.includes('Export Publications')],
 ['Published record lock is preserved',src.includes('const isFinalRecord=')&&src.includes('readOnly={readonly}')],
 ['Validation has no redundant warning or validator jump button',!src.includes('AI and similarity scanning are not connected.')&&!src.includes('Open AI & Similarity Validator')],
 ['Validation summary spacing is tightened',css.includes('.validation-readiness-panel .readiness-summary')],
 ['Review metric cards were removed',!src.includes('stats-grid four compact-stat-grid')],
 ['Publication metric cards were removed',!src.includes('stats-grid three compact-stat-grid')],
 ['Faculty Hub shortcuts were removed',!src.includes('faculty-workspace-links compact-workspace-links')],
 ['Faculty research status is inline with project title',src.includes('faculty-project-row')&&src.includes('{badge(p.status)}')],
 ['Faculty Hub Manage All and Go To Portal were removed',!src.includes('>MANAGE ALL</button>')&&!src.includes('>GO TO PORTAL</button>')],
 ['Faculty My Research redundant top bar is hidden',src.includes('topbar topbar-utility')&&!src.includes('topbar-faculty-research')],
 ['Editor validator buttons use an explicit gap',src.includes('editor-validation-actions')&&css.includes('.editor-validation-actions{display:grid')],
 ['Manuscript navigation helper label is removed',!src.includes('<p>NAVIGATION</p>')],
 ['Student and faculty manuscript lists are scoped to their projects',src.includes("const visible=ctx.projects.filter(p=>ctx.session.role==='admin'||ownsResearch(p,ctx.session))")],
 ['Production and demo modes remain separate',fs.readFileSync(path.join(__dirname,'../src/config.js'),'utf8').includes("VITE_KNOWVA_MODE !== 'production'")],
 ['Role-based authentication still trusts server returned role',src.includes('data.user.role')&&src.includes("'/auth/login'")],
 ['Author invitation still delegates to backend',src.includes("'/invitations'")],
];
let failures=0;
for(const [i,[name,pass]] of checks.entries()){
  console.log(`${String(i+1).padStart(2,'0')} ${pass?'PASS':'FAIL'} ${name}`);
  if(!pass) failures++;
}
console.log(`\n${checks.length-failures}/${checks.length} v1.7 source-level checks passed`);
if(failures)process.exit(1);
