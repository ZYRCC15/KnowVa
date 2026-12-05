/** Source guards for the UX changes in TC_KnowVa.pdf. They are NOT browser tests. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../src/App.jsx'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../src/styles.css'),'utf8');
const tree=ts.createSourceFile('App.jsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JSX);
const checks=[
 ['TC1-A','Auth pages have a viewport-centered layout',css.includes('.auth-page-login,.signup-page{')&&css.includes('justify-content:center;')],
 ['TC1-B','Reduced sign-in and sign-up logo size',css.includes('.auth-page-login .auth-heading .brand-image,.signup-page .auth-heading .brand-image{width:40px;height:40px')],
 ['TC1-C','Small screens can still scroll if content is taller',css.includes('@media(max-height:620px)')&&css.includes('justify-content:flex-start')],
 ['TC2-A','Credential inputs have no nested border or shadow',css.includes('.auth-page-login .input-icon input:not([type=checkbox]){border:0!important;box-shadow:none!important')],
 ['TC2-B','Credential wrapper displays accessible focus',css.includes('.auth-page-login .input-icon:focus-within{border-color:')],
 ['TC3-A','Route changes restore top scroll position',source.includes("window.scrollTo({top:0,left:0,behavior:'instant'})")],
 ['TC3-B','Student overview replaces four big stat cards',source.includes('<StudentOverview projects={visibleProjects} nav={nav}/>')&&source.includes('function StudentOverview(')],
 ['TC3-C','The compact student summary is clickable',source.includes('className="student-metric"')&&source.includes("nav('/app/research?status='+encodeURIComponent(status))")],
 ['TC3-D','Research filter reads the status query',source.includes("new URLSearchParams(loc.search).get('status')")],
 ['TC3-E','Research and progress panels are present',source.includes('title="Recent Research"')&&source.includes('title="Recent Progress"')&&source.includes('PICK UP WHERE YOU LEFT OFF')],
 ['REG','Preserves previous fixes and faculty workspaces',source.includes('function AuthorLookup(')&&source.includes('function StudentResearch(')&&source.includes('Upload Manuscript File')],
];
console.log('JSX syntax: '+(tree.parseDiagnostics.length?'FAIL':'PASS'));
for(const e of tree.parseDiagnostics){const at=tree.getLineAndCharacterOfPosition(e.start);console.error(`${at.line+1}:${at.character+1} ${ts.flattenDiagnosticMessageText(e.messageText,' ')}`)}
for(const [id,description,passed] of checks)console.log(`${id.padEnd(7)} ${passed?'PASS':'FAIL'} ${description}`);
console.log(`${checks.filter(c=>c[2]).length}/${checks.length} checks detected in source`);
if(tree.parseDiagnostics.length||checks.some(c=>!c[2]))process.exitCode=1;
