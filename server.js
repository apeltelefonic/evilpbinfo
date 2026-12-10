'use strict';
/*
 * evil pbinfo — server HTTP + evaluator C++ cu coadă.
 *
 * Evaluatorul:
 *   - "isolate" (Linux, implicit dacă există): fiecare compilare și fiecare test rulează în sandbox-ul isolate
 *     (limite de timp și memorie, fără rețea, fără acces la fișierele serverului);
 *   - "unsafe" (pentru dezvoltare locală): rulează direct, fără sandbox. Refuză să pornească pe o adresă publică.
 *
 * Variabile de mediu (toate opționale):
 *   PORT=6660  HOST=127.0.0.1  JUDGE=isolate|unsafe  WORKERS=1  TIME_FACTOR=1
 *   DATA_DIR=./data  ISOLATE=isolate  GPP=g++  TRUST_PROXY=0
 * Fără dependențe npm: doar module Node incluse.
 */
const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const os = require('os');
const { spawn, spawnSync } = require('child_process');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const PROBLEMS_DIR = path.join(ROOT, 'problems');
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const SOURCES_DIR = path.join(DATA_DIR, 'surse');
const SUBS_FILE = path.join(DATA_DIR, 'evaluari.json');

const CFG = {
  port: Number(process.env.PORT) || 6660,
  host: process.env.HOST || '127.0.0.1',
  workers: Math.max(1, Number(process.env.WORKERS) || 1),
  timeFactor: Number(process.env.TIME_FACTOR) || 1,
  isolate: process.env.ISOLATE || 'isolate',
  gpp: process.env.GPP || 'g++',
  trustProxy: process.env.TRUST_PROXY === '1',
  maxQueue: 100,
  minSecondsBetweenSubmits: 5,
  maxSource: 64 * 1024,
};
CFG.judge = process.env.JUDGE || (process.platform === 'linux' && hasCommand(CFG.isolate) ? 'isolate' : 'unsafe');

function hasCommand(cmd) {
  const r = spawnSync(cmd, ['--version'], { stdio: 'ignore' });
  return !r.error;
}
function log(...a) { console.log(new Date().toISOString().slice(11, 19), ...a); }

/* ---------------- capitole și probleme ---------------- */
const chaptersJson = fs.readFileSync(path.join(PROBLEMS_DIR, 'capitole.json'), 'utf8');
const chapters = new Map();
for (const cls of JSON.parse(chaptersJson).clase)
  for (const g of cls.grupe)
    for (const c of g.capitole)
      chapters.set(c.id, { clasa: cls.clasa, grupa: g.id, grupaTitlu: g.titlu, capitolTitlu: c.titlu });

const problems = new Map();
for (const name of fs.readdirSync(PROBLEMS_DIR)) {
  const dir = path.join(PROBLEMS_DIR, name);
  const jf = path.join(dir, 'problem.json');
  if (!fs.statSync(dir).isDirectory() || !fs.existsSync(jf)) continue;
  const meta = JSON.parse(fs.readFileSync(jf, 'utf8'));
  const ch = chapters.get(meta.capitol);
  if (!ch) { log(`Problema ${meta.id}: capitol necunoscut '${meta.capitol}', o ignor`); continue; }
  Object.assign(meta, ch);
  const testDir = path.join(dir, 'tests');
  const tests = fs.existsSync(testDir)
    ? fs.readdirSync(testDir).filter(f => f.endsWith('.in')).map(f => parseInt(f, 10)).sort((a, b) => a - b)
        .map(n => ({ in: path.join(testDir, `${n}.in`), ok: path.join(testDir, `${n}.ok`) }))
    : [];
  if (!tests.length) log(`Problema ${meta.id}: nu are teste (rulează build-tests.sh)`);
  problems.set(Number(meta.id), { meta, tests });
}
log(`Probleme încărcate: ${problems.size}`);

const memKB = m => { const x = /(\d+)\s*MB/i.exec(String(m || '')); return (x ? Number(x[1]) : 64) * 1024; };

/* ---------------- evaluări ---------------- */
fs.mkdirSync(SOURCES_DIR, { recursive: true });
let subs = [];
if (fs.existsSync(SUBS_FILE)) {
  const raw = fs.readFileSync(SUBS_FILE, 'utf8').replace(/^﻿/, '');
  subs = raw.trim() ? JSON.parse(raw) : [];
  if (!Array.isArray(subs)) subs = [subs];
}
const subById = new Map(subs.map(s => [s.id, s]));
let saving = Promise.resolve();
function saveSubs() {
  // scriere atomică, serializată
  saving = saving.then(async () => {
    const tmp = SUBS_FILE + '.tmp';
    await fsp.writeFile(tmp, JSON.stringify(subs));
    await fsp.rename(tmp, SUBS_FILE);
  }).catch(e => log('Eroare la salvare:', e.message));
  return saving;
}
/* ---------------- pluginuri: starea lui John și a lui Verity, pe cont ---------------- */
// conturile n-au parolă (doar nume), deci starea e „a contului” în același sens: o vede oricine intră cu numele tău
const PLUGINS_FILE = path.join(DATA_DIR, 'pluginuri.json');
const PLUGIN_NAMES = ['john', 'verity'];
const plugins = new Map();
if (fs.existsSync(PLUGINS_FILE)) {
  try { for (const [u, st] of Object.entries(JSON.parse(fs.readFileSync(PLUGINS_FILE, 'utf8').replace(/^\uFEFF/, '') || '{}'))) plugins.set(u, st); }
  catch (e) { log('pluginuri.json nu se poate citi:', e.message); }
}
let pluginsTimer = null, pluginsSaving = Promise.resolve();
function writePlugins() {
  pluginsSaving = pluginsSaving.then(async () => {
    const tmp = PLUGINS_FILE + '.tmp';
    await fsp.writeFile(tmp, JSON.stringify(Object.fromEntries(plugins)));
    await fsp.rename(tmp, PLUGINS_FILE);
  }).catch(e => log('Eroare la salvarea pluginurilor:', e.message));
  return pluginsSaving;
}
function savePlugins() {   // cel mult o scriere pe secundă
  if (!pluginsTimer) pluginsTimer = setTimeout(() => { pluginsTimer = null; writePlugins(); }, 1000);
}
// păstrează doar valori simple (număr, text scurt, da/nu) în obiecte mici, pe cel mult 3 niveluri
function cleanPluginValue(v, depth) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'string') return v.slice(0, 200);
  if (!v || typeof v !== 'object' || Array.isArray(v) || depth > 3) return undefined;
  const out = {};
  for (const [k, x] of Object.entries(v).slice(0, 40)) {
    if (!/^[a-zA-Z][a-zA-Z0-9]{0,31}$/.test(k)) continue;
    const c = cleanPluginValue(x, depth + 1);
    if (c !== undefined) out[k] = c;
  }
  return out;
}
function cleanPlugins(obj) {
  const out = {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  for (const name of PLUGIN_NAMES) {
    const c = cleanPluginValue(obj[name], 1);
    if (c && typeof c === 'object' && Object.keys(c).length) out[name] = c;
  }
  return out;
}
const pluginWrites = new Map();   // ip -> { t, n }: cel mult 90 de salvări pe minut
function pluginWriteAllowed(ip) {
  const now = Date.now();
  if (pluginWrites.size > 5000) for (const [k, w] of pluginWrites) if (now - w.t > 60000) pluginWrites.delete(k);
  let w = pluginWrites.get(ip);
  if (!w || now - w.t > 60000) { w = { t: now, n: 0 }; pluginWrites.set(ip, w); }
  return ++w.n <= 90;
}

const summary = s => ({ id: s.id, user: s.user, problema: s.problema, titlu: s.titlu, scor: s.scor, compilat: s.compilat, data: s.data, stare: s.stare || 'gata' });

/* ---------------- coada ---------------- */
const queue = [];
const lastSubmitByIp = new Map();
let busyWorkers = 0;
for (const s of subs) if (s.stare && s.stare !== 'gata') { s.stare = 'in_asteptare'; queue.push(s.id); }
if (queue.length) log(`Reiau ${queue.length} evaluări rămase în coadă`);

function queuePosition(id) { const i = queue.indexOf(id); return i < 0 ? 0 : i + 1; }

async function worker(box) {
  for (;;) {
    const id = queue.shift();
    if (id === undefined) { await new Promise(r => setTimeout(r, 300)); continue; }
    const s = subById.get(id);
    const prob = s && problems.get(s.problema);
    if (!s || !prob) continue;
    busyWorkers++;
    s.stare = 'in_evaluare';
    const t0 = Date.now();
    try {
      const src = await fsp.readFile(path.join(SOURCES_DIR, `${id}.cpp`), 'utf8');
      const res = CFG.judge === 'isolate' ? await judgeIsolate(box, prob, src) : await judgeUnsafe(prob, src);
      Object.assign(s, res);
    } catch (e) {
      log(`#${id}: eroare internă: ${e.message}`);
      Object.assign(s, { compilat: false, scor: 0, teste: [], log: 'Eroare internă a evaluatorului. Nu e vina ta. De data asta.' });
    }
    s.stare = 'gata';
    busyWorkers--;
    log(`#${id} ${s.user} → problema ${s.problema}: ${s.compilat ? s.scor + ' puncte' : 'CE'} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    saveSubs();
  }
}

/* ---------------- rulare procese ---------------- */
function run(cmd, args, { cwd, input, timeoutMs = 60000, maxOut = 1 << 20 } = {}) {
  return new Promise(resolve => {
    const t0 = process.hrtime.bigint();
    let p;
    try { p = spawn(cmd, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] }); }
    catch (e) { resolve({ code: -1, stdout: '', stderr: e.message, timedOut: false, ms: 0 }); return; }
    let out = '', err = '', timedOut = false;
    p.stdout.on('data', d => { if (out.length < maxOut) out += d; });
    p.stderr.on('data', d => { if (err.length < maxOut) err += d; });
    p.stdin.on('error', () => {});
    const timer = setTimeout(() => { timedOut = true; p.kill('SIGKILL'); }, timeoutMs);
    p.on('error', e => { err += e.message; });
    p.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ code, signal, stdout: out, stderr: err, timedOut, ms: Number(process.hrtime.bigint() - t0) / 1e6 });
    });
    if (input !== undefined && input !== null) p.stdin.end(input); else p.stdin.end();
  });
}

const tokens = s => s.split(/\s+/).filter(Boolean);
function sameOutput(got, want) {
  const a = tokens(got), b = tokens(want);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
const clip = (s, n) => (s && s.length > n ? s.slice(0, n) + '\n[...]' : s || '');
function scoreOf(results) {
  const ok = results.filter(r => r.verdict === 'OK').length;
  return results.length ? Math.round(100 * ok / results.length) : 0;
}
function withPoints(results) {
  const each = results.length ? Math.floor(100 / results.length) : 0;
  return results.map(r => ({ ...r, puncte: r.verdict === 'OK' ? each : 0 }));
}

/* ---------------- evaluator isolate ---------------- */
function parseMeta(text) {
  const m = {};
  for (const line of text.split('\n')) { const i = line.indexOf(':'); if (i > 0) m[line.slice(0, i)] = line.slice(i + 1); }
  return m;
}
async function isolate(box, args, opts) {
  return run(CFG.isolate, ['--cg', `--box-id=${box}`, ...args], opts);
}
async function judgeIsolate(box, prob, src) {
  await isolate(box, ['--cleanup']);
  const init = await isolate(box, ['--init']);
  if (init.code !== 0) throw new Error('isolate --init: ' + init.stderr.trim());
  const boxDir = path.join(init.stdout.trim(), 'box');
  const metaFile = path.join(os.tmpdir(), `evilpb-meta-${box}.txt`);
  try {
    await fsp.writeFile(path.join(boxDir, 'sursa.cpp'), src);
    // compilarea rulează și ea în sandbox: altfel #include "/etc/..." ar scurge fișiere în mesajele de eroare
    const c = await isolate(box, ['--processes=64', '--cg-mem=700000', '--time=20', '--wall-time=60', '--fsize=262144',
      '--env=PATH=/usr/bin:/bin', '--stderr=compilare.txt', `--meta=${metaFile}`,
      '--run', '--', '/usr/bin/g++', '-O2', '-std=c++17', '-pipe', '-o', 'sol', 'sursa.cpp'], { timeoutMs: 90000 });
    const cmeta = parseMeta(await fsp.readFile(metaFile, 'utf8').catch(() => ''));
    let clog = await fsp.readFile(path.join(boxDir, 'compilare.txt'), 'utf8').catch(() => '');
    clog = clog.split('/box/').join('');
    if (c.code === 2 || cmeta.status === 'XX') throw new Error('isolate (compilare): ' + (cmeta.message || c.stderr.trim()));
    if (cmeta.status === 'TO') return { compilat: false, scor: 0, teste: [], log: 'Compilarea a durat prea mult. Template-urile tale au răsuflat.' };
    if (c.code !== 0 || !fs.existsSync(path.join(boxDir, 'sol'))) return { compilat: false, scor: 0, teste: [], log: clip(clog, 4000) };

    const meta = prob.meta;
    const tl = Number(meta.timp) * CFG.timeFactor;
    const mem = memKB(meta.memorie);
    const fis = meta.fisier;
    const results = [];
    for (let i = 0; i < prob.tests.length; i++) {
      const t = prob.tests[i];
      for (const f of ['input.txt', 'output.txt', 'err.txt', `${fis}.in`, `${fis}.out`]) await fsp.rm(path.join(boxDir, f), { force: true });
      await fsp.copyFile(t.in, path.join(boxDir, fis ? `${fis}.in` : 'input.txt'));
      const args = [`--time=${tl}`, `--wall-time=${tl * 3 + 1}`, '--extra-time=0.2', `--cg-mem=${mem}`, `--stack=${mem}`,
        '--fsize=131072', '--processes=1', `--meta=${metaFile}`, '--stderr=err.txt'];
      if (!fis) args.push('--stdin=input.txt', '--stdout=output.txt');
      const r = await isolate(box, [...args, '--run', '--', './sol'], { timeoutMs: (tl * 3 + 10) * 1000 });
      const m = parseMeta(await fsp.readFile(metaFile, 'utf8').catch(() => ''));
      if (r.code === 2 || m.status === 'XX') throw new Error('isolate (test): ' + (m.message || r.stderr.trim()));
      const ms = Math.round(Number(m.time || 0) * 1000);
      // max-rss, nu cg-mem: cg-mem include și cache rămas de la rulări anterioare din aceeași cutie
      const kb = Number(m['max-rss'] || 0);
      let verdict = 'OK', exit = Number(m.exitcode || 0);
      if (m['cg-oom-killed'] || kb > mem) verdict = 'MLE';
      else if (m.status === 'TO') verdict = 'TLE';
      else if (m.status === 'SG') { verdict = 'RE'; exit = -Number(m.exitsig || 0); }
      else if (m.status === 'RE') verdict = 'RE';
      else {
        const outFile = path.join(boxDir, fis ? `${fis}.out` : 'output.txt');
        const got = await fsp.readFile(outFile, 'utf8').catch(() => null);
        if (got === null) verdict = 'MISSING';
        else if (!sameOutput(got, await fsp.readFile(t.ok, 'utf8'))) verdict = 'WA';
      }
      results.push({ nr: i + 1, verdict, ms, kb, exit });
    }
    return { compilat: true, scor: scoreOf(results), teste: withPoints(results), log: clip(clog, 2000) };
  } finally {
    await isolate(box, ['--cleanup']);
  }
}

/* ---------------- evaluator fără sandbox (doar dezvoltare locală) ---------------- */
async function judgeUnsafe(prob, src) {
  const work = await fsp.mkdtemp(path.join(os.tmpdir(), 'evilpb-'));
  try {
    await fsp.writeFile(path.join(work, 'sursa.cpp'), src);
    const exe = path.join(work, process.platform === 'win32' ? 'sol.exe' : 'sol');
    const extra = process.platform === 'win32' ? ['-static', '-Wl,--stack=268435456'] : [];
    const c = await run(CFG.gpp, ['-O2', '-std=c++17', ...extra, '-o', exe, 'sursa.cpp'], { cwd: work, timeoutMs: 60000 });
    const clog = c.stderr.split(work + path.sep).join('');
    if (c.timedOut) return { compilat: false, scor: 0, teste: [], log: 'Compilarea a durat prea mult.' };
    if (c.code !== 0 || !fs.existsSync(exe)) return { compilat: false, scor: 0, teste: [], log: clip(clog, 4000) };
    const meta = prob.meta, fis = meta.fisier;
    const limitMs = Number(meta.timp) * 1000 * CFG.timeFactor;
    await run(exe, [], { cwd: work, input: '', timeoutMs: 3000 }); // încălzire (antivirus la prima rulare)
    const results = [];
    for (let i = 0; i < prob.tests.length; i++) {
      const t = prob.tests[i];
      const input = await fsp.readFile(t.in);
      if (fis) { await fsp.writeFile(path.join(work, `${fis}.in`), input); await fsp.rm(path.join(work, `${fis}.out`), { force: true }); }
      const r = await run(exe, [], { cwd: work, input: fis ? '' : input, timeoutMs: limitMs + 400, maxOut: 256 << 20 });
      let verdict = 'OK';
      if (r.timedOut || r.ms > limitMs + 150) verdict = 'TLE';
      else if (r.code !== 0) verdict = 'RE';
      else {
        const got = fis ? await fsp.readFile(path.join(work, `${fis}.out`), 'utf8').catch(() => null) : r.stdout;
        if (got === null) verdict = 'MISSING';
        else if (!sameOutput(got, await fsp.readFile(t.ok, 'utf8'))) verdict = 'WA';
      }
      results.push({ nr: i + 1, verdict, ms: Math.round(Math.min(r.ms, limitMs + 400)), kb: 0, exit: r.code ?? -1 });
    }
    return { compilat: true, scor: scoreOf(results), teste: withPoints(results), log: clip(clog, 2000) };
  } finally {
    await fsp.rm(work, { recursive: true, force: true });
  }
}

/* ---------------- HTTP ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8' };

function send(res, code, body, type, extraHeaders = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(code, { 'Content-Type': type, 'Content-Length': buf.length, 'X-Content-Type-Options': 'nosniff', ...extraHeaders });
  res.end(res.req.method === 'HEAD' ? undefined : buf);
}
const json = (res, obj, code = 200) => send(res, code, JSON.stringify(obj), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
const fail = (res, code, msg) => json(res, { error: msg }, code);

function readBody(req, limit = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('prea mare')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
function clientIp(req) {
  if (CFG.trustProxy && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
  return req.socket.remoteAddress || '?';
}

function problemList() {
  return [...problems.keys()].sort((a, b) => a - b).map(id => {
    const m = problems.get(id).meta;
    const mine = subs.filter(s => s.problema === id && (s.stare || 'gata') === 'gata');
    return { id: m.id, titlu: m.titlu, dificultate: m.dificultate, capitol: m.capitol, capitolTitlu: m.capitolTitlu, grupa: m.grupa,
      grupaTitlu: m.grupaTitlu, clasa: m.clasa, cerinta: m.cerinta, fisier: m.fisier, autor: m.autor,
      evaluari: mine.length, corecte: mine.filter(s => s.scor === 100).length };
  });
}
function bestScores(name) {
  const best = {};
  let count = 0, first = null;
  for (const s of subs) {
    if (s.user !== name || (s.stare || 'gata') !== 'gata') continue;
    count++; if (!first) first = s.data;
    const k = String(s.problema);
    if (!(k in best) || best[k] < s.scor) best[k] = s.scor;
  }
  return { best, count, first };
}
function ranking() {
  const users = new Map();
  for (const s of subs) {
    if ((s.stare || 'gata') !== 'gata') continue;
    if (!users.has(s.user)) users.set(s.user, { best: {}, n: 0 });
    const u = users.get(s.user); u.n++;
    const k = String(s.problema);
    if (!(k in u.best) || u.best[k] < s.scor) u.best[k] = s.scor;
  }
  return [...users.entries()].map(([user, u]) => {
    const v = Object.values(u.best);
    return { user, puncte: v.reduce((a, b) => a + b, 0), rezolvate: v.filter(x => x === 100).length, incercate: v.length, evaluari: u.n };
  }).sort((a, b) => b.puncte - a.puncte || a.evaluari - b.evaluari);
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname, method = req.method;
  let m;

  if (p === '/api/info' && method === 'GET')
    return json(res, { judge: CFG.judge, memorieVerificata: CFG.judge === 'isolate', coada: queue.length, inLucru: busyWorkers, workers: CFG.workers, timeFactor: CFG.timeFactor });
  if (p === '/api/probleme' && method === 'GET') return json(res, problemList());
  if ((m = p.match(/^\/api\/probleme\/(\d+)$/)) && method === 'GET') {
    const pr = problems.get(Number(m[1]));
    if (!pr) return fail(res, 404, 'Problema nu există. Ca și șansele tale.');
    const mine = subs.filter(s => s.problema === pr.meta.id && (s.stare || 'gata') === 'gata');
    return json(res, { problema: pr.meta, teste: pr.tests.length, evaluari: mine.length, corecte: mine.filter(s => s.scor === 100).length });
  }
  if (p === '/api/capitole' && method === 'GET') return send(res, 200, chaptersJson, 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
  if (p === '/api/clasament' && method === 'GET') return json(res, ranking());
  if (p === '/api/statistici' && method === 'GET') {
    const done = subs.filter(s => (s.stare || 'gata') === 'gata');
    return json(res, { probleme: problems.size, evaluari: done.length, utilizatori: new Set(done.map(s => s.user)).size, corecte: done.filter(s => s.scor === 100).length });
  }
  if ((m = p.match(/^\/api\/utilizatori\/([A-Za-z0-9_.\-]{1,24})$/)) && method === 'GET') {
    const name = m[1];
    const { best, count, first } = bestScores(name);
    const r = ranking();
    const loc = r.findIndex(x => x.user === name) + 1;
    const v = Object.values(best);
    return json(res, { user: name, evaluari: count, scoruri: best, puncte: v.reduce((a, b) => a + b, 0), loc,
      rezolvate: v.filter(x => x === 100).length, incercate: v.length, primaEvaluare: first });
  }
  if (p === '/api/evaluari' && method === 'GET') {
    const u = url.searchParams.get('user'), pr = url.searchParams.get('problema');
    const out = [];
    for (let i = subs.length - 1; i >= 0 && out.length < 100; i--) {
      const s = subs[i];
      if (u && s.user !== u) continue;
      if (pr && String(s.problema) !== pr) continue;
      out.push({ ...summary(s), pozitie: queuePosition(s.id) });
    }
    return json(res, out);
  }
  if ((m = p.match(/^\/api\/evaluari\/(\d+)$/)) && method === 'GET') {
    const s = subById.get(Number(m[1]));
    if (!s) return fail(res, 404, 'Evaluarea nu există.');
    const sursa = await fsp.readFile(path.join(SOURCES_DIR, `${s.id}.cpp`), 'utf8').catch(() => '');
    return json(res, { ...s, stare: s.stare || 'gata', pozitie: queuePosition(s.id), sursa });
  }
  if (p === '/api/evaluari' && method === 'POST') {
    let data;
    try { data = JSON.parse(await readBody(req)); } catch { return fail(res, 400, 'Cerere invalidă.'); }
    const user = String(data.user || ''), pid = Number(data.problema), src = String(data.sursa || '');
    if (!/^[A-Za-z0-9_.\-]{2,24}$/.test(user)) return fail(res, 400, 'Utilizator invalid.');
    const prob = problems.get(pid);
    if (!prob) return fail(res, 404, 'Problema nu există.');
    if (!src.trim()) return fail(res, 400, 'Sursa e goală. Ca și capul tău.');
    if (Buffer.byteLength(src) > CFG.maxSource) return fail(res, 400, 'Sursa depășește 64 KB. Scrii roman, nu soluție.');
    if (!prob.tests.length) return fail(res, 503, 'Problema nu are teste încă. Diavolul le scrie.');
    if (queue.length >= CFG.maxQueue) return fail(res, 503, 'Coada e plină. Iadul are și el capacitate limitată. Revino peste un minut.');
    if (queue.some(id => subById.get(id)?.user === user)) return fail(res, 429, 'Ai deja o soluție la coadă. Răbdare, păcătosule.');
    const ip = clientIp(req), now = Date.now();
    if (now - (lastSubmitByIp.get(ip) || 0) < CFG.minSecondsBetweenSubmits * 1000) return fail(res, 429, 'Prea repede. Respiră. Citește enunțul. Apoi mai trimite.');
    lastSubmitByIp.set(ip, now);

    const id = subs.length ? subs[subs.length - 1].id + 1 : 1;
    await fsp.writeFile(path.join(SOURCES_DIR, `${id}.cpp`), src);
    const s = { id, user, problema: pid, titlu: prob.meta.titlu, scor: 0, compilat: true, log: '', teste: [],
      data: new Date().toISOString().slice(0, 19), lungime: src.length, stare: 'in_asteptare' };
    subs.push(s); subById.set(id, s); queue.push(id);
    saveSubs();
    return json(res, { ...s, pozitie: queuePosition(id) }, 202);
  }
  if ((m = p.match(/^\/api\/pluginuri\/([A-Za-z0-9_.\-]{2,24})$/))) {
    const name = m[1];
    if (method === 'GET') return json(res, plugins.get(name) || {});
    if (method !== 'PUT') return fail(res, 405, 'Metodă nepermisă.');
    if (!pluginWriteAllowed(clientIp(req))) return fail(res, 429, 'Prea multe modificări. Pluginurile au nevoie de odihnă.');
    let data;
    try { data = JSON.parse(await readBody(req, 16 * 1024)); } catch { return fail(res, 400, 'Cerere invalidă.'); }
    const st = cleanPlugins(data);
    if (!plugins.has(name) && plugins.size >= 100000) return fail(res, 507, 'Iadul e plin. Nu mai încap pluginuri.');
    if (Object.keys(st).length) plugins.set(name, st); else plugins.delete(name);
    savePlugins();
    return json(res, st);
  }
  if (p.startsWith('/api/')) return fail(res, 404, 'Rută necunoscută.');

  // fișiere statice
  if (method !== 'GET' && method !== 'HEAD') return fail(res, 405, 'Metodă nepermisă.');
  let rel = decodeURIComponent(p).replace(/^\/+/, '') || 'index.html';
  let file = path.resolve(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) file = path.join(PUBLIC_DIR, 'index.html');
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  return send(res, 200, await fsp.readFile(file), type, { 'Cache-Control': 'no-cache' });
}

/* ---------------- pornire ---------------- */
const localOnly = ['127.0.0.1', 'localhost', '::1'].includes(CFG.host);
if (CFG.judge !== 'isolate' && !localOnly && process.env.ALLOW_UNSAFE !== '1') {
  console.error('Refuz să pornesc: evaluatorul fără sandbox ("unsafe") nu are voie pe o adresă publică. Instalează isolate sau folosește HOST=127.0.0.1.');
  process.exit(1);
}
const server = http.createServer((req, res) => {
  handle(req, res).catch(e => { log('Eroare:', e.message); if (!res.headersSent) fail(res, 500, 'Eroare internă.'); else res.end(); });
});
server.listen(CFG.port, CFG.host, () => {
  log(`evil pbinfo rulează pe http://${CFG.host}:${CFG.port}/  (evaluator: ${CFG.judge}, workers: ${CFG.workers}, factor timp: ${CFG.timeFactor})`);
  if (CFG.judge !== 'isolate') log('ATENȚIE: evaluator fără sandbox. Doar pentru dezvoltare locală.');
  for (let b = 0; b < CFG.workers; b++) worker(b);
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, async () => {
  log('Opresc...');
  if (pluginsTimer) { clearTimeout(pluginsTimer); pluginsTimer = null; writePlugins(); }
  await Promise.all([saving, pluginsSaving]);
  process.exit(0);
});
