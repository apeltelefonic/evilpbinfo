'use strict';
/* evilpbinfo.iad — frontend (Bootstrap 5, identitate vizuală proprie în style.css) */

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (arr, seed) => arr[Math.abs(seed ?? Math.floor(Math.random() * 1e9)) % arr.length];
const ROMAN = { 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII' };

async function api(path, opts) {
  const r = await fetch('/api' + path, opts);
  let j = null;
  try { j = await r.json(); } catch { /* nimic */ }
  if (!r.ok) throw new Error((j && j.error) || ('Eroare ' + r.status));
  return j;
}

/* ---------------- cache ---------------- */
const cache = { probs: null, cap: null, me: null, info: null };
async function base() {
  if (!cache.probs || !cache.cap) [cache.probs, cache.cap] = await Promise.all([api('/probleme'), api('/capitole')]);
  return cache;
}
// /api/info există doar pe serverul Node (cu sandbox); serverul local PowerShell nu verifică memoria
async function info() {
  if (!cache.info) cache.info = await api('/info').catch(() => ({ judge: 'local', memorieVerificata: false }));
  return cache.info;
}
const pending = s => s && s.stare && s.stare !== 'gata';
async function me() {
  if (!user) return null;
  if (!cache.me) cache.me = await api('/utilizatori/' + encodeURIComponent(user));
  return cache.me;
}
function invalidate() { cache.probs = null; cache.me = null; }

/* ---------------- utilizator ---------------- */
let user = localStorage.getItem('evilpb_user') || '';
function setUser(u) {
  user = u;
  cache.me = null;
  if (u) localStorage.setItem('evilpb_user', u); else localStorage.removeItem('evilpb_user');
  renderNavUser();
  if (typeof Pluginuri !== 'undefined') Pluginuri.use(u);   // pluginurile țin de cont: se încarcă starea contului nou
}
function renderNavUser() {
  const nav = document.getElementById('navuser');
  if (user) {
    nav.innerHTML = `<li class="nav-item dropdown">
      <a class="nav-link dropdown-toggle d-flex align-items-center gap-2" href="#" role="button" data-bs-toggle="dropdown"><span class="avatar">${esc(user[0].toUpperCase())}</span> ${esc(user)} <span class="soul-chip" title="Suflet rămas"><i class="bi bi-fire"></i> <span id="navsoul">…</span></span></a>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><h6 class="dropdown-header">Suflet rămas: <span id="navsoul2">…</span></h6></li>
        <li><a class="dropdown-item" href="#/profil/${encodeURIComponent(user)}"><i class="bi bi-person me-2"></i>Profilul meu</a></li>
        <li><a class="dropdown-item" href="#/evaluari?user=${encodeURIComponent(user)}"><i class="bi bi-list-check me-2"></i>Evaluările mele</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item" href="javascript:void 0" id="logout"><i class="bi bi-box-arrow-right me-2"></i>Evadează</a></li>
      </ul></li>`;
    nav.querySelector('#logout').onclick = () => { setUser(''); toast('Ai evadat. Temporar.'); route(); };
    updateNavSoul();
  } else {
    nav.innerHTML = `<li class="nav-item"><a class="btn btn-primary btn-sm px-3" href="javascript:void 0" id="nlogin"><i class="bi bi-pen"></i> Semnează pactul</a></li>`;
    nav.querySelector('#nlogin').onclick = () => loginModal();
  }
}

/* suflet rămas = opusul nivelului de suferință (aceeași formulă ca în profil) */
const sufferOf = prof => Math.min(100, (prof?.evaluari ?? 0) * 4 + ((prof?.incercate ?? 0) - (prof?.rezolvate ?? 0)) * 10);
// fiecare indiciu cerut costă 2% din suflet (ținut local, în dosarul tău din browser)
const hintsUsed = () => Object.keys(localStorage).filter(k => k.startsWith('evilpb_hints_')).reduce((s, k) => s + (parseInt(localStorage.getItem(k), 10) || 0), 0);
const soulOf = prof => Math.max(0, 100 - sufferOf(prof) - (prof && prof.user === user ? hintsUsed() * 2 : 0));
async function updateNavSoul() {
  if (!user) return;
  try {
    const s = soulOf(await me()) + '%';
    for (const id of ['navsoul', 'navsoul2']) { const el = document.getElementById(id); if (el) el.textContent = s; }
  } catch { /* serverul doarme */ }
}

function modal(html, opts = {}) {
  const el = document.createElement('div');
  el.className = 'modal fade';
  el.tabIndex = -1;
  el.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content">${html}</div></div>`;
  document.body.appendChild(el);
  const m = new bootstrap.Modal(el, { backdrop: opts.static ? 'static' : true, keyboard: !opts.static });
  el.addEventListener('hidden.bs.modal', () => el.remove());
  m.show();
  return { el, close: () => m.hide() };
}

function loginForm(idp) {
  return `<form id="${idp}f">
    <div class="mb-2"><label class="form-label" for="${idp}u">Utilizator</label>
      <input class="form-control" id="${idp}u" maxlength="24" autocomplete="off" placeholder="2–24 caractere: litere, cifre, _ . -"></div>
    <div class="mb-2"><label class="form-label">Parola</label>
      <div class="form-control bg-body-tertiary text-body-secondary fst-italic">nu e nevoie, o știm deja</div></div>
    <div class="mb-2"><label class="form-label small text-body-secondary mb-0">Semnătura</label><div class="signature" id="${idp}s"></div></div>
    <div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="${idp}t">
      <label class="form-check-label small" for="${idp}t">Accept să-mi vând sufletul conform termenilor pe care nu i-am citit.</label></div>
    <div class="text-danger small mb-2" id="${idp}e"></div>
    <button class="btn btn-primary w-100" type="submit"><i class="bi bi-pen"></i> Semnez</button>
  </form>`;
}
function bindLoginForm(root, idp, after) {
  const inp = root.querySelector(`#${idp}u`), sig = root.querySelector(`#${idp}s`);
  inp.addEventListener('input', () => { sig.textContent = inp.value.trim(); });
  root.querySelector(`#${idp}f`).onsubmit = e => {
    e.preventDefault();
    const u = root.querySelector(`#${idp}u`).value.trim();
    const err = root.querySelector(`#${idp}e`);
    if (!/^[A-Za-z0-9_.\-]{2,24}$/.test(u)) { err.textContent = 'Nume invalid. Nici asta nu poți face corect?'; return; }
    if (!root.querySelector(`#${idp}t`).checked) { err.textContent = 'Trebuie să-ți vinzi sufletul. Așa merge sistemul.'; return; }
    setUser(u);
    toast(pick([`Bine ai venit, ${u}. Te așteptam.`, `${u}... numele ăsta l-am mai văzut pe lista neagră.`, `Salut, ${u}. Ușa se închide doar pe dinăuntru.`]));
    if (after) after(); else route();
  };
}
function loginModal(after) {
  const m = modal(`<div class="modal-header"><h5 class="modal-title ev-title">Pactul</h5>
      <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body"><p class="small text-body-secondary">Cont nou sau cont vechi, e același pact. Intrarea e gratuită. Ieșirea, nu.</p>${loginForm('m')}</div>`);
  m.el.addEventListener('shown.bs.modal', () => m.el.querySelector('#mu').focus());
  bindLoginForm(m.el, 'm', () => { m.close(); if (after) after(); else route(); });
}

/* ---------------- mici răutăți ---------------- */
function toast(msg, ms = 3500) {
  const t = document.createElement('div');
  t.className = 'toast align-items-center border-0 text-bg-dark';
  t.innerHTML = `<div class="d-flex"><div class="toast-body">😈 ${esc(msg)}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  document.getElementById('toasts').appendChild(t);
  t.addEventListener('hidden.bs.toast', () => t.remove());
  new bootstrap.Toast(t, { delay: ms }).show();
}

let savedTitle = document.title;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { savedTitle = document.title; document.title = 'Unde fugi? Problemele nu se rezolvă singure 👀'; }
  else document.title = savedTitle;
});
function setTitle(t) { document.title = t + ' - evilpbinfo.dev'; savedTitle = document.title; }

/* pactul de cookies: „Refuz” fuge de cursor, iar refuzul e oricum ignorat */
function cookieBar() {
  if (localStorage.getItem('evilpb_cookie')) return;
  const c = document.createElement('div');
  c.className = 'cookie-pact';
  c.innerHTML = `<div class="fw-semibold mb-1"><i class="bi bi-cookie"></i> Cookies și suflete</div>
    <p class="small mb-3">Folosim cookies ca să-ți ținem minte numele. Și sufletul. Mai ales sufletul.</p>
    <div class="d-flex gap-2"><button class="btn btn-sm btn-primary" id="ccy">Accept tot</button>
      <button class="btn btn-sm btn-outline-secondary" id="ccn">Refuz</button></div>`;
  document.body.appendChild(c);
  const close = msg => { localStorage.setItem('evilpb_cookie', '1'); c.remove(); toast(msg); };
  const no = c.querySelector('#ccn');
  let dodges = 0;
  no.addEventListener('mouseenter', () => {
    if (dodges >= 3) return;
    dodges++;
    no.style.transform = `translate(${Math.round(40 + Math.random() * 110)}px, ${-Math.round(10 + Math.random() * 70)}px)`;
    if (dodges === 3) { no.style.transform = ''; no.textContent = 'Bine, refuză'; }
  });
  c.querySelector('#ccy').onclick = () => close('Mulțumim. Sufletul va fi ridicat de la domiciliu.');
  no.onclick = () => close('Refuzul tău a fost înregistrat. Și ignorat. Cookies au fost acceptate oricum.');
}

function initTheme() {
  const sw = document.getElementById('themeSwitch');
  sw.checked = localStorage.getItem('evilpb_theme') === 'purgatoriu';
  sw.onchange = () => {
    const light = sw.checked;
    document.documentElement.setAttribute('data-bs-theme', light ? 'light' : 'dark');
    localStorage.setItem('evilpb_theme', light ? 'purgatoriu' : 'iad');
    toast(light ? 'Purgatoriu. Lumina nu te va salva.' : 'Bine ai revenit acasă.');
  };
  document.getElementById('contact').onclick = () => toast(pick(['Mesajul tău a fost trimis direct în coșul de gunoi.', 'Pentru reclamații, sună la 666. Nu răspunde nimeni.', 'Contact? Nu. Noi te contactăm pe tine.']));
  document.getElementById('search').onsubmit = async e => {
    e.preventDefault();
    const q = document.getElementById('searchq').value.trim();
    if (!q) return;
    const n = q.replace(/^#/, '');
    if (/^\d+$/.test(n)) {
      const { probs } = await base();
      if (probs.some(p => String(p.id) === n)) { location.hash = '#/probleme/' + n; return; }
    }
    location.hash = '#/probleme?q=' + encodeURIComponent(q);
  };
}

console.log('%c😈 evilpbinfo.iad', 'color:#c8102e;font-size:28px;font-weight:900');
console.log('%cCe cauți în consolă? Testele nu sunt aici. Am verificat. (Încearcă să tastezi 666 pe pagină. Pe propria răspundere.)', 'color:#888;font-size:13px');

/* statistici în subsol */
async function footStats() {
  try {
    const s = await api('/statistici');
    document.getElementById('fsouls').textContent = s.utilizatori;
    document.getElementById('fevals').textContent = s.evaluari;
    return s;
  } catch { return null; }
}

/* ochiul din hero urmărește cursorul */
document.addEventListener('mousemove', e => {
  const iris = document.getElementById('iris');
  if (!iris) return;
  const r = iris.ownerSVGElement.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 320);
  iris.setAttribute('transform', `translate(${(dx / d * 34 * k).toFixed(1)} ${(dy / d * 14 * k).toFixed(1)})`);
});

/* numărătoarea inversă până la judecata de apoi (miezul nopții, în fiecare zi) */
const pad2 = n => String(n).padStart(2, '0');
setInterval(() => {
  const el = document.getElementById('doom');
  if (!el) return;
  const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
  const s = Math.floor((end - now) / 1000);
  el.textContent = `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`;
}, 1000);

/* tastează 666 (în afara câmpurilor de text) pentru apocalipsă */
let typed = '';
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select, [contenteditable]') || e.key.length !== 1) return;
  typed = (typed + e.key).slice(-3);
  if (typed === '666' && !document.body.classList.contains('apocalypse')) { typed = ''; apocalypse(); }
});
function apocalypse() {
  document.body.classList.add('apocalypse');
  const rain = document.createElement('div');
  rain.className = 'rain';
  rain.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${Math.random() * 100}%;font-size:${14 + Math.random() * 22}px;--d:${(1.6 + Math.random() * 1.8).toFixed(2)}s;--w:${(Math.random() * 1.4).toFixed(2)}s;--r:${Math.round(Math.random() * 540 - 270)}deg">${pick(['🔥', '😈', '💀', '🔥', '⛓️'])}</i>`).join('');
  document.body.appendChild(rain);
  toast('Ai invocat ceva. Nu ne asumăm răspunderea.');
  setTimeout(() => document.body.classList.remove('apocalypse'), 1800);
  setTimeout(() => rain.remove(), 5200);
}

/* dacă stai degeaba prea mult, observăm */
let idleTimer = 0, idleNags = 0;
const resetIdle = () => {
  clearTimeout(idleTimer);
  if (idleNags >= 2) return;
  idleTimer = setTimeout(() => { idleNags++; toast(pick(['Te-ai blocat? Normal.', 'Nu te uita la ecran așa. Ecranul nu știe soluția.', 'Între timp, alți 3 oameni au luat 100. Doar zic.'])); }, 90000);
};
['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(ev => document.addEventListener(ev, resetIdle, { passive: true }));

/* ---------------- texte ---------------- */
// dificultatea afișată minte; la hover apare adevărul
const DIFF = {
  'ușoară': ['diff-usoara', 'var(--d-usoara)'],
  'medie': ['diff-medie', 'var(--d-medie)'],
  'dificilă': ['diff-dificila', 'var(--d-dificila)'],
  'concurs': ['diff-concurs', 'var(--d-concurs)'],
};
const DIFF_TIP = { 'ușoară': 'minciună', 'medie': 'adică grea', 'dificilă': 'abandonează', 'concurs': 'nici nu te uita' };
const diffBadge = d => { const [c] = DIFF[d] || ['text-bg-secondary']; return `<span class="badge diff ${c}" data-truth="${esc(DIFF_TIP[d] || d)}"><span class="lie">${esc(d)}</span></span>`; };
const diffColor = d => (DIFF[d] || [, 'var(--bs-border-color)'])[1];

const VERDICT = { OK: 'OK.', WA: 'Răspuns greșit.', TLE: 'Timp de execuție depășit.', RE: 'Eroare la execuție.', MISSING: 'Fișier de ieșire lipsă.', MLE: 'Memorie depășită.' };
const TESTCOMMENT = {
  OK: ['Ok. Nu te obișnui.', 'Corect. Probabil din greșeală.', 'Trecut. Testul era ușor, oricum.', 'Bine. Următorul e mai rău.'],
  WA: ['Nu.', 'Aproape. Adică deloc.', 'Ai afișat ceva. Nu ce trebuia.', 'Răspunsul tău e o opinie, nu un rezultat.', 'Off-by-one? Off-by-everything.'],
  TLE: ['Încă rulează în sufletul nostru.', 'Am așteptat. Am îmbătrânit.', 'O(n²)? Curajos.', 'Procesorul a cerut pensionare anticipată.'],
  RE: ['Programul s-a sinucis.', 'Segmentation fault. Ai atins ce nu trebuia.', 'A crăpat. Ca și moralul tău.', 'Vectorul de 10 elemente plânge.'],
  MISSING: ['Unde e fișierul? Scria în enunț.', 'cin/cout la o problemă cu fișiere. Clasic.', 'Fișierul de ieșire a fugit. Îl înțelegem.'],
  MLE: ['Ai cerut prea multă memorie. Ca de obicei, prea mult.', 'Vectorul de 10⁹ elemente nu a încăput. Surpriză.', 'Memoria e limitată. Ca și răbdarea noastră.'],
};
const ROAST = {
  ce: ['Nici măcar nu compilează. Compilatorul și-a luat concediu medical.', 'Eroare de compilare. Ai uitat ceva. Poate un „;”, poate talentul.',
       'Compilatorul a citit codul tău și a refuzat să participe.', 'Nu compilează. Asta e performanța minimă și ai ratat-o.'],
  zero: ['0 puncte. Ar fi fost mai eficient să nu trimiți nimic.', 'Felicitări! Ai greșit toate testele. Statistic, e o performanță.',
         'Am arătat codul tău altor programatori. Unul încă plânge.', 'Nici măcar exemplul din enunț? Era chiar acolo. Cu explicație.',
         'Zero. Cifra preferată a profesorului tău când vine vorba de tine.'],
  low: ['{s} puncte. Părinții tăi nu vor afla. Încă.', '{s} puncte. Ai trecut testele pe care le trec și cei care trimit fișier gol.',
        '{s} puncte. E un început. Al sfârșitului.', 'Ai luat {s}. Dacă împarți la zero, e aproape infinit. Gândește pozitiv.'],
  mid: ['{s} puncte. Jumătate de soluție, dublă dezamăgire.', '{s} puncte. Mediocritatea are un nume, și apare acum în clasament.',
        '{s} puncte. Undeva un long long plânge că nu l-ai folosit.', '{s} din 100. Exact cât să te enerveze, prea puțin ca să conteze.'],
  high: ['{s} puncte. „Aproape” e cel mai crud cuvânt din limba română.', '{s}. Un singur test te desparte de fericire. Rămâi acolo.',
         '{s} puncte. Atât de aproape încât doare. Exact cum ne place.', '{s}. Testul ăla pe care l-ai picat? L-am pus special pentru tine.'],
  full: ['100 de puncte. Suspect. Am anunțat comisia de etică.', 'Ai rezolvat-o. Nu te bucura, mai sunt multe pe care nu le vei rezolva.',
         '100. Probabil ai copiat. Nu putem dovedi. Încă.', '100 de puncte. Diavolul e impresionat. Asta nu e un lucru bun pentru tine.',
         '100. Ok. Acum fă-o fără să cauți pe internet.'],
  noFile: ['Problema citește din fișier. Scria în enunț. Cu litere de mărimea ego-ului tău.'],
};
function roastFor(sub) {
  let key;
  if (!sub.compilat) key = 'ce';
  else if (sub.scor === 100) key = 'full';
  else if (sub.scor === 0) key = 'zero';
  else if (sub.scor < 40) key = 'low';
  else if (sub.scor < 80) key = 'mid';
  else key = 'high';
  if (sub.compilat && sub.scor === 0 && (sub.teste || []).every(t => t.verdict === 'MISSING')) key = 'noFile';
  return pick(ROAST[key], sub.id * 7).replace('{s}', sub.scor);
}
const scoreBadge = (sub) => {
  if (pending(sub)) return `<span class="badge text-bg-info score-badge"><span class="spinner-border spinner-border-sm" style="width:.7rem;height:.7rem"></span> ${sub.stare === 'in_evaluare' ? 'se evaluează' : 'în coadă'}</span>`;
  if (!sub.compilat) return '<span class="badge text-bg-secondary score-badge">CE</span>';
  const c = sub.scor === 100 ? 'text-bg-success' : sub.scor === 0 ? 'text-bg-danger' : 'text-bg-warning';
  return `<span class="badge ${c} score-badge">${sub.scor}</span>`;
};
const bestBadge = s => s === undefined ? '' : `<span class="badge ${s === 100 ? 'text-bg-success' : s === 0 ? 'text-bg-danger' : 'text-bg-warning'} score-badge" title="Scorul tău maxim">${s}</span>`;
const fmtDate = (d, long) => { try { return new Date(d).toLocaleString('ro-RO', long ? { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return d; } };
const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
const summary = p => {
  const sentences = plain(p.cerinta).replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+(\s|$)/g) || [plain(p.cerinta)];
  let out = '';
  for (const s of sentences) { if (out.length >= 70) break; out += s; }
  return out.length > 240 ? out.slice(0, 237).trimEnd() + '...' : out.trim();
};
const avatar = (name, cls = '') => `<span class="avatar ${cls}">${esc((name || '?')[0].toUpperCase())}</span>`;
const catBadge = p => `<a class="badge cat" href="#/probleme?capitol=${p.capitol}">Clasa ${p.clasa} <i class="bi bi-arrow-right"></i> ${esc(p.grupaTitlu)} <i class="bi bi-arrow-right"></i> ${esc(p.capitolTitlu)}</a>`;
const ioText = p => p.fisier ? `<i class="bi bi-file-earmark-text"></i> ${esc(p.fisier)}.in / ${esc(p.fisier)}.out` : '<i class="bi bi-terminal"></i> tastatură / ecran';

const TIPS = [
  'Folosește <code>int</code> peste tot. Ce poate merge rău?',
  'Dacă nu merge, mai trimite o dată. Exact aceeași sursă. Poate se răzgândește serverul.',
  'Variabilele cu nume bune sunt pentru oamenii fericiți. Tu folosește <code>a</code>, <code>aa</code>, <code>aaa</code>.',
  '<code>#define int long long</code> rezolvă 40% din problemele vieții tale. Celelalte 60% nu se rezolvă.',
  'Citește enunțul. Toată lumea zice asta. Nimeni nu o face.',
];
const POSTS = [
  { t: 'Am renovat iadul', a: 'Lucifer', u: 'lucifer', d: '8 dec',
    b: 'Ne-am mutat la evilpbinfo.iad. E mai întunecat, mai cald și are un ochi care te urmărește. Am adăugat Sala rușinii, contestații (respinse automat) și indicii (inutile). Cine se plânge primește o problemă în plus.' },
  { t: 'Problemele de clasa a IX-a au fost reorganizate pe capitole', a: 'Lucifer', u: 'lucifer', d: '8 dec',
    b: 'Acum poți eșua în mod organizat: pe clase, categorii și subcategorii. Am adăugat și probleme noi. Le-am testat pe trei elevi. Doi încă nu au revenit.' },
  { t: 'Concursul de Informatică Infernal, ediția a 666-a', a: 'Comisia Infernală', u: 'comisia', d: '30 nov',
    b: 'Vă invităm să participați la concursul nostru anual. Durata: veșnicia. Subiectele: secrete. Premiile: nu există. Înscrierea: deja ai fost înscris, fără să întrebăm.' },
  { t: 'Am scos testul 1 de la toate problemele', a: 'Prof. Belzebut', u: 'belzebut', d: '13 nov',
    b: 'Doar glumeam. Sau nu. Verifică. Dacă exemplul din enunț trece și restul nu, problema nu e la noi.' },
];

/* ---------------- router ---------------- */
const routes = [
  [/^\/?$/, pageHome],
  [/^\/probleme-categorii\/(\d+)$/, pageClass],
  [/^\/probleme\/?$/, pageList],
  [/^\/probleme\/(\d+)(?:\/(enunt|evaluari|statistici|solutii))?$/, pageProblem],
  [/^\/problema-zilei$/, pageDaily],
  [/^\/evaluari\/?$/, pageSubs],
  [/^\/detalii-evaluare\/(\d+)$/, pageSub],
  [/^\/clasament\/?$/, pageRanking],
  [/^\/sala-rusinii\/?$/, pageShame],
  [/^\/pluginuri\/?$/, async () => { await John.page(); if (typeof Verity !== 'undefined') Verity.store(); }],
  [/^\/profil\/([A-Za-z0-9_.\-]+)$/, pageProfile],
  [/^\/despre\/?$/, pageAbout],
];
let routeSeq = 0;
async function route() {
  const full = (location.hash || '#/').slice(1);
  const [path, qs] = full.split('?');
  const params = new URLSearchParams(qs || '');
  const seq = ++routeSeq;
  // la navigare se închid ferestrele rămase deschise (contestații, pact)
  document.querySelectorAll('.modal.show').forEach(el => bootstrap.Modal.getInstance(el)?.hide());
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (!m) continue;
    app.innerHTML = '<div class="container my-5 text-center text-body-secondary"><div class="spinner-border spinner-border-sm me-2"></div>Se încarcă... nu te grăbi, oricum n-ai unde.</div>';
    try { await fn(...m.slice(1), params); }
    catch (e) {
      if (seq !== routeSeq) return;
      app.innerHTML = `<div class="container my-5"><div class="alert alert-danger"><h4 class="alert-heading">Ceva a ars.</h4><p class="mb-1">${esc(e.message)}</p><small>Serverul rulează? Pornește <code>start.cmd</code>.</small></div></div>`;
    }
    if (seq === routeSeq && !/^\/probleme\/\d+\/(evaluari|statistici|solutii)$/.test(path)) window.scrollTo(0, 0);
    return;
  }
  setTitle('404');
  app.innerHTML = `<div class="container my-5 text-center"><div style="font-size:5rem">🔥</div><h1 class="text-danger">404 - Pagina negăsită</h1>
    <p class="text-body-secondary">Pagina asta a ars. Ca și restul planurilor tale.</p><a class="btn btn-primary" href="#/">Înapoi în iad</a></div>`;
}
window.addEventListener('hashchange', route);
function bindRows(root = app) {
  root.querySelectorAll('tr[data-href]').forEach(tr => tr.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    location.hash = tr.dataset.href;
  }));
}
function dayIndex(n) { const d = new Date(); return (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % n; }

/* ---------------- acasă ---------------- */
const embers = n => Array.from({ length: n }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--d:${(5 + Math.random() * 6).toFixed(1)}s;--w:${(-Math.random() * 10).toFixed(1)}s;--dx:${Math.round(Math.random() * 120 - 60)}px"></i>`).join('');
const EYE = 'M8 60 Q100 -14 192 60 Q100 134 8 60 Z';
const EYE_SVG = `<svg class="watcher" viewBox="0 0 200 120" aria-hidden="true">
  <defs>
    <clipPath id="eyeclip"><path d="${EYE}"/></clipPath>
    <radialGradient id="irisg"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset=".85" stop-color="#b3121f"/><stop offset="1" stop-color="#4a0610"/></radialGradient>
    <radialGradient id="sclerag" r="60%"><stop offset="0" stop-color="#3a1114"/><stop offset="1" stop-color="#0c0405"/></radialGradient>
  </defs>
  <g class="lid">
    <path d="${EYE}" fill="url(#sclerag)"/>
    <g clip-path="url(#eyeclip)"><g id="iris">
      <circle cx="100" cy="60" r="34" fill="url(#irisg)"/>
      <ellipse cx="100" cy="60" rx="6.5" ry="27" fill="#090203"/>
      <circle cx="89" cy="47" r="5" fill="#fff" opacity=".5"/></g></g>
    <path d="${EYE}" fill="none" stroke="#ff6a1a" stroke-width="2.5"/>
  </g></svg>`;

async function pageHome() {
  setTitle('Arhiva de probleme de informatica malefice');
  const [{ probs, cap }, subs, profile, st] = await Promise.all([base(), api('/evaluari'), me(), api('/statistici')]);
  const potd = probs[dayIndex(probs.length)];
  const byClass = c => probs.filter(p => p.clasa === c);
  const fresh = probs.slice().sort((a, b) => b.id - a.id).slice(0, 6);
  const surv = st.evaluari ? Math.round(100 * st.corecte / st.evaluari) + '%' : '—';
  const soul = soulOf(profile);

  app.innerHTML = `
    <section class="hero">
      <div class="embers" aria-hidden="true">${embers(26)}</div>
      <div class="container"><div class="row align-items-center g-4">
        <div class="col-lg-8">
          <div class="ev-kicker"><i class="bi bi-fire"></i> Arhivă de probleme · ediția infernală</div>
          <h1 class="hero-title">Probleme de informatică.<br><span>Și de conștiință.</span></h1>
          <p class="hero-sub">${st.probleme} probleme originale, un evaluator C++ adevărat și mesaje de eroare scrise de cineva care nu te place.</p>
          <div class="d-flex gap-2 flex-wrap mt-4">
            <a class="btn btn-primary btn-lg" href="#/probleme/${potd.id}"><i class="bi bi-fire"></i> Problema zilei</a>
            <a class="btn btn-hell-ghost btn-lg" href="#/probleme">Toată arhiva</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><b>${st.probleme}</b><span>probleme</span></div>
            <div class="hero-stat"><b>${st.evaluari}</b><span>evaluări</span></div>
            <div class="hero-stat"><b>${st.utilizatori}</b><span>suflete</span></div>
            <div class="hero-stat"><b>${surv}</b><span>rată de supraviețuire</span></div>
          </div>
        </div>
        <div class="col-lg-4 text-center d-none d-lg-block">
          ${EYE_SVG}
          <div class="doom">Judecata de apoi în<b id="doom">--:--:--</b></div>
        </div>
      </div></div>
    </section>

    <div class="container my-4"><div class="row g-4">
      <div class="col-lg-8">
        <div class="card ev-card ev-feature mb-4">
          <div class="card-header d-flex align-items-center gap-2"><i class="bi bi-fire text-danger"></i> Problema zilei
            <span class="ms-auto small fw-normal text-body-secondary font-monospace d-none d-sm-inline">se schimbă la judecata de apoi</span></div>
          <div class="card-body">
            <div class="d-flex align-items-baseline gap-2 flex-wrap mb-2"><h3 class="m-0"><a href="#/probleme/${potd.id}" class="text-decoration-none">${esc(potd.titlu)}</a></h3><span class="pb-id">#${potd.id}</span></div>
            <p class="mb-3">${esc(summary(potd))}</p>
            <div class="d-flex gap-2 flex-wrap align-items-center">${diffBadge(potd.dificultate)} ${catBadge(potd)}
              <a class="btn btn-primary btn-sm ms-auto" href="#/probleme/${potd.id}">Rezolvă (dacă poți)</a></div>
            <p class="small text-body-secondary mt-3 mb-0">Statistic, nu o vei rezolva azi. Dar te rugăm, încearcă. Ne amuză.</p>
          </div></div>

        <div class="offer mb-4">
          <div><div class="ev-kicker">Ofertă infernală · doar azi · și mâine · și mereu</div>
            <div class="fw-bold mt-1">100 de puncte garantate <span class="old ms-1">66,60 lei</span> <span class="price ms-1">6,66 lei</span></div></div>
          <button class="btn btn-sm btn-primary ms-auto" id="adbtn">Vreau!</button>
        </div>

        <h2 class="ev-section mb-3"><i class="bi bi-megaphone"></i> Comunicate din Infern</h2>
        ${POSTS.map(p => `<article class="card post mb-3"><div class="card-body">
          <h5 class="mb-1">${esc(p.t)}</h5>
          <div class="small text-body-secondary mb-2">${avatar(p.a)} ${esc(p.a)} · ${p.d}</div>
          <p class="mb-0">${esc(p.b)}</p></div></article>`).join('')}
      </div>

      <div class="col-lg-4">
        ${user ? `<div class="card ev-card mb-4"><div class="card-header">Sufletul tău</div><div class="card-body small">
            <div class="d-flex align-items-center gap-2 mb-3">${avatar(user)} <a href="#/profil/${encodeURIComponent(user)}" class="fw-semibold">${esc(user)}</a></div>
            <div class="d-flex justify-content-between mb-1"><span>Suflet rămas</span><b>${soul}%</b></div>
            <div class="progress soul mb-3" style="height:10px"><div class="progress-bar" style="width:${soul}%"></div></div>
            <div class="d-flex justify-content-between"><span>Puncte</span><b>${profile?.puncte ?? 0}</b></div>
            <div class="d-flex justify-content-between"><span>Probleme rezolvate</span><b>${profile?.rezolvate ?? 0}</b></div>
            <div class="d-flex justify-content-between"><span>Evaluări</span><b>${profile?.evaluari ?? 0} <span class="fw-normal text-body-secondary">(${(profile?.evaluari ?? 0) > 5 ? 'regretate' : 'deocamdată'})</span></b></div></div></div>`
          : `<div class="card ev-card mb-4"><div class="card-header">Semnează pactul</div><div class="card-body">${loginForm('h')}</div>
              <div class="card-footer small text-body-secondary">Cont nou? E același pact. Surpriză.</div></div>`}
        <div class="card ev-card mb-4"><div class="card-header d-flex align-items-center"><span class="me-auto">Ultimele victime</span><a href="#/evaluari" class="small fw-normal font-monospace">toate</a></div>
          <div class="list-group list-group-flush">${subs.slice(0, 6).map(s => `<a class="list-group-item list-group-item-action small d-flex align-items-center gap-2" href="#/detalii-evaluare/${s.id}">
            ${scoreBadge(s)} <span class="text-truncate">${esc(s.user)} → ${esc(s.titlu)}</span></a>`).join('') || '<div class="list-group-item small text-body-secondary fst-italic">Liniștea dinaintea furtunii.</div>'}</div></div>
        <div class="card ev-card mb-4"><div class="card-header">Cercurile iadului</div><div class="card-body d-grid gap-2">
          ${cap.clase.map(c => `<a class="circle-tile" href="#/probleme-categorii/${c.clasa}"><span class="badge text-bg-secondary rounded-pill float-end">${byClass(c.clasa).length}</span><b>${esc(c.titlu)}</b><small>${esc(c.motto)}</small></a>`).join('')}
        </div></div>
        <div class="card ev-card mb-4"><div class="card-header">Proaspăt adăugate</div>
          <div class="list-group list-group-flush">${fresh.map(p => `<a class="list-group-item list-group-item-action small d-flex gap-2" href="#/probleme/${p.id}">
            <span class="pb-id">#${p.id}</span> <span class="text-truncate">${esc(p.titlu)}</span> <span class="ms-auto text-body-secondary text-nowrap">cl. ${ROMAN[p.clasa]}</span></a>`).join('')}</div></div>
        <div class="card ev-card"><div class="card-header">Sfatul zilei</div><div class="card-body small">${pick(TIPS, dayIndex(9999))}</div></div>
      </div>
    </div></div>`;
  if (!user) bindLoginForm(app, 'h');
  document.getElementById('adbtn').onclick = () => toast(pick(['Ha. Credeai că merge așa? Rezolvă problema.', 'Tranzacție refuzată: sufletul tău e deja gajat.', 'Am anunțat profesorul. Glumim. (Nu glumim.)']));
}

/* ---------------- categorii pe clase ---------------- */
async function pageClass(clasa) {
  const { probs, cap } = await base();
  const cls = cap.clase.find(c => String(c.clasa) === clasa);
  if (!cls) throw new Error('Clasa asta nu există. Încă.');
  setTitle('Categorii probleme');
  const count = id => probs.filter(p => p.capitol === id).length;
  app.innerHTML = `<div class="container my-4">
    <div class="ev-kicker">Cercul ${ROMAN[cls.clasa] || esc(cls.clasa)} al iadului</div>
    <h1 class="ev-title mb-1">${esc(cls.titlu)}</h1>
    <p class="text-body-secondary mb-4">${esc(cls.motto)}</p>
    <div class="row g-4 align-items-start">
      ${cls.grupe.map(g => {
        const total = g.capitole.reduce((s, c) => s + count(c.id), 0);
        return `<div class="col-lg-6"><div class="card ev-card">
          <div class="card-header d-flex align-items-center gap-2 py-2">
            <h5 class="m-0 flex-grow-1 ev-section">${esc(g.titlu)}</h5>
            <a class="btn btn-outline-primary btn-sm" href="#/probleme?grupa=${g.id}">Vezi probleme</a>
          </div>
          <div class="card-body p-2"><ul class="list-group">
            ${g.capitole.map(c => { const n = count(c.id); return `<li class="list-group-item chapter-item">
              <span class="name">${esc(c.titlu)}</span>
              <a class="badge text-bg-secondary text-decoration-none" href="#/probleme?capitol=${c.id}">${n} ${n === 1 ? 'problemă' : 'probleme'}</a>
              ${n ? '' : '<span class="small text-body-secondary fst-italic">în curând (amenințare)</span>'}</li>`; }).join('')}
          </ul></div>
          <div class="card-footer text-end small">${total} ${total === 1 ? 'problemă' : 'probleme'}</div>
        </div></div>`;
      }).join('')}
    </div></div>`;
}

/* ---------------- lista de probleme ---------------- */
async function pageList(params) {
  const [{ probs, cap }, profile] = await Promise.all([base(), me()]);
  setTitle('Probleme');
  const f = { clasa: params.get('clasa') || '', grupa: params.get('grupa') || '', capitol: params.get('capitol') || '', dif: params.get('dif') || '', q: params.get('q') || '' };
  // completează filtrele superioare din cele inferioare
  const allGroups = cap.clase.flatMap(c => c.grupe.map(g => ({ ...g, clasa: c.clasa })));
  if (f.capitol) { const g = allGroups.find(g => g.capitole.some(c => c.id === f.capitol)); if (g) { f.grupa = g.id; f.clasa = String(g.clasa); } }
  if (f.grupa && !f.clasa) { const g = allGroups.find(g => g.id === f.grupa); if (g) f.clasa = String(g.clasa); }
  const page = Math.max(1, parseInt(params.get('pag') || '1', 10));
  const q = f.q.toLowerCase();
  const list = probs.filter(p => (!f.clasa || String(p.clasa) === f.clasa) && (!f.grupa || p.grupa === f.grupa) && (!f.capitol || p.capitol === f.capitol)
    && (!f.dif || p.dificultate === f.dif) && (!q || (p.titlu + ' ' + p.id + ' ' + plain(p.cerinta)).toLowerCase().includes(q)));
  const PER = 10, pages = Math.max(1, Math.ceil(list.length / PER));
  const shown = list.slice((page - 1) * PER, page * PER);
  const scores = profile?.scoruri || {};
  const qsWith = extra => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) u.set(k, v); return u.toString(); };
  const pager = pages > 1 ? `<div class="mb-3"><ul class="pagination pagination-sm m-0">${Array.from({ length: pages }, (_, i) =>
    `<li class="page-item ${i + 1 === page ? 'active' : ''}"><a class="page-link" href="#/probleme?${qsWith({ pag: i + 1 })}">${i + 1}</a></li>`).join('')}</ul></div>` : '';

  const groupsFor = f.clasa ? allGroups.filter(g => String(g.clasa) === f.clasa) : allGroups;
  const chaptersFor = f.grupa ? (allGroups.find(g => g.id === f.grupa)?.capitole || []) : [];

  app.innerHTML = `<div class="container my-4">
    <div class="ev-kicker">Arhiva</div>
    <h1 class="ev-title mb-4">Catalogul chinurilor <span class="badge rounded-pill bg-primary align-middle fs-6 font-monospace">${list.length}</span></h1>
    <div class="row g-4">
      <div class="col-lg-3"><form class="filter-box p-3" id="ff">
        <h5 class="ev-section">Filtrează-ți suferința</h5>
        <label class="form-label small mb-1">Clasa</label>
        <select class="form-select form-select-sm mb-2" name="clasa"><option value="">Toate clasele</option>
          ${cap.clase.map(c => `<option value="${c.clasa}" ${String(c.clasa) === f.clasa ? 'selected' : ''}>${esc(c.titlu)}</option>`).join('')}</select>
        <label class="form-label small mb-1">Categorie</label>
        <select class="form-select form-select-sm mb-2" name="grupa"><option value="">Toate categoriile</option>
          ${groupsFor.map(g => `<option value="${g.id}" ${g.id === f.grupa ? 'selected' : ''}>${esc(g.titlu)}</option>`).join('')}</select>
        <label class="form-label small mb-1">Subcategorie</label>
        <select class="form-select form-select-sm mb-2" name="capitol" ${f.grupa ? '' : 'disabled'}><option value="">${f.grupa ? 'Toate subcategoriile' : 'alege întâi o categorie'}</option>
          ${chaptersFor.map(c => `<option value="${c.id}" ${c.id === f.capitol ? 'selected' : ''}>${esc(c.titlu)}</option>`).join('')}</select>
        <label class="form-label small mb-1">Dificultate</label>
        <select class="form-select form-select-sm mb-2" name="dif"><option value="">Orice dificultate</option>
          ${Object.keys(DIFF).map(d => `<option ${d === f.dif ? 'selected' : ''}>${d}</option>`).join('')}</select>
        <label class="form-label small mb-1">Caută</label>
        <input class="form-control form-control-sm mb-3" name="q" value="${esc(f.q)}" placeholder="nume, id, text...">
        <div class="d-flex gap-2 align-items-center"><a href="#/probleme" class="small me-auto">Resetează</a>
          <button class="btn btn-primary btn-sm"><i class="bi bi-funnel-fill"></i> Filtrare</button></div>
      </form></div>
      <div class="col-lg-9">
        ${pager}
        ${shown.map(p => `<div class="card pb-card mb-3" style="--dc:${diffColor(p.dificultate)}">
          <div class="card-header d-flex align-items-center gap-2"><span class="pb-id">#${p.id}</span><a class="fs-5" href="#/probleme/${p.id}">${esc(p.titlu)}</a></div>
          <div class="card-body pb-2">
            <p class="text-body-secondary">${esc(summary(p))}</p>
            <div class="pb-tags">
              <span class="badge text-bg-secondary">${p.fisier ? '<i class="bi bi-file-earmark-text"></i> Fișiere' : '<i class="bi bi-arrow-left-right"></i> Consola'}</span>
              <span class="badge bg-body text-body border">${avatar(p.autor)} ${esc(p.autor)}</span>
              ${diffBadge(p.dificultate)} ${catBadge(p)}
            </div>
          </div>
          <div class="card-footer d-flex align-items-center gap-2 small text-body-secondary">
            ${bestBadge(scores[p.id])} <span>${p.evaluari} evaluări · ${p.corecte} de 100</span>
            <a class="btn btn-primary btn-sm ms-auto" href="#/probleme/${p.id}">Rezolvă</a></div>
        </div>`).join('') || '<div class="alert alert-secondary">Nicio problemă găsită. Prima ta victorie: ai reușit să nu găsești nimic.</div>'}
        ${pager}
      </div>
    </div></div>`;

  const form = document.getElementById('ff');
  const go = () => { const d = new FormData(form); const u = new URLSearchParams(); for (const [k, v] of d) if (v) u.set(k, v); location.hash = '#/probleme?' + u.toString(); };
  form.onsubmit = e => { e.preventDefault(); go(); };
  form.clasa.onchange = () => { form.grupa.value = ''; form.capitol.value = ''; go(); };
  form.grupa.onchange = () => { form.capitol.value = ''; go(); };
  form.capitol.onchange = go;
  form.dif.onchange = go;
}

/* ---------------- problema ---------------- */
const TEMPLATE = `#include <iostream>
using namespace std;

int main()
{
    // scrie aici soluția ta (n-o să meargă)

    return 0;
}
`;
const NOTES = [
  'Datele de intrare au fost reformatate pentru a-ți face viața mai grea. Unele soluții pot necesita lacrimi.',
  'Testele acestei probleme au fost verificate de trei ori. De fiecare dată au ieșit mai rele.',
  'Această problemă a fost marcată drept „ușoară” de cineva care nu a încercat-o.',
  'Atenție: enunțul conține exact o capcană. Sau mai multe. Nu spunem.',
];
const LOCKED = {
  solutii: 'Soluțiile se deblochează după ce obții 100 de puncte. Adică niciodată.',
};

/* ---------------- editorul de cod ----------------
   CodeMirror 5 (de pe jsDelivr, ca Bootstrap): culori pentru C++, Tab/Shift+Tab, indentare automată, paranteze închise singure,
   completare, mutare/duplicare de rânduri, pliere de blocuri, bară de stare. Dacă CDN-ul nu răspunde, rămâne textarea simplă. */
const CPP_WORDS = ['int', 'long', 'double', 'float', 'char', 'bool', 'void', 'short', 'unsigned', 'signed', 'const', 'static', 'auto', 'struct', 'class',
  'return', 'if', 'else', 'for', 'while', 'do', 'break', 'continue', 'switch', 'case', 'default', 'true', 'false', 'nullptr', 'sizeof', 'typedef',
  'using', 'namespace', 'std', 'main', 'cin', 'cout', 'cerr', 'endl', 'string', 'vector', 'pair', 'map', 'set', 'unordered_map', 'unordered_set',
  'multiset', 'queue', 'stack', 'deque', 'priority_queue', 'bitset', 'sort', 'stable_sort', 'reverse', 'swap', 'min', 'max', 'abs', 'push_back',
  'pop_back', 'emplace_back', 'push', 'pop', 'front', 'back', 'top', 'empty', 'size', 'begin', 'end', 'insert', 'erase', 'find', 'count', 'first',
  'second', 'memset', 'fixed', 'setprecision', 'getline', 'ifstream', 'ofstream', 'freopen', 'scanf', 'printf', 'iostream', 'fstream', 'algorithm',
  'cmath', 'cstring', 'iomanip', 'lower_bound', 'upper_bound', 'accumulate', 'gcd', 'to_string', 'stoi', 'sqrt', 'pow', 'include', 'define', 'make_pair'];
const ED_KEYS = [['Tab / Shift+Tab', 'indentează / dezindentează'], ['Ctrl+/', 'comentează rândurile'], ['Ctrl+Space', 'completare'],
  ['Alt+↑ / Alt+↓', 'mută rândul'], ['Shift+Alt+↓', 'duplică rândul'], ['Shift+Alt+F', 'formatează tot codul'], ['Ctrl+S', 'salvează ciorna'],
  ['Ctrl+Z / Ctrl+Y', 'anulează / refă'], ['Ctrl+Enter', 'trimite']];

function codeEditor(ta, o) {
  if (!window.CodeMirror) return textareaEditor(ta, o);
  const wrap = ta.closest('.editor-wrap');
  wrap.querySelector('.gutter')?.remove();
  wrap.classList.add('cm-mode');
  const Pos = CodeMirror.Pos;
  const lineRange = cm => {
    const r = cm.listSelections()[0], a = r.anchor, h = r.head;
    const from = Math.min(a.line, h.line); let to = Math.max(a.line, h.line);
    const end = a.line > h.line || (a.line === h.line && a.ch > h.ch) ? a : h;
    if (to > from && end.ch === 0) to--;   // selecție care se termină la începutul rândului
    return { r, from, to };
  };
  const moveLines = (cm, dir) => {
    const { r, from, to } = lineRange(cm);
    if (dir < 0 ? from === 0 : to === cm.lastLine()) return;
    cm.operation(() => {
      if (dir < 0) {
        const above = cm.getLine(from - 1);
        cm.replaceRange('', Pos(from - 1, 0), Pos(from, 0), '+move');
        cm.replaceRange('\n' + above, Pos(to - 1, cm.getLine(to - 1).length), null, '+move');
      } else {
        const below = cm.getLine(to + 1);
        cm.replaceRange('', Pos(to, cm.getLine(to).length), Pos(to + 1, below.length), '+move');
        cm.replaceRange(below + '\n', Pos(from, 0), null, '+move');
      }
      cm.setSelection(Pos(r.anchor.line + dir, r.anchor.ch), Pos(r.head.line + dir, r.head.ch));
    });
  };
  const duplicate = cm => {
    const { r, from, to } = lineRange(cm), n = to - from + 1;
    cm.replaceRange('\n' + cm.getRange(Pos(from, 0), Pos(to, cm.getLine(to).length)), Pos(to, cm.getLine(to).length));
    cm.setSelection(Pos(r.anchor.line + n, r.anchor.ch), Pos(r.head.line + n, r.head.ch));
  };
  const format = cm => cm.operation(() => { for (let i = 0; i < cm.lineCount(); i++) cm.indentLine(i, 'smart'); });
  const hint = cm => {
    const cur = cm.getCursor(), line = cm.getLine(cur.line), tok = cm.getTokenAt(cur);
    if (/comment|string/.test(tok.type || '')) return null;
    let s = cur.ch;
    while (s > 0 && /\w/.test(line[s - 1])) s--;
    const w = line.slice(s, cur.ch);
    if (!w) return null;
    const words = new Set(CPP_WORDS);
    cm.getValue().replace(/[A-Za-z_]\w{2,}/g, m => words.add(m));
    const list = [...words].filter(x => x.startsWith(w) && x !== w).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 12);
    return list.length ? { list, from: Pos(cur.line, s), to: Pos(cur.line, cur.ch) } : null;
  };
  const cm = CodeMirror.fromTextArea(ta, {
    mode: 'text/x-c++src', theme: 'iad', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, smartIndent: true,
    matchBrackets: true, autoCloseBrackets: { pairs: '()[]{}\'\'""', explode: '[]{}' }, styleActiveLine: true,
    foldGutter: true, gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'], spellcheck: false, autocorrect: false, autocapitalize: false,
    extraKeys: {
      Tab: cm => (cm.somethingSelected() && cm.getSelection().includes('\n') ? cm.indentSelection('add') : cm.execCommand('insertSoftTab')),
      'Shift-Tab': cm => cm.indentSelection('subtract'),
      Backspace: cm => {   // în indentare, șterge până la tab-ul anterior (ca un IDE)
        if (cm.somethingSelected()) return CodeMirror.Pass;
        const c = cm.getCursor(), before = cm.getLine(c.line).slice(0, c.ch);
        if (c.ch === 0 || !/^ +$/.test(before)) return CodeMirror.Pass;
        cm.replaceRange('', Pos(c.line, c.ch - ((c.ch - 1) % 4 + 1)), c, '+delete');
      },
      'Ctrl-/': cm => cm.toggleComment({ indent: true }), 'Cmd-/': cm => cm.toggleComment({ indent: true }),
      'Ctrl-Space': cm => cm.showHint({ hint, completeSingle: false }),
      'Alt-Up': cm => moveLines(cm, -1), 'Alt-Down': cm => moveLines(cm, 1),
      'Shift-Alt-Down': duplicate, 'Shift-Alt-Up': duplicate,
      'Shift-Alt-F': format,
      'Ctrl-S': cm => { o.save(cm.getValue()); toast('Salvat. Nu că ar conta.'); }, 'Cmd-S': cm => { o.save(cm.getValue()); toast('Salvat. Nu că ar conta.'); },
      'Ctrl-Enter': () => o.submit(), 'Cmd-Enter': () => o.submit(),
    },
  });
  cm.on('changes', () => o.save(cm.getValue()));
  cm.on('change', (_, ch) => { if (ch.origin === 'paste') o.pasted(); });
  cm.on('inputRead', (cm, ch) => {   // completarea apare singură după 2 litere
    if (ch.origin !== '+input' || cm.state.completionActive || ch.text.length > 1 || !/\w$/.test(ch.text[0] || '')) return;
    const c = cm.getCursor(), before = cm.getLine(c.line).slice(0, c.ch);
    if (/[A-Za-z_]\w$/.test(before)) cm.showHint({ hint, completeSingle: false });
  });

  // bara de stare, ca într-un IDE adevărat
  const st = document.getElementById('edstatus');
  const size = () => parseFloat(localStorage.getItem('evilpb_edsize') || '14');
  const applySize = px => { wrap.style.setProperty('--ed-size', px + 'px'); cm.refresh(); };
  st.innerHTML = `<span id="edpos">Ln 1, Col 1</span><span class="ms-auto d-none d-sm-inline">Spații: 4</span><span class="d-none d-sm-inline">UTF-8</span><span>C++17</span>
    <button type="button" id="edsm" title="Font mai mic">A−</button><button type="button" id="edbg" title="Font mai mare">A+</button>
    <button type="button" id="edfmt" title="Formatează (Shift+Alt+F)"><i class="bi bi-text-indent-left"></i></button>
    <button type="button" id="edkeys" title="Scurtături"><i class="bi bi-keyboard"></i></button>`;
  const pos = st.querySelector('#edpos');
  cm.on('cursorActivity', () => {
    const c = cm.getCursor(), sel = cm.getSelection().length;
    pos.textContent = `Ln ${c.line + 1}, Col ${c.ch + 1}${sel ? ` (${sel} selectate)` : ''}`;
  });
  st.querySelector('#edsm').onclick = () => { const s = Math.max(11, size() - 1); localStorage.setItem('evilpb_edsize', s); applySize(s); };
  st.querySelector('#edbg').onclick = () => { const s = Math.min(22, size() + 1); localStorage.setItem('evilpb_edsize', s); applySize(s); };
  st.querySelector('#edfmt').onclick = () => { format(cm); cm.focus(); toast('Formatat. Acum e greșit, dar aliniat.'); };
  st.querySelector('#edkeys').onclick = () => modal(`<div class="modal-header"><h5 class="modal-title ev-title">Scurtături</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body"><table class="table table-sm mb-0">${ED_KEYS.map(([k, d]) => `<tr><td><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table></div>`);
  applySize(size());
  new ResizeObserver(() => cm.refresh()).observe(wrap);   // editorul se poate trage de colț
  if (typeof John !== 'undefined') John.editor(cm);
  if (typeof Verity !== 'undefined') Verity.editor(cm, o);
  return { cm, getValue: () => cm.getValue() };
}

// varianta fără CDN: textarea cu numere de rând, Tab și indentare automată
function textareaEditor(ta, o) {
  const gut = ta.parentElement.querySelector('.gutter');
  const sync = () => {
    gut.textContent = Array.from({ length: ta.value.split('\n').length }, (_, i) => i + 1).join('\n');
    gut.scrollTop = ta.scrollTop;
  };
  sync();
  ta.addEventListener('paste', () => o.pasted());
  ta.addEventListener('input', () => { sync(); o.save(ta.value); });
  ta.addEventListener('scroll', () => { gut.scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      o.submit();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const s = ta.selectionStart;
      const line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s);
      let ind = line.match(/^\s*/)[0];
      if (/\{\s*$/.test(line)) ind += '    ';
      ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  });
  return { getValue: () => ta.value };
}

async function pageProblem(id, tab, params) {
  tab = tab || 'enunt';
  const [data, profile, judgeInfo] = await Promise.all([api('/probleme/' + id), me(), info()]);
  const p = data.problema;
  const my = profile?.scoruri?.[p.id];
  setTitle('Problema ' + p.titlu);
  const tabs = [['enunt', '<i class="bi bi-file-text"></i> Enunț'], ['evaluari', '<i class="bi bi-list-check"></i> Evaluări'], ['statistici', '<i class="bi bi-bar-chart"></i> Statistici'], ['solutii', '<i class="bi bi-lock"></i> Soluții']];

  const fact = (k, v) => `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  app.innerHTML = `<div class="container my-4">
    <div class="pb-head mb-4">
      <div class="seal" title="Dosarul problemei"><small>DOSAR</small><span>#${p.id}</span></div>
      <div class="flex-grow-1">
        <nav><ol class="breadcrumb small mb-1">
          <li class="breadcrumb-item"><a href="#/probleme-categorii/${p.clasa}">Clasa a ${ROMAN[p.clasa] || p.clasa}-a</a></li>
          <li class="breadcrumb-item"><a href="#/probleme?grupa=${p.grupa}">${esc(p.grupaTitlu)}</a></li>
          <li class="breadcrumb-item"><a href="#/probleme?capitol=${p.capitol}">${esc(p.capitolTitlu)}</a></li></ol></nav>
        <h1 class="pb-title">${esc(p.titlu)}</h1>
        <div class="small text-body-secondary d-flex flex-wrap gap-1 align-items-center"><i class="bi bi-tags"></i> ${(p.etichete || []).length ? p.etichete.map(e => `<span class="badge cat">${esc(e)}</span>`).join(' ') : 'nicio etichetă (și nicio speranță)'}</div>
      </div>
    </div>
    <div class="facts mb-3">
      ${fact('Autor', `${avatar(p.autor)} ${esc(p.autor)}`)}
      ${fact('Intrare / ieșire', ioText(p))}
      ${fact('Limită de timp', `${p.timp} ${p.timp == 1 ? 'secundă' : 'secunde'}`)}
      ${fact('Limită de memorie', `${esc(p.memorie)}${judgeInfo.memorieVerificata ? '' : ' <span class="text-body-secondary small fw-normal">(nu verificăm)</span>'}`)}
      ${fact('Dificultate <span class="text-lowercase">(treci cu mouse-ul)</span>', diffBadge(p.dificultate))}
      ${fact('Scorul tău', my === undefined ? '<span class="text-body-secondary fw-normal">încă nevinovat</span>' : bestBadge(my))}
    </div>
    <div class="warn-tape mb-3"><i class="bi bi-exclamation-octagon-fill me-1"></i> ${pick(NOTES, p.id)}</div>
    <ul class="nav ev-tabs">${tabs.map(([k, l]) => `<li class="nav-item"><a class="nav-link ${k === tab ? 'active' : ''}" href="#/probleme/${p.id}${k === 'enunt' ? '' : '/' + k}">${l}</a></li>`).join('')}</ul>
    <div class="tab-body mb-4" id="tabbody"></div>
  </div>`;
  const body = document.getElementById('tabbody');

  if (tab === 'enunt') renderStatement(body, p, data);
  else if (tab === 'evaluari') await renderProblemSubs(body, p, params);
  else if (tab === 'statistici') await renderProblemStats(body, p, data);
  else if (tab === 'solutii') {
    body.innerHTML = my === 100
      ? `<div class="text-center py-4"><div class="fs-1">🔓</div><h4>Felicitări, ai 100.</h4><p class="text-body-secondary">Soluția oficială este... a ta. Nu avem alta. (Avem, dar e încuiată în subsol, lângă testele bune.)</p></div>`
      : `<div class="text-center py-4"><div class="fs-1">🔒</div><h4>Soluții indisponibile</h4><p class="text-body-secondary">${LOCKED.solutii}</p></div>`;
  }
}

function renderStatement(body, p, data) {
  const fis = p.fisier;
  const draftKey = 'evilpb_draft_' + p.id;
  body.innerHTML = `<div class="pb-statement">
      <div class="pb-story mb-3">${p.poveste}</div>
      <h2 class="pb-h">Cerința</h2><p>${p.cerinta}</p>
      <h2 class="pb-h">Date de intrare</h2><p>${p.intrare}</p>
      <h2 class="pb-h">Date de ieșire</h2><p>${p.iesire}</p>
      <h2 class="pb-h">Restricții și precizări</h2><ul>${p.restrictii.map(r => `<li>${r}</li>`).join('')}</ul>
      ${p.exemple.map((ex, i) => `
        <h2 class="pb-h">Exemplu${p.exemple.length > 1 ? ' ' + (i + 1) : ''}:</h2>
        <div class="d-flex justify-content-between align-items-end"><b>${fis ? esc(fis) + '.in' : 'Intrare'}</b><span class="copy small text-body-secondary" data-copy="${esc(ex.in)}"><i class="bi bi-clipboard"></i> copiază</span></div>
        <pre class="pb-pre mb-3">${esc(ex.in)}</pre>
        <div class="d-flex justify-content-between align-items-end"><b>${fis ? esc(fis) + '.out' : 'Ieșire'}</b><span class="copy small text-body-secondary" data-copy="${esc(ex.out)}"><i class="bi bi-clipboard"></i> copiază</span></div>
        <pre class="pb-pre mb-2">${esc(ex.out)}</pre>
        ${ex.expl ? `<p class="mb-0"><b>Explicație</b></p><p>${ex.expl}</p>` : ''}`).join('')}
    </div>

    <div class="card ev-card mt-4" id="submit">
      <div class="card-header d-flex align-items-center gap-2"><i class="bi bi-fire"></i> <span class="me-auto">Trimite-ți sufletul</span>
        <button class="btn btn-outline-secondary btn-sm" id="hint" type="button"><i class="bi bi-lightbulb"></i> Indiciu <span class="small text-body-secondary">(−2% suflet)</span></button></div>
      <div class="card-body">
        <div class="alert alert-warning small py-2 hintbox" id="hintbox"></div>
        ${user ? '' : `<div class="alert alert-secondary py-2 small">Trebuie să <a href="javascript:void 0" id="sl">semnezi pactul</a> ca să suferi oficial.</div>`}
        <div class="d-flex gap-2 align-items-center flex-wrap mb-2">
          <select class="form-select form-select-sm w-auto" id="lang">
            <option value="cpp" selected>C++17 (g++ -O2)</option>
            <option disabled>C (prea primitiv chiar și pentru noi)</option>
            <option disabled>Pascal (a murit, lasă-l în pace)</option>
            <option disabled>Python (prea lent pentru iad)</option>
            <option disabled>Java (încă se încarcă JVM-ul)</option>
          </select>
          <span class="ms-auto small text-body-secondary">${fis ? `Fișiere: <code>${esc(fis)}.in</code> / <code>${esc(fis)}.out</code>` : 'Citire de la tastatură, afișare pe ecran'}</span>
        </div>
        <div class="editor-wrap" id="edwrap"><div class="gutter" id="gut">1</div><textarea class="code" id="code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
        <div class="ed-status mb-3" id="edstatus"></div>
        <div class="d-flex gap-3 align-items-center flex-wrap">
          <div class="form-check m-0"><input class="form-check-input" type="checkbox" id="agree"><label class="form-check-label small" for="agree">Îmi asum consecințele</label></div>
          <span class="ms-auto small text-body-secondary">Ctrl+Enter trimite</span>
          <button class="btn btn-primary" id="send" disabled><i class="bi bi-send"></i> Trimite (pe propria răspundere)</button>
        </div>
      </div>
    </div>`;

  body.querySelectorAll('.copy').forEach(el => el.onclick = async () => {
    try { await navigator.clipboard.writeText(el.dataset.copy); toast('Copiat. Măcar copiatul îți iese.'); } catch { toast('Nu am putut copia. Nici asta.'); }
  });
  const sl = body.querySelector('#sl'); if (sl) sl.onclick = () => loginModal(() => route());

  // indicii inutile, contorizate în dosar
  const hintKey = 'evilpb_hints_' + p.id;
  body.querySelector('#hint').onclick = () => {
    const n = (parseInt(localStorage.getItem(hintKey) || '0', 10) || 0) + 1;
    localStorage.setItem(hintKey, String(n));
    const tag = (p.etichete || [])[n % Math.max(1, (p.etichete || []).length)];
    const ex = p.exemple[0];
    const hints = [
      tag ? `Problema are legătură cu <b>${esc(tag)}</b>. Scria și în etichete, dar mersi că ai întrebat.` : 'Problema are legătură cu informatica.',
      'Soluția începe cu <code>#include</code>. Restul e treaba ta.',
      'Citește datele de intrare. Apoi fă ceva cu ele. Apoi afișează rezultatul. Gata, asta e tot algoritmul.',
      `La exemplu, răspunsul e <code>${esc(ex.out.trim().split('\n')[0])}</code>. La celelalte teste, nu.`,
      'Soluția corectă trece toate testele. Cea greșită, nu. Verifică pe care o ai.',
      'Ai încercat să nu greșești?',
    ];
    body.querySelector('#hintbox').innerHTML = `<i class="bi bi-lightbulb-fill me-1"></i> <b>Indiciul ${n}:</b> ${hints[(n - 1) % hints.length]}
      <div class="text-body-secondary mt-1">${n === 1 ? 'Am notat în dosar că ai cerut ajutor.' : `Ai cerut ${n} indicii la problema asta. Comisia a fost informată.`}</div>`;
    updateNavSoul();
  };

  const ta = body.querySelector('#code');
  const sendBtn = body.querySelector('#send');
  ta.value = localStorage.getItem(draftKey) || TEMPLATE;
  const ed = codeEditor(ta, {
    fisier: fis || '',
    save: v => localStorage.setItem(draftKey, v),
    submit: () => { if (!sendBtn.disabled) sendBtn.click(); else toast('Bifează întâi „Îmi asum consecințele”. Așa e procedura.'); },
    pasted: () => toast(pick(['Lipit de pe internet? Am notat.', 'Ctrl+V detectat. Profesorul tău a primit o notificare. (Glumim. Poate.)', 'Frumos cod. Păcat că nu e al tău.'])),
  });

  const agree = body.querySelector('#agree');
  agree.checked = localStorage.getItem('evilpb_agree') === '1';
  sendBtn.disabled = !agree.checked;
  agree.onchange = () => {
    sendBtn.disabled = !agree.checked;
    localStorage.setItem('evilpb_agree', agree.checked ? '1' : '');
    if (agree.checked) toast('Consecințele au fost asumate. Nu există cale de întoarcere.');
  };
  let dodged = sessionStorage.getItem('evilpb_dodged') === '1';
  sendBtn.addEventListener('mouseenter', () => {
    if (dodged || sendBtn.disabled) return;
    dodged = true;
    sessionStorage.setItem('evilpb_dodged', '1');
    sendBtn.style.transform = 'translateX(-180px)';
    sendBtn.innerHTML = 'Ești sigur? 😏';
    setTimeout(() => { sendBtn.style.transform = ''; sendBtn.innerHTML = '<i class="bi bi-send"></i> Bine, bine. Trimite.'; }, 1100);
  });
  sendBtn.onclick = async () => {
    if (!user) { loginModal(() => sendBtn.click()); return; }
    const src = ed.getValue();
    if (!src.trim()) { toast('Sursa e goală. Ca și speranța.'); return; }
    if (src === TEMPLATE) toast('Ai trimis șablonul. Curajos. Prost, dar curajos.');
    const ov = judgingOverlay();
    try {
      let res = await api('/evaluari', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user, problema: p.id, sursa: src }) });
      // serverul Node răspunde imediat și evaluează în coadă; serverul local răspunde abia la final
      const until = Date.now() + 10 * 60 * 1000;
      while (pending(res) && Date.now() < until) {
        ov.update(res);
        await new Promise(r => setTimeout(r, 800));
        res = await api('/evaluari/' + res.id);
      }
      invalidate();
      ov.close();
      footStats();
      updateNavSoul();
      location.hash = '#/detalii-evaluare/' + res.id;
    } catch (e) {
      ov.close();
      toast(e.message, 6000);
    }
  };
}

async function renderProblemSubs(body, p, params) {
  const all = params?.get('toate') === '1' || !user;
  const subs = await api(`/evaluari?problema=${p.id}` + (all ? '' : `&user=${encodeURIComponent(user)}`));
  body.innerHTML = `<div class="d-flex align-items-center mb-3 gap-2 flex-wrap">
      <h5 class="m-0 me-auto">${all ? 'Toate evaluările' : 'Evaluările mele'} la problema #${p.id}</h5>
      ${user ? `<div class="btn-group btn-group-sm">
        <a class="btn btn-outline-primary ${all ? '' : 'active'}" href="#/probleme/${p.id}/evaluari">Ale mele</a>
        <a class="btn btn-outline-primary ${all ? 'active' : ''}" href="#/probleme/${p.id}/evaluari?toate=1">Toate</a></div>` : ''}
    </div>${subsTable(subs, { noProblem: true, empty: all ? 'Nimeni n-a avut curaj încă.' : 'Încă nicio încercare. Încă ești nevinovat.' })}`;
  bindRows(body);
}

async function renderProblemStats(body, p, data) {
  const subs = await api(`/evaluari?problema=${p.id}`);
  const users = new Set(subs.map(s => s.user));
  const solvers = new Set(subs.filter(s => s.scor === 100).map(s => s.user));
  const buckets = [['CE', s => !s.compilat, 'bg-secondary'], ['0', s => s.compilat && s.scor === 0, 'bg-danger'],
    ['1–49', s => s.compilat && s.scor > 0 && s.scor < 50, 'bg-warning'], ['50–99', s => s.compilat && s.scor >= 50 && s.scor < 100, 'bg-info'], ['100', s => s.scor === 100, 'bg-success']];
  const n = subs.length || 1;
  body.innerHTML = `<div class="row g-4">
    <div class="col-md-5"><table class="table table-sm">
      <tr><th>Evaluări</th><td class="text-end">${data.evaluari}</td></tr>
      <tr><th>Utilizatori care au încercat</th><td class="text-end">${users.size}</td></tr>
      <tr><th>Utilizatori care au rezolvat</th><td class="text-end">${solvers.size}</td></tr>
      <tr><th>Rata de supraviețuire</th><td class="text-end">${data.evaluari ? Math.round(100 * data.corecte / data.evaluari) + '%' : '—'}</td></tr>
      <tr><th>Teste</th><td class="text-end">${data.teste}</td></tr>
    </table>
    <p class="small text-body-secondary">${solvers.size ? 'Cei care au rezolvat-o: ' + [...solvers].map(u => `<a href="#/profil/${encodeURIComponent(u)}">${esc(u)}</a>`).join(', ') + '. Sunt sub investigație.' : 'Nimeni n-a rezolvat-o încă. Poate tu. (Nu.)'}</p></div>
    <div class="col-md-7"><h6>Distribuția scorurilor <span class="small text-body-secondary">(ultimele ${subs.length})</span></h6>
      ${buckets.map(([l, fn, c]) => { const k = subs.filter(fn).length; return `<div class="d-flex align-items-center gap-2 mb-2"><span class="small" style="width:52px">${l}</span>
        <div class="progress flex-grow-1" style="height:18px"><div class="progress-bar ${c}" style="width:${Math.round(100 * k / n)}%">${k || ''}</div></div></div>`; }).join('')}
    </div></div>`;
}

function judgingOverlay() {
  const msgs = ['Compilăm... cu dispreț.', 'Rulăm testul 7 de trei ori ca să fim siguri că e greșit.', 'Consultăm comisia infernală.',
    'Citim codul tău. Ne doare.', 'Căutăm un motiv să-ți dăm 0.', 'Comparăm cu soluția oficială. Și cu demnitatea ta.',
    'Încălzim procesorul la 666°C.', 'Verificăm dacă ai copiat. Desigur că ai copiat.'];
  const m = modal(`<div class="modal-body text-center py-4">
      <svg class="pentagram mb-3" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#dc2f45" stroke-width="3"/>
        <polygon points="50,6 76,86 8,36 92,36 24,86" fill="none" stroke="#dc2f45" stroke-width="3" stroke-linejoin="round"/></svg>
      <h5>Evaluare în curs</h5>
      <div class="fw-bold text-danger" id="qs">Ești al <span id="qn">666</span>-lea la coadă</div>
      <p class="fst-italic text-body-secondary mt-2 mb-0" id="jm">${msgs[0]}</p></div>`, { static: true });
  let i = 0, q = 666;
  const t1 = setInterval(() => { i = (i + 1) % msgs.length; const e = m.el.querySelector('#jm'); if (e) e.textContent = msgs[i]; }, 1400);
  // număr fals până primim poziția reală de la server (sau pentru totdeauna, pe serverul local)
  let t2 = setInterval(() => { q = Math.max(1, q - Math.floor(Math.random() * 140)); const e = m.el.querySelector('#qn'); if (e) e.textContent = q; }, 300);
  return {
    update(s) {
      if (t2) { clearInterval(t2); t2 = null; }
      const e = m.el.querySelector('#qs');
      if (!e) return;
      if (s.stare === 'in_evaluare') e.textContent = 'Se evaluează. Ține-ți respirația. Sau nu, n-o să ajute.';
      else if (s.pozitie > 1) e.textContent = `Ești al ${s.pozitie}-lea la coadă. Pe bune, de data asta.`;
      else e.textContent = 'Ești primul la coadă. Nu te bucura.';
    },
    close() { clearInterval(t1); if (t2) clearInterval(t2); m.close(); },
  };
}

async function pageDaily() {
  const { probs } = await base();
  location.replace('#/probleme/' + probs[dayIndex(probs.length)].id);
}

/* ---------------- evaluări ---------------- */
function subsTable(subs, opts = {}) {
  if (!subs.length) return `<div class="alert alert-secondary mb-0">${opts.empty || 'Nicio evaluare încă. Liniștea dinaintea furtunii.'}</div>`;
  return `<div class="table-responsive"><table class="table table-hover table-sm align-middle mb-0">
    <thead><tr><th>ID</th><th>Utilizator</th>${opts.noProblem ? '' : '<th>Problemă</th>'}<th>Data</th><th class="text-end">Scor</th></tr></thead>
    <tbody>${subs.map(s => `<tr class="link${s.user === user ? ' me' : ''}" data-href="#/detalii-evaluare/${s.id}">
      <td><a href="#/detalii-evaluare/${s.id}">#${s.id}</a></td><td>${avatar(s.user)} <a href="#/profil/${encodeURIComponent(s.user)}">${esc(s.user)}</a></td>
      ${opts.noProblem ? '' : `<td><a href="#/probleme/${s.problema}">#${s.problema} ${esc(s.titlu)}</a></td>`}
      <td class="small text-body-secondary">${fmtDate(s.data)}</td><td class="text-end">${scoreBadge(s)}</td></tr>`).join('')}</tbody></table></div>`;
}

async function pageSubs(params) {
  setTitle('Evaluări');
  const fu = params.get('user') || '', fp = params.get('problema') || '';
  const qs = new URLSearchParams(); if (fu) qs.set('user', fu); if (fp) qs.set('problema', fp);
  const subs = await api('/evaluari' + (qs.toString() ? '?' + qs : ''));
  app.innerHTML = `<div class="container my-4">
    <div class="ev-kicker">Registrul</div>
    <h1 class="ev-title">Evaluări</h1>
    <p class="text-body-secondary">Ultimele 100 de evaluări. Un cimitir de soluții, actualizat în timp real. Pentru cele mai rușinoase, vezi <a href="#/sala-rusinii">Sala rușinii</a>.</p>
    <form class="row g-2 align-items-end mb-3" id="sf">
      <div class="col-auto"><label class="form-label small mb-1">Utilizator</label><input class="form-control form-control-sm" name="user" value="${esc(fu)}"></div>
      <div class="col-auto"><label class="form-label small mb-1">Problemă (ID)</label><input class="form-control form-control-sm" name="problema" value="${esc(fp)}" style="width:110px"></div>
      <div class="col-auto"><button class="btn btn-primary btn-sm"><i class="bi bi-funnel-fill"></i> Filtrare</button></div>
      ${user ? `<div class="col-auto"><a class="btn btn-outline-secondary btn-sm" href="#/evaluari?user=${encodeURIComponent(user)}">Doar ale mele (curaj)</a></div>` : ''}
      ${fu || fp ? '<div class="col-auto"><a class="small" href="#/evaluari">Resetează</a></div>' : ''}
    </form>
    <div class="card ev-card"><div class="card-body p-0">${subsTable(subs)}</div></div></div>`;
  document.getElementById('sf').onsubmit = e => {
    e.preventDefault();
    const d = new FormData(e.target); const u = new URLSearchParams();
    for (const [k, v] of d) if (String(v).trim()) u.set(k, String(v).trim());
    location.hash = '#/evaluari' + (u.toString() ? '?' + u : '');
  };
  bindRows();
}

async function pageSub(id) {
  const s = await api('/evaluari/' + id);
  const pdata = await api('/probleme/' + s.problema).catch(() => null);
  const p = pdata?.problema;
  setTitle('Detalii evaluare #' + s.id);
  if (pending(s)) {
    app.innerHTML = `<div class="container my-4"><h1 class="text-primary mb-3">Detalii evaluare #${s.id}</h1>
      <div class="alert alert-info d-flex align-items-center gap-3"><div class="spinner-border"></div>
        <div>${s.stare === 'in_evaluare' ? 'Se evaluează chiar acum. Diavolul citește fiecare linie.' : `În coadă, pe locul ${s.pozitie || '?'}. Pagina se actualizează singură.`}</div></div></div>`;
    const hash = location.hash;
    setTimeout(() => { if (location.hash === hash) route(); }, 1500);
    return;
  }
  const teste = s.teste || [];
  const ringColor = !s.compilat ? '#7d6b68' : s.scor === 100 ? '#2f8f57' : s.scor === 0 ? 'var(--ev-blood)' : 'var(--ev-gold)';
  const C = 2 * Math.PI * 52;
  const TT_ICON = { OK: 'bi-check-lg', WA: 'bi-x-lg', TLE: 'bi-hourglass-split', RE: 'bi-lightning-fill', MISSING: 'bi-file-earmark-x', MLE: 'bi-memory' };
  const fact = (k, v) => `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  const anyMem = teste.some(t => t.kb > 0);
  const fmtMem = kb => kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
  const exitText = t => t.exit < 0 ? `semnal ${-t.exit}` : `cod ${t.exit}`;
  app.innerHTML = `<div class="container my-4">
    <div class="ev-kicker">Verdictul #${s.id}</div>
    <h1 class="ev-title mb-3">Sentința</h1>
    <div class="card ev-card ev-feature mb-3"><div class="card-body verdict-card">
      <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Scor ${s.compilat ? s.scor : 'CE'}">
        <circle class="bg" cx="60" cy="60" r="52"/>
        <circle class="fg" cx="60" cy="60" r="52" stroke="${ringColor}" stroke-dasharray="${(C * (s.compilat ? s.scor : 0) / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>
        <text x="60" y="66" text-anchor="middle">${s.compilat ? s.scor : 'CE'}</text>
        <text class="lbl" x="60" y="84" text-anchor="middle">${s.compilat ? 'PUNCTE' : 'NU COMPILEAZĂ'}</text>
      </svg>
      <div class="flex-grow-1" style="min-width:240px">
        <div class="roast mb-3">„${esc(roastFor(s))}”</div>
        ${s.compilat && teste.length ? `<div class="tests-grid">${teste.map(t => `<div class="tt tt-${t.verdict}" title="Testul ${t.nr}: ${esc(VERDICT[t.verdict] || t.verdict)} (${(t.ms / 1000).toFixed(3)} s)"><i class="bi ${TT_ICON[t.verdict] || 'bi-question'}"></i>${t.nr}</div>`).join('')}</div>` : ''}
      </div>
      <button class="btn btn-outline-primary align-self-start" id="appeal"><i class="bi bi-hammer"></i> Depune contestație</button>
    </div></div>
    <div class="facts mb-4">
      ${fact('Problema', `<a href="#/probleme/${s.problema}">#${s.problema} ${esc(s.titlu)}</a>`)}
      ${fact('Victima', `${avatar(s.user)} <a href="#/profil/${encodeURIComponent(s.user)}">${esc(s.user)}</a>`)}
      ${fact('Data', fmtDate(s.data, true))}
      ${fact('Intrare / ieșire', p ? ioText(p) : '-')}
      ${fact('Limită de timp', p ? p.timp + ' s' : '-')}
      ${fact('Limită de memorie', p ? esc(p.memorie) : '-')}
    </div>

    <div class="card ev-card mb-4"><div class="card-header">Mesaj compilare</div><div class="card-body">
      ${!s.compilat ? `<p class="small text-body-secondary mb-2">Compilatorul râde de tine, în engleză:</p><pre class="pb-pre text-danger">${esc(s.log || '(nimic. a refuzat să vorbească.)')}</pre>`
        : s.log ? `<pre class="pb-pre">${esc(s.log)}</pre><p class="small text-body-secondary mt-2 mb-0">Avertismente. Le-ai ignorat, evident.</p>`
        : '<span class="text-success">Compilare reușită.</span> <span class="text-body-secondary small">Nu te bucura, e cea mai ușoară parte.</span>'}
    </div></div>

    ${s.compilat ? `<div class="card ev-card mb-4"><div class="card-header">Rezultate pe teste</div>
      <div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead><tr><th>Test</th><th>Timp</th>${anyMem ? '<th>Memorie</th>' : ''}<th>Mesaj evaluare</th><th>Comentariu</th><th class="text-end">Scor posibil</th><th class="text-end">Scor obținut</th></tr></thead>
        <tbody>${teste.map(t => `<tr class="${t.verdict === 'OK' ? 'table-success' : 'table-danger'}">
          <td>${t.nr}</td><td>${t.verdict === 'TLE' ? '&gt; ' : ''}${(t.ms / 1000).toFixed(3)} s</td>${anyMem ? `<td>${t.kb ? fmtMem(t.kb) : '-'}</td>` : ''}
          <td class="v-${t.verdict} fw-semibold">${VERDICT[t.verdict] || t.verdict}${t.verdict === 'RE' ? ` <span class="small fw-normal">(${exitText(t)})</span>` : ''}</td>
          <td class="small">${t.nr === 1 && t.verdict !== 'OK' ? 'Ăsta era exemplul din enunț. Chiar ăla.' : esc(pick(TESTCOMMENT[t.verdict] || ['...'], s.id * 31 + t.nr))}</td>
          <td class="text-end">${Math.round(100 / teste.length)}</td><td class="text-end fw-semibold">${t.verdict === 'OK' ? Math.round(100 / teste.length) : 0}</td></tr>`).join('')}
          <tr><td colspan="${anyMem ? 6 : 5}" class="text-end fw-semibold">Punctaj total</td><td class="text-end fw-bold">${s.scor}</td></tr></tbody>
      </table></div></div>` : ''}

    <div class="card ev-card"><div class="card-header d-flex align-items-center"><span class="me-auto">Corpul delictului (sursa)</span>
      <button class="btn btn-sm btn-outline-primary" id="reuse"><i class="bi bi-pencil-square"></i> Încarcă în editor</button></div>
      <div class="card-body"><pre class="pb-pre" style="max-height:560px">${esc(s.sursa)}</pre></div></div>
  </div>`;
  document.getElementById('reuse').onclick = () => {
    localStorage.setItem('evilpb_draft_' + s.problema, s.sursa);
    location.hash = '#/probleme/' + s.problema;
    toast('Sursa a fost încărcată. Aceleași greșeli, aceeași speranță.');
  };
  document.getElementById('appeal').onclick = () => appealModal(s);
}

/* contestația: completezi, aștepți, ești respins. Ca în viața reală. */
function appealModal(s) {
  const m = modal(`<div class="modal-header"><h5 class="modal-title ev-title">Contestație · evaluarea #${s.id}</h5>
      <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body">
      <p class="small text-body-secondary">Completează formularul. Va fi citit cu mare atenție de nimeni.</p>
      <label class="form-label small mb-1" for="apr">Motivul contestației</label>
      <select class="form-select form-select-sm mb-2" id="apr">
        <option>Testele sunt greșite</option><option>Evaluatorul mă urăște personal</option>
        <option>Pe calculatorul meu merge</option><option>Am avut o zi proastă</option><option>Altul (tot respins)</option></select>
      <label class="form-label small mb-1" for="apt">Argumentație</label>
      <textarea class="form-control form-control-sm" id="apt" rows="4" placeholder="Pledează-ți cauza. Cât mai lung, ca să doară mai tare când e respinsă."></textarea>
      <div class="mt-3" id="apres"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-primary" id="apsend"><i class="bi bi-send"></i> Depune contestația</button></div>`);
  const btn = m.el.querySelector('#apsend'), res = m.el.querySelector('#apres');
  btn.onclick = () => {
    const words = m.el.querySelector('#apt').value.trim().split(/\s+/).filter(Boolean).length;
    btn.disabled = true;
    res.innerHTML = '<div class="small text-body-secondary"><span class="spinner-border spinner-border-sm me-2"></span>Comisia infernală deliberează...</div>';
    setTimeout(() => {
      const why = pick(['ai depus contestație.', 'pe calculatorul nostru nu merge.', 'termenul de depunere a expirat acum 6 secunde.',
        words ? `argumentația are ${words} ${words === 1 ? 'cuvânt' : 'cuvinte'}. Trebuia să aibă ${words + 1}.` : 'argumentația lipsește. Ca și argumentele.',
        'comisia a citit doar primul rând. Nu a fost convingător.']);
      res.innerHTML = `<div class="alert alert-danger mb-0"><b>Contestație respinsă.</b> Motiv: ${esc(why)}<div class="small mt-1">Scorul recalculat: <b>${s.compilat ? s.scor : 'CE'}</b>. Felicitări pentru nimic.</div></div>`;
      btn.innerHTML = 'Depune încă una';
      btn.disabled = false;
    }, 2600);
  };
}

/* ---------------- clasament & profil ---------------- */
const DEMONS = [
  { user: 'Lucifer', puncte: 66600, rezolvate: 666, evaluari: 666, nota: 'a scris și problemele' },
  { user: 'ProfesoaraDeInfo', puncte: 6660, rezolvate: 66, evaluari: 1, nota: 'n-a trimis nimic, dar știe tot' },
  { user: 'copiatorul_suprem', puncte: 666, rezolvate: 6, evaluari: 6666, nota: 'sub investigație' },
];
async function pageRanking() {
  setTitle('Clasament');
  const rows = await api('/clasament');
  const myIdx = rows.findIndex(r => r.user === user);
  app.innerHTML = `<div class="container my-4">
    <div class="ev-kicker">Infern</div>
    <h1 class="ev-title">Clasamentul damnaților</h1>
    <p class="text-body-secondary">Primele trei locuri sunt rezervate permanent. Nu întreba de ce.
      ${myIdx >= 0 ? `Tu ești pe locul <b>${myIdx + DEMONS.length + 1}</b>. ${myIdx === 0 ? 'Primul dintre muritori. Nu contează.' : 'Mai e loc de jos. Mereu e.'}` : ''}</p>
    <div class="card ev-card"><div class="table-responsive"><table class="table table-striped table-hover align-middle mb-0">
      <thead><tr><th>Loc</th><th>Utilizator</th><th class="text-end">Puncte</th><th class="text-end">Probleme rezolvate</th><th class="text-end">Evaluări</th><th></th></tr></thead>
      <tbody>
        ${DEMONS.map((d, i) => `<tr class="npc"><td>${i + 1}</td><td><b class="text-danger">${d.user}</b> 😈</td><td class="text-end">${d.puncte}</td><td class="text-end">${d.rezolvate}</td><td class="text-end">${d.evaluari}</td><td class="small">${d.nota}</td></tr>`).join('')}
        ${rows.map((r, i) => `<tr class="link ${r.user === user ? 'me' : ''}" data-href="#/profil/${encodeURIComponent(r.user)}"><td>${i + DEMONS.length + 1}</td>
          <td>${avatar(r.user)} <a href="#/profil/${encodeURIComponent(r.user)}">${esc(r.user)}</a></td>
          <td class="text-end fw-semibold">${r.puncte}</td><td class="text-end">${r.rezolvate}</td><td class="text-end">${r.evaluari}</td>
          <td class="small text-body-secondary">${r.evaluari > 10 * Math.max(1, r.rezolvate) ? 'perseverent. sau încăpățânat.' : r.rezolvate >= 5 ? 'periculos de competent' : ''}</td></tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="6" class="text-center text-body-secondary fst-italic py-4">Niciun muritor în clasament. Fii primul care suferă.</td></tr>'}
      </tbody></table></div></div></div>`;
  bindRows();
}

async function pageProfile(name) {
  const [prof, { probs }, subs] = await Promise.all([api('/utilizatori/' + encodeURIComponent(name)), base(), api('/evaluari?user=' + encodeURIComponent(name))]);
  setTitle('Profil ' + name);
  const entries = Object.entries(prof.scoruri || {}).map(([id, sc]) => ({ p: probs.find(x => String(x.id) === id), sc })).filter(e => e.p).sort((a, b) => a.p.id - b.p.id);
  const suffer = sufferOf(prof), soul = soulOf(prof);
  const title = prof.rezolvate >= 20 ? 'Demon în formare' : prof.rezolvate >= 10 ? 'Suflet pierdut' : prof.rezolvate >= 3 ? 'Ucenic al suferinței' : prof.evaluari ? 'Victimă proaspătă' : 'Încă nevinovat';
  app.innerHTML = `<div class="container my-4"><div class="row g-4">
    <div class="col-lg-3"><div class="card ev-card text-center"><div class="card-body">
      ${avatar(name, 'lg mb-3')}
      <h4 class="mb-0">${esc(name)}</h4>
      <div class="text-body-secondary small mb-3">${title}</div>
      <ul class="list-group list-group-flush text-start small">
        <li class="list-group-item d-flex justify-content-between">Loc în clasament <b>${prof.loc ? prof.loc + DEMONS.length : '—'}</b></li>
        <li class="list-group-item d-flex justify-content-between">Puncte <b>${prof.puncte}</b></li>
        <li class="list-group-item d-flex justify-content-between">Probleme rezolvate <b>${prof.rezolvate}</b></li>
        <li class="list-group-item d-flex justify-content-between">Probleme încercate <b>${prof.incercate}</b></li>
        <li class="list-group-item d-flex justify-content-between">Evaluări <b>${prof.evaluari}</b></li>
      </ul>
      <div class="text-start small mt-3">Nivel de suferință</div>
      <div class="progress suffer" style="height:14px"><div class="progress-bar" style="width:${suffer}%">${suffer}%</div></div>
      <div class="text-start small mt-2">Suflet rămas</div>
      <div class="progress soul" style="height:14px"><div class="progress-bar" style="width:${soul}%">${soul}%</div></div>
      ${prof.primaEvaluare ? `<div class="small text-body-secondary mt-3">Prima evaluare: ${fmtDate(prof.primaEvaluare, true)}</div>` : ''}
    </div></div></div>
    <div class="col-lg-9">
      <div class="card ev-card mb-4"><div class="card-header">Probleme încercate</div><div class="card-body">
        ${entries.length ? `<div class="d-flex flex-wrap gap-2">${entries.map(e => `<a href="#/probleme/${e.p.id}" class="badge text-decoration-none ${e.sc === 100 ? 'text-bg-success' : e.sc === 0 ? 'text-bg-danger' : 'text-bg-warning'} fs-6 fw-normal" title="${e.sc} puncte">#${e.p.id} ${esc(e.p.titlu)}</a>`).join('')}</div>
          <p class="small text-body-secondary mt-3 mb-0"><span class="badge text-bg-success">verde</span> = 100 &nbsp; <span class="badge text-bg-warning">galben</span> = aproape &nbsp; <span class="badge text-bg-danger">roșu</span> = dezastru</p>`
          : '<p class="text-body-secondary fst-italic mb-0">Nicio problemă încercată. Sufletul e încă intact.</p>'}
      </div></div>
      <div class="card ev-card"><div class="card-header">Ultimele evaluări</div><div class="card-body p-0">${subsTable(subs.slice(0, 15), { empty: 'Nicio evaluare.' })}</div></div>
    </div></div></div>`;
  bindRows();
}

/* ---------------- sala rușinii ---------------- */
async function pageShame() {
  setTitle('Sala rușinii');
  const subs = (await api('/evaluari')).filter(s => !s.compilat || s.scor === 0);
  const ce = subs.filter(s => !s.compilat).length;
  app.innerHTML = `<div class="container my-4" style="max-width:900px">
    <div class="ev-kicker">Infern</div>
    <h1 class="ev-title">Sala rușinii</h1>
    <p class="text-body-secondary">Ultimele evaluări cu 0 puncte sau care nici n-au compilat, din ultimele 100.
      ${subs.length ? `<b>${subs.length}</b> exponate, dintre care <b>${ce}</b> nici n-au compilat.` : ''} Expuse pentru educația generațiilor viitoare.</p>
    ${subs.map(s => `<div class="card shame mb-3"><div class="card-body d-flex gap-3 align-items-start">
        ${scoreBadge(s)}
        <div class="flex-grow-1">
          <div class="q mb-1">„${esc(roastFor(s))}”</div>
          <div class="small text-body-secondary">${avatar(s.user)} <a href="#/profil/${encodeURIComponent(s.user)}">${esc(s.user)}</a>
            la <a href="#/probleme/${s.problema}">#${s.problema} ${esc(s.titlu)}</a> · ${fmtDate(s.data)}</div>
        </div>
        <a class="btn btn-sm btn-outline-secondary" href="#/detalii-evaluare/${s.id}">Dosarul</a>
      </div></div>`).join('') || '<div class="alert alert-secondary">Nicio rușine încă. Liniștea asta e suspectă.</div>'}
  </div>`;
}

async function pageAbout() {
  setTitle('Regulament și pact');
  const judgeInfo = await info();
  app.innerHTML = `<div class="container my-4" style="max-width:820px">
    <div class="ev-kicker">Regulament și pact</div>
    <h1 class="ev-title">Despre evilpbinfo</h1>
    <p>evilpbinfo este o arhivă de probleme de informatică pentru elevii care simt că viața lor e prea liniștită.</p>
    <p>Evaluatorul compilează cu <code>g++ -O2 -std=c++17</code> și rulează soluția ta pe teste ascunse. Fiecare test valorează la fel de mult. Mesajele evaluatorului sunt alese cu grijă, de cineva care nu te place.</p>
    <h2 class="pb-h">Regulament</h2>
    <ul>
      <li>Citește enunțul. Apoi citește-l din nou. Apoi trimite oricum fără să-l fi citit.</li>
      <li>Problemele marcate cu <span class="badge text-bg-secondary"><i class="bi bi-file-earmark-text"></i> Fișiere</span> citesc din <code>nume.in</code> și scriu în <code>nume.out</code>. Da, toate. Da, și a ta.</li>
      <li>Ieșirea se compară ignorând spațiile și liniile goale. Suntem răi, nu sadici.</li>
      <li>${judgeInfo.memorieVerificata ? 'Limita de memorie e verificată, la kilobyte. Fiecare soluție rulează într-o cușcă (sandbox): fără internet, fără fișierele noastre, fără scăpare.' : 'Limita de memorie nu e verificată pe serverul local. Oricum, memoria ta e problema reală.'}</li>
      <li>Dificultatea afișată minte. Treci cu mouse-ul peste ea ca să afli adevărul.</li>
      <li>Fiecare indiciu cerut îți ia 2% din suflet. Indiciile nu ajută. Sufletul nu se întoarce.</li>
      <li>Contestațiile se depun din pagina evaluării și sunt respinse în maximum 3 secunde. Eficiență.</li>
    </ul>
    <h2 class="pb-h">Pactul</h2>
    <ul>
      <li>Nu există parolă. O știm deja.</li>
      <li>„Suflet rămas” scade cu fiecare evaluare și cu fiecare problemă încercată și nerezolvată. Rezolvarea nu îl readuce.</li>
      <li>Problema zilei se schimbă la miezul nopții, adică la judecata de apoi.</li>
      <li>Nu tasta 666 pe pagină.</li>
    </ul>
    <h2 class="pb-h">Disclaimer</h2>
    <p class="text-body-secondary">Acesta este un proiect parodic, făcut din drag pentru generațiile care au crescut cu arhive de probleme. Nu este afiliat în niciun fel cu pbinfo.ro. Problemele și enunțurile de aici sunt originale.</p>
  </div>`;
}

/* ---------------- start ---------------- */
document.getElementById('fhost').textContent = location.hostname;
renderNavUser();
if (typeof Pluginuri !== 'undefined') Pluginuri.use(user);
initTheme();
cookieBar();
footStats();
route();
