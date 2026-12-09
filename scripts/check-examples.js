#!/usr/bin/env node
'use strict';
// Verifică fiecare problemă: exemplele din enunț = ce afișează soluția oficială, testul 1 = exemplul 1,
// capitolul există, câmpurile obligatorii sunt prezente. Folosit de build-tests.sh (soluțiile sunt în .build/).
//   node scripts/check-examples.js [id ...]
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PDIR = path.join(ROOT, 'problems');
const BIN = path.join(ROOT, '.build');
const tok = s => String(s).split(/\s+/).filter(Boolean).join(' ');

const chapters = new Set();
for (const c of JSON.parse(fs.readFileSync(path.join(PDIR, 'capitole.json'), 'utf8')).clase)
  for (const g of c.grupe) for (const k of g.capitole) chapters.add(k.id);

const only = process.argv.slice(2).map(a => a.replace(/[\/\\]+$/, ''));
const dirs = only.length ? only : fs.readdirSync(PDIR).filter(d => fs.existsSync(path.join(PDIR, d, 'problem.json')));
let bad = 0;
const err = msg => { console.log('  ' + msg); bad++; };

for (const p of dirs) {
  const jf = path.join(PDIR, p, 'problem.json');
  if (!fs.existsSync(jf)) { err(`#${p}: lipsește problem.json`); continue; }
  const m = JSON.parse(fs.readFileSync(jf, 'utf8'));
  if (String(m.id) !== p) err(`#${p}: id-ul din problem.json este ${m.id}`);
  if (!chapters.has(m.capitol)) err(`#${p}: capitol necunoscut '${m.capitol}'`);
  for (const f of ['titlu', 'dificultate', 'poveste', 'cerinta', 'intrare', 'iesire', 'restrictii', 'exemple'])
    if (!m[f] || (Array.isArray(m[f]) && !m[f].length)) err(`#${p}: lipsește câmpul '${f}'`);
  const exe = ['sol' + p + '.exe', 'sol' + p].map(f => path.join(BIN, f)).find(f => fs.existsSync(f));
  if (!exe) { err(`#${p}: soluția nu e compilată în .build/`); continue; }
  (m.exemple || []).forEach((ex, i) => {
    const r = spawnSync(exe, [], { input: ex.in + '\n', encoding: 'utf8', timeout: 10000 });
    if (tok(r.stdout) !== tok(ex.out)) err(`#${p} exemplul ${i + 1}: enunțul zice '${tok(ex.out)}', soluția afișează '${tok(r.stdout)}'`);
  });
  const t1 = path.join(PDIR, p, 'tests', '1.in');
  if (m.exemple && m.exemple[0] && fs.existsSync(t1) && tok(fs.readFileSync(t1, 'utf8')) !== tok(m.exemple[0].in))
    err(`#${p}: testul 1 nu este exemplul 1`);
}
if (bad) { console.log(`${bad} probleme găsite.`); process.exit(1); }
console.log(`Verificat ${dirs.length} probleme: exemplele sunt corecte.`);
