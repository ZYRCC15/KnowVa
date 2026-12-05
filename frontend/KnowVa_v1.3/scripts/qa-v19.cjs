const fs = require('fs');
const source = fs.readFileSync('src/App.jsx','utf8');
const ts = require('typescript');
const ast = ts.createSourceFile('App.jsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
const section=(start,end)=>source.split(start)[1]?.split(end)[0]||'';
const dashboard = section('function Dashboard({ctx})','function StudentOverview(');
const admin = dashboard.split("r==='admin'?")[1]?.split("r==='faculty'?")[0]||'';
const users = section('function UsersPage({ctx})','const auditSeed=');
const health = section('function Health({ctx})','function SettingsPage(');
const analytics = section('function Analytics({ctx})','function Health(');
const tests = [
 ['JSX syntax valid',ast.parseDiagnostics.length===0],
 ['Admin dashboard summary cards removed',!dashboard.includes("metric('Total Active Users'")],
 ['Admin dashboard activity and audit content remains',dashboard.includes('User Growth & System Activity')&&dashboard.includes('Global Audit Trail')],
 ['User Management summary cards removed',!users.includes('stats-grid')&&!users.includes("metric('Total Users'")],
 ['User Management search and table retained',users.includes('filter-box')&&users.includes('data-table')],
 ['Database Health summary cards removed',!health.includes('stats-grid')&&!health.includes("metric('Local Records'")],
 ['Database Health information retained',health.includes('System Connectivity')],
 ['Reports & Analytics values retained',analytics.includes("metric('Review Efficiency'")&&analytics.includes("metric('Publication Rate'")&&analytics.includes("metric('Originality Index'")],
 ['Reports & Analytics charts retained',analytics.includes('BarChart')],
 ['Student dashboard preserved',source.includes('function StudentOverview(')&&source.includes('Recent Progress')],
 ['Faculty dashboard preserved',dashboard.includes('Review Assignments')],
 ['Author management preserved',source.includes('function AuthorLookup(')],
 ['Finalized manuscripts remain read-only',source.includes('isFinalRecord(')]
];
for(const [label,pass] of tests) console.log((pass?'PASS':'FAIL')+' '+label);
console.log(`${tests.filter(x=>x[1]).length}/${tests.length} v1.9 source checks passed`);
if(tests.some(x=>!x[1])) process.exit(1);
