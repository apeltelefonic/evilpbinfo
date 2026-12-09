'use strict';
/* evil pbinfo — frontend (Bootstrap 5) */

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (arr, seed) => arr[Math.abs(seed ?? Math.floor(Math.random() * 1e9)) % arr.length];
const ROMAN = { 9: 'IX', 10: 'X', 11: 'XI' };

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
}
function renderNavUser() {
  const nav = document.getElementById('navuser');
  if (user) {
    nav.innerHTML = `<li class="nav-item dropdown">
      <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown"><span class="avatar me-1">${esc(user[0].toUpperCase())}</span> ${esc(user)}</a>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="#/profil/${encodeURIComponent(user)}"><i class="bi bi-person me-2"></i>Profilul meu</a></li>
        <li><a class="dropdown-item" href="#/evaluari?user=${encodeURIComponent(user)}"><i class="bi bi-list-check me-2"></i>Evaluările mele</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item" href="javascript:void 0" id="logout"><i class="bi bi-box-arrow-right me-2"></i>Evadează</a></li>
      </ul></li>`;
    nav.querySelector('#logout').onclick = () => { setUser(''); toast('Ai evadat. Temporar.'); route(); };
  } else {
    nav.innerHTML = `<li class="nav-item"><a class="nav-link" href="javascript:void 0" id="nlogin"><i class="bi bi-box-arrow-in-right"></i> Autentificare</a></li>
      <li class="nav-item"><a class="nav-link" href="javascript:void 0" id="nreg"><i class="bi bi-person-fill"></i> Înregistrare</a></li>`;
    nav.querySelector('#nlogin').onclick = () => loginModal();
    nav.querySelector('#nreg').onclick = () => loginModal(null, true);
  }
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
    <div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="${idp}t">
      <label class="form-check-label small" for="${idp}t">Accept să-mi vând sufletul conform termenilor pe care nu i-am citit.</label></div>
    <div class="text-danger small mb-2" id="${idp}e"></div>
    <button class="btn btn-primary w-100" type="submit">Autentificare</button>
  </form>`;
}
function bindLoginForm(root, idp, after) {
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
function loginModal(after, register) {
  const m = modal(`<div class="modal-header"><h5 class="modal-title">${register ? 'Înregistrare' : 'Autentificare'}</h5>
      <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body">${register ? '<p class="small text-body-secondary">Înregistrarea și autentificarea sunt același lucru. Intrarea e gratuită. Ieșirea, nu.</p>' : ''}${loginForm('m')}</div>`);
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
function setTitle(t) { document.title = t + ' | www.evilpbinfo'; savedTitle = document.title; }

function cookieBar() {
  if (localStorage.getItem('evilpb_cookie')) return;
  const c = document.createElement('div');
  c.className = 'cookie-bar';
  c.innerHTML = `<span>Acest site folosește cookies. Și sufletul tău. Navigând în continuare, vă exprimați acordul asupra folosirii ambelor.</span>
    <button class="btn btn-sm btn-light" id="cc">Închide acest mesaj!</button>`;
  document.body.appendChild(c);
  let tries = 0;
  c.querySelector('#cc').onclick = () => {
    tries++;
    if (tries === 1) { toast('Sigur? Mai apasă o dată. Ca să fim siguri că ești sigur.'); return; }
    localStorage.setItem('evilpb_cookie', '1'); c.remove();
  };
}

function initTheme() {
  const sw = document.getElementById('themeSwitch');
  sw.checked = localStorage.getItem('evilpb_theme') === 'iad';
  sw.onchange = () => {
    const on = sw.checked;
    document.documentElement.setAttribute('data-bs-theme', on ? 'dark' : 'light');
    document.documentElement.toggleAttribute('data-iad', on);
    localStorage.setItem('evilpb_theme', on ? 'iad' : 'light');
    toast(on ? 'Bine ai venit acasă.' : 'Lumina nu te va salva.');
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

console.log('%c😈 evil pbinfo', 'color:#dc2f45;font-size:28px;font-weight:900');
console.log('%cCe cauți în consolă? Testele nu sunt aici. Am verificat.', 'color:#888;font-size:13px');

/* ---------------- texte ---------------- */
const DIFF = {
  'ușoară': ['text-bg-success', 'ușoară'],
  'medie': ['text-bg-warning', 'medie'],
  'dificilă': ['text-bg-danger', 'dificilă'],
  'concurs': ['text-bg-dark', 'concurs'],
};
const DIFF_TIP = { 'ușoară': 'minciună', 'medie': 'adică grea', 'dificilă': 'abandonează', 'concurs': 'nici nu te uita' };
const diffBadge = d => { const [c, l] = DIFF[d] || ['text-bg-secondary', d]; return `<span class="badge ${c}" title="${esc(DIFF_TIP[d] || '')}">${esc(l)}</span>`; };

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
  [/^\/profil\/([A-Za-z0-9_.\-]+)$/, pageProfile],
  [/^\/despre\/?$/, pageAbout],
];
let routeSeq = 0;
async function route() {
  const full = (location.hash || '#/').slice(1);
  const [path, qs] = full.split('?');
  const params = new URLSearchParams(qs || '');
  const seq = ++routeSeq;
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
async function pageHome() {
  setTitle('Probleme de informatică');
  const [{ probs, cap }, subs, profile] = await Promise.all([base(), api('/evaluari'), me()]);
  const potd = probs[dayIndex(probs.length)];
  const byClass = c => probs.filter(p => p.clasa === c);
  const latest = c => byClass(c).slice().sort((a, b) => b.id - a.id).slice(0, 5);

  app.innerHTML = `
    <section class="banner">
      <div class="container"><div class="row align-items-center">
        <div class="col-md-9">
          <div class="banner-logo">www.<span class="r">ev1l</span>pb<span class="r">1</span>nf<span class="r">0</span>.ro</div>
          <p class="banner-tag">Aici ai probleme! De informatică. Și de alt fel :)</p>
        </div>
        <div class="col-md-3 text-end d-none d-md-block"><span class="mascot">😈</span></div>
      </div></div>
    </section>
    <div class="container my-4"><div class="row g-4">
      <div class="col-lg-3">
        ${user ? `<div class="card mb-4"><div class="card-header fw-semibold">Salut, ${esc(user)}</div><div class="card-body small">
            <div class="d-flex align-items-center gap-2 mb-2">${avatar(user)} <a href="#/profil/${encodeURIComponent(user)}">profilul tău</a></div>
            <div>Puncte: <b>${profile?.puncte ?? 0}</b></div><div>Probleme rezolvate: <b>${profile?.rezolvate ?? 0}</b></div>
            <div>Evaluări: <b>${profile?.evaluari ?? 0}</b> <span class="text-body-secondary">(${(profile?.evaluari ?? 0) > 5 ? 'regretate' : 'deocamdată'})</span></div></div></div>`
          : `<div class="card mb-4"><div class="card-header fw-semibold fs-5">Autentificare</div><div class="card-body">${loginForm('h')}</div>
              <div class="card-footer small"><i class="bi bi-person-plus"></i> Creare cont nou: <span class="text-body-secondary">e același formular. Surpriză.</span></div></div>`}
        <div class="card mb-4"><div class="card-header fw-semibold fs-5">Probleme</div><div class="list-group list-group-flush">
          ${cap.clase.map(c => `<a class="list-group-item list-group-item-action d-flex justify-content-between align-items-center" href="#/probleme-categorii/${c.clasa}">
            ${esc(c.titlu)} <span class="badge text-bg-secondary rounded-pill">${byClass(c.clasa).length}</span></a>`).join('')}
          <a class="list-group-item list-group-item-action" href="#/probleme">Toate problemele</a>
        </div></div>
        <div class="card"><div class="card-header fw-semibold">Sfatul zilei</div><div class="card-body small">${pick(TIPS, dayIndex(9999))}</div></div>
      </div>

      <div class="col-lg-6">
        <div class="ad-box mb-4"><div>
          <div class="small text-uppercase">Spațiu publicitar vândut diavolului</div>
          <div class="fw-bold mt-1">Cumpără 100 de puncte — <span class="price">6,66 lei</span></div>
          <button class="btn btn-sm btn-primary mt-2" id="adbtn">Vreau!</button></div></div>
        <div class="card mb-4 border-danger-subtle">
          <div class="card-header fw-semibold"><i class="bi bi-fire text-danger"></i> Problema zilei</div>
          <div class="card-body">
            <h4 class="mb-2"><a href="#/probleme/${potd.id}" class="text-decoration-none">${esc(potd.titlu)}</a> <span class="pb-id">#${potd.id}</span></h4>
            <p class="mb-2">${esc(summary(potd))}</p>
            <div class="d-flex gap-2 flex-wrap">${diffBadge(potd.dificultate)} ${catBadge(potd)}</div>
            <p class="small text-body-secondary mt-2 mb-0">Statistic, nu o vei rezolva azi. Dar te rugăm, încearcă. Ne amuză.</p>
          </div></div>
        ${POSTS.map(p => `<div class="card mb-4 post">
          <div class="card-header"><i class="bi bi-chevron-down small text-body-secondary"></i> <a href="javascript:void 0" class="text-decoration-none">${esc(p.t)}</a></div>
          <div class="meta px-3 py-1">Postat de ${avatar(p.a)} <a href="javascript:void 0" class="text-decoration-none">${esc(p.a)} (${p.u})</a> • <i class="bi bi-calendar-event"></i> ${p.d}</div>
          <div class="card-body">${esc(p.b)}</div></div>`).join('')}
      </div>

      <div class="col-lg-3">
        ${cap.clase.map(c => `<div class="card mb-4"><div class="card-header fw-semibold"><a href="#/probleme?clasa=${c.clasa}" class="text-decoration-none">Ultimele probleme, clasa a ${ROMAN[c.clasa]}-a</a></div>
          <div class="list-group list-group-flush">${latest(c.clasa).map(p => `<a class="list-group-item list-group-item-action small" href="#/probleme/${p.id}">
            <span class="pb-id me-1">#${p.id}</span> ${esc(p.titlu)}</a>`).join('') || '<div class="list-group-item small text-body-secondary fst-italic">Nimic încă. Amenințarea rămâne valabilă.</div>'}</div></div>`).join('')}
        <div class="card"><div class="card-header fw-semibold"><a href="#/evaluari" class="text-decoration-none">Ultimele evaluări</a></div>
          <ul class="list-group list-group-flush">${subs.slice(0, 6).map(s => `<a class="list-group-item list-group-item-action small d-flex align-items-center gap-2" href="#/detalii-evaluare/${s.id}">
            ${scoreBadge(s)} <span class="text-truncate">${esc(s.user)} → ${esc(s.titlu)}</span></a>`).join('') || '<li class="list-group-item small text-body-secondary fst-italic">Liniștea dinaintea furtunii.</li>'}</ul></div>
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
    <h1 class="text-primary mb-1">${esc(cls.titlu)}</h1>
    <p class="text-body-secondary mb-4">${esc(cls.motto)}</p>
    <div class="row g-4 align-items-start">
      ${cls.grupe.map(g => {
        const total = g.capitole.reduce((s, c) => s + count(c.id), 0);
        return `<div class="col-lg-6"><div class="card shadow-sm">
          <div class="card-header bg-primary text-white d-flex align-items-center gap-2 py-2">
            <h5 class="m-0 flex-grow-1">${esc(g.titlu)}</h5>
            <a class="btn btn-light btn-sm" href="#/probleme?grupa=${g.id}">Vezi probleme</a>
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
  const pager = pages > 1 ? `<div class="bg-body-tertiary rounded p-1 mb-3"><ul class="pagination pagination-sm m-0">${Array.from({ length: pages }, (_, i) =>
    `<li class="page-item ${i + 1 === page ? 'active' : ''}"><a class="page-link" href="#/probleme?${qsWith({ pag: i + 1 })}">${i + 1}</a></li>`).join('')}</ul></div>` : '';

  const groupsFor = f.clasa ? allGroups.filter(g => String(g.clasa) === f.clasa) : allGroups;
  const chaptersFor = f.grupa ? (allGroups.find(g => g.id === f.grupa)?.capitole || []) : [];

  app.innerHTML = `<div class="container my-4">
    <h1 class="text-primary mb-4">Lista de probleme <span class="badge rounded-pill bg-primary align-middle fs-5">${list.length}</span></h1>
    <div class="row g-4">
      <div class="col-lg-3"><form class="bg-body-tertiary rounded p-3" id="ff">
        <h5>Filtrare</h5>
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
        ${shown.map(p => `<div class="card pb-card mb-3 shadow-sm">
          <div class="card-header d-flex align-items-center"><a class="fs-5" href="#/probleme/${p.id}">${esc(p.titlu)}</a><span class="ms-auto pb-id">#${p.id}</span></div>
          <div class="card-body pb-2">
            <p>${esc(summary(p))}</p>
            <div class="pb-tags p-2 rounded">
              <span class="badge text-bg-secondary">${p.fisier ? '<i class="bi bi-file-earmark-text"></i> Fișiere' : '<i class="bi bi-arrow-left-right"></i> Consola'}</span>
              <span class="badge bg-body text-body border">${avatar(p.autor)} ${esc(p.autor)}</span>
              ${diffBadge(p.dificultate)} ${catBadge(p)}
            </div>
          </div>
          <div class="card-footer d-flex align-items-center gap-2 small text-body-secondary">
            ${bestBadge(scores[p.id])} <span>${p.evaluari} evaluări · ${p.corecte} de 100</span>
            <a class="btn btn-primary ms-auto" href="#/probleme/${p.id}">Rezolvă</a></div>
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

async function pageProblem(id, tab, params) {
  tab = tab || 'enunt';
  const [data, profile, judgeInfo] = await Promise.all([api('/probleme/' + id), me(), info()]);
  const p = data.problema;
  const my = profile?.scoruri?.[p.id];
  setTitle('Problema ' + p.titlu);
  const tabs = [['enunt', 'Enunț'], ['evaluari', 'Evaluări'], ['statistici', 'Statistici'], ['solutii', 'Soluții']];

  app.innerHTML = `<div class="container my-3">
    <div class="table-responsive"><table class="table table-bordered table-sm pb-info mb-3 align-middle">
      <thead><tr><th>Postată de</th><th>Intrare/ieșire</th><th>Limită timp</th><th>Limită memorie</th><th>Sursa problemei</th><th>Autor</th><th>Dificultate</th><th>Scorul tău</th></tr></thead>
      <tbody><tr><td>${avatar(p.autor)} <a href="javascript:void 0" class="text-decoration-none">${esc(p.autor)}</a></td><td>${ioText(p)}</td>
        <td>${p.timp} secunde</td><td>${esc(p.memorie)}${judgeInfo.memorieVerificata ? '' : ' <span class="text-body-secondary small">(nu verificăm)</span>'}</td><td>evil pbinfo</td><td>-</td>
        <td>${diffBadge(p.dificultate)}</td><td>${my === undefined ? '<span class="text-body-secondary">N/A</span>' : bestBadge(my)}</td></tr></tbody>
    </table></div>
    <div class="d-flex align-items-center gap-3 mb-3 flex-wrap">
      <span class="badge bg-primary pb-bigid">#${p.id}</span><h1 class="text-primary pb-title m-0">${esc(p.titlu)}</h1></div>
    <div class="card mb-3"><div class="card-body py-2">
      <nav><ol class="breadcrumb small mb-1">
        <li class="breadcrumb-item"><a href="#/probleme-categorii/${p.clasa}">Clasa a ${p.clasa}-a</a></li>
        <li class="breadcrumb-item"><a href="#/probleme?grupa=${p.grupa}">${esc(p.grupaTitlu)}</a></li>
        <li class="breadcrumb-item"><a href="#/probleme?capitol=${p.capitol}">${esc(p.capitolTitlu)}</a></li>
        <li class="breadcrumb-item active">${esc(p.titlu)}</li></ol></nav>
      <div class="small text-body-secondary">Etichete: ${(p.etichete || []).length ? p.etichete.map(e => `<span class="badge text-bg-light border">${esc(e)}</span>`).join(' ') : 'nicio etichetă (și nicio speranță)'}</div>
    </div></div>
    <div class="alert alert-warning text-center small py-2">${pick(NOTES, p.id)}</div>
    <ul class="nav nav-tabs">${tabs.map(([k, l]) => `<li class="nav-item"><a class="nav-link ${k === tab ? 'active' : ''}" href="#/probleme/${p.id}${k === 'enunt' ? '' : '/' + k}">${l}</a></li>`).join('')}</ul>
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

    <div class="card mt-4" id="submit">
      <div class="card-header fw-semibold"><i class="bi bi-upload"></i> Rezolvă problema</div>
      <div class="card-body">
        ${user ? '' : `<div class="alert alert-info py-2 small">Trebuie să te <a href="javascript:void 0" id="sl">autentifici</a> ca să suferi oficial.</div>`}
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
        <div class="editor-wrap mb-3"><div class="gutter" id="gut">1</div><textarea class="code" id="code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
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

  const ta = body.querySelector('#code');
  const gut = body.querySelector('#gut');
  const sendBtn = body.querySelector('#send');
  ta.value = localStorage.getItem(draftKey) || TEMPLATE;
  const sync = () => {
    const n = ta.value.split('\n').length;
    gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
    gut.scrollTop = ta.scrollTop;
  };
  sync();
  ta.addEventListener('input', () => { sync(); localStorage.setItem(draftKey, ta.value); });
  ta.addEventListener('scroll', () => { gut.scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!sendBtn.disabled) sendBtn.click();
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
    const src = ta.value;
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
    <h1 class="text-primary">Evaluări</h1>
    <p class="text-body-secondary">Ultimele 100 de evaluări. Un cimitir de soluții, actualizat în timp real.</p>
    <form class="row g-2 align-items-end mb-3" id="sf">
      <div class="col-auto"><label class="form-label small mb-1">Utilizator</label><input class="form-control form-control-sm" name="user" value="${esc(fu)}"></div>
      <div class="col-auto"><label class="form-label small mb-1">Problemă (ID)</label><input class="form-control form-control-sm" name="problema" value="${esc(fp)}" style="width:110px"></div>
      <div class="col-auto"><button class="btn btn-primary btn-sm"><i class="bi bi-funnel-fill"></i> Filtrare</button></div>
      ${user ? `<div class="col-auto"><a class="btn btn-outline-secondary btn-sm" href="#/evaluari?user=${encodeURIComponent(user)}">Doar ale mele (curaj)</a></div>` : ''}
      ${fu || fp ? '<div class="col-auto"><a class="small" href="#/evaluari">Resetează</a></div>' : ''}
    </form>
    <div class="card"><div class="card-body p-0">${subsTable(subs)}</div></div></div>`;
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
  const anyMem = teste.some(t => t.kb > 0);
  const fmtMem = kb => kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
  const exitText = t => t.exit < 0 ? `semnal ${-t.exit}` : `cod ${t.exit}`;
  const alertCls = !s.compilat ? 'alert-secondary' : s.scor === 100 ? 'alert-success' : s.scor === 0 ? 'alert-danger' : 'alert-warning';
  app.innerHTML = `<div class="container my-4">
    <h1 class="text-primary mb-3">Detalii evaluare #${s.id}</h1>
    <div class="table-responsive"><table class="table table-bordered table-sm pb-info align-middle">
      <thead><tr><th>Problema</th><th>Operații I/O</th><th>Limita timp</th><th>Limita memorie</th><th>Utilizator</th><th>Data</th><th>Scor</th></tr></thead>
      <tbody><tr><td><a href="#/probleme/${s.problema}">#${s.problema} ${esc(s.titlu)}</a></td><td>${p ? ioText(p) : '-'}</td><td>${p ? p.timp + ' secunde' : '-'}</td>
        <td>${p ? esc(p.memorie) : '-'}</td><td>${avatar(s.user)} <a href="#/profil/${encodeURIComponent(s.user)}">${esc(s.user)}</a></td>
        <td class="small">${fmtDate(s.data, true)}</td><td class="fs-5">${scoreBadge(s)}</td></tr></tbody></table></div>
    <div class="alert ${alertCls} fst-italic">„${esc(roastFor(s))}”</div>

    <div class="card mb-4"><div class="card-header fw-semibold">Mesaj compilare</div><div class="card-body">
      ${!s.compilat ? `<p class="small text-body-secondary mb-2">Compilatorul râde de tine, în engleză:</p><pre class="pb-pre text-danger">${esc(s.log || '(nimic. a refuzat să vorbească.)')}</pre>`
        : s.log ? `<pre class="pb-pre">${esc(s.log)}</pre><p class="small text-body-secondary mt-2 mb-0">Avertismente. Le-ai ignorat, evident.</p>`
        : '<span class="text-success">Compilare reușită.</span> <span class="text-body-secondary small">Nu te bucura, e cea mai ușoară parte.</span>'}
    </div></div>

    ${s.compilat ? `<div class="card mb-4"><div class="card-header fw-semibold">Rezultate evaluare</div>
      <div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead><tr><th>Test</th><th>Timp</th>${anyMem ? '<th>Memorie</th>' : ''}<th>Mesaj evaluare</th><th>Comentariu</th><th class="text-end">Scor posibil</th><th class="text-end">Scor obținut</th></tr></thead>
        <tbody>${teste.map(t => `<tr class="${t.verdict === 'OK' ? 'table-success' : 'table-danger'}">
          <td>${t.nr}</td><td>${t.verdict === 'TLE' ? '&gt; ' : ''}${(t.ms / 1000).toFixed(3)} s</td>${anyMem ? `<td>${t.kb ? fmtMem(t.kb) : '-'}</td>` : ''}
          <td class="v-${t.verdict} fw-semibold">${VERDICT[t.verdict] || t.verdict}${t.verdict === 'RE' ? ` <span class="small fw-normal">(${exitText(t)})</span>` : ''}</td>
          <td class="small">${t.nr === 1 && t.verdict !== 'OK' ? 'Ăsta era exemplul din enunț. Chiar ăla.' : esc(pick(TESTCOMMENT[t.verdict] || ['...'], s.id * 31 + t.nr))}</td>
          <td class="text-end">${Math.round(100 / teste.length)}</td><td class="text-end fw-semibold">${t.verdict === 'OK' ? Math.round(100 / teste.length) : 0}</td></tr>`).join('')}
          <tr><td colspan="${anyMem ? 6 : 5}" class="text-end fw-semibold">Punctaj total</td><td class="text-end fw-bold">${s.scor}</td></tr></tbody>
      </table></div></div>` : ''}

    <div class="card"><div class="card-header d-flex align-items-center"><span class="fw-semibold me-auto">Sursa</span>
      <button class="btn btn-sm btn-outline-primary" id="reuse"><i class="bi bi-pencil-square"></i> Încarcă în editor</button></div>
      <div class="card-body"><pre class="pb-pre" style="max-height:560px">${esc(s.sursa)}</pre></div></div>
  </div>`;
  document.getElementById('reuse').onclick = () => {
    localStorage.setItem('evilpb_draft_' + s.problema, s.sursa);
    location.hash = '#/probleme/' + s.problema;
    toast('Sursa a fost încărcată. Aceleași greșeli, aceeași speranță.');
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
    <h1 class="text-primary">Clasament</h1>
    <p class="text-body-secondary">Primele trei locuri sunt rezervate permanent. Nu întreba de ce.
      ${myIdx >= 0 ? `Tu ești pe locul <b>${myIdx + DEMONS.length + 1}</b>. ${myIdx === 0 ? 'Primul dintre muritori. Nu contează.' : 'Mai e loc de jos. Mereu e.'}` : ''}</p>
    <div class="card"><div class="table-responsive"><table class="table table-striped table-hover align-middle mb-0">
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
  const suffer = Math.min(100, prof.evaluari * 4 + (prof.incercate - prof.rezolvate) * 10);
  const title = prof.rezolvate >= 20 ? 'Demon în formare' : prof.rezolvate >= 10 ? 'Suflet pierdut' : prof.rezolvate >= 3 ? 'Ucenic al suferinței' : prof.evaluari ? 'Victimă proaspătă' : 'Încă nevinovat';
  app.innerHTML = `<div class="container my-4"><div class="row g-4">
    <div class="col-lg-3"><div class="card text-center"><div class="card-body">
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
      ${prof.primaEvaluare ? `<div class="small text-body-secondary mt-3">Prima evaluare: ${fmtDate(prof.primaEvaluare, true)}</div>` : ''}
    </div></div></div>
    <div class="col-lg-9">
      <div class="card mb-4"><div class="card-header fw-semibold">Probleme încercate</div><div class="card-body">
        ${entries.length ? `<div class="d-flex flex-wrap gap-2">${entries.map(e => `<a href="#/probleme/${e.p.id}" class="badge text-decoration-none ${e.sc === 100 ? 'text-bg-success' : e.sc === 0 ? 'text-bg-danger' : 'text-bg-warning'} fs-6 fw-normal" title="${e.sc} puncte">#${e.p.id} ${esc(e.p.titlu)}</a>`).join('')}</div>
          <p class="small text-body-secondary mt-3 mb-0"><span class="badge text-bg-success">verde</span> = 100 &nbsp; <span class="badge text-bg-warning">galben</span> = aproape &nbsp; <span class="badge text-bg-danger">roșu</span> = dezastru</p>`
          : '<p class="text-body-secondary fst-italic mb-0">Nicio problemă încercată. Sufletul e încă intact.</p>'}
      </div></div>
      <div class="card"><div class="card-header fw-semibold">Ultimele evaluări</div><div class="card-body p-0">${subsTable(subs.slice(0, 15), { empty: 'Nicio evaluare.' })}</div></div>
    </div></div></div>`;
  bindRows();
}

async function pageAbout() {
  setTitle('Despre');
  const judgeInfo = await info();
  app.innerHTML = `<div class="container my-4" style="max-width:820px">
    <h1 class="text-primary">Despre evil pbinfo</h1>
    <p>evil pbinfo este o arhivă de probleme de informatică pentru elevii care simt că viața lor e prea liniștită.</p>
    <p>Evaluatorul compilează cu <code>g++ -O2 -std=c++17</code> și rulează soluția ta pe teste ascunse. Fiecare test valorează la fel de mult. Mesajele evaluatorului sunt alese cu grijă, de cineva care nu te place.</p>
    <h2 class="pb-h">Regulament</h2>
    <ul>
      <li>Citește enunțul. Apoi citește-l din nou. Apoi trimite oricum fără să-l fi citit.</li>
      <li>Problemele marcate cu <span class="badge text-bg-secondary"><i class="bi bi-file-earmark-text"></i> Fișiere</span> citesc din <code>nume.in</code> și scriu în <code>nume.out</code>. Da, toate. Da, și a ta.</li>
      <li>Ieșirea se compară ignorând spațiile și liniile goale. Suntem răi, nu sadici.</li>
      <li>${judgeInfo.memorieVerificata ? 'Limita de memorie e verificată, la kilobyte. Fiecare soluție rulează într-o cușcă (sandbox): fără internet, fără fișierele noastre, fără scăpare.' : 'Limita de memorie nu e verificată pe serverul local. Oricum, memoria ta e problema reală.'}</li>
    </ul>
    <h2 class="pb-h">Disclaimer</h2>
    <p class="text-body-secondary">Acesta este un proiect parodic, făcut din drag pentru generațiile care au crescut cu arhive de probleme. Nu este afiliat în niciun fel cu pbinfo.ro. Problemele și enunțurile de aici sunt originale.</p>
  </div>`;
}

/* ---------------- start ---------------- */
renderNavUser();
initTheme();
cookieBar();
route();
