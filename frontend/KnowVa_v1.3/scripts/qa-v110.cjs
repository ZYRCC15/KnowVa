const fs = require('fs');
const assert = require('assert');
const app = fs.readFileSync('src/App.jsx','utf8');
const css = fs.readFileSync('src/styles.css','utf8');
const checks = [
 ['Title uses route and current role', app.includes('const headerTitle=workspaceTitles[route]')],
 ['Title shares notification toolbar', app.includes('<h1 className="workspace-title">{headerTitle}</h1>')],
 ['Student/Faculty/Admin all use Shell', app.includes('function Shell({ctx})')],
 ['Navigation items retain active routes', app.includes('NAV[session.role]')],
 ['Bell remains in shared header', app.includes('className="icon-button bell-button"')],
 ['Inline page headings hidden', css.includes('.page-area .page-intro h1{display:none}')],
 ['Wizard heading moved to toolbar', css.includes('.page-area .wizard-top>h1{display:none}')],
 ['Scrollbars hidden on document', css.includes('html::-webkit-scrollbar')],
 ['Scrollbars hidden on sidebar', css.includes('.sidebar nav::-webkit-scrollbar')],
 ['Sidebar scrolling remains enabled', css.includes('overflow-y:auto;overscroll-behavior-y:contain')],
 ['Horizontal table scrolling remains', css.includes('.table-scroll') && !css.includes('.table-scroll{overflow-x:hidden}')],
 ['Mobile toolbar title constrained', css.includes('@media(max-width:620px)') && css.includes('.workspace-title{font-size:13px')]
];
for (const [name,ok] of checks){ console.log(`${ok?'PASS':'FAIL'}: ${name}`); assert.ok(ok,name); }
console.log(`KnowVa v1.10 source QA passed: ${checks.length}/${checks.length}`);
