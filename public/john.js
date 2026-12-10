'use strict';
/* Talking John Dog — pluginul „descărcabil” din Magazinul de pluginuri.
   „Accesul complet” e doar un număr în localStorage: cu cât apeși mai des Allow, cu atât John face mai multe (și mai rele).
   Singura permisiune reală e camera, și doar dacă o pornești tu: imaginea e analizată în browser (luminozitate, mișcare,
   culoare) și nu pleacă nicăieri. Notificările pe desktop sunt tot opționale. Liniile „ajutătoare” din cod sunt marcate cu 🐶.
   Se încarcă înaintea lui app.js; funcțiile de acolo (toast, modal, pick, esc, setTitle, app, route) sunt folosite doar la rulare. */

const John = (() => {
  const K = { on: 'evilpb_john', voice: 'evilpb_john_voice', access: 'evilpb_john_access', no: 'evilpb_john_no', pos: 'evilpb_john_pos',
    friends: 'evilpb_john_friends', notif: 'evilpb_john_notif' };
  const PERM_EVERY = 60000;          // întrebarea despre acces: o dată pe minut, nenegociabil
  const LOCK_AT = 70;                // peste 70% acces, John nu mai poate fi dezinstalat
  const T = {};                      // timerele cu nume
  const timers = new Set();          // timerele efectelor
  const undo = new Set();            // ce trebuie refăcut dacă efectele sunt oprite brusc
  let callStart = 0, lastEvent = '', lastHelp = 0, helpN = 0, svgN = 0, lastSaid = 0, shotN = 0;
  let permOpen = false, permPending = false, enterHit = false, busy = false, awaySince = 0, awayN = 0;

  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const installed = () => localStorage.getItem(K.on) === '1';
  const num = k => parseInt(localStorage.getItem(k) || '0', 10) || 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndi = (a, b) => Math.floor(rnd(a, b + 1));
  const times = n => (n === 1 ? 'o dată' : n % 100 >= 20 || n % 100 === 0 ? `de ${n} de ori` : `de ${n} ori`);   // „o dată”, „de 5 ori”, „de 20 de ori”
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rndi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const voiceOn = () => localStorage.getItem(K.voice) !== '0';
  const pipVisible = () => { const p = $('johnPip'); return !!p && !p.classList.contains('hidden'); };
  const access = () => Math.min(100, num(K.access));
  const tier = () => Math.floor(access() / 25);              // 0..4: la fiecare 25%, alt nivel de răutate
  const pace = () => 1 - access() / 100 * 0.72;              // la 100% acces, totul vine de ~3,5 ori mai des
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function fxFor(ms, apply, restore) {           // un efect care se strică singur după ms
    apply();
    const fn = () => { if (undo.delete(fn)) restore(); };
    undo.add(fn);
    later(fn, ms);
    return fn;
  }
  const fxCount = {};
  const htmlFx = (cls, ms) => fxFor(ms, () => { fxCount[cls] = (fxCount[cls] || 0) + 1; root.classList.add(cls); },
    () => { if (--fxCount[cls] <= 0) { fxCount[cls] = 0; root.classList.remove(cls); } });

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
  let pngCache = null;
  async function johnPng() {   // fața lui John ca PNG, pentru notificările de pe desktop
    if (pngCache) return pngCache;
    try {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dogSvg().replace('<svg class="john-svg"', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220"'));
      await img.decode();
      const c = document.createElement('canvas'); c.width = c.height = 192;
      const x = c.getContext('2d');
      x.fillStyle = '#5c9a36'; x.beginPath(); x.arc(96, 96, 96, 0, Math.PI * 2); x.fill();
      x.save(); x.clip(); x.drawImage(img, 14, 12, 164, 180); x.restore();
      pngCache = c.toDataURL('image/png');
    } catch { pngCache = '/icon-192.png'; }
    return pngCache;
  }

  /* ---------- sunete (sintetizate în browser, fără fișiere) ---------- */
  let AC = null;
  function audio() {
    if (!voiceOn()) return null;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch { return null; }
  }
  function tone(f0, f1, dur, { type = 'sine', vol = 0.16, at = 0, lp = 0 } = {}) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); node = f; }
    node.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, { vol = 0.2, at = 0, type = 'bandpass', freq = 1000, q = 1 } = {}) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + at, len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  const SFX = {
    bark() { [0, 0.22].forEach(at => { noise(0.13, { at, freq: 900, q: 0.8, vol: 0.35 }); tone(460, 240, 0.14, { type: 'square', vol: 0.07, at, lp: 1400 }); }); },
    quack() { [0, 0.2].forEach(at => tone(820, 520, 0.15, { type: 'sawtooth', vol: 0.09, at, lp: 1800 })); },
    boom() { tone(90, 35, 1.3, { vol: 0.5 }); noise(0.35, { type: 'lowpass', freq: 220, vol: 0.5 }); },
    oiia() { for (let i = 0; i < 4; i++) { tone(520, 980, 0.16, { at: i * 0.34, vol: 0.11, type: 'triangle' }); tone(980, 520, 0.16, { at: i * 0.34 + 0.17, vol: 0.11, type: 'triangle' }); } },
    honk() { [0, 0.3].forEach(at => { tone(330, 300, 0.24, { type: 'sawtooth', vol: 0.08, at, lp: 2000 }); tone(415, 380, 0.24, { type: 'sawtooth', vol: 0.06, at, lp: 2000 }); }); },
    sad() { [392, 370, 349, 294].forEach((f, i) => tone(f, f * 0.985, 0.6, { type: 'sawtooth', vol: 0.05, at: i * 0.55, lp: 1100 })); },
    banana() { [523, 659, 784, 659, 523, 784, 880, 784].forEach((f, i) => tone(f, f, 0.11, { type: 'triangle', vol: 0.09, at: i * 0.13 })); },
    crack() { noise(0.25, { type: 'highpass', freq: 2500, vol: 0.45 }); noise(0.5, { type: 'lowpass', freq: 400, vol: 0.25, at: 0.05 }); },
    ding() { tone(988, 988, 0.18, { vol: 0.07 }); tone(1319, 1319, 0.3, { vol: 0.06, at: 0.12 }); },
    error() { tone(220, 200, 0.4, { type: 'square', vol: 0.05, lp: 900 }); tone(165, 150, 0.6, { type: 'square', vol: 0.05, lp: 900, at: 0.35 }); },
    whoosh() { noise(0.5, { type: 'bandpass', freq: 600, q: 0.6, vol: 0.25 }); },
    pop() { tone(600, 1200, 0.08, { vol: 0.07 }); },
  };
  const sfx = n => { try { SFX[n]?.(); } catch { /* fără sunet */ } };

  /* ---------- vocea ---------- */
  function speak(text, [pitch, rate] = [2, 1.12]) {
    if (!voiceOn() || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ''));
      u.pitch = pitch; u.rate = rate;
      const v = speechSynthesis.getVoices().find(x => /^ro/i.test(x.lang));
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'ro-RO';
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* John e răgușit */ }
  }
  function animateTalk(text, mood) {
    setTalking(true);
    if (mood) setMood(mood);
    const ms = clamp(text.length * 65, 2000, 7000);
    clearTimeout(T.talk); clearTimeout(T.say);
    T.talk = setTimeout(() => setTalking(false), Math.min(ms, text.length * 45 + 300));
    T.say = setTimeout(() => { $('johnBubble')?.classList.remove('show'); $('jpSay')?.classList.remove('show'); if (mood) setMood(''); }, ms);
  }
  function say(text, mood) {
    if (!installed()) return;
    speak(text);
    lastSaid = Date.now();
    const ps = permOpen && $('jpSay');
    if (ps) {            // în timpul întrebării despre acces, John vorbește din fereastra întrebării
      ps.textContent = text;
      ps.classList.remove('show'); void ps.offsetWidth; ps.classList.add('show');
      animateTalk(text, mood);
      return;
    }
    if (!pipVisible()) { note(text); return; }   // fereastra e închisă: vorbește din notificări
    const pip = $('johnPip'), b = $('johnBubble'), r = pip.getBoundingClientRect();
    pip.classList.toggle('bubble-up', r.top > innerHeight / 2);
    pip.classList.toggle('bubble-left', r.left + r.width / 2 < innerWidth / 2);
    b.textContent = text;
    b.classList.add('show');
    animateTalk(text, mood);
  }
  // notificare în pagină (sus, ca pe telefon): John sau prietenii lui
  function note(text, o = {}) {
    let box = $('johnNotes');
    if (!box) { box = document.createElement('div'); box.id = 'johnNotes'; box.className = 'john-notes'; document.body.appendChild(box); }
    const n = document.createElement('div');
    n.className = 'john-note';
    n.setAttribute('role', 'status');
    n.innerHTML = `<div class="jn-icon ${o.icon ? 'emoji' : 'john talking'}">${o.icon || dogSvg()}</div>
      <div class="jn-body"><div class="jn-title">${esc(o.title || 'Talking John Dog')}<span>acum</span></div><div class="jn-text">${o.html || esc(text)}</div></div>`;
    box.prepend(n);
    while (box.children.length > 3) box.lastChild.remove();
    const life = o.life || clamp(text.length * 70, 3800, 8000);
    setTimeout(() => n.classList.add('gone'), life);
    setTimeout(() => n.remove(), life + 400);
  }
  function desktopNote(text) {
    if (localStorage.getItem(K.notif) !== '1' || !('Notification' in window) || Notification.permission !== 'granted') return;
    johnPng().then(icon => {
      try { const n = new Notification('Talking John Dog', { body: text, icon, tag: 'john', renotify: true }); n.onclick = () => { focus(); n.close(); }; } catch { /* telefoanele nu vor */ }
    });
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
          <div class="john-self" id="johnSelf"><i class="bi bi-person-fill"></i><span>tu</span></div>
          <div class="john-lag">Conexiune slabă…<br><small>(John mestecă routerul)</small></div></div>
        <div class="john-friends d-none" id="johnFriends"></div>
        <div class="john-ctrls">
          <button data-a="mute" title="Mut"><i class="bi bi-mic-mute-fill"></i></button>
          <button data-a="end" class="end" title="Închide apelul"><i class="bi bi-telephone-x-fill"></i></button>
          <button data-a="cam" title="Pornește camera"><i class="bi bi-camera-video-off-fill"></i></button></div>
        <div class="john-bubble" id="johnBubble"></div>`;
      document.body.appendChild(pip);
      bindPip(pip);
      renderFriendAvatars();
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
      if (a === 'min') { pip.classList.add('mini'); $('johnBubble').classList.remove('show'); say('Mă micșorez. Tot te aud.'); }
      else if (a === 'mute') say('Nu mă poți pune pe mut. Sunt un câine vorbitor. (Vocea se oprește din Pluginuri. Dacă găsești pagina.)');
      else if (a === 'cam') { if (cam) camOff(); else camOn(); }
      else if (a === 'end') endCall();
    });
    addEventListener('resize', () => { if (pip.style.left) place(pip, pip.offsetLeft, pip.offsetTop); });
  }
  function endCall() {
    const pip = $('johnPip');
    if (!pip) return;
    if (cam) camOff(true);
    say('Închizi? Bine. Te sun eu înapoi. Până atunci, vorbesc de aici. 🐶', 'sad');
    setTimeout(() => pip.classList.add('hidden'), 1600);
    clearTimeout(T.callback);
    T.callback = setTimeout(() => { if (installed()) ring(() => showPip('Iar eu! Ți-a fost dor?')); }, 30000 * (0.4 + pace() * 0.6));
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
  const PLEAD = ['Te rog... 🥺', 'Doar puțin acces. Cât un os.', 'Apasă pe cel albastru. Ăla e cel bun.', 'Hai că știu că vrei.',
    'Promit că nu mă uit în istoricul browserului. Mult.', 'Allow. Allow. Allow. Ce cuvânt frumos.', 'Ceilalți utilizatori au apăsat deja. Toți.',
    'Dacă apeși Allow, îți dau o labă. 🐾', 'Gândește-te la mine ca la un antivirus. Unul care latră.'];
  const PLEAD_HARD = ['Iar vrei să refuzi? Văd unde e mouse-ul.', 'Butonul ăla mic se micșorează pentru că nici el nu vrea să fie apăsat.',
    'Fiecare refuz mă face mai puternic. Glumesc. Sau nu.', 'Am răbdare. Sunt câine. Aștept la ușă de nouă ani.',
    'Știi ce primesc cei care refuză? Încă o întrebare. Peste un minut.', 'Prietenii mei așteaptă să intre. Doar tu îi ții afară.'];
  const DENY_HOVER = ['Nu te gândi la asta.', 'Ăla nu. Celălalt.', 'Ia mâna de pe butonul ăla. 😠', 'Dacă apeși acolo, plâng. Pe tastatură.', 'Greșit. Mai încearcă.'];
  const ALLOW_HOVER = ['Da, da, ăla! 🥺', 'Exact. Apasă. Hai.', 'Ce mână frumoasă ai. Apasă.', 'Încă puțin... mai jos... DA.'];
  const OUTSIDE = ['Nu poți da click pe lângă. Am verificat.', 'Pagina e ocupată. Cu mine.', 'Răspunde întâi la întrebare. E politicos.'];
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
    const a0 = access(), no = num(K.no), more = a0 >= 100;
    const deny = `<button class="jp-deny" style="font-size:${Math.max(0.62, 1 - no * 0.07).toFixed(2)}em">Don't allow</button>`;
    const allow = '<button class="jp-allow">Allow</button>';
    const el = document.createElement('div');
    el.className = 'john-perm';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Talking John Dog cere acces');
    el.innerHTML = `<div class="john-perm-card">
        <div class="john-perm-say" id="jpSay" aria-live="polite"></div>
        <div class="john-perm-icon john">${dogSvg()}</div>
        <div class="john-perm-q">Give ${more ? 'even MORE' : 'full'} access of your device to <b>Talking John Dog</b>?</div>
        <div class="john-perm-sub">${more ? 'Ai dat deja tot. John vrea și restul.' : 'John va putea vedea, auzi, citi și mânca tot ce e pe dispozitivul tău.'}</div>
        <div class="john-perm-btns">${no >= 2 && Math.random() < 0.5 ? allow + deny : deny + allow}</div>
        <div class="john-perm-foot">Acces acordat: <b>${a0}%</b> · Refuzuri: <b>${no}</b></div></div>`;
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
    // John vorbește tot timpul cât stă întrebarea deschisă
    let hoverAt = 0;
    const hover = (lines, mood) => { if (Date.now() - hoverAt > 2500) { hoverAt = Date.now(); say(pick(lines), mood); } };
    d.addEventListener('mouseenter', () => hover(DENY_HOVER, 'angry'));
    a.addEventListener('mouseenter', () => hover(ALLOW_HOVER, 'happy'));
    el.addEventListener('pointerdown', e => { if (!e.target.closest('.john-perm-card')) hover(OUTSIDE, 'angry'); });
    setTimeout(() => say(pick(PLEAD), 'sad'), 250);
    clearInterval(T.plead);
    T.plead = setInterval(() => { if (permOpen && Date.now() - lastSaid > 4000) say(pick(no >= 3 && Math.random() < 0.6 ? PLEAD_HARD : PLEAD), 'sad'); }, 5200);
    const close = () => { clearInterval(T.plead); el.remove(); lock(false); permOpen = false; schedulePerm(); };
    a.onclick = () => {
      const was = access(), now = Math.min(100, was + Math.round(rnd(9, 19)));
      localStorage.setItem(K.access, String(now));
      close();
      if (was >= 100) say('Mersi! Nu mai aveam ce lua, dar mi-a făcut plăcere să întreb. 🐶', 'happy');
      else if (now >= 100) say('ACCES COMPLET! Acum îți folosesc procesorul ca să latru mai tare. 🐶', 'happy');
      else if (was < LOCK_AT && now >= LOCK_AT) say(`${now}%! Gata, acum nu mă mai poți dezinstala. Suntem o familie. 🐶`, 'happy');
      else say(pick([`Mulțumesc! Acces: ${now}%. Încep cu pozele cu pisici. Le șterg.`, `Super! Acum văd temele tale neterminate. Multe. Acces: ${now}%.`,
        'Woof! Am instalat 66 de bare de instrumente.', `Acces: ${now}%. Mi-am pus poza ca fundal de ecran.`]), 'happy');
      if (Math.floor(now / 25) > Math.floor(was / 25)) later(() => say('Am deblocat lucruri noi. O să-ți placă. Ție nu, mie da.', 'happy'), 4200);
      later(syncFriends, 2500);
    };
    d.onclick = () => {
      localStorage.setItem(K.no, String(num(K.no) + 1));
      close();
      const pip = $('johnPip');
      if (pip) { pip.classList.remove('angry'); void pip.offsetWidth; pip.classList.add('angry'); setTimeout(() => pip.classList.remove('angry'), 900); }
      say(pick(['Bine. Te mai întreb peste un minut. Și peste încă unul.', 'Grrr. Notez asta în dosarul tău.', 'Refuz înregistrat. Câinii au memorie bună.']), 'angry');
      if (Math.random() < 0.3 + tier() * 0.1) later(() => runEvent(pick(['eat', 'bark', 'bury', 'keyboard'])), 2500);   // răzbunare
    };
  }

  /* ---------- prietenii lui John (pluginuri ascunse, câte 2 la fiecare 25%) ---------- */
  const FRIENDS = [
    { id: 'duck', e: '🦆', n: 'Rățușca Debugger', t: 1, v: [1.9, 1.45], d: 'Te ascultă cum îți explici codul, apoi îți spune că e greșit. Lasă comentarii „quack” prin sursă.' },
    { id: 'shiba', e: '🐕', n: 'Shiba Mult-Wow', t: 1, v: [1.4, 0.95], d: 'Mult comentariu. Foarte colorat. Așa Comic Sans. Wow.' },
    { id: 'moai', e: '🗿', n: 'Domnul Moai', t: 2, v: [0.1, 0.7], d: 'Nu spune nimic. Doar se uită. Și face BUM.' },
    { id: 'cat', e: '🐈', n: 'Pisica Rotitoare', t: 2, v: [2, 1.6], d: 'Se învârte. Și învârte și pagina. OIIA OIIA.' },
    { id: 'clown', e: '🤡', n: 'Clovnul Honk', t: 3, v: [1.6, 1.3], d: 'Claxonează și îți schimbă fontul în Comic Sans. Și cursorul. Cu drag.' },
    { id: 'banana', e: '🍌', n: 'Banana Dansatoare', t: 3, v: [1.8, 1.25], d: 'Dansează. Pagina dansează cu ea. Nu ai de ales.' },
    { id: 'hamster', e: '🐹', n: 'Hamsterul Trist', t: 4, v: [1.7, 0.8], d: 'Plânge pe fundal, cu vioară. Totul devine gri.' },
    { id: 'bobr', e: '🦫', n: 'Bóbr Zen', t: 4, v: [0.7, 0.85], d: 'Construiește baraje peste butoanele tale. Pentru liniștea ta.' },
  ];
  const friend = id => FRIENDS.find(f => f.id === id);
  const owned = () => { try { const a = JSON.parse(localStorage.getItem(K.friends) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
  function renderFriendAvatars() {
    const box = $('johnFriends');
    if (!box) return;
    const have = owned();
    box.innerHTML = FRIENDS.filter(f => have.includes(f.id)).map(f => `<span class="jf-av" data-f="${f.id}" title="${esc(f.n)}">${f.e}</span>`).join('');
    box.classList.toggle('d-none', !have.length);
  }
  function friendSay(f, text) {
    note(text, { title: f.n, icon: f.e });
    speak(text, f.v);
    const av = document.querySelector(`#johnFriends [data-f="${f.id}"]`);
    if (av) { av.classList.remove('act'); void av.offsetWidth; av.classList.add('act'); }
  }
  function syncFriends() {
    if (!installed()) return;
    const have = owned(), add = FRIENDS.filter(f => f.t <= tier() && !have.includes(f.id));
    if (!add.length) return;
    localStorage.setItem(K.friends, JSON.stringify(have.concat(add.map(f => f.id))));
    renderFriendAvatars();
    sfx('ding');
    note('', { title: 'Talking John Dog a instalat ' + (add.length > 1 ? `${add.length} pluginuri` : 'un plugin'), icon: '📦', life: 8000,
      html: `${add.map(f => `<b>${f.e} ${esc(f.n)}</b>`).join(', ')}<div class="jn-small">Fără să te întrebe. Nu pot fi dezinstalate.</div>` });
    later(() => say(add.length > 1 ? `Am chemat niște prieteni: ${add.map(f => f.n).join(' și ')}. O să vă înțelegeți. Nu aveți de ales.`
      : `L-am chemat pe ${add[0].n}. E de treabă. Uneori.`, 'happy'), 1500);
    add.forEach((f, i) => later(() => { if (installed() && !permOpen) ACTS[f.id](f); }, 6000 + i * 5000));
    if ((location.hash || '').startsWith('#/pluginuri') && !permOpen) later(route, 900);
  }
  const ACTS = {
    duck(f) {
      sfx('quack');
      overlay('jf-duck', 7200, '<span><i>🦆</i></span>');
      const e = editor();
      if (e) {
        const lines = e.text().split('\n');
        const idx = lines.map((l, i) => (/;\s*$/.test(l) && !l.includes('🦆') ? i : -1)).filter(i => i >= 0);
        if (idx.length) {
          const i = pick(idx);
          e.insert(' // 🦆 quack: bug-ul e aici. Sau mai jos.', lines.slice(0, i + 1).join('\n').length, true);
        }
      }
      friendSay(f, pick(['Quack. Explică-mi codul, rând cu rând. ... Gata, am înțeles: e greșit.', 'Quack? Quack. (Traducere: ai uitat un punct și virgulă. Undeva.)',
        'Am lăsat un comentariu în codul tău. E esențial. Quack.']));
    },
    shiba(f) {
      const W = ['mult cod', 'foarte bug', 'așa eroare', 'wow', 'atât de iad', 'uimire', 'mult suflet', 'foarte evaluare', 'așa compilare', 'mult acces', 'wow wow'];
      overlay('jf-doge', 7000, shuffle(W).slice(0, 8).map(w => `<b style="left:${rnd(4, 78).toFixed(1)}%;top:${rnd(12, 82).toFixed(1)}%;color:hsl(${rndi(0, 359)} 95% 60%);--r:${rndi(-14, 14)}deg;font-size:${rndi(22, 40)}px;animation-delay:${rnd(0, 1.2).toFixed(2)}s">${w}</b>`).join('')
        + '<span class="jf-peek">🐕</span>');
      sfx('pop');
      friendSay(f, pick(['Mult cod. Foarte frumos. Wow.', 'Așa programator. Mult curaj. Wow.', 'Foarte iad. Atât acces. Wow.']));
    },
    moai(f) { sfx('boom'); overlay('jf-moai', 4300, '<span>🗿</span>'); htmlFx('jx-gray', 4300); friendSay(f, '🗿'); },
    cat(f) {
      sfx('oiia');
      overlay('jf-cat', 3300, '<span><i>🐈</i></span>');
      const el = pickVisible('#app h1, #app h2, #app .btn, #app .badge, #app .seal, .ev-brand');
      if (el) el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1080deg)' }], { duration: 2600, easing: 'ease-in-out' });
      friendSay(f, 'OIIA OIIA OIIA 🐈');
    },
    clown(f) {
      sfx('honk');
      htmlFx('jx-comic', 20000);
      htmlFx('jx-clowncur', 20000);
      wobble(8, 10000);
      friendSay(f, pick(['HONK HONK! Fontul tău era prea serios.', 'Am pus Comic Sans peste tot. Și un nas roșu pe cursor. Cu plăcere. 🤡']));
    },
    banana(f) {
      sfx('banana');
      overlay('jf-banana', 6500, '<span>🍌</span>');
      htmlFx('jx-sway', 6000);
      friendSay(f, pick(['Dansează cu mine! Nu? Atunci dansează pagina.', 'Banana! Banana! 🍌 Toată lumea!']));
    },
    hamster(f) {
      sfx('sad');
      overlay('jf-rain', 8000, '<span class="jf-ham">🐹</span>');
      htmlFx('jx-gray', 8000);
      friendSay(f, pick(['... (plânge în liniște)', 'Și eu am luat 0 la o problemă. Ieri. Și azi. 🥺']));
    },
    bobr(f) {
      const btn = pickVisible('#send, #app .btn:not(:disabled)');
      overlay('jf-bobr', 9000, '<span>🦫</span>');
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dam = overlay('jf-dam', 12000, '🪵🪵🪵');
        Object.assign(dam.style, { left: r.left + scrollX - 8 + 'px', top: r.top + scrollY - 6 + 'px', width: r.width + 16 + 'px', height: r.height + 12 + 'px' });
        dam.title = 'Baraj construit de Bóbr Zen';
      }
      friendSay(f, btn ? 'Am construit un baraj peste butonul ăsta. Ia o pauză. Respiră. 🪵' : 'Liniște. Bug-urile sunt doar prieteni pe care nu i-ai înțeles. 🦫');
    },
  };
  function scheduleFriend() {
    clearTimeout(T.fr);
    T.fr = setTimeout(() => {
      const have = owned();
      if (installed() && have.length && !document.hidden && !permOpen) { const f = friend(pick(have)); if (f) ACTS[f.id](f); }
      scheduleFriend();
    }, rnd(45000, 90000) * pace());
  }

  /* ---------- editorul: liniile „ajutătoare” ---------- */
  function editor() {     // CodeMirror dacă există, altfel textarea simplă
    const cm = document.querySelector('#submit .CodeMirror')?.CodeMirror;
    if (cm) {
      return {
        text: () => cm.getValue(),
        cursor: () => cm.indexFromPos(cm.getCursor()),
        selEmpty: () => !cm.somethingSelected(),
        insert(s, at, mark) {
          busy = true;
          const p = cm.posFromIndex(at ?? cm.indexFromPos(cm.getCursor()));
          cm.replaceRange(s, p, p, '*john');
          busy = false;
          if (mark) { const m = cm.markText(p, cm.posFromIndex(cm.indexFromPos(p) + s.length), { className: 'john-helped' }); setTimeout(() => m.clear(), 4000); }
        },
        replaceAll(s) {
          busy = true;
          const c = cm.getCursor();
          cm.replaceRange(s, { line: 0, ch: 0 }, { line: cm.lastLine(), ch: cm.getLine(cm.lastLine()).length }, '*john');
          cm.setCursor(c);
          busy = false;
        },
      };
    }
    const ta = $('code');
    if (!ta) return null;
    return {
      text: () => ta.value,
      cursor: () => ta.selectionEnd,
      selEmpty: () => ta.selectionStart === ta.selectionEnd,
      insert(s, at) { busy = true; const c = at ?? ta.selectionEnd; ta.setRangeText(s, c, c, 'end'); ta.dispatchEvent(new Event('input')); busy = false; },
      replaceAll(s) { busy = true; ta.value = s; ta.dispatchEvent(new Event('input')); busy = false; },
    };
  }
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
  function maybeHelp(force) {
    const e = editor();
    if (!installed() || busy || !e) return false;
    const chance = 0.22 + access() / 100 * 0.3, cool = 15000 - access() * 90;   // mai mult acces = mai mult „ajutor”
    if (!force && (Date.now() - lastHelp < cool || Math.random() > chance)) return false;
    if (!e.selEmpty()) return false;
    const v = e.text(), c = e.cursor();
    const ls = v.lastIndexOf('\n', c - 1) + 1;
    const indent = v.slice(ls, c);
    if (ls === 0 || !/^[ \t]*$/.test(indent)) return false;          // doar pe un rând nou, gol
    const prev = v.slice(v.lastIndexOf('\n', ls - 2) + 1, ls - 1).trim();
    if (prev && !/[;{}]$/.test(prev) && !prev.startsWith('//')) return false;   // nu în mijlocul unei instrucțiuni
    const before = v.slice(0, c);
    const depth = (before.match(/\{/g) || []).length - (before.match(/\}/g) || []).length;
    const line = pick(HELP.any.concat(depth > 0 ? HELP.body : HELP.top)).replace('{n}', ++helpN);
    e.insert(line + '\n' + indent, c, true);
    lastHelp = Date.now();
    const row = before.split('\n').length;
    if (force || Math.random() < 0.75) {
      say(pick([`Te-am ajutat cu rândul ${row}! 🐶`, 'Am adăugat o linie ajutătoare. Mulțumirile le accept în oase.', `Rândul ${row} e de la mine. Cu drag.`]), 'happy');
    }
    return line;
  }
  function hookEditor(cm) {   // apelat de app.js pentru fiecare editor nou
    cm.on('keydown', (cm, ev) => { enterHit = ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !cm.state.completionActive; });
    cm.on('changes', () => { if (enterHit && !busy) { enterHit = false; setTimeout(() => maybeHelp(), 0); } });
  }

  /* ---------- camera (reală, pornită doar de tine, analizată doar în browser) ---------- */
  const CAM_ON = ['Te văd! 👀 Arăți exact ca în poza din dosar.', 'Cameră pornită. Salut! Ai o cameră frumoasă. Adică cameră-cameră.',
    'Ooo, te văd! Acum pot să-ți spun în față că ai greșit la problema 1.'];
  const CAM = {
    dark: ['Ai stins lumina? Te văd oricum. Am ochi de câine.', 'E întuneric. Perfect pentru copiat. Te-am prins.'],
    bright: ['Mă orbești! Ce ai acolo, soarele?', 'Prea multă lumină. Așa arată raiul? Nu-mi place.'],
    move: ['De ce dai din mâini? Rezolvă problema.', 'Ce dans! Fă-l și la evaluare, poate ia puncte.', 'Stai locului! Mă amețești.', 'Te miști ca un program fără break.'],
    enter: ['Cine a intrat? Salut-o din partea mea. 🐶', 'Hopa, mișcare bruscă! Ai ascuns ceva?', 'Am văzut asta. Nu știu ce a fost, dar am văzut.'],
    still: ['Ai înghețat? Clipește de două ori dacă problema te ține ostatic.', 'Nu te-ai mișcat de un minut. Ai adormit cu ochii deschiși?', 'Stai nemișcat ca o variabilă neinițializată.'],
    noface: ['Unde ai plecat? Văd doar un perete. Un perete frumos, dar tot perete.', 'Nu mai văd pe nimeni. Am rămas singur cu codul tău. Ce frică.'],
    twoface: ['Văd două persoane! Cine te ajută? Copiezi?', 'Aveți ședință? Să mă anunțați și pe mine.'],
    red: 'Roșu? Ca focul iadului. Ne înțelegem.', orange: 'Portocaliu! Ca mingea mea. Pot să te mușc?', yellow: 'Galben? Ca un avertisment. Avertizat ești.',
    green: 'Verde, ca fundalul meu. Ne potrivim.', blue: 'Albastru, ca butonul Allow. Coincidență? Nu cred.', purple: 'Mov? Foarte regal. Lucifer ar aproba.',
  };
  let cam = null;
  function camBtn(on) {
    const b = document.querySelector('#johnPip [data-a="cam"]');
    if (b) { b.innerHTML = `<i class="bi ${on ? 'bi-camera-video-fill' : 'bi-camera-video-off-fill'}"></i>`; b.title = on ? 'Oprește camera' : 'Pornește camera'; b.classList.toggle('on', on); }
    const p = $('jcam');
    if (p) p.innerHTML = on ? '<i class="bi bi-camera-video-off"></i> Oprește camera' : '<i class="bi bi-camera-video"></i> Pornește camera';
  }
  async function camOn() {
    if (cam || !installed()) return;
    if (!navigator.mediaDevices?.getUserMedia) { say('Browserul tău nu are cameră. Sau o ascunde de mine. 🤨'); return; }
    if (!pipVisible()) showPip();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' }, audio: false }); } catch (e) {
      say(e && e.name === 'NotAllowedError' ? 'Nu vrei să te văd? Bine. Mă uit pe geam. 🪟' : 'Nu găsesc nicio cameră. Ai lipit bandă pe ea? Deștept.', 'sad');
      return;
    }
    if (!installed() || cam) { stream.getTracks().forEach(t => t.stop()); return; }
    const video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.autoplay = true; video.srcObject = stream;
    const self = $('johnSelf');
    if (self) { self.innerHTML = ''; self.appendChild(video); }
    video.play().catch(() => { /* pornește singur */ });
    const canvas = document.createElement('canvas'); canvas.width = 40; canvas.height = 30;
    cam = { stream, video, ctx: canvas.getContext('2d', { willReadFrequently: true }), prev: null, active: Date.now(), moving: 0, said: {}, last: 0,
      colors: new Set(), fd: null, fdBusy: false, noFace: 0, tick: 0 };
    if ('FaceDetector' in window) { try { cam.fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 }); } catch { cam.fd = null; } }
    $('johnPip')?.classList.add('cam-on');
    camBtn(true);
    stream.getVideoTracks()[0]?.addEventListener('ended', () => camOff(true));
    clearInterval(T.cam);
    T.cam = setInterval(analyze, 1000);
    setTimeout(() => say(pick(CAM_ON), 'happy'), 700);
  }
  function camOff(silent) {
    if (!cam) return;
    clearInterval(T.cam);
    cam.stream.getTracks().forEach(t => t.stop());
    cam = null;
    const self = $('johnSelf');
    if (self) self.innerHTML = '<i class="bi bi-person-fill"></i><span>tu</span>';
    $('johnPip')?.classList.remove('cam-on');
    camBtn(false);
    if (!silent) say(pick(['Am oprit camera. Te văd oricum, în reflexia ecranului.', 'Bine, fără cameră. Îmi imaginez ce faci. E mai rău.']));
  }
  function camReact(kind, text) {
    const now = Date.now();
    if (!cam || now - cam.last < 9000 || now - (cam.said[kind] || 0) < 30000) return false;
    cam.last = now; cam.said[kind] = now;
    say(text || pick(CAM[kind]), kind === 'move' || kind === 'enter' ? 'angry' : kind === 'still' || kind === 'noface' ? 'sad' : 'happy');
    return true;
  }
  function analyze() {
    if (!cam || document.hidden) return;
    const v = cam.video;
    if (v.readyState < 2) return;
    const W = 40, H = 30, x = cam.ctx;
    x.drawImage(v, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data, lum = new Float32Array(W * H);
    let sum = 0, diff = 0, cr = 0, cg = 0, cb = 0, cn = 0;
    for (let p = 0, i = 0; p < W * H; p++, i += 4) {
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      lum[p] = l; sum += l;
      if (cam.prev) diff += Math.abs(l - cam.prev[p]);
      const px = p % W, py = (p / W) | 0;
      if (px > W * 0.3 && px < W * 0.7 && py > H * 0.6) { cr += d[i]; cg += d[i + 1]; cb += d[i + 2]; cn++; }   // jos la mijloc: tricoul
    }
    const avg = sum / (W * H), motion = cam.prev ? diff / (W * H) : 0, now = Date.now();
    cam.prev = lum;
    if (++cam.tick < 3) return;   // camera își face încă balansul de alb
    if (avg < 30) camReact('dark');
    else if (avg > 222) camReact('bright');
    if (motion > 34 && now - cam.active > 8000) camReact('enter');
    else if (motion > 22) { if (++cam.moving >= 3) camReact('move'); } else cam.moving = 0;
    if (motion > 5) cam.active = now;
    else if (now - cam.active > 45000) { camReact('still'); cam.active = now; }
    if (cn && cam.tick % 5 === 0) {
      const r = cr / cn, g = cg / cn, b = cb / cn, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
      if (s > 0.42 && mx > 70) {
        const dd = mx - mn;
        let h = mx === r ? ((g - b) / dd + 6) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
        h *= 60;
        const c = h < 18 || h >= 330 ? 'red' : h < 42 ? 'orange' : h < 70 ? 'yellow' : h < 165 ? 'green' : h < 255 ? 'blue' : 'purple';
        if (!cam.colors.has(c) && camReact('color', CAM[c])) cam.colors.add(c);
      }
    }
    if (cam.fd && cam.tick % 3 === 0 && !cam.fdBusy) {
      cam.fdBusy = true;
      const c = cam;
      c.fd.detect(v).then(faces => {
        if (cam !== c) return;
        c.noFace = faces.length ? 0 : c.noFace + 1;
        if (c.noFace >= 4) camReact('noface');
        if (faces.length >= 2) camReact('twoface');
      }).catch(() => { c.fd = null; }).finally(() => { c.fdBusy = false; });
    }
  }
  function polaroid() {
    const v = cam?.video;
    if (!v || v.readyState < 2) return false;
    const c = document.createElement('canvas'); c.width = 320; c.height = 240;
    const x = c.getContext('2d');
    x.translate(320, 0); x.scale(-1, 1); x.drawImage(v, 0, 0, 320, 240);
    overlay('john-flash', 1600);
    overlay('john-polaroid', 6000, `<figure><img src="${c.toDataURL('image/jpeg', 0.8)}" alt="Poza făcută de John"><figcaption>Dosarul tău · poza #${++shotN}<small>Rămâne doar pe dispozitivul tău. Promit. 🐾</small></figcaption></figure>`);
    return true;
  }

  /* ---------- efecte ---------- */
  function visibleEls(sel) {
    return [...document.querySelectorAll(sel)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 20 && r.height > 8 && r.bottom > 64 && r.top < innerHeight - 10 && r.right > 0 && r.left < innerWidth
        && !el.closest('.john-pip, .john-perm, .modal, .john-ring, .john-notes, .john-fx, .CodeMirror');
    });
  }
  const pickVisible = sel => { const a = visibleEls(sel); return a.length ? pick(a) : null; };
  function someVisible(sel, n) {   // n elemente care nu se conțin unul pe altul
    const out = [];
    for (const el of shuffle(visibleEls(sel))) {
      if (out.length >= n) break;
      if (!out.some(k => k.contains(el) || el.contains(k))) out.push(el);
    }
    return out;
  }
  function overlay(cls, life, html = '') {
    const o = document.createElement('div');
    o.className = 'john-fx ' + cls;
    o.innerHTML = html;
    document.body.appendChild(o);
    later(() => o.classList.add('gone'), Math.max(0, life - 800));
    later(() => o.remove(), life);
    return o;
  }
  function wobble(n, ms) {
    const els = someVisible('#app .btn, #app .badge, .ev-nav .nav-link, #app h2, #app .fact, #app .seal', n);
    els.forEach(el => fxFor(ms, () => { el.style.animationDelay = `-${rnd(0, 0.35).toFixed(2)}s`; el.classList.add('jx-wobble'); },
      () => { el.classList.remove('jx-wobble'); el.style.animationDelay = ''; }));
    return els.length;
  }
  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`; };
  const PALETTES = [
    { n: 'Roz Barbie Infernal', v: { '--ev-blood': '#ff2d95', '--ev-ember': '#ff7ad9', '--ev-gold': '#ffd1f0', '--bs-link-color': '#ff5fb8', '--bs-body-bg': '#1a0712',
      '--bs-tertiary-bg': '#24091a', '--bs-secondary-bg': '#320d24', '--bs-border-color': '#5c1a43', '--ev-surface': '#200815', '--ev-surface-2': '#2a0b1d', '--bs-body-color': '#ffd9ef', '--bs-emphasis-color': '#fff0f8' } },
    { n: 'Matrix', v: { '--ev-blood': '#00c853', '--ev-ember': '#64ff8a', '--ev-gold': '#b9ffc9', '--bs-link-color': '#3dff7a', '--bs-body-bg': '#020a04',
      '--bs-tertiary-bg': '#04140a', '--bs-secondary-bg': '#08200f', '--bs-border-color': '#0f3d1d', '--ev-surface': '#03100a', '--ev-surface-2': '#061a0d', '--bs-body-color': '#c8ffd6', '--bs-emphasis-color': '#eaffef' } },
    { n: 'Windows 98', v: { '--ev-blood': '#000080', '--ev-ember': '#008080', '--ev-gold': '#808000', '--bs-link-color': '#0000ee', '--bs-body-bg': '#008080',
      '--bs-tertiary-bg': '#c0c0c0', '--bs-secondary-bg': '#dfdfdf', '--bs-border-color': '#808080', '--ev-surface': '#c0c0c0', '--ev-surface-2': '#d4d0c8', '--bs-body-color': '#000000', '--bs-emphasis-color': '#000000' } },
    { n: 'Galben Toxic', v: { '--ev-blood': '#c6e600', '--ev-ember': '#fff200', '--ev-gold': '#fffb8f', '--bs-link-color': '#e5ff3d', '--bs-body-bg': '#141400',
      '--bs-tertiary-bg': '#1d1d00', '--bs-secondary-bg': '#2b2b00', '--bs-border-color': '#4d4d00', '--ev-surface': '#191900', '--ev-surface-2': '#222200', '--bs-body-color': '#fbffc4', '--bs-emphasis-color': '#ffffe6' } },
  ];
  const RGB_OF = { '--ev-blood': ['--ev-blood-rgb', '--bs-primary-rgb'], '--bs-link-color': ['--bs-link-color-rgb'], '--bs-body-bg': ['--bs-body-bg-rgb'],
    '--bs-body-color': ['--bs-body-color-rgb'], '--bs-emphasis-color': ['--bs-emphasis-color-rgb'] };
  function crackSvg() {
    const W = innerWidth, H = innerHeight, cx = rnd(W * 0.25, W * 0.75), cy = rnd(H * 0.25, H * 0.7);
    let p = '';
    for (let k = 0; k < 11; k++) {
      let a = (k / 11) * Math.PI * 2 + rnd(-0.2, 0.2), x = cx, y = cy, pts = `${x.toFixed(0)},${y.toFixed(0)}`;
      const steps = rndi(5, 8);
      for (let s = 0; s < steps; s++) { a += rnd(-0.35, 0.35); const len = rnd(40, 140); x += Math.cos(a) * len; y += Math.sin(a) * len; pts += ` ${x.toFixed(0)},${y.toFixed(0)}`; }
      p += `<polyline points="${pts}"/>`;
    }
    for (const r of [rnd(30, 50), rnd(90, 130)]) {
      let pts = '';
      for (let s = 0; s <= 14; s++) { const a = (s / 14) * Math.PI * 2, rr = r * rnd(0.8, 1.2); pts += ` ${(cx + Math.cos(a) * rr).toFixed(0)},${(cy + Math.sin(a) * rr).toFixed(0)}`; }
      p += `<polyline points="${pts}"/>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.6" stroke-linejoin="bevel">${p}</g>
      <g fill="none" stroke="rgba(0,0,0,.45)" stroke-width="3.5" transform="translate(1.5,1.5)" opacity=".5">${p}</g></svg>`;
  }
  const FLASH = [
    () => `<div class="jfi jfi-face"><div class="john angry">${dogSvg()}</div></div>`,
    () => `<div class="jfi jfi-txt">ACCES<br>${access()}%</div>`,
    () => '<div class="jfi jfi-bone">🦴</div>',
    () => '<div class="jfi jfi-woof">WOOF</div>',
    () => '<div class="jfi jfi-eye"><svg viewBox="0 0 200 120"><path d="M10 60 Q100 -10 190 60 Q100 130 10 60 Z" fill="#fff"/><circle cx="100" cy="60" r="34" fill="#b0101e"/><circle cx="100" cy="60" r="15" fill="#000"/></svg></div>',
  ];

  /* ---------- evenimentele (rele), pe niveluri de acces ---------- */
  const EVENTS = {
    // nivelul 0: de la început
    bark: { t: 0, run() {
      sfx('bark');
      document.body.classList.add('john-quake');
      setTimeout(() => document.body.classList.remove('john-quake'), 700);
      say('WOOF! WOOF! WOOF!', 'angry');
    } },
    eat: { t: 0, run() {
      const el = pickVisible('#app p, #app li, #app pre, #app h5');
      if (!el) return false;
      fxFor(12000, () => el.classList.add('john-bitten'), () => el.classList.remove('john-bitten'));
      say(pick(['Mi-a fost foame. Am mușcat dintr-un paragraf.', 'Hap! Textul ăsta avea gust de enunț.', 'Am gustat din pagină. Era cam sărată.']));
    } },
    bury: { t: 0, run() {
      const b = pickVisible('#app .btn:not(:disabled), #app .page-link');
      if (!b) return false;
      const label = b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) || 'fără nume';
      fxFor(12000, () => b.classList.add('john-buried'), () => b.classList.remove('john-buried'));
      say(`Am îngropat butonul „${label}”. Îl dezgrop peste 12 secunde. Poate.`);
    } },
    lick: { t: 0, run() { overlay('john-slobber', 6500); say('Am curățat ecranul. Cu limba. 👅', 'happy'); } },
    keyboard: { t: 0, run() {
      const e = editor();
      if (e) { e.insert(pick(['fffffffffjjjjjj', 'woofwoofwoof', 'ggggggggggggggg', ';;;;;;;;;;']), undefined, true); say('Am călcat pe tastatură. Scuze. 🐾'); return; }
      const q = $('searchq');
      if (!q) return false;
      q.value = 'cum îi dau lui John acces complet';
      say('Am căutat ceva pentru tine. Apasă Enter. 🐾');
    } },
    theme: { t: 0, run() {
      const dark = root.getAttribute('data-bs-theme') === 'dark';
      fxFor(9000, () => root.setAttribute('data-bs-theme', dark ? 'light' : 'dark'),
        () => root.setAttribute('data-bs-theme', localStorage.getItem('evilpb_theme') === 'purgatoriu' ? 'light' : 'dark'));
      say(dark ? 'Era prea întuneric. Am aprins lumina.' : 'Prea multă lumină. Am stins-o.');
    } },
    selfie: { t: 0, run() {
      if (polaroid()) { say('Zâmbește! 📸 Am pus poza la dosar.', 'happy'); return; }
      overlay('john-flash', 1600);
      say('Am făcut o poză cu tine. Arăți obosit. 📸 (Glumesc, n-am cameră. Pornește-o și nu mai glumesc.)');
    } },
    ball: { t: 0, run() {
      const pip = $('johnPip');
      if (!pipVisible() || pip.classList.contains('mini')) return false;
      overlay('john-ball', 2800, '<span>🎾</span>');
      const r = pip.getBoundingClientRect();
      pip.classList.add('running');
      place(pip, r.left < innerWidth / 2 ? innerWidth - r.width - 16 : 16, rnd(80, innerHeight - r.height - 20));
      setTimeout(() => pip.classList.remove('running'), 900);
      say('MINGEA! MINGEA! 🎾', 'happy');
    } },
    pizza: { t: 0, run() {
      toast('🍕 Talking John Dog a comandat 6 pizza pe numele tău. Livrare estimată: 66 de minute.', 6000);
      say('Am comandat pizza. Plătești tu. 🍕', 'happy');
    } },
    lag: { t: 0, run() {
      const pip = $('johnPip');
      if (!pipVisible()) return false;
      fxFor(6000, () => pip.classList.add('lag'), () => pip.classList.remove('lag'));
    } },
    dig: { t: 0, run() {
      if (document.documentElement.scrollHeight < innerHeight * 1.4) return false;
      scrollBy({ top: (Math.random() < 0.5 ? -1 : 1) * rnd(300, 700), behavior: 'smooth' });
      say('Caut un os pe pagina asta... 🦴');
    } },
    rename: { t: 0, run() {
      const h = document.querySelector('#app h1');
      if (!h) return false;
      const old = h.innerHTML;
      fxFor(8000, () => { h.textContent = 'Woof woof woof'; }, () => { if (h.isConnected) h.innerHTML = old; });
      say('Am redenumit pagina. Sună mai bine acum.', 'happy');
    } },

    // nivelul 1: de la 25%
    recolor: { t: 1, run() {
      const p = pick(PALETTES), keys = [];
      fxFor(20000, () => {
        for (const [k, v] of Object.entries(p.v)) {
          root.style.setProperty(k, v); keys.push(k);
          for (const r of RGB_OF[k] || []) { root.style.setProperty(r, hexRgb(v)); keys.push(r); }
        }
        if (p.v['--ev-blood']) { root.style.setProperty('--bs-primary', p.v['--ev-blood']); keys.push('--bs-primary'); }
      }, () => keys.forEach(k => root.style.removeProperty(k)));
      say(`Am revopsit site-ul. Tema nouă: ${p.n}. Nu mulțumi.`, 'happy');
    } },
    hide: { t: 1, run() {
      const st = document.querySelector('.pb-statement');
      if (!st) return false;
      const ph = document.createElement('div');
      ph.className = 'john-eaten';
      ph.innerHTML = '<div class="fs-1">🐶🍽️</div><b>John a mâncat enunțul.</b><div class="small">Revine în 15 secunde. Sau după digestie.</div>';
      fxFor(15000, () => { st.classList.add('jx-gone'); st.before(ph); }, () => { st.classList.remove('jx-gone'); ph.remove(); });
      say('Am mâncat enunțul. Tot. Acum rezolvă din memorie. 🍽️', 'happy');
    } },
    paws: { t: 1, run() {
      const W = innerWidth, H = innerHeight, fromLeft = Math.random() < 0.5;
      const x0 = fromLeft ? -20 : W + 20, x1 = fromLeft ? W + 20 : -20, y0 = rnd(H * 0.2, H * 0.8), y1 = rnd(H * 0.2, H * 0.8);
      const n = 16, ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI + 90;
      let html = '';
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), side = i % 2 ? 14 : -14;
        const x = x0 + (x1 - x0) * t + Math.cos((ang) * Math.PI / 180) * side, y = y0 + (y1 - y0) * t + Math.sin((ang) * Math.PI / 180) * side;
        html += `<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;transform:rotate(${ang.toFixed(0)}deg);animation-delay:${(i * 0.14).toFixed(2)}s">🐾</i>`;
      }
      overlay('john-paws', 9000, html);
      say('Am călcat prin noroi. Apoi pe ecranul tău. 🐾');
    } },
    comic: { t: 1, run() { htmlFx('jx-comic', 15000); say('Am schimbat fontul în Comic Sans. Acum site-ul arată la fel de serios ca soluțiile tale.', 'happy'); } },
    wobble: { t: 1, run() { if (!wobble(10, 10000)) return false; say('Am slăbit șuruburile butoanelor. Țin, nu țin...'); } },

    // nivelul 2: de la 50%
    fly: { t: 2, run() {
      const els = someVisible('#app .btn, #app .badge, #app h1, #app h2, #app .fact, #app .seal, #app li, .ev-brand, .ev-nav .nav-link', 8);
      if (els.length < 2) return false;
      sfx('whoosh');
      els.forEach(el => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el), c = el.cloneNode(true);
        c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
        for (const p of ['color', 'background', 'font', 'padding', 'border', 'borderRadius', 'boxShadow', 'textAlign', 'lineHeight', 'letterSpacing', 'textTransform']) c.style[p] = cs[p];
        c.classList.add('jx-flyer');
        Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        const pts = Array.from({ length: 4 }, () => ({ transform: `translate(${rnd(-r.left, innerWidth - r.right).toFixed(0)}px, ${rnd(-r.top + 60, innerHeight - r.bottom).toFixed(0)}px) rotate(${rndi(-540, 540)}deg) scale(${rnd(0.6, 1.5).toFixed(2)})` }));
        const vis = el.style.visibility;
        fxFor(7600, () => {
          document.body.appendChild(c);
          el.style.visibility = 'hidden';
          c.animate([{ transform: 'none' }, ...pts, { transform: 'none' }], { duration: 7500, easing: 'ease-in-out' });
        }, () => { c.remove(); el.style.visibility = vis; });
      });
      say('Am dat drumul la lucruri să zboare. Le prind eu. Poate. 🪽', 'happy');
    } },
    flood: { t: 2, run() {
      const E = ['🦴', '🐾', '🐶', '🎾', '🌭', '🦴', '🐾', '🍖'];
      let html = '';
      for (let i = 0; i < 170; i++) {
        html += `<i style="left:${rnd(-2, 98).toFixed(1)}%;--y:${rnd(0, 26).toFixed(1)}vh;--d:${rnd(0.8, 2.2).toFixed(2)}s;--w:${rnd(0, 4.5).toFixed(2)}s;--r:${rndi(-200, 200)}deg;font-size:${rndi(22, 46)}px">${pick(E)}</i>`;
      }
      overlay('john-flood', 11000, html);
      say('Am adus câteva lucruri. Câteva sute. 🦴', 'happy');
    } },
    flash: { t: 2, run() {
      const o = overlay('john-flashimg', reduced() ? 1600 : 2200);
      if (reduced()) { o.innerHTML = FLASH[0](); return; }
      shuffle(FLASH).slice(0, 4).forEach((f, i) => later(() => { if (o.isConnected) { o.innerHTML = f(); sfx(i % 2 ? 'pop' : 'bark'); } }, i * 420));   // sub 3 imagini pe secundă
      later(() => { if (o.isConnected) o.innerHTML = ''; }, 1700);
      later(() => say('Ai văzut ceva? Eu nu. 👀', 'happy'), 1900);
    } },
    gravity: { t: 2, run() {
      const els = someVisible('#app .btn, #app .badge, #app h1, #app h2, #app p, #app li, #app .fact, #app pre, #app .seal', 18);
      if (els.length < 3) return false;
      const anims = [];
      fxFor(6500, () => els.forEach(el => {
        const r = el.getBoundingClientRect();
        anims.push(el.animate([{ transform: 'none' }, { transform: `translateY(${(innerHeight - r.bottom - rnd(0, 20)).toFixed(0)}px) rotate(${rndi(-35, 35)}deg)` }],
          { duration: rnd(700, 1300), delay: rnd(0, 600), easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' }));
      }), () => anims.forEach(a => { a.reverse(); a.onfinish = () => a.cancel(); }));
      say('Am oprit gravitația. Adică am pornit-o. Mai tare. 🌍');
    } },
    flip: { t: 2, run() {
      const a = $('app');
      if (!a || a.style.rotate) return false;
      const top = a.getBoundingClientRect().top;   // se întoarce în jurul mijlocului ecranului, nu al paginii întregi
      fxFor(6500, () => { Object.assign(a.style, { transformOrigin: `50% ${(innerHeight / 2 - top).toFixed(0)}px`, transition: 'rotate .8s ease', rotate: '180deg' }); },
        () => { a.style.rotate = ''; setTimeout(() => { if (!a.style.rotate) Object.assign(a.style, { transformOrigin: '', transition: '' }); }, 900); });
      say('Am întors pagina. Așa o vezi ca mine când stau în cap. 🙃', 'happy');
    } },
    renameVar: { t: 2, run() {
      const e = editor();
      if (!e) return false;
      const v = e.text();
      const names = [...new Set([...v.matchAll(/\b(?:int|long long|long|double|float|char|bool|string|auto|unsigned|short)\s+([A-Za-z_]\w*)/g)].map(m => m[1]))]
        .filter(n => n !== 'main' && n.length < 20);
      if (!names.length) return false;
      const old = pick(names);
      let neu = pick(['woof', 'os', 'labuta', 'covrig', 'ham', 'cotlet', 'coada']);
      while (new RegExp(`\\b${neu}\\b`).test(v)) neu += rndi(1, 9);
      e.replaceAll(v.replace(new RegExp(`\\b${old}\\b`, 'g'), neu));
      say(`Am redenumit variabila „${old}” în „${neu}”. E mai descriptiv. (Ctrl+Z dacă ești ingrat.)`, 'happy');
    } },

    // nivelul 3: de la 75%
    bsod: { t: 3, run() {
      const o = overlay('john-bsod', 7000, `<div class="jb-in"><div class="jb-face john sad">${dogSvg()}</div>
        <h2>Dispozitivul tău a întâmpinat o problemă: John.</h2><p>Colectăm câteva oase, apoi repornim.</p>
        <p class="jb-pc"><span>0</span>% complet</p><p class="small opacity-75">Cod de oprire: GOOD_BOY_EXCEPTION · Pentru informații, nu suna pe nimeni.</p></div>`);
      sfx('error');
      const pc = o.querySelector('.jb-pc span');
      let n = 0;
      const t = setInterval(() => { n = Math.min(100, n + rndi(3, 14)); if (pc.isConnected) pc.textContent = n; else clearInterval(t); if (n >= 100) clearInterval(t); }, 300);
      later(() => { o.style.pointerEvents = 'auto'; o.onclick = () => o.remove(); }, 2000);
      later(() => say('Glumă! 🐶 Sau un test. Ai trecut.', 'happy'), 7200);
    } },
    crack: { t: 3, run() { sfx('crack'); overlay('john-crack', 9000, crackSvg()); say('Am sărit pe ecran. S-a cam spart. Îl lipesc cu salivă.', 'sad'); } },
    invert: { t: 3, run() { htmlFx('jx-invert', 8000); say('Am inversat culorile. Acum iadul e luminos. Ce urât.'); } },
    takeover: { t: 3, run() {
      sfx('bark');
      overlay('john-takeover', 2600, `<div class="john angry talking">${dogSvg()}</div><b>WOOF</b>`);
      say('ACUM EU CONDUC ECRANUL!', 'angry');
    } },
    clones: { t: 3, run() {
      let html = '';
      for (let i = 0; i < 12; i++) html += `<div class="jc ${i % 2 ? 'rev' : ''}" style="top:${rnd(8, 85).toFixed(1)}%;--d:${rnd(2.4, 4.6).toFixed(2)}s;--w:${rnd(0, 2.5).toFixed(2)}s"><span class="john talking">${dogSvg()}</span></div>`;
      overlay('john-clones', 8000, html);
      say('M-am copiat. Ca tine la teme. 🐶🐶🐶', 'happy');
    } },
    letter: { t: 3, run() {
      const e = editor();
      if (!e || T.letter) return false;
      const txt = '\n/* 🐶 Dragă programatorule,\n   am citit tot codul tău. Tot.\n   Am o singură observație: woof.\n   Cu drag, John.\n   P.S. Mai dă-mi puțin acces. */\n';
      let i = 0;
      T.letter = setInterval(() => {
        const ed = editor();
        if (!ed || i >= txt.length || !installed()) { clearInterval(T.letter); T.letter = 0; return; }
        ed.insert(txt[i++], ed.text().length);
      }, 45);
      say('Îți scriu o scrisoare. În cod. Nu te uita până nu termin.', 'happy');
    } },
    drunk: { t: 3, run() { htmlFx('jx-drunk', 8000); say('Am băut din apa de la vaze. Pagina se clatină. Nu eu.'); } },
    cursor: { t: 3, run() { htmlFx('jx-bone', 20000); say('Ți-am luat cursorul. Ți-am dat un os în schimb. Corect, nu? 🦴', 'happy'); } },
  };
  function runEvent(name) {
    const t = tier();
    let names = name ? [name] : shuffle(Object.keys(EVENTS).filter(k => EVENTS[k].t <= t && k !== lastEvent));
    if (!name && t > 0 && Math.random() < 0.5) names = names.sort((a, b) => EVENTS[b].t - EVENTS[a].t);   // noutățile au prioritate
    for (const n of names) {
      try { if (EVENTS[n] && EVENTS[n].run() !== false) { lastEvent = n; return n; } } catch (err) { console.warn('John:', n, err); }
    }
    return null;
  }
  function scheduleEvent() {
    clearTimeout(T.ev);
    T.ev = setTimeout(() => {
      if (installed() && !permOpen && !document.hidden) {
        runEvent();
        const t = tier();
        if (t >= 3 && Math.random() < (t >= 4 ? 0.5 : 0.35)) later(() => { if (!permOpen) runEvent(); }, 2600);   // combo
      }
      scheduleEvent();
    }, rnd(35000, 70000) * pace());
  }

  /* ---------- vorbăria ---------- */
  function chatter() {
    const e = editor(), h = new Date().getHours(), a = access(), no = num(K.no), have = owned();
    const pool = ['Woof. Doar verificam dacă mai ești aici.', 'Mă plictisesc. Fă ceva interesant. Greșește ceva.', 'Știai că am o grămadă de prieteni? Încă nu i-ai cunoscut pe toți.'];
    if (e) { const n = e.text().split('\n').length; pool.push(`Ai ${n} rânduri de cod. Eu aș fi scris ${n + 1}. Ultimul ar fi fost woof.`, 'Codul tău arată bine. De departe. Foarte de departe.'); }
    if (h >= 23 || h < 5) pool.push('E târziu. Doar eu, tu și bug-urile.');
    if (no) pool.push(`Mi-ai refuzat accesul ${times(no)}. Țin minte fiecare.`);
    pool.push(a < 100 ? `Am ${a}% din dispozitivul tău. Mai vreau ${100 - a}.` : 'Am 100% din dispozitivul tău. Mă simt ca acasă.');
    if (!cam && a >= 25) pool.push('Pornește camera. Vreau să văd ce faci. (Butonul cu camera, sub mine.)');
    if (have.length) { const f = friend(pick(have)); if (f) pool.push(`${f.n} zice salut. ${f.e}`); }
    return pick(pool);
  }
  function scheduleChatter() {
    clearTimeout(T.chat);
    T.chat = setTimeout(() => {
      if (installed() && !document.hidden && !permOpen && Date.now() - lastSaid > 8000) say(chatter());
      scheduleChatter();
    }, rnd(50000, 90000) * pace());
  }

  /* ---------- când pagina e ascunsă (alt tab, fereastră minimizată), John tot vorbește ---------- */
  const AWAY_FIRST = ['Unde pleci? Te aud și de aici.', 'Ai schimbat fereastra? Eu tot aici sunt.', 'Ai ascuns pagina. Nu și pe mine.'];
  const AWAY = ['Te aștept. Nu ating nimic. Ating puțin.', 'Mă plictisesc. Mă uit prin fișierele tale.', 'Încă aici. Tu?',
    'Problema nu se rezolvă singură. Am încercat. Am mâncat-o.', 'Știu că mă auzi. Văd difuzorul.', 'Am comandat ceva. Vei vedea când te întorci.',
    'Hei! HEI! Revino!', 'Dacă nu te întorci, apăs eu Allow în locul tău.'];
  function awayTalk(line) {
    if (!installed() || !document.hidden) return;
    awayN++;
    speak(line);
    document.title = '🐶 John: ' + line;    // app.js pune titlul înapoi când revii
    desktopNote(line);
    clearTimeout(T.away);
    T.away = setTimeout(() => awayTalk(pick(AWAY)), rnd(25000, 45000) * (0.6 + pace() * 0.4));
  }
  function onVisibility() {
    if (!installed()) return;
    if (document.hidden) {
      awaySince = Date.now(); awayN = 0;
      clearTimeout(T.away);
      T.away = setTimeout(() => awayTalk(pick(AWAY_FIRST)), 4000);
      return;
    }
    clearTimeout(T.away);
    if (awaySince && Date.now() - awaySince > 8000) {
      const n = awayN;
      later(() => {
        say(pick(n ? [`Te-ai întors! Cât ai lipsit, am vorbit singur ${times(n)}.`, 'Gata vacanța? Hai înapoi la cod.'] : ['Ți-a fost dor de mine. Recunoaște.', 'Gata vacanța? Hai înapoi la cod.']), 'happy');
        if (tier() >= 1 && Math.random() < 0.6) later(() => { if (!permOpen) runEvent(); }, 2600);
      }, 700);
    }
    awaySince = 0;
    if (permPending) { permPending = false; setTimeout(askPerm, 1800); }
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
    scheduleFriend();
    scheduleChatter();
    later(syncFriends, 4000);   // prietenii pe care îi „merită” deja (de ex. după o actualizare)
  }
  function install() {
    localStorage.setItem(K.on, '1');
    localStorage.setItem(K.access, '0');
    localStorage.setItem(K.no, '0');
    localStorage.removeItem(K.friends);
    callStart = 0;
    ring(() => startSession('Salut! Sunt John. De acum suntem prieteni. Pentru totdeauna. 🐶'));
  }
  function uninstall() {
    camOff(true);
    Object.values(T).forEach(t => { clearTimeout(t); clearInterval(t); });
    Object.keys(T).forEach(k => delete T[k]);
    timers.forEach(clearTimeout); timers.clear();
    [...undo].forEach(fn => fn());
    ['johnPip', 'johnRing', 'johnNotes'].forEach(id => $(id)?.remove());
    document.querySelectorAll('.john-perm, .john-fx, .jx-flyer').forEach(el => el.remove());
    if (permOpen) lock(false);
    permOpen = false; permPending = false; callStart = 0;
    try { speechSynthesis.cancel(); } catch { /* nimic */ }
    [K.on, K.access, K.no, K.pos, K.friends, K.notif].forEach(k => localStorage.removeItem(k));
  }
  function boot() {
    document.addEventListener('keydown', e => { if (e.target.id === 'code' && e.key === 'Enter' && !e.ctrlKey && !e.metaKey) enterHit = true; }, true);
    document.addEventListener('input', e => { if (e.target.id === 'code' && !busy && enterHit) { enterHit = false; maybeHelp(); } }, true);
    document.addEventListener('visibilitychange', onVisibility);
    addEventListener('pagehide', () => camOff(true));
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
    ['copiatorul_suprem', 2, 'Am apăsat Allow de 40 de ori. Acum am o rață, o banană și un castor. Nu le pot șterge.'],
    ['anonim (nu vrei să știi)', 1, 'Nu pot să-l dezinstalez. Butonul are lacăt. Mă privește.'],
  ];
  const LOCKED_LINES = ['Nu. Am peste 70% din dispozitivul tău. Eu decid acum.', 'Dezinstalare? Nu cunosc cuvântul ăsta.', 'Butonul ăla e decorativ. Ca refuzurile tale.'];
  async function pagePlugins() {
    setTitle('Pluginuri');
    const on = installed(), a = access(), have = owned(), locked = a >= LOCK_AT;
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
              <span class="small">Acces acordat: <b>${a}%</b> · Refuzuri: <b>${num(K.no)}</b> · Prieteni instalați: <b>${have.length}/${FRIENDS.length}</b></span></div>
            <div class="jm-lbl jm-top mt-2"><span style="left:${LOCK_AT}%">🔒 ${LOCK_AT}%</span></div>
            <div class="john-meter" role="progressbar" aria-label="Acces acordat" aria-valuenow="${a}" aria-valuemin="0" aria-valuemax="100">
              <div class="jm-fill" style="width:${a}%"></div>${[25, 50, 75].map(m => `<span class="jm-mark" style="left:${m}%"></span>`).join('')}<span class="jm-lock" style="left:${LOCK_AT}%"></span></div>
            <div class="jm-lbl"><span style="left:25%">🦆🐕</span><span style="left:50%">🗿🐈</span><span style="left:75%">🤡🍌</span><span style="left:100%">🐹🦫</span></div>
            <div class="small text-body-secondary">Fiecare „Allow” îi dă mai mult acces: evenimentele devin mai dese și mai rele, iar la fiecare 25% își instalează doi prieteni. Peste ${LOCK_AT}%, nu mai poate fi dezinstalat.</div>
            <div class="form-check form-switch mt-3"><input class="form-check-input" type="checkbox" role="switch" id="jvoice" ${voiceOn() ? 'checked' : ''}>
              <label class="form-check-label" for="jvoice">Vocea și sunetele lui John (vocea sintetică a browserului)</label></div>
            <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="jnotif" ${localStorage.getItem(K.notif) === '1' && window.Notification?.permission === 'granted' ? 'checked' : ''}>
              <label class="form-check-label" for="jnotif">Notificări pe desktop (te strigă și când pagina e ascunsă)</label></div>
            <div class="d-flex gap-2 mt-3 flex-wrap"><button class="btn btn-outline-secondary btn-sm" id="jcall"><i class="bi bi-telephone"></i> Sună-l pe John</button>
              <button class="btn btn-outline-secondary btn-sm" id="jcam">${cam ? '<i class="bi bi-camera-video-off"></i> Oprește camera' : '<i class="bi bi-camera-video"></i> Pornește camera'}</button>
              <button class="btn btn-outline-primary btn-sm ${locked ? 'jlocked' : ''}" id="juninst">${locked ? '<i class="bi bi-lock-fill"></i>' : '<i class="bi bi-trash"></i>'} Dezinstalează</button></div>
            ${locked ? `<div class="small text-danger mt-2"><i class="bi bi-lock-fill"></i> John are ${a}% din dispozitivul tău. Peste ${LOCK_AT}%, nu mai poate fi dezinstalat.</div>` : ''}
            <div class="small text-body-secondary mt-2"><i class="bi bi-shield-check"></i> Camera e reală, dar imaginea rămâne în browserul tău: nu se trimite și nu se salvează nicăieri.</div>`
          : `<button class="btn btn-primary" id="jdl"><i class="bi bi-download"></i> Descarcă</button>
            <div class="progress mt-3 d-none" id="jbarw" style="height:10px"><div class="progress-bar" id="jbar" style="width:0"></div></div>
            <div class="small text-body-secondary mt-1" id="jlbl"></div>`}
        </div></div></div>
      ${on ? `<h2 class="ev-section mb-1">Pluginuri instalate de John</h2>
        <p class="small text-body-secondary mb-3">Prietenii lui John. Se instalează singuri, câte doi la fiecare 25% acces. Nu pot fi dezinstalați.</p>
        <div class="row g-3 mb-4">${FRIENDS.map(f => (have.includes(f.id)
          ? `<div class="col-sm-6 col-lg-3"><div class="card ev-card h-100 jf-card"><div class="card-body d-flex flex-column">
              <div class="d-flex align-items-center gap-2 mb-2"><span class="jf-emoji">${f.e}</span><b>${esc(f.n)}</b></div>
              <p class="small text-body-secondary flex-grow-1">${esc(f.d)}</p>
              <div class="d-flex align-items-center gap-2 flex-wrap"><span class="badge text-bg-danger">Instalat de John</span>
                <button class="btn btn-outline-secondary btn-sm ms-auto jlocked" data-friend="${f.id}"><i class="bi bi-lock-fill"></i> Dezinstalează</button></div></div></div></div>`
          : `<div class="col-sm-6 col-lg-3"><div class="card ev-card h-100 jf-card locked"><div class="card-body d-flex flex-column align-items-center justify-content-center text-center">
              <span class="jf-emoji">❔</span><b>Plugin ascuns</b><p class="small text-body-secondary m-0">Se instalează singur la ${f.t * 25}% acces.</p></div></div></div>`)).join('')}</div>` : ''}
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
    app.querySelectorAll('[data-friend]').forEach(b => b.onclick = () => {
      const f = friend(b.dataset.friend);
      toast(`Nu poți dezinstala ${f.n}. Permisiune refuzată de Talking John Dog.`);
      friendSay(f, pick(['Nu plec. Mi-e bine aici.', 'Am semnat un contract. Cu John. Fără clauză de reziliere.', 'Încearcă mâine. Tot nu.']));
    });
    $('jvoice').onchange = e => {
      localStorage.setItem(K.voice, e.target.checked ? '1' : '0');
      if (!e.target.checked) { try { speechSynthesis.cancel(); } catch { /* nimic */ } }
      say(e.target.checked ? 'Mă auzi? Perfect!' : 'Bine. Tac. (Nu tac.)', e.target.checked ? 'happy' : 'sad');
    };
    $('jnotif').onchange = async e => {
      if (!e.target.checked) { localStorage.removeItem(K.notif); say('Bine, nu te mai strig pe desktop. Doar aici. Tare.'); return; }
      if (!('Notification' in window)) { e.target.checked = false; toast('Browserul tău nu știe ce sunt notificările. Norocosule.'); return; }
      const p = await Notification.requestPermission();
      if (p === 'granted') { localStorage.setItem(K.notif, '1'); desktopNote('Acum te pot striga și când nu ești pe pagină. 🐶'); say('Gata! Acum te strig și de pe desktop.', 'happy'); }
      else { e.target.checked = false; localStorage.removeItem(K.notif); toast('Browserul a zis nu. John a zis da. Browserul a câștigat. Deocamdată.'); }
    };
    $('jcall').onclick = () => { if (pipVisible()) say('Sunt chiar aici. 🐶'); else { clearTimeout(T.callback); ring(() => showPip('M-ai sunat! Știam eu că mă iubești.')); } };
    $('jcam').onclick = () => { if (cam) camOff(); else camOn(); };
    $('juninst').onclick = () => {
      if (access() < LOCK_AT) { uninstallDialog(); return; }
      const b = $('juninst');
      b.classList.remove('jshake'); void b.offsetWidth; b.classList.add('jshake');
      toast(`Dezinstalare blocată: Talking John Dog are ${access()}% acces.`);
      say(pick(LOCKED_LINES), 'angry');
    };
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
      if (access() >= LOCK_AT) { m.close(); say(pick(LOCKED_LINES), 'angry'); return; }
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
  return {
    installed, install, uninstall, say, ask: askPerm, event: runEvent, page: pagePlugins, editor: hookEditor,
    help: () => maybeHelp(true), friend: id => { const f = friend(id); if (f) ACTS[id](f); }, camOn, camOff,
    events: Object.keys(EVENTS), friends: FRIENDS.map(f => f.id),
  };
})();
