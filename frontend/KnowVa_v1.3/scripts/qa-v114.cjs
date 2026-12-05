const fs=require('node:fs');
const assert=require('node:assert/strict');
const jsx=fs.readFileSync('src/App.jsx','utf8');
const css=fs.readFileSync('src/styles.css','utf8');
const checks=[
 ['Audit filter is a standalone compact selector', jsx.includes('className="filter-box filter-box--compact" aria-label="Audit severity filter"')],
 ['Severity still changes the audit list', jsx.includes("severity==='All Severity'||x.severity===severity")],
 ['Publication filter is a standalone compact selector', jsx.includes('className="filter-box filter-box--compact" aria-label="Publication status filter"')],
 ['Publication filter still changes displayed records', jsx.includes("status==='All'||p.status===status")],
 ['Compact filter container has no full-width card',css.includes('.page-area .filter-box.filter-box--compact{')&&css.includes('width:max-content;')],
 ['Compact selector retains a visible focusable input',css.includes('.page-area .filter-box.filter-box--compact select{')],
 ['Header vertical padding increased',css.includes('min-height:66px;')&&css.includes('padding:13px 22px 11px;')],
 ['Content top padding increased',css.includes('padding-top:15px;')],
 ['Small screens have their own spacing',css.includes('@media (max-width:620px){')],
 ['Existing search and export controls preserved',jsx.includes('Export CSV')&&jsx.includes('Search publications...')],
 ['Read-only finished manuscripts maintained',jsx.includes('isFinalRecord(p)')],
 ['Role-based paths maintained',jsx.includes('const NAV={')],
];
let failed=0;
for(const [name,pass] of checks){console.log(`${pass?'PASS':'FAIL'} ${name}`);if(!pass)failed++;}
console.log(`${checks.length-failed}/${checks.length} v1.14 source checks passed`);
if(failed)process.exit(1);
