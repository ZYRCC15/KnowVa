/** Source guards for the UX changes in TC_KnowVa.pdf. They are NOT browser tests. */
const ts = require('typescript');
const { readAllSource, readCss, has, checkAllSyntax } = require('./_qa-helper.cjs');

const source = readAllSource();
const css = readCss();
const diags = checkAllSyntax(ts);

const checks = [
  ['TC1-A', 'Auth pages have a viewport-centered layout', has(css, '.auth-page-login,.signup-page{') && has(css, 'justify-content:center;')],
  ['TC1-B', 'Reduced sign-in and sign-up logo size', has(css, '.auth-page-login .auth-heading .brand-image,.signup-page .auth-heading .brand-image{width:40px;height:40px')],
  ['TC1-C', 'Small screens can still scroll if content is taller', has(css, '@media(max-height:620px)') && has(css, 'justify-content:flex-start')],
  ['TC2-A', 'Credential inputs have no nested border or shadow', has(css, '.auth-page-login .input-icon input:not([type=checkbox]){border:0!important;box-shadow:none!important')],
  ['TC2-B', 'Credential wrapper displays accessible focus', has(css, '.auth-page-login .input-icon:focus-within{border-color:')],
  ['TC3-A', 'Route changes restore top scroll position', has(source, "window.scrollTo({top:0,left:0,behavior:'instant'})")],
  ['TC3-B', 'Student overview replaces four big stat cards', has(source, '<StudentOverview projects={visibleProjects} nav={nav}/>') && has(source, 'function StudentOverview(')],
  ['TC3-C', 'The compact student summary is clickable', has(source, 'className="student-metric"') && has(source, "nav('/app/research?status='+encodeURIComponent(status))")],
  ['TC3-D', 'Research filter reads the status query', has(source, "new URLSearchParams(loc.search).get('status')")],
  ['TC3-E', 'Research and progress panels are present', has(source, 'title="Recent Research"') && has(source, 'title="Recent Progress"') && has(source, 'PICK UP WHERE YOU LEFT OFF')],
  ['REG', 'Preserves previous fixes and faculty workspaces', has(source, 'function AuthorLookup(') && has(source, 'function StudentResearch(') && has(source, 'Upload Manuscript File')],
];

console.log('JSX syntax: ' + (diags.length ? 'FAIL' : 'PASS'));
for (const e of diags) console.error(`${e.file}:${e.line}:${e.col} ${e.msg}`);
for (const [id, description, passed] of checks) console.log(`${id.padEnd(7)} ${passed ? 'PASS' : 'FAIL'} ${description}`);
console.log(`${checks.filter(c => c[2]).length}/${checks.length} checks detected in source`);
if (diags.length || checks.some(c => !c[2])) process.exitCode = 1;
