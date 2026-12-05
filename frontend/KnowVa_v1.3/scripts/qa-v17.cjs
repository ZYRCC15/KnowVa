const { readAllSource, readCss, readFileRel, has } = require('./_qa-helper.cjs');

const src = readAllSource();
const css = readCss();
const config = readFileRel('config/env.js');

const checks = [
  ['Portal selection is the initial route', has(src, '<Route path="/" element={<Navigate to="/portal" replace/>}/>')],
  ['Portal header only exposes the clickable logo', has(src, '<header className="portal-header"><Logo dark/></header>')],
  ['Clicking the linked logo opens the Main Website', has(src, "to={dark?'/website':'/app/dashboard'}")],
  ['Sign In card has no Main Website link above it', !has(src, 'auth-main-website')],
  ['Student recent progress has no All Projects action', !has(src, 'All Projects <ArrowRight')],
  ['Profile link removed from sidebar role menus', !has(src, "['Profile','profile',UserRound]")],
  ['Bottom account summary opens editable profile', has(src, 'side-profile-link') && has(src, "nav('/app/profile')")],
  ['Topbar avatar is no longer rendered', !has(src, '<button className="top-avatar"')],
  ['Author search uses generic prompt', has(src, 'Search by name, email, or ID...') && !has(src, 'Search the KnowVa user directory...')],
  ['Invitation contribution role expands within dialog', has(src, 'invitation-role-picker') && has(src, "closest('details').open=false")],
  ['Invitation choices are inside normal document flow', has(css, '.invitation-role-options') && has(css, 'max-height:170px')],
  ['Researcher author page can occupy the full width', has(src, 'author-cards-single') && has(css, '.author-cards-single{grid-template-columns:minmax(0,1fr)!important}')],
  ['Invitation status panel is removed', !has(src, '<Panel title="Invitation Status">')],
  ['Manuscript list no longer has New Manuscript button', !has(src, 'New Manuscript</Button>')],
  ['Publication export action is removed', !has(src, 'Export Publications')],
  ['Published record lock is preserved', has(src, 'const isFinalRecord=') && has(src, 'readOnly={readonly}')],
  ['Validation has no redundant warning or validator jump button', !has(src, 'AI and similarity scanning are not connected.') && !has(src, 'Open AI & Similarity Validator')],
  ['Validation summary spacing is tightened', has(css, '.validation-readiness-panel .readiness-summary')],
  ['Review metric cards were removed', !has(src, 'stats-grid four compact-stat-grid')],
  ['Publication metric cards were removed', !has(src, 'stats-grid three compact-stat-grid')],
  ['Faculty Hub shortcuts were removed', !has(src, 'faculty-workspace-links compact-workspace-links')],
  ['Faculty research status is inline with project title', has(src, 'faculty-project-row') && has(src, '{badge(p.status)}')],
  ['Faculty Hub Manage All and Go To Portal were removed', !has(src, '>MANAGE ALL</button>') && !has(src, '>GO TO PORTAL</button>')],
  ['Faculty My Research redundant top bar is hidden', has(src, 'topbar topbar-utility') && !has(src, 'topbar-faculty-research')],
  ['Editor validator buttons use an explicit gap', has(src, 'editor-validation-actions') && has(css, '.editor-validation-actions{display:grid')],
  ['Manuscript navigation helper label is removed', !has(src, '<p>NAVIGATION</p>')],
  ['Student and faculty manuscript lists are scoped to their projects', has(src, "const visible=ctx.projects.filter(p=>ctx.session.role==='admin'||ownsResearch(p,ctx.session))")],
  ['Production and demo modes remain separate', has(config, "VITE_KNOWVA_MODE !== 'production'")],
  ['Role-based authentication still trusts server returned role', has(src, 'data.user.role') && has(src, "'/auth/login'")],
  ['Author invitation still delegates to backend', has(src, "'/invitations'")],
];

let failures = 0;
for (const [i, [name, pass]] of checks.entries()) {
  console.log(`${String(i + 1).padStart(2, '0')} ${pass ? 'PASS' : 'FAIL'} ${name}`);
  if (!pass) failures++;
}
console.log(`\n${checks.length - failures}/${checks.length} v1.7 source-level checks passed`);
if (failures) process.exit(1);
