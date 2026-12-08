'use strict';
/* evil pbinfo — frontend */

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (arr, seed) => arr[Math.abs(seed ?? Math.floor(Math.random() * 1e9)) % arr.length];

async function api(path, opts) {
  const r = await fetch('/api' + path, opts);
  let j = null;
  try { j = await r.json(); } catch { /* nimic */ }
  if (!r.ok) throw new Error((j && j.error) || ('Eroare ' + r.status));
  return j;
}

/* ---------------- utilizator ---------------- */
let user = localStorage.getItem('evilpb_user') || '';
function setUser(u) {
  user = u;
  if (u) localStorage.setItem('evilpb_user', u); else localStorage.removeItem('evilpb_user');
  renderUserbox();
}
function renderUserbox() {
  const box = document.getElementById('userbox');
  if (user) {
    box.innerHTML = `<div class="avatar">${esc(user[0].toUpperCase())}</div>
      <span><b>${esc(user)}</b></span>
      <button class="btn small ghost" id="logout">Evadează</button>`;
    box.querySelector('#logout').onclick = () => { setUser(''); toast('Ai evadat. Temporar.'); route(); };
  } else {
    box.innerHTML = `<button class="btn small red" id="login">Autentificare</button>`;
    box.querySelector('#login').onclick = () => loginModal();
  }
}
function loginModal(after) {
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="modal">
    <h2>Autentificare</h2>
    <p class="muted small">Nu cerem parolă. Avem deja tot ce ne trebuie de la tine.</p>
    <form id="lf">
      <input type="text" id="lu" placeholder="nume de utilizator" maxlength="24" autocomplete="off" style="width:100%">
      <p class="small dim" style="margin:6px 0 14px">2–24 caractere: litere, cifre, <code>_ . -</code></p>
      <label class="check small" style="margin-bottom:16px"><input type="checkbox" id="lt" required> Accept să-mi vând sufletul conform termenilor pe care nu i-am citit.</label>
      <div class="row"><button class="btn red" type="submit">Intră în iad</button><button class="btn ghost" type="button" id="lc">Fugi</button></div>
      <p class="small" id="le" style="color:#ff6b7c;min-height:1em;margin:10px 0 0"></p>
    </form></div>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#lu');
  inp.focus();
  ov.querySelector('#lc').onclick = () => ov.remove();
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  ov.querySelector('#lf').onsubmit = e => {
    e.preventDefault();
    const u = inp.value.trim();
    if (!/^[A-Za-z0-9_.\-]{2,24}$/.test(u)) { ov.querySelector('#le').textContent = 'Nume invalid. Nici asta nu poți face corect?'; return; }
    setUser(u);
    ov.remove();
    toast(pick([`Bine ai venit, ${u}. Te așteptam.`, `${u}... numele ăsta l-am mai văzut pe lista neagră.`, `Salut, ${u}. Ușa se închide doar pe dinăuntru. Din păcate, pe dinăuntru ești tu.`]));
    if (after) after(); else route();
  };
}

/* ---------------- mici răutăți ---------------- */
function toast(msg, ms = 3200) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

const realTitle = document.title;
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? 'Unde fugi? Problemele nu se rezolvă singure 👀' : realTitle;
});

function cookieBanner() {
  if (localStorage.getItem('evilpb_cookie')) return;
  const c = document.createElement('div');
  c.className = 'cookie';
  c.innerHTML = `<b>🍪 Cookie-uri</b><div class="muted">Acest site folosește cookie-uri. Și sufletul tău. Mai ales sufletul tău.</div>
    <div class="row"><button class="btn small red" id="ca">Accept</button><button class="btn small" id="cb">Accept, dar cu tristețe</button></div>`;
  document.body.appendChild(c);
  const close = m => { localStorage.setItem('evilpb_cookie', '1'); c.remove(); toast(m); };
  c.querySelector('#ca').onclick = () => close('Excelent. Sufletul tău a fost salvat în localStorage.');
  c.querySelector('#cb').onclick = () => close('Tristețea ta a fost înregistrată. Și ignorată.');
}

console.log('%c😈 evil pbinfo', 'color:#e0283c;font-size:28px;font-weight:900');
console.log('%cCe cauți în consolă? Testele nu sunt aici. Am verificat.', 'color:#a8949a;font-size:13px');

/* ---------------- texte ---------------- */
const DIFF = {
  'ușoară': ['d-usoara', 'ușoară (minciună)'],
  'medie': ['d-medie', 'medie'],
  'dificilă': ['d-dificila', 'dificilă'],
  'concurs': ['d-concurs', 'concurs (abandonează)'],
};
const diffBadge = d => { const [c, l] = DIFF[d] || ['d-medie', d]; return `<span class="badge ${c}">${esc(l)}</span>`; };

const VERDICT = {
  OK: 'Corect',
  WA: 'Răspuns greșit',
  TLE: 'Timp de execuție depășit',
  RE: 'Eroare la execuție',
  MISSING: 'Fișier de ieșire lipsă',
};
const TESTCOMMENT = {
  OK: ['Ok. Nu te obișnui.', 'Corect. Probabil din greșeală.', 'Trecut. Testul era ușor, oricum.', 'Bine. Următorul e mai rău.'],
  WA: ['Nu.', 'Aproape. Adică deloc.', 'Ai afișat ceva. Nu ce trebuia.', 'Răspunsul tău e o opinie, nu un rezultat.', 'Off-by-one? Off-by-everything.'],
  TLE: ['Încă rulează în sufletul nostru.', 'Am așteptat. Am îmbătrânit.', 'O(n²)? Curajos.', 'Procesorul a cerut pensionare anticipată.'],
  RE: ['Programul s-a sinucis.', 'Segmentation fault. Ai atins ce nu trebuia.', 'A crăpat. Ca și moralul tău.', 'Vectorul de 10 elemente plânge.'],
  MISSING: ['Unde e fișierul? Scria în enunț.', 'cin/cout la o problemă cu fișiere. Clasic.', 'Fișierul de ieșire a fugit. Îl înțelegem.'],
};

const ROAST = {
  ce: ['Nici măcar nu compilează. Compilatorul și-a luat concediu medical.',
       'Eroare de compilare. Ai uitat ceva. Poate un „;”, poate talentul.',
       'Compilatorul a citit codul tău și a refuzat să participe.',
       'Nu compilează. Asta e performanța minimă și ai ratat-o.'],
  zero: ['0 puncte. Ar fi fost mai eficient să nu trimiți nimic.',
         'Felicitări! Ai greșit toate testele. Și asta e o performanță, statistic vorbind.',
         'Am arătat codul tău altor programatori. Unul încă plânge.',
         'Nici măcar exemplul din enunț? Era chiar acolo. Cu explicație.',
         'Zero. Cifra preferată a profesorului tău când vine vorba de tine.'],
  low: ['{s} puncte. Părinții tăi nu vor afla. Încă.',
        '{s} puncte. Ai trecut testele pe care le treceau și cei care trimit fișier gol.',
        '{s} puncte. E un început. Al sfârșitului.',
        'Ai luat {s}. Dacă împarți la zero, e aproape infinit. Gândește pozitiv.'],
  mid: ['{s} puncte. Jumătate de soluție, dublă dezamăgire.',
        '{s} puncte. Mediocritatea are un nume, și apare acum în clasament.',
        '{s} puncte. Undeva un long long plânge că nu l-ai folosit.',
        '{s} din 100. Exact cât să te enerveze, prea puțin ca să conteze.'],
  high: ['{s} puncte. „Aproape” e cel mai crud cuvânt din limba română.',
         '{s}. Un singur test te desparte de fericire. Rămâi acolo.',
         '{s} puncte. Atât de aproape încât doare. Exact cum ne place.',
         '{s}. Testul ăla pe care l-ai picat? L-am pus special pentru tine.'],
  full: ['100 de puncte. Suspect. Am anunțat comisia de etică.',
         'Ai rezolvat-o. Nu te bucura, mai sunt 4.096 de probleme pe care nu le avem încă.',
         '100. Probabil ai copiat. Nu putem dovedi. Încă.',
         '100 de puncte. Diavolul e impresionat. Asta nu e un lucru bun pentru tine.',
         '100. Ok. Acum fă-o fără să cauți pe internet.'],
  noFile: ['Problema citește din fișier. Scria în enunț. Cu font de mărimea ta de ego.'],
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
const scoreClass = sub => !sub.compilat ? 's-ce' : sub.scor === 100 ? 's-100' : sub.scor === 0 ? 's-0' : 's-mid';
const scoreBadge = sub => `<span class="score ${scoreClass(sub)}">${sub.compilat ? sub.scor : 'CE'}</span>`;
const fmtDate = d => { try { return new Date(d).toLocaleString('ro-RO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return d; } };

const TIPS = [
  'Folosește <code>int</code> peste tot. Ce poate merge rău?',
  'Dacă nu merge, mai trimite o dată. Exact aceeași sursă. Poate se răzgândește serverul.',
  'Variabilele cu nume bune sunt pentru oamenii fericiți. Tu folosește <code>a</code>, <code>aa</code>, <code>aaa</code>.',
  'Comentariile din cod sunt citite de diavol. Scrie-i ceva frumos.',
  '<code>#define int long long</code> rezolvă 40% din problemele vieții tale. Celelalte 60% nu se rezolvă.',
  'Dacă primești TLE, încearcă să ceri procesorului, politicos, să se grăbească.',
  'Citește enunțul. Toată lumea zice asta. Nimeni nu o face.',
];
const NEWS = [
  ['acum 6 minute', 'Am scos testul 1 la toate problemele. Doar glumeam. Sau nu. Verifică.'],
  ['acum 66 de minute', 'Serverul de evaluare a fost mutat într-un subsol mai cald. Performanța a crescut cu 0%.'],
  ['ieri', 'Problema #9 a fost declarată „ușoară” de un elev care apoi n-a mai fost văzut.'],
  ['săptămâna trecută', 'Am introdus clasamentul. Acum îți poți măsura eșecul în raport cu ceilalți.'],
];

/* ---------------- router ---------------- */
const routes = [
  [/^\/?$/, pageHome, 'acasa'],
  [/^\/probleme\/?$/, pageProblems, 'probleme'],
  [/^\/problema\/(\d+)$/, pageProblem, 'probleme'],
  [/^\/evaluari\/?$/, pageSubs, 'evaluari'],
  [/^\/evaluare\/(\d+)$/, pageSub, 'evaluari'],
  [/^\/clasament\/?$/, pageRanking, 'clasament'],
  [/^\/despre\/?$/, pageAbout, 'despre'],
];
async function route() {
  const h = (location.hash || '#/').slice(1).split('?')[0];
  for (const [re, fn, nav] of routes) {
    const m = h.match(re);
    if (m) {
      document.querySelectorAll('nav.main a').forEach(a => a.classList.toggle('active', a.dataset.nav === nav));
      app.innerHTML = '<div class="empty">Se încarcă... nu te grăbi, oricum n-ai unde.</div>';
      try { await fn(...m.slice(1)); }
      catch (e) { app.innerHTML = `<div class="panel"><h2>Ceva a ars.</h2><p class="muted">${esc(e.message)}</p><p class="small dim">Serverul rulează? Pornește <code>start.cmd</code>.</p></div>`; }
      window.scrollTo(0, 0);
      return;
    }
  }
  app.innerHTML = `<div class="panel" style="text-align:center;padding:60px">
    <div style="font-size:4rem">🔥</div><h1>404</h1><p class="muted">Pagina asta a ars. Ca și restul planurilor tale.</p><a class="btn red" href="#/">Înapoi în iad</a></div>`;
}
window.addEventListener('hashchange', route);

/* ---------------- pagini ---------------- */
function dayIndex(n) { const d = new Date(); return (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % n; }

async function pageHome() {
  const [st, probs, subs] = await Promise.all([api('/statistici'), api('/probleme'), api('/evaluari')]);
  const potd = probs[dayIndex(probs.length)];
  app.innerHTML = `
    <section class="hero">
      <h1>Bine ai venit în <span>iad</span>.</h1>
      <p>Platforma unde soluțiile tale vin să moară. ${st.probleme} probleme, un evaluator fără inimă și zero milă. Exact ca la olimpiadă, doar că aici recunoaștem.</p>
      <div class="row"><a class="btn red" href="#/probleme">Vezi problemele</a>${user ? '' : '<button class="btn" id="hl">Autentificare</button>'}</div>
    </section>
    <div class="stats">
      <div class="stat"><div class="v">${st.probleme}</div><div class="l">probleme</div><div class="s">toate imposibile</div></div>
      <div class="stat"><div class="v">${st.evaluari}</div><div class="l">evaluări</div><div class="s">majoritatea regretate</div></div>
      <div class="stat"><div class="v">${st.utilizatori}</div><div class="l">suflete înregistrate</div><div class="s">nicio rambursare</div></div>
      <div class="stat"><div class="v">${st.corecte}</div><div class="l">soluții de 100</div><div class="s">toate sub investigație</div></div>
    </div>
    <div class="grid">
      <div>
        <div class="panel potd">
          <div class="tag">🔥 Problema zilei</div>
          <h2><a href="#/problema/${potd.id}" style="color:inherit">#${potd.id} ${esc(potd.titlu)}</a></h2>
          <div class="row small muted">${diffBadge(potd.dificultate)} <span>${esc(potd.categorie)}</span> <span>· ${potd.evaluari} încercări, ${potd.corecte} reușite</span></div>
          <p class="muted" style="margin-bottom:0">Statistic, nu o vei rezolva azi. Dar te rugăm, încearcă. Ne amuză.</p>
        </div>
        <div class="panel">
          <div class="row"><h2 style="margin:0">Ultimele evaluări</h2><span class="spacer"></span><a href="#/evaluari" class="small">toate →</a></div>
          ${subsTable(subs.slice(0, 7))}
        </div>
      </div>
      <aside>
        <div class="panel tight"><h3 style="margin-top:0">Sfatul zilei</h3><p class="small" style="margin:0">${pick(TIPS, dayIndex(9999))}</p></div>
        <div class="panel tight"><h3 style="margin-top:0">Noutăți</h3><ul class="news small">${NEWS.map(([d, t]) => `<li><span class="d">${d}</span>${t}</li>`).join('')}</ul></div>
        ${adBox()}
      </aside>
    </div>`;
  const hl = document.getElementById('hl');
  if (hl) hl.onclick = () => loginModal();
  bindAd();
  bindRows();
}

function adBox() {
  return `<div class="panel tight ad" style="margin-top:18px">
    <div class="small muted">OFERTĂ LIMITATĂ</div>
    <div style="font-weight:800;margin:4px 0">Cumpără 100 de puncte</div>
    <div class="price">6,66 lei</div>
    <button class="btn small red" id="adbtn" style="margin-top:8px">Vreau!</button>
    <div class="tiny">* plata se face în suflete. Nu se acceptă carduri, doar regrete.</div></div>`;
}
function bindAd() {
  const b = document.getElementById('adbtn');
  if (b) b.onclick = () => toast(pick(['Ha. Credeai că merge așa? Rezolvă problema.', 'Tranzacție refuzată: sufletul tău e deja gajat.', 'Am anunțat profesorul. Glumim. (Nu glumim.)']));
}

function subsTable(subs, opts = {}) {
  if (!subs.length) return `<div class="empty">${opts.emptyMsg || 'Nicio evaluare încă. Liniștea dinaintea furtunii.'}</div>`;
  return `<div class="table-wrap" style="margin-top:12px"><table>
    <thead><tr><th class="num">#</th><th>Utilizator</th>${opts.noProblem ? '' : '<th>Problemă</th>'}<th>Data</th><th class="num">Punctaj</th></tr></thead>
    <tbody>${subs.map(s => `<tr class="link${s.user === user ? ' me' : ''}" data-href="#/evaluare/${s.id}">
      <td class="num dim">${s.id}</td><td>${esc(s.user)}</td>
      ${opts.noProblem ? '' : `<td><a href="#/problema/${s.problema}">#${s.problema} ${esc(s.titlu)}</a></td>`}
      <td class="muted small">${fmtDate(s.data)}</td><td class="num">${scoreBadge(s)}</td></tr>`).join('')}</tbody></table></div>`;
}
function bindRows() {
  app.querySelectorAll('tr[data-href]').forEach(tr => tr.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    location.hash = tr.dataset.href;
  }));
}

async function pageProblems() {
  const probs = await api('/probleme');
  app.innerHTML = `
    <h1>Probleme</h1>
    <p class="muted">Arhiva noastră completă. Toate cele ${probs.length}. Am fi pus mai multe, dar n-am vrut să te descurajăm. Mai mult.</p>
    <div class="toolbar">
      <input type="text" id="q" placeholder="Caută o problemă (n-o vei rezolva oricum)">
      <select id="fd"><option value="">Orice dificultate</option>${Object.entries(DIFF).map(([k, [, l]]) => `<option value="${k}">${l}</option>`).join('')}</select>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th class="num">ID</th><th>Denumire</th><th>Clasa</th><th>Dificultate</th><th>Categorie</th><th class="num">Evaluări</th><th class="num">Suflete salvate</th></tr></thead>
      <tbody id="pb"></tbody></table></div>`;
  const draw = () => {
    const q = document.getElementById('q').value.trim().toLowerCase();
    const fd = document.getElementById('fd').value;
    const list = probs.filter(p => (!fd || p.dificultate === fd) && (!q || (p.titlu + ' ' + p.categorie + ' ' + p.id).toLowerCase().includes(q)));
    document.getElementById('pb').innerHTML = list.length ? list.map(p => {
      const rate = p.evaluari ? Math.round(100 * p.corecte / p.evaluari) + '%' : '—';
      return `<tr class="link" data-href="#/problema/${p.id}"><td class="num dim">#${p.id}</td>
        <td><a href="#/problema/${p.id}"><b>${esc(p.titlu)}</b></a>${p.fisier ? ` <span class="small dim">· fișiere</span>` : ''}</td>
        <td>a ${p.clasa}-a</td><td>${diffBadge(p.dificultate)}</td><td class="muted">${esc(p.categorie)}</td>
        <td class="num">${p.evaluari}</td><td class="num">${rate}</td></tr>`;
    }).join('') : `<tr><td colspan="7" class="empty">Nicio problemă găsită. Prima ta victorie: ai reușit să nu găsești nimic.</td></tr>`;
    bindRows();
  };
  document.getElementById('q').oninput = draw;
  document.getElementById('fd').onchange = draw;
  draw();
}

const TEMPLATE = `#include <iostream>
using namespace std;

int main()
{
    // scrie aici soluția ta (n-o să meargă)

    return 0;
}
`;

async function pageProblem(id) {
  const data = await api('/probleme/' + id);
  const p = data.problema;
  const fis = p.fisier;
  const draftKey = 'evilpb_draft_' + p.id;
  const rate = data.evaluari ? Math.round(100 * data.corecte / data.evaluari) + '%' : '—';
  app.innerHTML = `
    <div class="grid">
      <div>
        <div class="panel">
          <div class="ptitle"><span class="id">#${p.id}</span><h1>${esc(p.titlu)}</h1>${diffBadge(p.dificultate)}</div>
          <p class="small dim" style="margin:4px 0 16px">${esc(p.categorie)} · clasa a ${p.clasa}-a · autor: ${esc(p.autor)}</p>
          <div class="story">${p.poveste}</div>
          <div class="statement">
            <h3>Cerința</h3><p>${p.cerinta}</p>
            <h3>Date de intrare</h3><p>${p.intrare}</p>
            <h3>Date de ieșire</h3><p>${p.iesire}</p>
            <h3>Restricții și precizări</h3><ul>${p.restrictii.map(r => `<li>${r}</li>`).join('')}</ul>
            ${p.exemple.map((ex, i) => `
              <h3>Exemplu${p.exemple.length > 1 ? ' ' + (i + 1) : ''}</h3>
              <div class="example">
                <div><div class="lbl"><span>${fis ? esc(fis) + '.in' : 'Intrare'}</span><span class="copy" data-copy="${esc(ex.in)}">copiază</span></div><pre>${esc(ex.in)}</pre></div>
                <div><div class="lbl"><span>${fis ? esc(fis) + '.out' : 'Ieșire'}</span><span class="copy" data-copy="${esc(ex.out)}">copiază</span></div><pre>${esc(ex.out)}</pre></div>
              </div>
              ${ex.expl ? `<div class="expl"><b>Explicație:</b> ${ex.expl}</div>` : ''}`).join('')}
          </div>
        </div>

        <div class="panel" id="submit">
          <h2>Trimite soluția</h2>
          ${user ? '' : `<p class="muted">Trebuie să te autentifici ca să suferi oficial. <a href="javascript:void 0" id="sl">Autentificare</a></p>`}
          <div class="row">
            <select id="lang">
              <option value="cpp" selected>C++17 (g++ -O2)</option>
              <option disabled>C (prea primitiv chiar și pentru noi)</option>
              <option disabled>Pascal (a murit, lasă-l în pace)</option>
              <option disabled>Python (prea lent pentru iad)</option>
              <option disabled>Java (încă se încarcă JVM-ul)</option>
            </select>
            <span class="spacer"></span>
            <span class="small dim">${fis ? `I/O: <code>${esc(fis)}.in</code> / <code>${esc(fis)}.out</code>` : 'I/O: tastatură / ecran'}</span>
          </div>
          <div class="editor-wrap"><div class="gutter" id="gut">1</div><textarea class="code" id="code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
          <div class="submit-row">
            <label class="check small"><input type="checkbox" id="agree"> Îmi asum consecințele</label>
            <span class="spacer"></span>
            <span class="small dim">Ctrl+Enter trimite</span>
            <button class="btn red dodge" id="send" disabled>Trimite (pe propria răspundere)</button>
          </div>
        </div>

        <div class="panel">
          <h2>Evaluările mele la această problemă</h2>
          <div id="mysubs">${user ? '<div class="empty">Se încarcă...</div>' : '<div class="empty">Autentifică-te ca să-ți vezi eșecurile.</div>'}</div>
        </div>
      </div>

      <aside>
        <div class="panel tight">
          <dl class="info">
            <dt>Limită de timp</dt><dd>${p.timp} secundă</dd>
            <dt>Limită de memorie</dt><dd>${esc(p.memorie)} <span class="dim small">(nu verificăm, oricum o pierzi)</span></dd>
            <dt>Intrare</dt><dd>${fis ? esc(fis) + '.in' : 'tastatură'}</dd>
            <dt>Ieșire</dt><dd>${fis ? esc(fis) + '.out' : 'ecran'}</dd>
            <dt>Teste</dt><dd>${data.teste} <span class="dim small">(ascunse, evident)</span></dd>
            <dt>Evaluări</dt><dd>${data.evaluari}</dd>
            <dt>Suflete salvate</dt><dd>${rate}</dd>
          </dl>
        </div>
        <div class="panel tight"><h3 style="margin-top:0">Indicație</h3><p class="small muted" id="hint" style="margin:0;cursor:pointer">Apasă aici pentru o indicație.</p></div>
        ${adBox()}
      </aside>
    </div>`;

  // copiere exemple
  app.querySelectorAll('.copy').forEach(el => el.onclick = async () => {
    try { await navigator.clipboard.writeText(el.dataset.copy); toast('Copiat. Măcar copiatul îți iese.'); } catch { toast('Nu am putut copia. Nici asta.'); }
  });
  const sl = document.getElementById('sl'); if (sl) sl.onclick = () => loginModal();
  document.getElementById('hint').onclick = e => {
    e.target.textContent = pick(['Indicație: rezolvă problema.', 'Indicație: citește enunțul. Din nou.', 'Indicație: răspunsul e 42. La altă problemă.', 'Indicație: nu.', 'Indicație: profesorul tău știe. Întreabă-l. Te provocăm.']);
  };
  bindAd();

  // editor
  const ta = document.getElementById('code');
  const gut = document.getElementById('gut');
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
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.setRangeText('    ', s, en, 'end');
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!sendBtn.disabled) sendBtn.click();
    } else if (e.key === 'Enter') {
      // păstrează indentarea
      e.preventDefault();
      const s = ta.selectionStart;
      const line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s);
      let ind = line.match(/^\s*/)[0];
      if (/\{\s*$/.test(line)) ind += '    ';
      ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  });

  // butonul care fuge (o singură dată)
  const sendBtn = document.getElementById('send');
  const agree = document.getElementById('agree');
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
    sendBtn.textContent = 'Ești sigur? 😏';
    setTimeout(() => { sendBtn.style.transform = ''; sendBtn.textContent = 'Bine, bine. Trimite.'; }, 1100);
  });

  sendBtn.onclick = async () => {
    if (!user) { loginModal(() => sendBtn.click()); return; }
    const src = ta.value;
    if (!src.trim()) { toast('Sursa e goală. Ca și speranța.'); return; }
    if (src === TEMPLATE) { toast('Ai trimis șablonul. Curajos. Prost, dar curajos.'); }
    const stop = judgingOverlay();
    try {
      const res = await api('/evaluari', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user, problema: p.id, sursa: src }) });
      stop();
      location.hash = '#/evaluare/' + res.id;
    } catch (e) {
      stop();
      toast('Eroare: ' + e.message, 5000);
    }
  };

  if (user) {
    const mine = await api(`/evaluari?user=${encodeURIComponent(user)}&problema=${p.id}`);
    const box = document.getElementById('mysubs');
    if (box) { box.innerHTML = subsTable(mine, { noProblem: true, emptyMsg: 'Încă nicio încercare. Încă ești nevinovat.' }); bindRows(); }
  }
}

function judgingOverlay() {
  const msgs = ['Compilăm... cu dispreț.', 'Rulăm testul 7 de trei ori ca să fim siguri că e greșit.', 'Consultăm comisia infernală.',
    'Citim codul tău. Ne doare.', 'Căutăm un motiv să-ți dăm 0.', 'Comparăm cu soluția oficială. Și cu demnitatea ta.',
    'Încălzim procesorul la 666°C.', 'Verificăm dacă ai copiat. Desigur că ai copiat.'];
  const ov = document.createElement('div');
  ov.className = 'overlay';
  let q = 666;
  ov.innerHTML = `<div class="modal judging">
    <svg class="pentagram" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#e0283c" stroke-width="3"/>
      <polygon points="50,6 76,86 8,36 92,36 24,86" fill="none" stroke="#e0283c" stroke-width="3" stroke-linejoin="round"/></svg>
    <h2>Evaluare în curs</h2>
    <div class="queue">Ești al <span id="qn">666</span>-lea la coadă</div>
    <p class="msg" id="jm">${msgs[0]}</p></div>`;
  document.body.appendChild(ov);
  let i = 0;
  const t1 = setInterval(() => { i = (i + 1) % msgs.length; const m = ov.querySelector('#jm'); if (m) m.textContent = msgs[i]; }, 1400);
  const t2 = setInterval(() => { q = Math.max(1, q - Math.floor(Math.random() * 140)); const n = ov.querySelector('#qn'); if (n) n.textContent = q; }, 300);
  return () => { clearInterval(t1); clearInterval(t2); ov.remove(); };
}

async function pageSub(id) {
  const s = await api('/evaluari/' + id);
  const teste = s.teste || [];
  const passed = teste.filter(t => t.verdict === 'OK').length;
  const color = !s.compilat ? '#bbb' : s.scor === 100 ? 'var(--ok)' : s.scor === 0 ? 'var(--red)' : 'var(--warn)';
  app.innerHTML = `
    <p class="small"><a href="#/problema/${s.problema}">← înapoi la #${s.problema} ${esc(s.titlu)}</a></p>
    <div class="panel">
      <div class="verdict-head">
        <div class="bigscore" style="color:${color}">${s.compilat ? s.scor : 'CE'}</div>
        <div>
          <div class="roast">„${esc(roastFor(s))}”</div>
          <div class="small dim" style="margin-top:6px">Evaluarea #${s.id} · <b>${esc(s.user)}</b> · problema <a href="#/problema/${s.problema}">#${s.problema} ${esc(s.titlu)}</a> · ${fmtDate(s.data)} · ${s.lungime} caractere${s.compilat ? ` · ${passed}/${teste.length} teste` : ''}</div>
        </div>
      </div>
    </div>
    ${!s.compilat ? `<div class="panel"><h2>Eroare de compilare</h2><p class="muted small">Compilatorul râde de tine, în engleză:</p><pre class="log">${esc(s.log || '(nimic. a refuzat să vorbească.)')}</pre></div>` : `
    <div class="panel">
      <h2>Rezultate pe teste</h2>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">Test</th><th class="num">Timp</th><th>Verdict</th><th>Comentariul evaluatorului</th><th class="num">Punctaj</th></tr></thead>
        <tbody>${teste.map(t => `<tr>
          <td class="num">${t.nr}</td>
          <td class="num muted">${t.verdict === 'TLE' ? '&gt; ' : ''}${(t.ms / 1000).toFixed(3)}s</td>
          <td class="v-${t.verdict}">${VERDICT[t.verdict] || t.verdict}${t.verdict === 'RE' ? ` <span class="small dim">(cod ${t.exit})</span>` : ''}</td>
          <td class="small muted">${t.nr === 1 && t.verdict !== 'OK' ? 'Ăsta era exemplul din enunț. Chiar ăla.' : esc(pick(TESTCOMMENT[t.verdict] || ['...'], s.id * 31 + t.nr))}</td>
          <td class="num">${t.verdict === 'OK' ? t.puncte : 0}</td></tr>`).join('')}</tbody>
      </table></div>
      ${s.log ? `<details style="margin-top:12px"><summary class="small muted">Avertismente de compilare (le-ai ignorat, evident)</summary><pre class="log" style="margin-top:8px">${esc(s.log)}</pre></details>` : ''}
    </div>`}
    <div class="panel">
      <div class="row"><h2 style="margin:0">Sursa</h2><span class="spacer"></span>
        <button class="btn small" id="reuse">Încarcă în editor</button></div>
      <pre style="margin-top:12px;max-height:520px">${esc(s.sursa)}</pre>
    </div>`;
  document.getElementById('reuse').onclick = () => {
    localStorage.setItem('evilpb_draft_' + s.problema, s.sursa);
    location.hash = '#/problema/' + s.problema;
    toast('Sursa a fost încărcată. Aceleași greșeli, aceeași speranță.');
  };
}

async function pageSubs() {
  const onlyMine = sessionStorage.getItem('evilpb_onlymine') === '1' && user;
  const subs = await api('/evaluari' + (onlyMine ? '?user=' + encodeURIComponent(user) : ''));
  app.innerHTML = `
    <h1>Evaluări</h1>
    <p class="muted">Ultimele 100 de evaluări. Un cimitir de soluții, actualizat în timp real.</p>
    <div class="toolbar">${user ? `<label class="check"><input type="checkbox" id="om" ${onlyMine ? 'checked' : ''}> Doar ale mele (curaj)</label>` : ''}</div>
    ${subsTable(subs)}`;
  const om = document.getElementById('om');
  if (om) om.onchange = () => { sessionStorage.setItem('evilpb_onlymine', om.checked ? '1' : ''); route(); };
  bindRows();
}

const DEMONS = [
  { user: 'Lucifer', puncte: 66600, rezolvate: 666, evaluari: 666, nota: 'a scris și problemele' },
  { user: 'ProfesoaraDeInfo', puncte: 6660, rezolvate: 66, evaluari: 1, nota: 'n-a trimis nimic, dar știe tot' },
  { user: 'copiatorul_suprem', puncte: 666, rezolvate: 6, evaluari: 6666, nota: 'sub investigație' },
];
async function pageRanking() {
  const rows = await api('/clasament');
  const myIdx = rows.findIndex(r => r.user === user);
  app.innerHTML = `
    <h1>Clasament</h1>
    <p class="muted">Primele trei locuri sunt rezervate permanent. Nu întreba de ce. ${myIdx >= 0 ? `Tu ești pe locul <b>${myIdx + DEMONS.length + 1}</b>. ${myIdx === 0 ? 'Primul dintre muritori. Nu contează.' : 'Mai e loc de jos. Mereu e.'}` : ''}</p>
    <div class="table-wrap"><table>
      <thead><tr><th class="num">Loc</th><th>Utilizator</th><th class="num">Puncte</th><th class="num">Probleme rezolvate</th><th class="num">Evaluări</th><th></th></tr></thead>
      <tbody>
        ${DEMONS.map((d, i) => `<tr class="npc"><td class="num">${i + 1}</td><td><b>${d.user}</b> 😈</td><td class="num">${d.puncte}</td><td class="num">${d.rezolvate}</td><td class="num">${d.evaluari}</td><td class="small">${d.nota}</td></tr>`).join('')}
        ${rows.map((r, i) => `<tr class="${r.user === user ? 'me' : ''}"><td class="num">${i + DEMONS.length + 1}</td><td>${esc(r.user)}</td>
          <td class="num"><b>${r.puncte}</b></td><td class="num">${r.rezolvate}</td><td class="num">${r.evaluari}</td>
          <td class="small dim">${r.evaluari > 10 * Math.max(1, r.rezolvate) ? 'perseverent. sau încăpățânat.' : r.rezolvate >= 5 ? 'periculos de competent' : ''}</td></tr>`).join('')}
        ${rows.length ? '' : '<tr><td colspan="6" class="empty">Niciun muritor în clasament. Fii primul care suferă.</td></tr>'}
      </tbody></table></div>`;
}

async function pageAbout() {
  app.innerHTML = `
    <div class="panel" style="max-width:760px">
      <h1>Despre <span style="color:var(--red)">evil</span> pbinfo</h1>
      <p>evil pbinfo este o arhivă de probleme de informatică pentru elevii care simt că viața lor e prea liniștită.</p>
      <p>Evaluatorul nostru compilează cu <code>g++ -O2 -std=c++17</code> și rulează soluția ta pe teste ascunse. Fiecare test valorează la fel de mult. Mesajele evaluatorului sunt alese cu grijă, de cineva care nu te place.</p>
      <h3>Reguli</h3>
      <ul>
        <li>Citește enunțul. Apoi citește-l din nou. Apoi trimite oricum fără să-l fi citit.</li>
        <li>Problemele marcate cu fișiere citesc din <code>nume.in</code> și scriu în <code>nume.out</code>. Da, toate. Da, și a ta.</li>
        <li>Ieșirea se compară ignorând spațiile și liniile goale. Suntem răi, nu sadici.</li>
        <li>Limita de memorie nu e verificată. Oricum, memoria ta e problema reală.</li>
      </ul>
      <h3>Disclaimer</h3>
      <p class="muted">Acesta este un proiect parodic, făcut din drag pentru generațiile care au crescut cu arhive de probleme. Nu este afiliat în niciun fel cu pbinfo.ro. Problemele și enunțurile de aici sunt originale.</p>
    </div>`;
}

/* ---------------- start ---------------- */
renderUserbox();
cookieBanner();
route();
