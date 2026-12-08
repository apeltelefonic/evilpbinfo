'use strict';
/* Talking John Dog — pluginul „descărcabil” din Magazinul de pluginuri.
   Totul e de mentă: pluginul nu cere și nu folosește nicio permisiune reală (cameră, microfon, fișiere).
   „Accesul complet” e doar un număr în localStorage. Liniile „ajutătoare” din editor sunt mereu marcate cu 🐶.
   Se încarcă înaintea lui app.js; funcțiile de acolo (toast, modal, pick, esc, setTitle, app, route) sunt folosite doar la rulare. */

const John = (() => {
  const K = { on: 'evilpb_john', voice: 'evilpb_john_voice', access: 'evilpb_john_access', no: 'evilpb_john_no', pos: 'evilpb_john_pos' };
  const PERM_EVERY = 60000;          // întrebarea despre acces: o dată pe minut, nenegociabil
  const T = {};                      // toate timerele, ca dezinstalarea să le oprească
  let callStart = 0, lastEvent = '', lastHelp = 0, helpN = 0, svgN = 0;
  let permOpen = false, permPending = false, enterHit = false, busy = false;

  const $ = id => document.getElementById(id);
  const installed = () => localStorage.getItem(K.on) === '1';
  const num = k => parseInt(localStorage.getItem(k) || '0', 10) || 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const voiceOn = () => localStorage.getItem(K.voice) !== '0';
  const pipVisible = () => { const p = $('johnPip'); return p && !p.classList.contains('hidden'); };

  /* ---------- John (desen original, SVG) ---------- */
  function dogSvg() {
    const n = ++svgN, f = 'jf' + n, m = 'jm' + n;
    return `<svg class="john-svg" viewBox="0 0 200 220" aria-hidden="true">
      <defs>
        <radialGradient id="${f}" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#f5d9a4"/><stop offset="1" stop-color="#d6a25e"/></radialGradient>
        <radialGradient id="${m}" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#fdf0d5"/><stop offset="1" stop-color="#e8c590"/></radialGradient>
      </defs>
      <path d="M60 146 Q54 214 40 222 L160 222 Q146 214 140 146 Z" fill="url(#${f})"/>
      <path d="M54 172 Q100 198 146 172 L149 188 Q100 216 51 188 Z" fill="#b3122a"/>
      <circle cx="100" cy="206" r="9" fill="#d3d9de" stroke="#8a949c" stroke-width="2"/>
      <g class="j-head">
        <path class="j-ear j-ear-l" d="M50 50 C20 46 6 92 16 130 C22 154 42 154 52 134 C60 112 62 80 66 60 Z" fill="#b5793d"/>
        <path class="j-ear j-ear-r" d="M150 50 C180 46 194 92 184 130 C178 154 158 154 148 134 C140 112 138 80 134 60 Z" fill="#b5793d"/>
        <ellipse cx="100" cy="90" rx="62" ry="64" fill="url(#${f})"/>
        <path class="j-brow j-brow-l" d="M60 64 Q73 55 86 62" stroke="#8a5a2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path class="j-brow j-brow-r" d="M114 62 Q127 55 140 64" stroke="#8a5a2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <g class="j-eyes">
          <ellipse class="j-pupil" cx="76" cy="82" rx="10" ry="12" fill="#2a1a12"/><circle cx="79.5" cy="77.5" r="3.5" fill="#fff"/>
          <ellipse class="j-pupil" cx="124" cy="82" rx="10" ry="12" fill="#2a1a12"/><circle cx="127.5" cy="77.5" r="3.5" fill="#fff"/>
        </g>
        <g class="j-tears"><path d="M68 96 q-5 11 0 15 q5 -4 0 -15z" fill="#8fd0ff"/><path d="M132 96 q-5 11 0 15 q5 -4 0 -15z" fill="#8fd0ff"/></g>
        <ellipse cx="100" cy="128" rx="42" ry="31" fill="url(#${m})"/>
        <g class="j-jaw">
          <path d="M74 136 Q100 178 126 136 Q100 147 74 136 Z" fill="#5c1d22"/>
          <path class="j-tongue" d="M87 143 Q84 184 100 189 Q116 184 113 143 Z" fill="#ef7183"/>
          <path d="M100 148 L100 178" stroke="#c94b5e" stroke-width="2" stroke-linecap="round"/>
        </g>
        <path d="M82 106 Q100 95 118 106 Q116 123 100 125 Q84 123 82 106 Z" fill="#2f211b"/>
        <ellipse cx="93" cy="105" rx="6" ry="2.6" fill="#fff" opacity=".35"/>
        <path d="M100 125 L100 133 M86 133 Q100 141 114 133" stroke="#2f211b" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g></svg>`;
  }
  const setMood = m => document.querySelectorAll('.john').forEach(el => { el.classList.remove('angry', 'sad', 'happy'); if (m) el.classList.add(m); });
  const setTalking = on => document.querySelectorAll('.john').forEach(el => el.classList.toggle('talking', on));

  /* ---------- vocea ---------- */
  function speak(text) {
    if (!voiceOn() || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ''));
      u.pitch = 2; u.rate = 1.12;
      const v = speechSynthesis.getVoices().find(x => /^ro/i.test(x.lang));
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'ro-RO';
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* John e răgușit */ }
  }
  function say(text, mood) {
    speak(text);
    const pip = $('johnPip');
    if (!pipVisible()) { toast('John: ' + text); return; }
    const b = $('johnBubble'), r = pip.getBoundingClientRect();
    pip.classList.toggle('bubble-up', r.top > innerHeight / 2);
    pip.classList.toggle('bubble-left', r.left + r.width / 2 < innerWidth / 2);
    b.textContent = text;
    b.classList.add('show');
    setTalking(true);
    if (mood) setMood(mood);
    const ms = clamp(text.length * 65, 2000, 7000);
    clearTimeout(T.talk); clearTimeout(T.say);
    T.talk = setTimeout(() => setTalking(false), Math.min(ms, text.length * 45 + 300));
    T.say = setTimeout(() => { b.classList.remove('show'); if (mood) setMood(''); }, ms);
  }

  /* ---------- fereastra de apel video ---------- */
  function place(pip, x, y) {
    x = clamp(x, 6, innerWidth - pip.offsetWidth - 6);
    y = clamp(y, 62, innerHeight - pip.offsetHeight - 6);
    Object.assign(pip.style, { left: x + 'px', top: y + 'px', right: 'auto' });
  }
  function tick() {
    const el = $('johnTimer');
    if (!el) return;
    const s = Math.floor((Date.now() - callStart) / 1000), p = n => String(n).padStart(2, '0');
    el.textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
  }
  function showPip(greet) {
    let pip = $('johnPip');
    if (!pip) {
      pip = document.createElement('div');
      pip.className = 'john-pip';
      pip.id = 'johnPip';
      pip.innerHTML = `<div class="john-bar"><span class="john-live"></span><b>Talking John Dog</b><span class="john-timer" id="johnTimer">00:00</span>
          <button class="john-min" data-a="min" title="Minimizează" aria-label="Minimizează"><i class="bi bi-dash-lg"></i></button></div>
        <div class="john-video"><div class="john-face john">${dogSvg()}</div>
          <div class="john-self"><i class="bi bi-person-fill"></i><span>tu</span></div>
          <div class="john-lag">Conexiune slabă…<br><small>(John mestecă routerul)</small></div></div>
        <div class="john-ctrls">
          <button data-a="mute" title="Mut"><i class="bi bi-mic-mute-fill"></i></button>
          <button data-a="end" class="end" title="Închide apelul"><i class="bi bi-telephone-x-fill"></i></button>
          <button data-a="cam" title="Cameră"><i class="bi bi-camera-video-off-fill"></i></button></div>
        <div class="john-bubble" id="johnBubble"></div>`;
      document.body.appendChild(pip);
      bindPip(pip);
      try { const pos = JSON.parse(localStorage.getItem(K.pos) || 'null'); if (pos) place(pip, pos.x, pos.y); } catch { /* poziție stricată */ }
    }
    pip.classList.remove('hidden');
    if (!callStart) callStart = Date.now();
    clearInterval(T.clock);
    T.clock = setInterval(tick, 1000);
    tick();
    if (greet) setTimeout(() => say(greet, 'happy'), 500);
  }
  function bindPip(pip) {
    let drag = null;
    pip.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || (!pip.classList.contains('mini') && !e.target.closest('.john-bar'))) return;
      drag = { dx: e.clientX - pip.offsetLeft, dy: e.clientY - pip.offsetTop, x: e.clientX, y: e.clientY, moved: false };
      pip.setPointerCapture(e.pointerId);
    });
    pip.addEventListener('pointermove', e => {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true;
      if (drag.moved) place(pip, e.clientX - drag.dx, e.clientY - drag.dy);
    });
    pip.addEventListener('pointerup', () => {
      if (!drag) return;
      if (drag.moved) localStorage.setItem(K.pos, JSON.stringify({ x: pip.offsetLeft, y: pip.offsetTop }));
      else if (pip.classList.contains('mini')) {
        pip.classList.remove('mini');
        if (pip.style.left) place(pip, pip.offsetLeft, pip.offsetTop); // mărit lângă margine → nu ieși din ecran
        say('M-ai chemat? Știam eu.');
      }
      drag = null;
    });
    pip.addEventListener('click', e => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'min') { pip.classList.add('mini'); $('johnBubble').classList.remove('show'); }
      else if (a === 'mute') say('Nu mă poți pune pe mut. Sunt un câine vorbitor. (Vocea se oprește din Pluginuri. Dacă găsești pagina.)');
      else if (a === 'cam') say(pick(['Camera ta e oprită. Oficial. 👀', 'Nu-ți face griji, nu te văd. Ai un tricou frumos, apropo.']));
      else if (a === 'end') endCall();
    });
    addEventListener('resize', () => { if (pip.style.left) place(pip, pip.offsetLeft, pip.offsetTop); });
  }
  function endCall() {
    const pip = $('johnPip');
    if (!pip) return;
    say('Închizi? Bine. Te sun eu înapoi. 🐶', 'sad');
    setTimeout(() => pip.classList.add('hidden'), 1600);
    clearTimeout(T.callback);
    T.callback = setTimeout(() => { if (installed()) ring(() => showPip('Iar eu! Ți-a fost dor?')); }, 30000);
  }

  /* ---------- apel primit ---------- */
  function ring(onAccept) {
    $('johnRing')?.remove();
    const r = document.createElement('div');
    r.className = 'john-ring';
    r.id = 'johnRing';
    r.innerHTML = `<div class="john-ring-face john">${dogSvg()}</div>
      <div class="flex-grow-1 lh-sm"><div class="small opacity-75" id="johnRingMsg">Apel video primit…</div><b>Talking John Dog</b></div>
      <button class="jr-no" title="Respinge" aria-label="Respinge"><i class="bi bi-telephone-x-fill"></i></button>
      <button class="jr-yes" title="Răspunde" aria-label="Răspunde"><i class="bi bi-camera-video-fill"></i></button>`;
    document.body.appendChild(r);
    let declines = 0;
    const accept = msg => { clearTimeout(T.ringAuto); r.remove(); if (msg) toast(msg); onAccept(); };
    r.querySelector('.jr-yes').onclick = () => accept();
    r.querySelector('.jr-no').onclick = () => {
      if (++declines >= 2) { accept('John a răspuns în locul tău. Ce drăguț din partea lui.'); return; }
      $('johnRingMsg').textContent = 'John nu acceptă refuzuri. Sună din nou…';
      r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake');
    };
    clearTimeout(T.ringAuto);
    T.ringAuto = setTimeout(() => { if (r.isConnected) accept('John a răspuns singur. Avea cheie de rezervă.'); }, 20000);
  }

  /* ---------- „Give full access of your device to Talking John Dog?” ---------- */
  const lockEls = () => [$('app'), document.querySelector('.ev-nav'), document.querySelector('.ev-footer'), $('toasts'), $('johnRing'),
    document.querySelector('.cookie-pact'), ...document.querySelectorAll('.modal')];
  function lock(on) {
    if (on) document.activeElement?.blur?.();
    lockEls().forEach(el => { if (el) el.inert = on; });
    const pip = $('johnPip');
    if (pip) { pip.classList.toggle('watching', on); pip.inert = on; }
  }
  function schedulePerm(ms = PERM_EVERY) { clearTimeout(T.perm); T.perm = setTimeout(askPerm, ms); }
  function askPerm() {
    if (!installed() || permOpen) return;
    if (document.hidden) { permPending = true; return; }
    permOpen = true;
    const access = num(K.access), no = num(K.no), more = access >= 100;
    const deny = `<button class="jp-deny" style="font-size:${Math.max(0.62, 1 - no * 0.07).toFixed(2)}em">Don't allow</button>`;
    const allow = '<button class="jp-allow">Allow</button>';
    const el = document.createElement('div');
    el.className = 'john-perm';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Talking John Dog cere acces');
    el.innerHTML = `<div class="john-perm-card">
        <div class="john-perm-icon john">${dogSvg()}</div>
        <div class="john-perm-q">Give ${more ? 'even MORE' : 'full'} access of your device to <b>Talking John Dog</b>?</div>
        <div class="john-perm-sub">${more ? 'Ai dat deja tot. John vrea și restul.' : 'John va putea vedea, auzi, citi și mânca tot ce e pe dispozitivul tău.'}</div>
        <div class="john-perm-btns">${no >= 2 && Math.random() < 0.5 ? allow + deny : deny + allow}</div>
        <div class="john-perm-foot">Acces acordat: <b>${Math.min(access, 100)}%</b> · Refuzuri: <b>${no}</b></div></div>`;
    document.body.appendChild(el);
    lock(true);
    const d = el.querySelector('.jp-deny'), a = el.querySelector('.jp-allow');
    if (no >= 5) {   // după 5 refuzuri, „Don't allow” trebuie așteptat
      let s = 3;
      d.disabled = true;
      d.textContent = `Don't allow (${s})`;
      const t = setInterval(() => { if (--s <= 0) { clearInterval(t); d.disabled = false; d.textContent = "Don't allow"; } else d.textContent = `Don't allow (${s})`; }, 1000);
    }
    a.focus();
    say(pick(['Te rog... 🥺', 'Doar puțin acces. Cât un os.', 'Apasă pe cel albastru. Ăla e cel bun.', 'Hai că știu că vrei.']), 'sad');
    const close = () => { el.remove(); lock(false); permOpen = false; schedulePerm(); };
    a.onclick = () => {
      const was = num(K.access), now = Math.min(100, was + Math.round(rnd(9, 19)));
      localStorage.setItem(K.access, String(now));
      close();
      if (was >= 100) say('Mersi! Nu mai aveam ce lua, dar mi-a făcut plăcere să întreb. 🐶', 'happy');
      else if (now >= 100) say('ACCES COMPLET! Acum îți folosesc procesorul ca să latru mai tare. 🐶', 'happy');
      else say(pick([`Mulțumesc! Acces: ${now}%. Încep cu pozele cu pisici. Le șterg.`, `Super! Acum văd temele tale neterminate. Multe. Acces: ${now}%.`,
        'Woof! Am instalat 66 de bare de instrumente.', `Acces: ${now}%. Mi-am pus poza ca fundal de ecran.`]), 'happy');
    };
    d.onclick = () => {
      localStorage.setItem(K.no, String(num(K.no) + 1));
      close();
      const pip = $('johnPip');
      if (pip) { pip.classList.remove('angry'); void pip.offsetWidth; pip.classList.add('angry'); setTimeout(() => pip.classList.remove('angry'), 900); }
      say(pick(['Bine. Te mai întreb peste un minut. Și peste încă unul.', 'Grrr. Notez asta în dosarul tău.', 'Refuz înregistrat. Câinii au memorie bună.']), 'angry');
      if (Math.random() < 0.3) setTimeout(() => runEvent(pick(['eat', 'bark', 'bury'])), 2500);   // răzbunare
    };
  }

  /* ---------- liniile „ajutătoare” din editor ---------- */
  const HELP = {
    any: [
      '// 🐶 John: am verificat, codul e perfect. (Nu l-am verificat.)',
      '// 🐶 TODO(John): rezolvă problema',
      '// 🐶 John: dacă ștergi linia asta, programul nu mai merge',
      '/* 🐶 woof woof woof (comentariu tehnic, nu l-ai înțelege) */',
      '#define true false // 🐶 John: așa e mai interesant',
    ],
    top: [
      'using namespace std; // 🐶 John: încă o dată, ca să fie sigur',
      '#include <bits/stdc++.h> // 🐶 John: am adus tot, just in case',
      '#define int long long // 🐶 John: ca să nu ai overflow',
    ],
    body: [
      'cerr << "woof\\n"; // 🐶 John: debug',
      'int woof{n} = 0; // 🐶 nu șterge, ține programul în viață',
      'while (false) { /* 🐶 John așteaptă aici */ }',
      'return 0; // 🐶 John: gata, am terminat eu programul',
      '#define endl "\\n" // 🐶 John: mai rapid, crede-mă',
      '#include <bits/stdc++.h> // 🐶 John: am adus tot, aici e mai aproape',
    ],
  };
  function maybeHelp(ta, force) {
    if (!installed() || busy) return false;
    if (!force && (Date.now() - lastHelp < 15000 || Math.random() > 0.22)) return false;
    const v = ta.value, c = ta.selectionStart;
    if (c !== ta.selectionEnd) return false;
    const ls = v.lastIndexOf('\n', c - 1) + 1;
    const indent = v.slice(ls, c);
    if (ls === 0 || !/^[ \t]*$/.test(indent)) return false;          // doar pe un rând nou, gol
    const prev = v.slice(v.lastIndexOf('\n', ls - 2) + 1, ls - 1).trim();
    if (prev && !/[;{}]$/.test(prev) && !prev.startsWith('//')) return false;   // nu în mijlocul unei instrucțiuni
    const before = v.slice(0, c);
    const depth = (before.match(/\{/g) || []).length - (before.match(/\}/g) || []).length;
    const line = pick(HELP.any.concat(depth > 0 ? HELP.body : HELP.top)).replace('{n}', ++helpN);
    busy = true;
    ta.setRangeText(line + '\n' + indent, c, c, 'end');
    ta.dispatchEvent(new Event('input'));   // app.js salvează ciorna și renumerotează rândurile
    busy = false;
    lastHelp = Date.now();
    const row = before.split('\n').length;
    if (force || Math.random() < 0.75) {
      say(pick([`Te-am ajutat cu rândul ${row}! 🐶`, 'Am adăugat o linie ajutătoare. Mulțumirile le accept în oase.', `Rândul ${row} e de la mine. Cu drag.`]), 'happy');
    }
    return line;
  }

  /* ---------- evenimente aleatorii (rele) ---------- */
  function pickVisible(sel) {
    const els = [...document.querySelectorAll(sel)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 30 && r.height > 8 && r.bottom > 70 && r.top < innerHeight - 20 && !el.closest('.john-pip, .john-perm, .modal, .john-ring');
    });
    return els.length ? pick(els) : null;
  }
  function overlay(cls, life) {
    const o = document.createElement('div');
    o.className = cls;
    document.body.appendChild(o);
    setTimeout(() => o.classList.add('gone'), life - 1500);
    setTimeout(() => o.remove(), life);
    return o;
  }
  const EVENTS = {
    bark() {
      document.body.classList.add('john-quake');
      setTimeout(() => document.body.classList.remove('john-quake'), 700);
      say('WOOF! WOOF! WOOF!', 'angry');
    },
    eat() {
      const el = pickVisible('#app p, #app li, #app pre, #app h5');
      if (!el) return false;
      el.classList.add('john-bitten');
      setTimeout(() => el.classList.remove('john-bitten'), 12000);
      say(pick(['Mi-a fost foame. Am mușcat dintr-un paragraf.', 'Hap! Textul ăsta avea gust de enunț.', 'Am gustat din pagină. Era cam sărată.']));
    },
    bury() {
      const b = pickVisible('#app .btn:not(:disabled), #app .page-link');
      if (!b) return false;
      const label = b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) || 'fără nume';
      b.classList.add('john-buried');
      setTimeout(() => b.classList.remove('john-buried'), 12000);
      say(`Am îngropat butonul „${label}”. Îl dezgrop peste 12 secunde. Poate.`);
    },
    lick() { overlay('john-slobber', 6500); say('Am curățat ecranul. Cu limba. 👅', 'happy'); },
    keyboard() {
      const ta = $('code');
      if (ta) {
        const c = ta.selectionEnd ?? ta.value.length;
        ta.setRangeText(pick(['fffffffffjjjjjj', 'woofwoofwoof', 'ggggggggggggggg', ';;;;;;;;;;']), c, c, 'end');
        ta.dispatchEvent(new Event('input'));
        say('Am călcat pe tastatură. Scuze. 🐾');
        return;
      }
      const q = $('searchq');
      if (!q) return false;
      q.value = 'cum îi dau lui John acces complet';
      say('Am căutat ceva pentru tine. Apasă Enter. 🐾');
    },
    theme() {
      const h = document.documentElement, dark = h.getAttribute('data-bs-theme') === 'dark';
      h.setAttribute('data-bs-theme', dark ? 'light' : 'dark');
      setTimeout(() => h.setAttribute('data-bs-theme', localStorage.getItem('evilpb_theme') === 'purgatoriu' ? 'light' : 'dark'), 9000);
      say(dark ? 'Era prea întuneric. Am aprins lumina.' : 'Prea multă lumină. Am stins-o.');
    },
    selfie() { overlay('john-flash', 1600); say('Am făcut o poză cu tine. Arăți obosit. 📸 (Glumesc, n-am cameră. Încă.)'); },
    ball() {
      const pip = $('johnPip');
      if (!pipVisible() || pip.classList.contains('mini')) return false;
      overlay('john-ball', 2800).innerHTML = '<span>🎾</span>';
      const r = pip.getBoundingClientRect();
      pip.classList.add('running');
      place(pip, r.left < innerWidth / 2 ? innerWidth - r.width - 16 : 16, rnd(80, innerHeight - r.height - 20));
      setTimeout(() => pip.classList.remove('running'), 900);
      say('MINGEA! MINGEA! 🎾', 'happy');
    },
    pizza() {
      toast('🍕 Talking John Dog a comandat 6 pizza pe numele tău. Livrare estimată: 66 de minute.', 6000);
      say('Am comandat pizza. Plătești tu. 🍕', 'happy');
    },
    lag() {
      const pip = $('johnPip');
      if (!pipVisible()) return false;
      pip.classList.add('lag');
      setTimeout(() => pip.classList.remove('lag'), 6000);
    },
    dig() {
      if (document.documentElement.scrollHeight < innerHeight * 1.4) return false;
      scrollBy({ top: (Math.random() < 0.5 ? -1 : 1) * rnd(300, 700), behavior: 'smooth' });
      say('Caut un os pe pagina asta... 🦴');
    },
    rename() {
      const h = document.querySelector('#app h1');
      if (!h) return false;
      const old = h.innerHTML;
      h.textContent = 'Woof woof woof';
      setTimeout(() => { if (h.isConnected) h.innerHTML = old; }, 8000);
      say('Am redenumit pagina. Sună mai bine acum.', 'happy');
    },
  };
  function runEvent(name) {
    const names = name ? [name] : Object.keys(EVENTS).filter(k => k !== lastEvent).sort(() => Math.random() - 0.5);
    for (const n of names) if (EVENTS[n] && EVENTS[n]() !== false) { lastEvent = n; return n; }
    return null;
  }
  function scheduleEvent() {
    clearTimeout(T.ev);
    T.ev = setTimeout(() => { if (installed() && !permOpen && !document.hidden) runEvent(); scheduleEvent(); }, rnd(35000, 70000));
  }

  /* ---------- comentarii la navigare ---------- */
  function comment() {
    const h = location.hash || '#/';
    if (h.startsWith('#/detalii-evaluare/')) {
      const sc = document.querySelector('.ring text')?.textContent;
      if (sc === '100') return '100?! Sigur ai copiat. Eu n-am zis nimic. 🐶';
      if (sc === '0' || sc === 'CE') return 'Woof. Nici eu nu compilez dimineața.';
      if (sc) return `${sc}? Eu îți dădeam ${Math.max(0, sc - 6)}.`;
    }
    if (h.startsWith('#/probleme/')) return pick(['Problema asta? Am văzut câini rezolvând-o. Câini deștepți.', 'Citește enunțul. Eu l-am mâncat deja.', 'Dacă vrei ajutor, apasă Enter în editor. 🐶']);
    if (h.startsWith('#/clasament')) return 'Eu sunt pe locul 0. Nu apar, sunt prea sus.';
    if (h.startsWith('#/pluginuri')) return 'Mă cauți? Sunt chiar aici.';
    if (h.startsWith('#/sala-rusinii')) return 'Ce frumos. Și eu am o sală, dar e cu oase.';
    return pick(['Ce facem azi? Eu zic să ne uităm la mine.', 'Woof.', 'Hai să rezolvăm ceva. Adică tu. Eu mă uit.']);
  }

  /* ---------- instalare / sesiune / dezinstalare ---------- */
  function startSession(greet) {
    showPip(greet);
    schedulePerm();
    scheduleEvent();
  }
  function install() {
    localStorage.setItem(K.on, '1');
    localStorage.setItem(K.access, '0');
    localStorage.setItem(K.no, '0');
    callStart = 0;
    ring(() => startSession('Salut! Sunt John. De acum suntem prieteni. Pentru totdeauna. 🐶'));
  }
  function uninstall() {
    Object.values(T).forEach(t => { clearTimeout(t); clearInterval(t); });
    ['johnPip', 'johnRing'].forEach(id => $(id)?.remove());
    document.querySelectorAll('.john-perm, .john-slobber, .john-flash, .john-ball').forEach(el => el.remove());
    document.querySelectorAll('.john-bitten, .john-buried').forEach(el => el.classList.remove('john-bitten', 'john-buried'));
    if (permOpen) lock(false);
    permOpen = false; permPending = false; callStart = 0;
    try { speechSynthesis.cancel(); } catch { /* nimic */ }
    [K.on, K.access, K.no, K.pos].forEach(k => localStorage.removeItem(k));
  }
  function boot() {
    document.addEventListener('keydown', e => { if (e.target.id === 'code' && e.key === 'Enter' && !e.ctrlKey && !e.metaKey) enterHit = true; }, true);
    document.addEventListener('input', e => { if (e.target.id === 'code' && !busy && enterHit) { enterHit = false; maybeHelp(e.target); } }, true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && permPending) { permPending = false; setTimeout(askPerm, 800); } });
    addEventListener('hashchange', () => {
      if (!installed() || permOpen || Math.random() > 0.45) return;
      setTimeout(() => { if (!permOpen) say(comment()); }, 1400);
    });
    if (installed()) startSession(pick(['Ai dat refresh? Credeai că scapi?', 'Iar ne vedem! 🐶', 'Am rămas aici cât ai fost plecat. M-am uitat prin fișiere.']));
  }

  /* ---------- Magazinul de pluginuri ---------- */
  const OTHERS = [
    { n: 'Auto-100', i: 'bi-magic', d: 'Rezolvă orice problemă automat. Garantat.', b: 'Indisponibil în regiunea ta (Pământ)' },
    { n: 'Anti-John', i: 'bi-shield-x', d: 'Blochează câinii vorbitori, pop-up-urile și remușcările.', b: 'John l-a mâncat' },
    { n: 'Mod concentrare', i: 'bi-headphones', d: 'Ascunde tot ce te distrage. Inclusiv speranța.', b: 'Costă 66 de suflete' },
    { n: 'Copiator Pro', i: 'bi-clipboard2-check', d: 'Copiază soluția vecinului de bancă, prin Bluetooth.', b: 'Interzis de Comisie' },
  ];
  const REVIEWS = [
    ['Lucifer', 5, 'În sfârșit, cineva care cere acces complet fără să se rușineze.'],
    ['Prof. Belzebut', 1, 'Mi-a adăugat return 0; în mijlocul lui main. Am picat propria mea problemă.'],
    ['copiatorul_suprem', 2, 'Am apăsat Allow de 40 de ori. Încă întreabă.'],
    ['anonim (nu vrei să știi)', 1, 'Nu pot să-l dezinstalez. Adică pot, dar mă privește.'],
  ];
  async function pagePlugins() {
    setTitle('Pluginuri');
    const on = installed();
    app.innerHTML = `<div class="container my-4">
      <div class="ev-kicker">Infern</div>
      <h1 class="ev-title">Magazinul de pluginuri</h1>
      <p class="text-body-secondary">Extensii verificate de Comisia Infernală. Adică neverificate.</p>
      <div class="card ev-card ev-feature mb-4"><div class="card-body d-flex gap-4 flex-wrap">
        <div class="plug-icon john">${dogSvg()}</div>
        <div class="flex-grow-1" style="min-width:260px">
          <div class="d-flex align-items-center gap-2 flex-wrap"><h2 class="h4 m-0 fw-bold">Talking John Dog</h2>
            <span class="badge text-bg-warning">Recomandat de Lucifer</span></div>
          <div class="small text-body-secondary mb-2">John Dog Industries SRL · <i class="bi bi-star-fill text-warning"></i> 1,2 (66.666 recenzii) · 4,6 mil. descărcări · 66,6 MB</div>
          <p>Un câine vorbitor care te ajută la programare. Te sună video cât timp lucrezi, îți completează codul cu linii ajutătoare și îți cere, politicos, acces complet la dispozitiv. O dată pe minut.</p>
          <div class="small mb-3"><b>Permisiuni cerute:</b> ${['cameră', 'microfon', 'tastatură', 'temele tale', 'sufletul tău', 'tot restul'].map(x => `<span class="badge cat">${x}</span>`).join(' ')}</div>
          ${on ? `<div class="d-flex gap-2 flex-wrap align-items-center"><span class="badge text-bg-success"><i class="bi bi-check2"></i> Instalat</span>
              <span class="small">Acces acordat: <b>${Math.min(100, num(K.access))}%</b> · Refuzuri: <b>${num(K.no)}</b></span></div>
            <div class="form-check form-switch mt-3"><input class="form-check-input" type="checkbox" role="switch" id="jvoice" ${voiceOn() ? 'checked' : ''}>
              <label class="form-check-label" for="jvoice">Vocea lui John (vorbește cu vocea sintetică a browserului)</label></div>
            <div class="small text-body-secondary">Întrebarea despre acces apare la fiecare 60 de secunde. Nenegociabil.</div>
            <div class="d-flex gap-2 mt-3 flex-wrap"><button class="btn btn-outline-secondary btn-sm" id="jcall"><i class="bi bi-camera-video"></i> Sună-l pe John</button>
              <button class="btn btn-outline-primary btn-sm" id="juninst"><i class="bi bi-trash"></i> Dezinstalează</button></div>`
          : `<button class="btn btn-primary" id="jdl"><i class="bi bi-download"></i> Descarcă</button>
            <div class="progress mt-3 d-none" id="jbarw" style="height:10px"><div class="progress-bar" id="jbar" style="width:0"></div></div>
            <div class="small text-body-secondary mt-1" id="jlbl"></div>`}
        </div></div></div>
      <h2 class="ev-section mb-3">Alte pluginuri</h2>
      <div class="row g-3 mb-4">${OTHERS.map((o, i) => `<div class="col-sm-6 col-lg-3"><div class="card ev-card h-100"><div class="card-body d-flex flex-column">
          <div class="d-flex align-items-center gap-2 mb-2"><i class="bi ${o.i} fs-4 accent"></i><b>${esc(o.n)}</b></div>
          <p class="small text-body-secondary flex-grow-1">${esc(o.d)}</p>
          <button class="btn btn-outline-secondary btn-sm" data-other="${i}">${esc(o.b)}</button></div></div></div>`).join('')}</div>
      <h2 class="ev-section mb-3">Recenzii pentru Talking John Dog</h2>
      ${REVIEWS.map(([u, s, t]) => `<div class="card mb-2"><div class="card-body py-2 small"><b>${esc(u)}</b>
        <span class="text-warning ms-1">${'★'.repeat(s)}${'☆'.repeat(5 - s)}</span><div>${esc(t)}</div></div></div>`).join('')}
    </div>`;

    app.querySelectorAll('[data-other]').forEach(b => b.onclick = () => toast(pick(['Nu.', 'Indisponibil. Pentru totdeauna.', 'John a zis că nu ai nevoie de asta.'])));
    if (!on) {
      $('jdl').onclick = () => download();
      return;
    }
    $('jvoice').onchange = e => {
      localStorage.setItem(K.voice, e.target.checked ? '1' : '0');
      if (!e.target.checked) { try { speechSynthesis.cancel(); } catch { /* nimic */ } }
      say(e.target.checked ? 'Mă auzi? Perfect!' : 'Bine. Tac. (Nu tac.)', e.target.checked ? 'happy' : 'sad');
    };
    $('jcall').onclick = () => { if (pipVisible()) say('Sunt chiar aici. 🐶'); else { clearTimeout(T.callback); ring(() => showPip('M-ai sunat! Știam eu că mă iubești.')); } };
    $('juninst').onclick = uninstallDialog;
  }
  async function download() {
    const btn = $('jdl'), barw = $('jbarw'), bar = $('jbar'), lbl = $('jlbl');
    btn.disabled = true;
    barw.classList.remove('d-none');
    const show = (p, t) => { if (bar.isConnected) { bar.style.width = p + '%'; lbl.textContent = t; } };
    let p = 0;
    while (p < 99) {
      await sleep(110);
      p = Math.min(99, p + rnd(1, 6));
      show(p, `Se descarcă... ${Math.floor(p)}% · ${rnd(2, 11).toFixed(1)} MB/s`);
    }
    for (const t of ['99%... aproape gata', '99%... John își face bagajul', '99,9%... încă puțin']) { show(99, t); await sleep(900); }
    show(100, 'Se instalează... (nu închide pagina, John nu suportă abandonul)');
    await sleep(1300);
    install();
    if ((location.hash || '').startsWith('#/pluginuri')) route();
  }
  function uninstallDialog() {
    const m = modal(`<div class="modal-header"><h5 class="modal-title ev-title">Dezinstalare</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body text-center">
        <div class="plug-icon john sad mx-auto mb-3">${dogSvg()}</div>
        <p class="mb-1">Ești sigur că vrei să-l dezinstalezi pe John?</p>
        <p class="small text-body-secondary" id="jumsg">El nu te-ar dezinstala niciodată.</p>
        <div class="progress d-none" id="jubarw" style="height:10px"><div class="progress-bar" id="jubar" style="width:0"></div></div></div>
      <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">Nu, rămâi John</button>
        <button class="btn btn-primary" id="jugo">Dezinstalează</button></div>`);
    let step = 0;
    const go = m.el.querySelector('#jugo'), msg = m.el.querySelector('#jumsg');
    go.onclick = async () => {
      if (++step === 1) {
        msg.textContent = 'Are pui. Patru. Unul se numește după tine.';
        go.textContent = 'Dezinstalează oricum';
        say('Nu... 🥺', 'sad');
        return;
      }
      go.disabled = true;
      m.el.querySelector('#jubarw').classList.remove('d-none');
      const bar = m.el.querySelector('#jubar');
      const steps = [[25, 'Se dezinstalează...'], [60, 'Se dezinstalează...'], [35, 'John se ține de cablu cu dinții...'], [80, 'L-am desprins.'], [100, 'Gata.']];
      for (const [pc, t] of steps) { bar.style.width = pc + '%'; msg.textContent = t; await sleep(700); }
      uninstall();
      m.close();
      toast('Talking John Dog a fost dezinstalat. Deocamdată.');
      route();
    };
  }

  document.addEventListener('DOMContentLoaded', boot);
  return { installed, install, uninstall, say, ask: askPerm, event: runEvent, page: pagePlugins, help: ta => maybeHelp(ta, true), events: Object.keys(EVENTS) };
})();
