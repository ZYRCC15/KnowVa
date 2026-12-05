const fs=require('fs');
const src=fs.readFileSync('src/App.jsx','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const tests=[
 ['portal greeting',src.includes('Choose Your KnowVa Workspace')],
 ['portal header has only linked logo',src.includes('<header className="portal-header"><Logo dark/></header>')],
 ['website single Sign In action',src.includes(`<Button onClick={()=>go('/login')}>Sign In</Button>`)],
 ['hero goes to workspaces',src.includes('Explore Workspaces <ArrowRight')],
 ['minimal workspace toolbar',src.includes('topbar topbar-utility')],
 ['global search removed',!src.includes('className="top-search"')],
 ['manuscript search in page',src.includes('aria-label="Search manuscripts"')],
 ['live search state',src.includes("const [query,setQuery]=useState('');")],
 ['filter searches title ID abstract and keywords',src.includes('p.title,p.id,p.abstract,p.keywords')],
 ['search has empty state',src.includes('No matching manuscripts')],
 ['bell notification popover remains',src.includes('className="bell-popover"')],
 ['responsive manuscript search',css.includes('@media(max-width:620px){.manuscript-search-row')],
 ['read-only manuscripts protected',src.includes('const readonly=isFinalRecord(p)')],
 ['three roles preserved',src.includes('student:')&&src.includes('faculty:')&&src.includes('admin:')],
 ['one sign in form action',src.includes('{signingIn?"Signing in…":"Sign In"}')],
 ['single cross-link from sign up',src.includes("onClick={()=>go('/login')}>Sign in</button>")],
 ['no duplicate info page footer actions',!src.includes('className="info-bottom-actions"')]
];
let failed=0;
for(const [label,passed] of tests){console.log(`${passed?'PASS':'FAIL'}  ${label}`);if(!passed)failed++}
console.log(`${tests.length-failed}/${tests.length} v1.8 QA checks passed`);
if(failed)process.exit(1);
