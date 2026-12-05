// Shared QA source loader for KnowVa's modularized and formatted src/ directory
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');

function collectFiles(dir, exts) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(collectFiles(full, exts));
    else if (exts.some(ext => entry.name.endsWith(ext))) out.push(full);
  }
  return out.sort();
}

function readAllSource() {
  return collectFiles(SRC_DIR, ['.js', '.jsx'])
    .map(f => `// FILE: ${path.relative(SRC_DIR, f)}\n` + fs.readFileSync(f, 'utf8'))
    .join('\n\n');
}

function readFileRel(relPath) {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf8');
}

function readCss() {
  const modularCss = path.join(SRC_DIR, 'styles', 'index.css');
  return fs.existsSync(modularCss)
    ? fs.readFileSync(modularCss, 'utf8')
    : fs.readFileSync(path.join(SRC_DIR, 'styles.css'), 'utf8');
}

// Normalizes whitespace & quote style so formatting changes (e.g. Prettier) don't break substring guards
function norm(str) {
  return String(str)
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}()\[\];,:<>!=&|+?*/])\s*/g, '$1')
    .replace(/"/g, "'")
    .trim();
}

function has(haystack, needle) {
  return haystack.includes(needle) || norm(haystack).includes(norm(needle));
}

function checkAllSyntax(ts) {
  const files = collectFiles(SRC_DIR, ['.js', '.jsx']);
  const diagnostics = [];
  for (const f of files) {
    const code = fs.readFileSync(f, 'utf8');
    const kind = f.endsWith('.jsx') ? ts.ScriptKind.JSX : ts.ScriptKind.JS;
    const ast = ts.createSourceFile(path.relative(SRC_DIR, f), code, ts.ScriptTarget.Latest, true, kind);
    for (const d of ast.parseDiagnostics) {
      const pos = ast.getLineAndCharacterOfPosition(d.start || 0);
      diagnostics.push({
        file: path.relative(SRC_DIR, f),
        line: pos.line + 1,
        col: pos.character + 1,
        msg: ts.flattenDiagnosticMessageText(d.messageText, ' ')
      });
    }
  }
  return diagnostics;
}

module.exports = {
  ROOT,
  SRC_DIR,
  readAllSource,
  readFileRel,
  readCss,
  norm,
  has,
  checkAllSyntax,
};
