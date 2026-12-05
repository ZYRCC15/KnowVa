const assert = require('assert');
const { readAllSource, readCss, has } = require('./_qa-helper.cjs');

const app = readAllSource();
const css = readCss();

const checks = [
  ['removed old fictional institutional footer', !has(app, 'K N O W V A &nbsp; U N I V E R S I T Y')],
  ['professional portal footer headline', has(app, 'POWERED BY KNOWVA') && has(app, 'Centralized Research Publication Management Platform')],
  ['removed incorrect production login claim', !has(app, 'The production login will not ask for a role')],
  ['Student and Faculty sign-in choices only', has(app, 'login-role-select') && has(app, "[['student','Student',GraduationCap],['faculty','Faculty',Building2]]")],
  ['role choice is user-controlled', has(app, 'setLoginRole(value)')],
  ['login transmits chosen account type', has(app, 'requestedRole:loginRole')],
  ['backend role mismatch guarded', has(app, "data.user.role!=='admin'&&data.user.role!==loginRole")],
  ['admin remains staff-assigned', has(app, 'Administrator accounts are created by authorized staff.')],
  ['signup remains student/faculty only', has(app, 'Register as') && has(app, 'Administrator accounts are created by authorized staff.')],
  ['footer text fits smaller screens', has(css, '.portal-security') && has(css, 'max-width:480px')],
];

for (const [name, ok] of checks) {
  assert(ok, `FAIL: ${name}`);
  console.log(`PASS: ${name}`);
}
console.log(`KnowVa v1.15: ${checks.length}/${checks.length} source checks passed.`);
