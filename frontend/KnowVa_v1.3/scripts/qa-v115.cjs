const fs = require('fs');
const assert = require('assert');
const app = fs.readFileSync('src/App.jsx', 'utf8');
const css = fs.readFileSync('src/styles.css', 'utf8');
const checks = [
 ['removed old fictional institutional footer', !app.includes('K N O W V A &nbsp; U N I V E R S I T Y')],
 ['professional portal footer headline', app.includes('POWERED BY KNOWVA') && app.includes('Centralized Research Publication Management Platform')],
 ['removed incorrect production login claim', !app.includes('The production login will not ask for a role')],
 ['Student and Faculty sign-in choices only', app.includes('login-role-select') && app.includes("[['student','Student',GraduationCap],['faculty','Faculty',Building2]]")],
 ['role choice is user-controlled', app.includes('setLoginRole(value)')],
 ['login transmits chosen account type', app.includes('requestedRole:loginRole')],
 ['backend role mismatch guarded', app.includes("data.user.role!=='admin'&&data.user.role!==loginRole")],
 ['admin remains staff-assigned', app.includes('Administrator accounts are created by authorized staff.')],
 ['signup remains student/faculty only', app.includes('Register as') && app.includes('Administrator accounts are created by authorized staff.')],
 ['footer text fits smaller screens', css.includes('.portal-security') && css.includes('max-width:480px')]
];
for (const [name,ok] of checks) { assert(ok, `FAIL: ${name}`); console.log(`PASS: ${name}`); }
console.log(`KnowVa v1.15: ${checks.length}/${checks.length} source checks passed.`);
