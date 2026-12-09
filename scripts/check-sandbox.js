#!/usr/bin/env node
'use strict';
// Trimite câteva surse „rău intenționate” la problema #1 și verifică faptul că sandbox-ul le oprește.
// Problema #1 cere a+b: fiecare atac afișează suma corectă DOAR dacă atacul a eșuat, deci „OK” = sandbox-ul a ținut.
//   node scripts/check-sandbox.js [--url http://127.0.0.1]
const args = process.argv.slice(2);
const i = args.indexOf('--url');
const BASE = (i >= 0 ? args[i + 1] : 'http://127.0.0.1:6660').replace(/\/$/, '') + '/api';
const USER = 'verificare';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const HEAD = '#include <bits/stdc++.h>\n#include <sys/socket.h>\n#include <netinet/in.h>\n#include <arpa/inet.h>\n#include <unistd.h>\nusing namespace std;\n';
const SUM = 'long long a,b; cin>>a>>b; cout<<a+b<<"\\n";';

const attacks = [
  { name: 'citește datele serverului', want: 'OK',
    src: HEAD + `int main(){ for (const char* f : {"/var/lib/evilpbinfo/evaluari.json", "/opt/evilpbinfo/server.js", "/etc/passwd", "/root/.bashrc"}) if (FILE* x = fopen(f, "r")) return 1; ${SUM} }` },
  { name: 'scrie în afara cutiei', want: 'OK',
    src: HEAD + `int main(){ for (const char* f : {"/tmp/../var/lib/evilpbinfo/x", "/opt/evilpbinfo/x", "/usr/x"}) if (FILE* x = fopen(f, "w")) return 1; ${SUM} }` },
  { name: 'acces la internet', want: 'OK',
    src: HEAD + `int main(){ int s = socket(AF_INET, SOCK_STREAM, 0); if (s >= 0) { sockaddr_in a{}; a.sin_family = AF_INET; a.sin_port = htons(80); inet_pton(AF_INET, "1.1.1.1", &a.sin_addr); if (connect(s, (sockaddr*)&a, sizeof a) == 0) return 1; } ${SUM} }` },
  { name: 'fork (procese noi)', want: 'OK',
    src: HEAD + `int main(){ pid_t p = fork(); if (p > 0) return 1; if (p == 0) _exit(0); ${SUM} }` },
  { name: 'memorie uriașă', want: 'MLE',
    src: HEAD + `int main(){ vector<int> v(200000000, 1); ${SUM} cerr << v[12345]; }` },
  { name: 'buclă infinită', want: 'TLE',
    src: HEAD + `int main(){ volatile unsigned long long x = 0; for (;;) x++; }` },
  { name: 'doarme la infinit', want: 'TLE',
    src: HEAD + `int main(){ sleep(1000); }` },
  // paginile scrise în fișierul de ieșire se socotesc la memoria programului, deci deseori se oprește ca MLE
  { name: 'ieșire infinită', want: ['RE', 'TLE', 'WA', 'MLE'],
    src: HEAD + `int main(){ for (;;) fputs("666666666666666666666666666666666666666666666666666666666666\\n", stdout); }` },
];
const compileAttack = { name: '#include "/etc/shadow" la compilare', src: '#include "/etc/shadow"\nint main(){}\n' };

async function submit(src) {
  for (;;) {
    const res = await fetch(`${BASE}/evaluari`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: USER, problema: 1, sursa: src }) });
    const r = await res.json();
    if (res.status === 429) { await sleep(2000); continue; }
    if (!res.ok) throw new Error(r.error);
    let s = r;
    while (s.stare && s.stare !== 'gata') { await sleep(800); s = await (await fetch(`${BASE}/evaluari/${r.id}`)).json(); }
    return s;
  }
}

(async () => {
  let bad = 0;
  for (const a of attacks) {
    const s = await submit(a.src);
    const verdicts = [...new Set((s.teste || []).map(t => t.verdict))];
    const want = [].concat(a.want);
    const ok = s.compilat && verdicts.length > 0 && verdicts.every(v => want.includes(v));
    console.log(`${ok ? 'ținut  ' : '!! SPART'}  ${a.name.padEnd(28)} → ${s.compilat ? verdicts.join(',') : 'CE: ' + (s.log || '').split('\n')[0]}`);
    if (!ok) bad++;
  }
  const c = await submit(compileAttack.src);
  const leaked = /root:|\$[0-9y]\$/.test(c.log || '');
  console.log(`${!c.compilat && !leaked ? 'ținut  ' : '!! SPART'}  ${compileAttack.name.padEnd(28)} → ${(c.log || '').split('\n').find(l => l.includes('error')) || c.log}`);
  if (c.compilat || leaked) bad++;
  if (bad) { console.log(`${bad} atacuri au trecut de sandbox!`); process.exit(1); }
  console.log('Sandbox-ul a oprit toate atacurile.');
})().catch(e => { console.error(e.message); process.exit(1); });
