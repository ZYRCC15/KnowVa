const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/App.jsx'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../src/styles.css'),'utf8');
const tests=[
 ['TC1: Entry points to role overview (updated v1.7)',src.includes('<Route path="/" element={<Navigate to="/portal" replace/>}/>')],
 ['TC1: Main website remains via linked logo',src.includes('<Route path="/website" element={<Landing/>}/>')&&src.includes("to={dark?'/website'")],
 ['TC2: Forgot Password is below the password input',src.indexOf('id="login-password"')<src.indexOf('className="forgot-password-row"')],
 ['TC2: Sign-in text has no adjacent arrow',!src.includes('{signingIn?"Signing in…":"Sign In"} <ArrowRight')],
 ['TC2: Centered and compact auth with one input border',css.includes('.auth-page-login,.signup-page')&&css.includes('align-items:center')&&css.includes('.input-icon input:not([type=checkbox]){border:0!important')],
 ['TC3: Dashboard header has no new submission CTA',!src.includes("(r==='faculty'||r==='student')&&<Button onClick={()=>nav('/app/new')}")],
 ['TC3: Dashboard global search is not duplicated',!src.includes('className="top-search"')],
 ['TC3: Scroll resets on route changes',src.includes('window.scrollTo({top:0,left:0,behavior:\'instant\'})')],
 ['TC4 (superseded): Co-Authors back navigation now uses the sidebar/browser history',!src.includes('Back to My Research')&&src.includes("route!=='authors'")],
 ['TC5/6: Assigned Reviews and Publications are table-first (updated v1.7)',!src.includes('stats-grid four compact-stat-grid')&&!src.includes('stats-grid three compact-stat-grid')],
 ['TC7: Faculty overview has status-inline research rows (updated v1.7)',src.includes('faculty-project-row')&&!src.includes('faculty-workspace-links compact-workspace-links')],
 ['TC8: My Research retains its own filters',src.includes('function Research({ctx,admin=false})')&&src.includes('research-type-filter')],
 ['TC15: Portal header has only the linked logo (updated v1.7)',src.includes('<header className="portal-header"><Logo dark/></header>')],
 ['Footer: logo/title are separate responsive elements',src.includes('footer-brand-copy')&&css.includes('.footer-logo-mark')&&css.includes('.footer-brand-copy')],
 ['Header/footer: linked information routes render content',src.includes('<Route path="/info/:topic" element={<InfoPage/>}/>')&&['about','features','research-process','submission-guide','help-center','contact','privacy','terms'].every(x=>src.includes(`'${x}':`)||src.includes(` ${x}:{`))],
 ['TC16: published and completed are final',src.includes('const isFinalRecord=')&&src.includes("['published','completed']")],
 ['TC16: centralized edits are rejected for final records',src.includes("if(isFinalRecord(projects.find(item=>item.id===id)))")],
 ['TC16: no Edit Research button for published records',src.includes("{!isFinalRecord(p)&&<Button onClick={()=>nav('/app/editor/'+id)}")],
 ['TC16: published editor is read-only',src.includes('readOnly={readonly}')&&src.includes("{!readonly&&<Button onClick={save}>Save Draft</Button>}")],
 ['TC16: authored records are not editable when final',src.includes('onEdit={isFinalRecord(p)?undefined')&&src.includes('onDelete={isFinalRecord(p)?undefined')],
 ['TC16: finalized evaluations/validation cannot mutate',src.includes("if(isFinalRecord(p)){ctx.setToast('Published manuscripts cannot be re-reviewed")&&src.includes("{!isFinalRecord(p)&&['Validation Pending','Validation'].includes(p.stage)")],
];
let failed=0;
for(let i=0;i<tests.length;i++){
 const [name,ok]=tests[i]; console.log(`${String(i+1).padStart(2,'0')} ${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;
}
console.log(`${tests.length-failed}/${tests.length} v1.6 checks passed`);
if(failed)process.exit(1);
