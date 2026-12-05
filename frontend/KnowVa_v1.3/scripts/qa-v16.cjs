const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const src = readAllSource();
const css = readCss();

const tests = [
  ['TC1: Entry points to role overview (updated v1.7)', has(src, '<Route path="/" element={<Navigate to="/portal" replace/>}/>')],
  ['TC1: Main website remains via linked logo', has(src, '<Route path="/website" element={<Landing/>}/>') && has(src, "to={dark?'/website'")],
  ['TC2: Forgot Password is below the password input', src.indexOf('id="login-password"') < src.indexOf('className="forgot-password-row"')],
  ['TC2: Sign-in text has no adjacent arrow', !has(src, '{signingIn?"Signing in…":"Sign In"} <ArrowRight')],
  ['TC2: Centered and compact auth with one input border', has(css, '.auth-page-login,.signup-page') && has(css, 'align-items:center') && has(css, '.input-icon input:not([type=checkbox]){border:0!important')],
  ['TC3: Dashboard header has no new submission CTA', !has(src, "(r==='faculty'||r==='student')&&<Button onClick={()=>nav('/app/new')")],
  ['TC3: Dashboard global search is not duplicated', !has(src, 'className="top-search"')],
  ['TC3: Scroll resets on route changes', has(src, "window.scrollTo({top:0,left:0,behavior:'instant'})")],
  ['TC4 (superseded): Co-Authors back navigation now uses the sidebar/browser history', !has(src, 'Back to My Research') && has(src, "route!=='authors'")],
  ['TC5/6: Assigned Reviews and Publications are table-first (updated v1.7)', !has(src, 'stats-grid four compact-stat-grid') && !has(src, 'stats-grid three compact-stat-grid')],
  ['TC7: Faculty overview has status-inline research rows (updated v1.7)', has(src, 'faculty-project-row') && !has(src, 'faculty-workspace-links compact-workspace-links')],
  ['TC8: My Research retains its own filters', has(src, 'function Research({ctx,admin=false})') && has(src, 'research-type-filter')],
  ['TC15: Portal header has only the linked logo (updated v1.7)', has(src, '<header className="portal-header"><Logo dark/></header>')],
  ['Footer: logo/title are separate responsive elements', has(src, 'footer-brand-copy') && has(css, '.footer-logo-mark') && has(css, '.footer-brand-copy')],
  ['Header/footer: linked information routes render content', has(src, '<Route path="/info/:topic" element={<InfoPage/>}/>') && ['about', 'features', 'research-process', 'submission-guide', 'help-center', 'contact', 'privacy', 'terms'].every(x => has(src, `'${x}':`) || has(src, `${x}:{`))],
  ['TC16: published and completed are final', has(src, 'const isFinalRecord=') && has(src, "['published','completed']")],
  ['TC16: centralized edits are rejected for final records', has(src, 'if(isFinalRecord(projects.find(item=>item.id===id)))')],
  ['TC16: no Edit Research button for published records', has(src, "{!isFinalRecord(p)&&<Button onClick={()=>nav('/app/editor/'+id)}")],
  ['TC16: published editor is read-only', has(src, 'readOnly={readonly}') && has(src, '{!readonly&&<Button onClick={save}>Save Draft</Button>}')],
  ['TC16: authored records are not editable when final', has(src, 'onEdit={isFinalRecord(p)?undefined') && has(src, 'onDelete={isFinalRecord(p)?undefined')],
  ['TC16: finalized evaluations/validation cannot mutate', has(src, "if(isFinalRecord(p)){ctx.setToast('Published manuscripts cannot be re-reviewed") && has(src, "{!isFinalRecord(p)&&['Validation Pending','Validation'].includes(p.stage)")],
];

let failed = 0;
for (let i = 0; i < tests.length; i++) {
  const [name, ok] = tests[i];
  console.log(`${String(i + 1).padStart(2, '0')} ${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failed++;
}
console.log(`${tests.length - failed}/${tests.length} v1.6 checks passed`);
if (failed) process.exit(1);
