const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const src = readAllSource();
const css = readCss();

const tests = [
  ['portal greeting', has(src, 'Choose Your KnowVa Workspace')],
  ['portal header has only linked logo', has(src, '<header className="portal-header"><Logo dark/></header>')],
  ['website single Sign In action', has(src, "<Button onClick={()=>go('/login')}>Sign In</Button>")],
  ['hero goes to workspaces', has(src, 'Explore Workspaces <ArrowRight')],
  ['minimal workspace toolbar', has(src, 'topbar topbar-utility')],
  ['global search removed', !has(src, 'className="top-search"')],
  ['manuscript search in page', has(src, 'aria-label="Search manuscripts"')],
  ['live search state', has(src, "const [query,setQuery]=useState('');")],
  ['filter searches title ID abstract and keywords', has(src, 'p.title,p.id,p.abstract,p.keywords')],
  ['search has empty state', has(src, 'No matching manuscripts')],
  ['bell notification popover remains', has(src, 'className="bell-popover"')],
  ['responsive manuscript search', has(css, '@media(max-width:620px){.manuscript-search-row')],
  ['read-only manuscripts protected', has(src, 'const readonly=isFinalRecord(p)')],
  ['three roles preserved', has(src, 'student:') && has(src, 'faculty:') && has(src, 'admin:')],
  ['one sign in form action', has(src, '{signingIn?"Signing in…":"Sign In"}')],
  ['single cross-link from sign up', has(src, "onClick={()=>go('/login')}>Sign in</button>")],
  ['no duplicate info page footer actions', !has(src, 'className="info-bottom-actions"')],
];

let failed = 0;
for (const [label, passed] of tests) {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
  if (!passed) failed++;
}
console.log(`${tests.length - failed}/${tests.length} v1.8 QA checks passed`);
if (failed) process.exit(1);
