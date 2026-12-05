/** Fast static smoke checks for the 14 frontend changes. Run with npm run qa:smoke.
 * These do not replace browser testing or integration testing against a backend.
 */
const ts = require('typescript');
const { readAllSource, readCss, readFileRel, has, checkAllSyntax } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();
const dash = readFileRel('pages/dashboard/Dashboard.jsx');
const diags = checkAllSyntax(ts);

const checks = [
  [1, 'Navbar turns blue on hover', has(css, '.public-header nav a:hover') && has(css, 'color:#2853cf')],
  [2, 'No duplicate landing CTA', !has(app, 'Select Your Portal <ArrowRight')],
  [3, 'Research notification contained within overview', /className="hero-board"[\s\S]*className="mini-float"/.test(app) && has(css, '.hero-board .mini-float {position:static')],
  [4, 'One notification entry point with bell popover', has(app, 'bell-popover') && !has(app, "['Notifications','notifications',Bell]") && !has(app, 'Recent Notifications')],
  [5, 'Password eye icon maps to visible state', has(app, '{show?<Eye size={16}/>:<EyeOff size={16}/>}')],
  [6, 'PUP ID full format is validated', has(app, '2025-01673-MN-0') && has(app, 'id.trim()')],
  [7, 'Research Type supports Other', has(app, 'Specify research type')],
  [8, 'Dashboard counters do not pad with zero', !has(dash, ".padStart(2,'0')")],
  [9, 'Category placeholder is disabled and Other supported', has(app, '<option value="" disabled>Select Category</option>') && has(app, 'Specify research category') && has(app, '.sort((a,b)=>a.localeCompare(b))')],
  [10, 'Security card only renders in security tab', has(app, "tab==='Security & Privacy'&&<Panel title='Account Security'>")],
  [11, 'Authors have inline edit and delete', has(app, 'Edit author') && has(app, 'Delete author') && has(app, 'Save Author')],
  [12, 'Step 3 accepts PDF/DOCX and manual editing', has(app, 'Upload Manuscript File') && has(app, 'Write Online') && has(app, "['pdf','docx'].includes(ext)")],
  [13, 'Nested pages have back navigation', has(app, 'topbar-back') && has(app, 'backTarget')],
  [14, 'Read label and action toggle dynamically', has(app, "{n.read?'Mark as unread':'Mark as read'}") && has(app, 'read:!x.read')],
];

const parseOk = diags.length === 0;
console.log(`JSX syntax: ${parseOk ? 'PASS' : 'FAIL'}`);
for (const d of diags) console.error(`${d.file}:${d.line}:${d.col}: ${d.msg}`);
for (const [id, name, ok] of checks) console.log(`${String(id).padStart(2, '0')} ${ok ? 'PASS' : 'FAIL'} ${name}`);
console.log(`${checks.filter(x => x[2]).length}/${checks.length} QA criteria detected in source`);
if (!parseOk || checks.some(x => !x[2])) process.exitCode = 1;
