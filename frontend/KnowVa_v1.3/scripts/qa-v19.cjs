const ts = require('typescript');
const { readAllSource, readFileRel, has, checkAllSyntax } = require('./_qa-helper.cjs');

const source = readAllSource();
const dashboard = readFileRel('pages/dashboard/Dashboard.jsx');
const users = readFileRel('pages/admin/UsersPage.jsx');
const health = readFileRel('pages/admin/Health.jsx');
const analytics = readFileRel('pages/admin/Analytics.jsx');
const diags = checkAllSyntax(ts);

const tests = [
  ['JSX syntax valid', diags.length === 0],
  ['Admin dashboard summary cards removed', !has(dashboard, "metric('Total Active Users'")],
  ['Admin dashboard activity and audit content remains', has(dashboard, 'User Growth & System Activity') && has(dashboard, 'Global Audit Trail')],
  ['User Management summary cards removed', !has(users, 'stats-grid') && !has(users, "metric('Total Users'")],
  ['User Management search and table retained', has(users, 'filter-box') && has(users, 'data-table')],
  ['Database Health summary cards removed', !has(health, 'stats-grid') && !has(health, "metric('Local Records'")],
  ['Database Health information retained', has(health, 'System Connectivity')],
  ['Reports & Analytics values retained', has(analytics, "metric('Review Efficiency'") && has(analytics, "metric('Publication Rate'") && has(analytics, "metric('Originality Index'")],
  ['Reports & Analytics charts retained', has(analytics, 'BarChart')],
  ['Student dashboard preserved', has(source, 'function StudentOverview(') && has(source, 'Recent Progress')],
  ['Faculty dashboard preserved', has(dashboard, 'Review Assignments')],
  ['Author management preserved', has(source, 'function AuthorLookup(')],
  ['Finalized manuscripts remain read-only', has(source, 'isFinalRecord(')],
];

for (const [label, pass] of tests) console.log((pass ? 'PASS' : 'FAIL') + ' ' + label);
console.log(`${tests.filter(x => x[1]).length}/${tests.length} v1.9 source checks passed`);
if (tests.some(x => !x[1])) process.exit(1);
