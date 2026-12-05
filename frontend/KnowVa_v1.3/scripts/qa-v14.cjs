/** QA source regression guard. Source checks are not a browser test or proof of email delivery. */
const ts = require('typescript');
const { readAllSource, readCss, readFileRel, has, checkAllSyntax } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();
const api = readFileRel('api/client.js');
const config = readFileRel('config/env.js');
const diags = checkAllSyntax(ts);

const checks = [
  ['PR-01', 'Research type filter affects project results', has(app, 'research-type-filter') && has(app, "researchType==='All Types'||p.type===researchType")],
  ['PR-02', 'Registered author search and link', has(app, 'function AuthorLookup(') && has(app, 'onLink?.(') && has(app, 'userId:u.id')],
  ['PR-02b', 'Email invitation request routed to backend', has(app, "/invitations',{method:'POST'") && has(app, 'inviteAuthor=async') && has(app, 'No real email was sent.')],
  ['PR-02c', 'Invitation acceptance route exists', has(app, '/invitations/accept/:token') && has(app, "apiRequest('/invitations/accept'")],
  ['PR-03', 'Faculty has three distinct spaces', has(app, "['Student Research','student-research'") && has(app, 'function StudentResearch(') && has(app, 'ownsResearch(') && has(app, 'assignedReviewsFor(')],
  ['PR-03b', 'Student adviser assignment connects to faculty', has(app, 'faculty-adviser-select') && has(app, 'isStudentResearchForFaculty')],
  ['PR-04', 'Profile supports JPG, PNG, WebP uploads', has(app, 'image/png,image/jpeg,image/webp') && has(app, 'file.size>2*1024*1024') && has(app, 'canvas')],
  ['PR-04b', 'Profile upload API and browser demo storage separated', has(app, "'/users/me/avatar'") && has(app, 'setDemoAvatars')],
  ['MODES', 'Demo vs production environment builds', has(config, 'VITE_KNOWVA_MODE') && has(app, 'IS_DEMO&&<section') && has(api, 'credentials:')],
  ['UX', 'UX Pilot navigation styling still present', has(css, '.sidebar') && has(css, '.faculty-workspace-links') && has(css, '.author-lookup')],
];

const okSyntax = diags.length === 0;
console.log(`JSX syntax: ${okSyntax ? 'PASS' : 'FAIL'}`);
for (const d of diags) console.error(`${d.file}:${d.line}:${d.col}: ${d.msg}`);
for (const [id, desc, ok] of checks) console.log(`${id.padEnd(7)} ${ok ? 'PASS' : 'FAIL'} ${desc}`);
console.log(`${checks.filter(x => x[2]).length}/${checks.length} new acceptance guards passed`);
if (!okSyntax || checks.some(x => !x[2])) process.exitCode = 1;
