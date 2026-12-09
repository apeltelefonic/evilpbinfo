#!/usr/bin/env node
'use strict';
// Trimite soluția oficială a fiecărei probleme la server și verifică să ia 100.
// La problemele cu fișiere adaugă automat freopen (soluțiile oficiale citesc de la tastatură).
//   node scripts/check-judge.js [--url http://127.0.0.1:80] [--user verificare] [id ...]
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const BASE = opt('--url', 'http://127.0.0.1:6660').replace(/\/$/, '') + '/api';
const USER = opt('--user', 'verificare');
const PDIR = path.join(__dirname, '..', 'problems');
const ids = args.length ? args : fs.readdirSync(PDIR).filter(d => /^\d+$/.test(d)).sort((a, b) => a - b);
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  let bad = 0;
  for (const p of ids) {
    const m = JSON.parse(fs.readFileSync(path.join(PDIR, p, 'problem.json'), 'utf8'));
    let src = fs.readFileSync(path.join(PDIR, p, 'sol.cpp'), 'utf8');
    if (m.fisier) src = `#include <cstdio>\nstatic int _evilpb_io = (freopen("${m.fisier}.in", "r", stdin), freopen("${m.fisier}.out", "w", stdout), 0);\n` + src;
    let r;
    for (;;) {
      const res = await fetch(`${BASE}/evaluari`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: USER, problema: Number(p), sursa: src }) });
      r = await res.json();
      if (res.status === 429) { await sleep(2000); continue; }       // limita de trimiteri: mai încearcă
      if (!res.ok) throw new Error(`#${p}: ${r.error}`);
      break;
    }
    while (r.stare && r.stare !== 'gata') { await sleep(800); r = await (await fetch(`${BASE}/evaluari/${r.id}`)).json(); }
    const maxMs = Math.max(0, ...r.teste.map(t => t.ms));
    const maxMb = Math.max(0, ...r.teste.map(t => t.kb || 0)) / 1024;
    const line = `${p.padStart(3)} ${m.titlu.padEnd(22)} scor ${String(r.scor).padStart(3)}  timp max ${String(maxMs).padStart(4)} ms  mem max ${maxMb.toFixed(1).padStart(5)} MB  ${r.teste.map(t => t.verdict).join(',') || (r.log || '').split('\n')[0]}`;
    console.log(r.scor === 100 ? line : '!! ' + line);
    if (r.scor !== 100) bad++;
  }
  if (bad) { console.log(`${bad} soluții oficiale NU iau 100.`); process.exit(1); }
  console.log('Toate soluțiile oficiale iau 100.');
})().catch(e => { console.error(e.message); process.exit(1); });
