'use strict';
/* Talking John Dog — pluginul „descărcabil” din Magazinul de pluginuri.
   Ține de cont: se instalează doar cu un cont, iar starea lui (instalat, accesul, refuzurile, vocile, setările) stă pe
   server, prin Pluginuri (pluginuri.js). Alt cont, alt John; fără cont, niciun John.
   „Accesul complet” e doar un număr: cu cât apeși mai des Allow, cu atât John face mai multe (și mai rele) și cu atât îl
   sună mai des pe prietenul lui, Tung Tung Sahur (doar John îl poate suna). Peste 90%, John nu mai pleacă prin dezinstalare;
   rămân lupta finală (john-boss.js), care îl șterge sigur dacă o câștigi, și curățarea cu antivirus, care reușește doar uneori.
   Singura permisiune reală e camera, și doar dacă o pornești tu: imaginea e analizată în browser (luminozitate, mișcare,
   culoare) și nu pleacă nicăieri. Notificările pe desktop sunt tot opționale. Liniile „ajutătoare” din cod sunt marcate cu 🐶.
   Vocile sunt doar românești: vocea neurală Mihai (voce-worker.js) sau vocile românești ale browserului, alese separat
   pentru John și pentru Tung. Se încarcă înaintea lui app.js; funcțiile de acolo (toast, modal, pick, esc, setTitle, app,
   route, loginModal) sunt folosite doar la rulare. */

const John = (() => {
  const K = { pos: 'evilpb_john_pos' };   // poziția ferestrei ține de ecran, nu de cont: rămâne în browser
  const PERM_EVERY = 60000;          // întrebarea despre acces: o dată pe minut, nenegociabil
  const LOCK_AT = 90;                // peste 90% acces, John nu mai poate fi dezinstalat (doar învins sau curățat)
  const T = {};                      // timerele cu nume
  const timers = new Set();          // timerele efectelor
  const undo = new Set();            // ce trebuie refăcut dacă efectele sunt oprite brusc
  let callStart = 0, lastEvent = '', lastHelp = 0, helpN = 0, svgN = 0, lastSaid = 0, shotN = 0;
  let permOpen = false, permPending = false, enterHit = false, busy = false, awaySince = 0, awayN = 0;
  let tung = null;                   // Tung Tung Sahur în apel: { state: 'calling' | 'in', leaveAt }
  let tungWish = false, tungWaiting = false;   // John a hotărât să-l sune pe Tung / așteaptă liniște ca să-l sune
  let lastAct = Date.now(), idleSaid = false, lastEdit = 0, editIdleSaid = false, typedLog = [], delBurst = 0, delAt = 0;
  let lastTypeTalk = 0, lastKeyTalk = 0, lastPetTalk = 0, pets = [];
  let running = false;               // John e pornit pe pagină (pentru contul curent)
  let paused = false;                // lupta finală sau curățarea cu antivirus: fără întrebări, evenimente și vorbărie

  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const installed = () => Pluginuri.get('john', 'on') === true;
  const stat = k => Number(Pluginuri.get('john', k, 0)) || 0;
  const setStat = (k, v) => Pluginuri.set('john', k, v);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndi = (a, b) => Math.floor(rnd(a, b + 1));
  const times = n => (n === 1 ? 'o dată' : n % 100 >= 20 || n % 100 === 0 ? `de ${n} de ori` : `de ${n} ori`);   // „o dată”, „de 5 ori”, „de 20 de ori”
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rndi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const voiceOn = () => Pluginuri.get('john', 'voice', true) !== false;
  const pipVisible = () => { const p = $('johnPip'); return !!p && !p.classList.contains('hidden'); };
  const access = () => clamp(Math.round(stat('access')), 0, 100);
  const tier = () => Math.floor(access() / 25);              // 0..4: la fiecare 25%, alt nivel de răutate
  const pace = () => 1 - access() / 100 * 0.72;              // la 100% acces, totul vine de ~3,5 ori mai des
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canTalk = (gap = 7000) => installed() && !permOpen && !paused && !document.hidden && free() && Date.now() - lastSaid > gap;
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
  /* ---------- Tung Tung Sahur (desen original: un buștean cu ochi mari și o bâtă) ---------- */
  function tungSvg() {
    const w = 'tw' + (++svgN);
    return `<svg class="tung-svg" viewBox="0 0 200 220" aria-hidden="true">
      <defs><linearGradient id="${w}" x1="0" x2="1"><stop offset="0" stop-color="#7f5126"/><stop offset=".42" stop-color="#c8935a"/><stop offset="1" stop-color="#744620"/></linearGradient></defs>
      <g class="t-body">
        <path d="M86 194 L80 220 M114 194 L120 220" stroke="#5e3a1a" stroke-width="8" stroke-linecap="round"/>
        <rect x="60" y="36" width="80" height="166" rx="30" fill="url(#${w})"/>
        <path d="M72 62 Q77 122 70 190 M129 58 Q124 130 131 186 M100 168 Q105 184 98 198" stroke="#5e3a1a" stroke-width="2.2" fill="none" opacity=".55"/>
        <ellipse cx="122" cy="168" rx="6" ry="9" fill="#744620"/><ellipse cx="122" cy="168" rx="2.4" ry="4.4" fill="#4f2f12"/>
        <ellipse cx="100" cy="40" rx="39" ry="10" fill="#e3b880"/>
        <ellipse cx="100" cy="40" rx="26" ry="6.4" fill="none" stroke="#b3824a" stroke-width="1.6"/>
        <ellipse cx="100" cy="40" rx="12" ry="3.2" fill="none" stroke="#b3824a" stroke-width="1.6"/>
        <path class="t-brow" d="M68 72 L94 80 M132 72 L106 80" stroke="#2e1a0b" stroke-width="5.5" stroke-linecap="round"/>
        <g class="t-eyes"><circle cx="84" cy="95" r="13.5" fill="#fff"/><circle cx="116" cy="95" r="13.5" fill="#fff"/>
          <circle class="t-pupil" cx="86" cy="97" r="4.8" fill="#111"/><circle class="t-pupil" cx="114" cy="97" r="4.8" fill="#111"/></g>
        <g class="t-jaw"><ellipse cx="100" cy="134" rx="17" ry="11" fill="#2b1408"/><path d="M88 129 Q100 125 112 129" stroke="#f3e6d0" stroke-width="3" fill="none" stroke-linecap="round"/></g>
        <path d="M62 122 Q44 140 40 170" stroke="#744620" stroke-width="7" fill="none" stroke-linecap="round"/>
      </g>
      <g class="t-bat">
        <path d="M138 120 Q156 117 163 105" stroke="#744620" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M158 110 L167 105 L198 27 Q201 14 190 11 Q179 8 177 20 Z" fill="#ead7ae" stroke="#a37b45" stroke-width="2" stroke-linejoin="round"/>
        <path d="M181 22 L163 98" stroke="#d1b886" stroke-width="2" stroke-linecap="round"/>
        <circle cx="163" cy="106" r="6.5" fill="#744620"/>
      </g></svg>`;
  }
  const who$ = who => (who === 'tung' ? '.tung' : '.john');
  const setMood = m => document.querySelectorAll('.john').forEach(el => { el.classList.remove('angry', 'sad', 'happy'); if (m) el.classList.add(m); });
  const setTalking = (who, on) => document.querySelectorAll(who$(who)).forEach(el => el.classList.toggle('talking', on));
  function flap(who, len) {            // gura se mișcă pe fiecare cuvânt rostit
    const n = clamp(Math.round(len / 4), 1, 3), kf = [];
    for (let i = 0; i < n; i++) kf.push({ transform: 'scaleY(1)' }, { transform: 'scaleY(.32)' });
    kf.push({ transform: 'scaleY(1.1)' }, { transform: 'scaleY(1)' });
    document.querySelectorAll(`${who$(who)} ${who === 'tung' ? '.t-jaw' : '.j-jaw'}`).forEach(j => j.animate(kf, { duration: 140 * n + 100, easing: 'ease-in-out' }));
  }
  const swing = (ms = 900) => { document.querySelectorAll('.tung').forEach(el => el.classList.add('drumming')); clearTimeout(T.swing); T.swing = setTimeout(() => document.querySelectorAll('.tung').forEach(el => el.classList.remove('drumming')), ms); };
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
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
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
    arf() { tone(640, 360, 0.09, { type: 'sawtooth', vol: 0.05, lp: 1500 }); noise(0.06, { freq: 1100, q: 1.2, vol: 0.12 }); },
    crack() { noise(0.25, { type: 'highpass', freq: 2500, vol: 0.45 }); noise(0.5, { type: 'lowpass', freq: 400, vol: 0.25, at: 0.05 }); },
    ding() { tone(988, 988, 0.18, { vol: 0.07 }); tone(1319, 1319, 0.3, { vol: 0.06, at: 0.12 }); },
    error() { tone(220, 200, 0.4, { type: 'square', vol: 0.05, lp: 900 }); tone(165, 150, 0.6, { type: 'square', vol: 0.05, lp: 900, at: 0.35 }); },
    whoosh() { noise(0.5, { type: 'bandpass', freq: 600, q: 0.6, vol: 0.25 }); },
    pop() { tone(600, 1200, 0.08, { vol: 0.07 }); },
    tung() { tone(780, 540, 0.13, { vol: 0.32 }); tone(1560, 1100, 0.05, { type: 'triangle', vol: 0.08 }); noise(0.025, { freq: 2400, q: 2, vol: 0.35 }); },   // bloc de lemn
    ringout() { tone(587, 587, 0.32, { vol: 0.05 }); tone(784, 784, 0.32, { vol: 0.05, at: 0.36 }); },
    join() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, { vol: 0.06, at: i * 0.09 })); },
    leave() { [784, 659, 523].forEach((f, i) => tone(f, f, 0.12, { vol: 0.06, at: i * 0.09 })); },
  };
  const sfx = n => { try { SFX[n]?.(); } catch { /* fără sunet */ } };

  /* ---------- vocile (doar românești) ----------
     John și Tung au fiecare vocea, tonul și viteza lor, alese din Pluginuri și ținute pe cont. Vocea poate fi:
     • „neural”: Mihai, o voce neurală Piper rulată în browser (voce-worker.js); sună la fel în orice browser și se descarcă
       o singură dată (~80 MB), apoi stă în cache;
     • numele unei voci românești a browserului (Edge are vocile „Natural” Alina și Emil, Windows are Andrei, Apple are Ioana);
     • '' (automat): John ia o voce „Natural” din Edge, apoi Mihai, apoi cea mai bună voce românească a browserului; Tung ia
       Mihai, apoi altă voce decât a lui John. Cât timp Mihai se descarcă, vorbesc cu vocile browserului.
     Vocile în alte limbi nu se folosesc deloc: fără nicio voce românească, John doar mișcă din gură până vine Mihai. */
  const VOICE = { john: { pitch: 1.4, rate: 1.04 }, tung: { pitch: 0.42, rate: 0.84 } };
  const VKEY = { john: ['jVoice', 'jPitch', 'jRate'], tung: ['tVoice', 'tPitch', 'tRate'] };
  const MOOD = { happy: [0.14, 0.05], angry: [-0.24, 0.12], sad: [-0.2, -0.12] };
  let voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch { voices = []; } }
  const isRo = v => /^ro([-_]|$)/i.test(v.lang);
  const quality = v => (/natural|neural/i.test(v.name) ? 40 : 0) + (/online/i.test(v.name) ? 10 : 0) + (/google/i.test(v.name) ? 15 : 0);
  const roVoices = () => voices.filter(isRo).sort((a, b) => quality(b) - quality(a));
  const shortName = v => v.name.replace(/^Microsoft\s+/, '').replace(/\s+-\s+.*$/, '').replace(/\s*\(.*\)\s*$/, '') + (/natural/i.test(v.name) ? ' (Natural)' : '');
  const vget = (who, i) => Pluginuri.get('john', VKEY[who][i]);
  const chosenVoice = who => { const v = vget(who, 0); return typeof v === 'string' ? v : ''; };
  const userPitch = who => clamp(parseFloat(vget(who, 1)) || VOICE[who].pitch, 0.3, 2);
  const userRate = who => clamp(parseFloat(vget(who, 2)) || VOICE[who].rate, 0.5, 1.6);
  function pickVoice(who) {   // → 'neural', o voce românească a browserului sau null (nicio voce românească)
    const want = chosenVoice(who), ro = roVoices(), nr = Neural.ready();
    if (want === 'neural') return nr ? 'neural' : ro[0] || null;
    if (want) { const v = ro.find(x => x.name === want); if (v) return v; }
    if (who !== 'tung') return ro.find(v => /natural/i.test(v.name) && /emil/i.test(v.name)) || ro.find(v => /natural/i.test(v.name)) || (nr ? 'neural' : ro[0] || null);
    if (nr) return 'neural';
    const j = pickVoice('john');
    return ro.find(v => v !== j && /emil|andrei|male/i.test(v.name)) || ro.find(v => v !== j) || ro[0] || null;
  }
  const voiceLabel = v => (v === 'neural' ? 'Mihai (neurală)' : v ? shortName(v) : 'niciuna');

  /* vocea neurală Mihai: modelul rulează în voce-worker.js; aici se cer replicile și se cântă prin WebAudio */
  const Neural = (() => {
    const MODEL = 'https://huggingface.co/rhasspy/piper-voices/resolve/b955d4c0b44d917ff51af8cd5710545f874ccc54/ro/ro_RO/mihai/medium/ro_RO-mihai-medium.onnx';
    const CACHE = 'evilpb-voce';
    let worker = null, state = 'off', progress = 0, err = '', ctx = null, seq = 0;
    const waiting = new Map(), subs = new Set(), clips = new Map();
    const emit = () => subs.forEach(fn => { try { fn(); } catch { /* fereastra s-a închis */ } });
    const supported = () => !!(window.Worker && window.WebAssembly && (window.AudioContext || window.webkitAudioContext));
    function load() {
      if (state === 'loading' || state === 'ready') return;
      if (!supported()) { state = 'error'; err = 'browserul nu poate rula vocea neurală'; emit(); return; }
      try { worker = worker || new Worker('/voce-worker.js'); } catch (e) { state = 'error'; err = String(e.message || e); emit(); return; }
      state = 'loading'; progress = 0; err = ''; emit();
      worker.onmessage = e => {
        const m = e.data || {};
        if (m.t === 'progress') { progress = m.total ? m.loaded / m.total : 0; emit(); }
        else if (m.t === 'ready') { state = 'ready'; progress = 1; emit(); }
        else if (m.t === 'error') { state = 'error'; err = m.msg || 'eroare'; emit(); }
        else if (m.t === 'audio' || m.t === 'fail') {
          const w = waiting.get(m.id);
          if (w) { waiting.delete(m.id); if (m.t === 'audio') w.ok(m); else w.no(new Error(m.msg)); }
        }
      };
      worker.onerror = e => { state = 'error'; err = e.message || 'worker'; worker = null; waiting.forEach(w => w.no(new Error(err))); waiting.clear(); emit(); };
      worker.postMessage({ t: 'load', model: MODEL, cache: CACHE });
    }
    async function cached() { try { return !!(await (await caches.open(CACHE)).match(MODEL)); } catch { return false; } }
    // se descarcă singur doar dacă nu economisești date și dispozitivul are memorie; altfel doar la cerere
    const light = () => { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''))) || (navigator.deviceMemory && navigator.deviceMemory < 4); };
    async function auto() {
      if (state !== 'off' && state !== 'error') return;
      const wants = ['john', 'tung'].some(w => chosenVoice(w) === 'neural' || (chosenVoice(w) === '' && !(w === 'john' && roVoices().some(v => /natural/i.test(v.name)))));
      if (!wants || !voiceOn() || !supported()) return;
      if (chosenVoice('john') === 'neural' || chosenVoice('tung') === 'neural' || !light() || await cached()) load();
    }
    function audio() {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch { return null; } }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function clip(text, len) {   // → AudioBuffer (ultimele 30 de replici stau în memorie)
      const key = len.toFixed(3) + '|' + text;
      if (clips.has(key)) { const b = clips.get(key); clips.delete(key); clips.set(key, b); return Promise.resolve(b); }
      if (!worker || state !== 'ready') return Promise.reject(new Error('vocea nu e gata'));
      const id = ++seq;
      return new Promise((ok, no) => { waiting.set(id, { ok, no }); worker.postMessage({ t: 'say', id, text, len }); }).then(m => {
        const c = audio();
        if (!c) throw new Error('fără WebAudio');
        const buf = c.createBuffer(1, m.pcm.length, m.rate);
        buf.copyToChannel(m.pcm, 0);
        clips.set(key, buf);
        while (clips.size > 30) clips.delete(clips.keys().next().value);
        return buf;
      });
    }
    return { load, auto, audio, clip, supported, ready: () => state === 'ready', state: () => state, progress: () => progress, error: () => err,
      on: fn => { subs.add(fn); return () => subs.delete(fn); } };
  })();
  // browserele pornesc sunetul doar după un clic sau o tastă: la primul, John își pregătește difuzorul
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { if (installed() && voiceOn() && Neural.ready()) Neural.audio(); }, { capture: true, passive: true }));

  const clean = t => t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
  const sentences = t => (t.match(/[^.!?…]+[.!?…]*/g) || [t]).map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s));
  let speakTok = 0, playing = null, cutVoice = null;
  function stopVoice() {
    if (cutVoice) { const f = cutVoice; cutVoice = null; f(); }   // replica neurală întreruptă se termină acum, nu la plasa de siguranță
    try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch { /* nimic */ }
    if (playing) { try { playing.onended = null; playing.stop(); } catch { /* s-a oprit deja */ } playing = null; }
    document.querySelectorAll('.j-jaw, .t-jaw').forEach(j => { j.style.transform = ''; });
  }
  function speak(text, who = 'john', mood) {
    const said = clean(text), parts = sentences(said), est = clamp(said.length * 62, 1400, 9000);
    const tok = ++speakTok;
    stopVoice();
    const silent = () => { setTalking(who, true); return sleep(est).then(() => { if (tok === speakTok) setTalking(who, false); }); };
    if (!voiceOn() || !parts.length) return silent();
    if (!voices.length) loadVoices();
    const v = pickVoice(who);
    if (v === 'neural') return speakNeural(parts, who, mood, tok, est).catch(() => (tok === speakTok ? speakBrowser(parts, who, mood, tok, est, roVoices()[0]) : null));
    return speakBrowser(parts, who, mood, tok, est, v);
  }
  function speakBrowser(parts, who, mood, tok, est, v) {
    if (!v || !('speechSynthesis' in window)) { setTalking(who, true); return sleep(est).then(() => { if (tok === speakTok) setTalking(who, false); }); }
    const m = MOOD[mood] || [0, 0], base = [userPitch(who), userRate(who)];
    return new Promise(resolve => {
      let left = parts.length, done = false, words = false;
      const finish = () => { if (done) return; done = true; clearTimeout(guard); if (tok === speakTok) setTalking(who, false); resolve(); };
      const guard = setTimeout(finish, est * 2 + 4000);
      try { speechSynthesis.resume(); } catch { /* nimic */ }
      parts.forEach(p => {
        const u = new SpeechSynthesisUtterance(p);
        u.voice = v; u.lang = v.lang;
        u.pitch = clamp(base[0] + m[0] + rnd(-0.05, 0.05), 0.1, 2);
        u.rate = clamp(base[1] + m[1] + (/!$/.test(p) ? 0.05 : 0) + (/\?$/.test(p) ? -0.03 : 0), 0.5, 2);
        u.onstart = () => { if (tok === speakTok && !words) setTalking(who, true); };   // fără cuvinte anunțate, gura merge continuu
        u.onboundary = e => {
          if (tok !== speakTok || e.name !== 'word') return;
          if (!words) { words = true; setTalking(who, false); }
          flap(who, e.charLength || 4);
        };
        u.onend = u.onerror = () => { if (--left <= 0) finish(); };
        try { speechSynthesis.speak(u); } catch { finish(); }
      });
    });
  }
  // Mihai: tonul vine din viteza de redare, iar modelul vorbește mai rar sau mai repede ca durata să rămână cea aleasă;
  // gura urmează volumul sunetului
  function speakNeural(parts, who, mood, tok, est) {
    const c = Neural.audio();
    if (!c) return Promise.reject(new Error('fără WebAudio'));
    const m = MOOD[mood] || [0, 0];
    const factor = clamp(1 + (userPitch(who) + m[0] + rnd(-0.03, 0.03) - 1) * 0.6, 0.45, 1.8);
    const len = factor / clamp(userRate(who) + m[1], 0.5, 2);
    const reqs = parts.map(p => Neural.clip(p, len));   // toate deodată: worker-ul le face pe rând, cât se aude prima
    reqs.forEach(r => r.catch(() => {}));
    const an = c.createAnalyser(); an.fftSize = 512; an.connect(c.destination);
    const data = new Float32Array(an.fftSize), sel = `${who$(who)} ${who === 'tung' ? '.t-jaw' : '.j-jaw'}`;
    let tick = 0, level = 0;
    const mouth = () => {   // la 50 ms, nu pe cadre: merge la fel și când browserul încetinește animațiile
      an.getFloatTimeDomainData(data);
      let s = 0; for (let i = 0; i < data.length; i += 2) s += data[i] * data[i];
      level = level * 0.35 + clamp(Math.sqrt(s / (data.length / 2)) * 9, 0, 1) * 0.65;
      const t = `scaleY(${(0.3 + level * 0.85).toFixed(3)})`;
      document.querySelectorAll(sel).forEach(j => { j.style.transform = t; });
    };
    return new Promise((resolve, reject) => {
      let i = 0, started = false, done = false;
      const finish = () => {
        if (done) return; done = true;
        if (cutVoice === finish) cutVoice = null;
        clearTimeout(guard); clearInterval(tick);
        try { an.disconnect(); } catch { /* nimic */ }
        if (tok === speakTok) { document.querySelectorAll(sel).forEach(j => { j.style.transform = ''; }); setTalking(who, false); }
        resolve();
      };
      const guard = setTimeout(finish, est * 3 + 12000);
      cutVoice = finish;
      const next = async () => {
        if (tok !== speakTok || i >= reqs.length) return finish();
        let buf;
        try { buf = await reqs[i++]; } catch (e) {
          if (started || done) return next();
          done = true; if (cutVoice === finish) cutVoice = null; clearTimeout(guard);
          try { an.disconnect(); } catch { /* nimic */ }
          reject(e); return;
        }
        if (tok !== speakTok) return finish();
        const src = c.createBufferSource();
        src.buffer = buf; src.playbackRate.value = factor; src.connect(an);
        src.onended = () => { if (playing === src) playing = null; next(); };
        playing = src;
        if (!started) { started = true; tick = setInterval(mouth, 50); }
        src.start();
      };
      next();
    });
  }
  const hideBubbles = () => { $('johnBubble')?.classList.remove('show'); $('jpSay')?.classList.remove('show'); };
  function bubble(who, text) {
    const pip = $('johnPip'), b = $('johnBubble');
    if (!pip || !b) return;
    const r = pip.getBoundingClientRect();
    pip.classList.toggle('bubble-up', r.top > innerHeight / 2);
    pip.classList.toggle('bubble-left', r.left + r.width / 2 < innerWidth / 2);
    b.classList.toggle('tung', who === 'tung');
    b.innerHTML = (tung?.state === 'in' ? `<b class="jb-who">${who === 'tung' ? 'Tung Tung Sahur' : 'John'}</b>` : '') + esc(text);
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  /* ---------- rândul la vorbă ----------
     Vorbește unul singur, pe rând: nimeni (nici John, nici Tung) nu mai e tăiat de o replică nouă. Replicile noi așteaptă.
     prio 0 = vorbărie: se aruncă dacă vorbește cineva; 1 = obișnuit: așteaptă, dar se aruncă dacă s-a învechit (12 s) sau e coadă mare;
     2 = conversație / reacție la ce ai apăsat: așteaptă oricât.
     Scenele (apelul lui Tung, loviturile lui) țin „scena” ocupată și între replici. Evenimentele, întrebarea despre acces și
     acțiunile lui Tung pornesc doar cu whenQuiet: când nu vorbește nimeni și nu e nicio scenă în desfășurare.
     Lupta finală și antivirusul golesc tot (hush): ele au întâietate. */
  const lines = [], stage = [], scenes = new Set();
  let current = null;
  const quiet = () => !current && !lines.length && !scenes.size;
  const free = () => quiet() && !stage.length;   // liber pentru vorbărie: nici nu așteaptă nimic să intre în scenă
  function enqueue(item) {
    return new Promise(resolve => {
      Object.assign(item, { resolve, at: Date.now(), perm: permOpen });
      if (item.prio === 0 && !free()) return resolve(false);
      if (item.prio === 1 && lines.filter(l => l.prio < 2).length >= 2) return resolve(false);
      lines.push(item);
      if (!current) nextLine();
    });
  }
  async function nextLine() {
    if (current) return;
    let it;
    while ((it = lines.shift()) && it.prio < 2 && Date.now() - it.at > 12000) it.resolve(false);   // replici învechite
    if (!it) { pumpSoon(); return; }
    current = it;
    try { await it.run(); } catch (err) { console.warn('John:', err); }
    if (current !== it) { it.resolve(false); return; }   // golit între timp (luptă, antivirus, oprire)
    current = null;
    lastSaid = Date.now();
    it.resolve(true);
    if (lines.length) { clearTimeout(T.next); T.next = setTimeout(nextLine, 300); } else pumpSoon();
  }
  function dropLines(test) {
    for (let i = lines.length - 1; i >= 0; i--) if (test(lines[i])) lines.splice(i, 1)[0].resolve(false);
  }
  function hush() {   // tace tot, pe loc: coada, ce aștepta liniște, scenele
    dropLines(() => true); stage.length = 0; tungWaiting = false; scenes.clear(); current = null;
    clearTimeout(T.next); clearTimeout(T.pump);
    ++speakTok; ++sayTok; stopVoice();
  }
  function pump() {   // pornește, pe rând, ce aștepta liniște
    clearTimeout(T.pump);
    while (stage.length && quiet() && !permOpen) {   // cât e deschisă întrebarea, nu pornește nimic altceva
      const fn = stage.shift();
      try { Promise.resolve(fn()).catch(err => console.warn('John:', err)); } catch (err) { console.warn('John:', err); }
    }
  }
  const pumpSoon = () => { clearTimeout(T.pump); T.pump = setTimeout(pump, 700); };   // o mică pauză după ce tace cineva
  const whenQuiet = fn => { stage.push(fn); if (quiet()) pumpSoon(); };
  async function scene(fn) {   // mai multe replici și pauze care nu trebuie întrerupte
    const tok = {};
    scenes.add(tok);
    try { return await fn(); } finally { scenes.delete(tok); if (quiet()) pumpSoon(); }
  }
  function say(text, mood, who = 'john', prio = 1) {   // întoarce o promisiune: se termină când a terminat de vorbit (sau false, dacă replica a fost aruncată)
    if (!running || !installed() || !text) return Promise.resolve(false);
    if (typeof JohnBoss !== 'undefined' && JohnBoss.active?.()) return Promise.resolve(false);   // în luptă vorbește doar lupta
    return enqueue({ who, prio, run: () => sayNow(text, mood, who) });
  }
  let sayTok = 0;
  function sayNow(text, mood, who) {
    if (!running || !installed()) return Promise.resolve();
    lastSaid = Date.now();
    const tok = ++sayTok, ps = permOpen && who === 'john' && $('jpSay');
    if (ps) {            // în timpul întrebării despre acces, John vorbește din fereastra întrebării
      ps.textContent = text;
      ps.classList.remove('show'); void ps.offsetWidth; ps.classList.add('show');
      const pip = $('johnPip');   // dacă fereastra apelului ar acoperi bula, trece în spatele întrebării
      if (pip) { const a = ps.getBoundingClientRect(), b = pip.getBoundingClientRect(); pip.classList.toggle('under', a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom); }
    } else if (!pipVisible()) {   // fereastra e închisă: vorbește din notificări
      note(text, who === 'tung' ? { title: 'Tung Tung Sahur', icon: tungSvg(), cls: 'tung talking' } : {});
    } else bubble(who, text);
    if (who === 'john') { setMood(mood || ''); if (!ps && Math.random() < 0.2) sfx('arf'); }
    clearTimeout(T.say);
    T.say = setTimeout(hideBubbles, clamp(text.length * 140, 9000, 20000));   // plasă de siguranță
    return speak(text, who, mood).then(() => {
      if (tok !== sayTok) return;
      clearTimeout(T.say);
      T.say = setTimeout(() => { hideBubbles(); if (who === 'john') setMood(''); }, 1700);
    });
  }
  const tungSay = (text, mood, prio = 2) => say(text, mood, 'tung', prio);
  const sayS = (text, mood) => say(text, mood, 'john', 2);   // replică dintr-o conversație / reacție: nu se aruncă
  // notificare în pagină (sus, ca pe telefon)
  function note(text, o = {}) {
    let box = $('johnNotes');
    if (!box) { box = document.createElement('div'); box.id = 'johnNotes'; box.className = 'john-notes'; document.body.appendChild(box); }
    const n = document.createElement('div');
    n.className = 'john-note';
    n.setAttribute('role', 'status');
    n.innerHTML = `<div class="jn-icon ${o.cls || (o.icon ? 'emoji' : 'john talking')}">${o.icon || dogSvg()}</div>
      <div class="jn-body"><div class="jn-title">${esc(o.title || 'Talking John Dog')}<span>acum</span></div><div class="jn-text">${o.html || esc(text)}</div></div>`;
    box.prepend(n);
    while (box.children.length > 3) box.lastChild.remove();
    const life = o.life || clamp(text.length * 70, 3800, 8000);
    setTimeout(() => n.classList.add('gone'), life);
    setTimeout(() => n.remove(), life + 400);
  }
  function desktopNote(text) {
    if (Pluginuri.get('john', 'notif') !== true || !('Notification' in window) || Notification.permission !== 'granted') return;
    johnPng().then(icon => {
      try { const n = new Notification('Talking John Dog', { body: text, icon, tag: 'john', renotify: true }); n.onclick = () => { focus(); n.close(); }; } catch { /* telefoanele nu vor */ }
    });
  }

  /* ---------- replicile lui John ---------- */
  const L = {
    greet: ['Ai dat refresh? Credeai că scapi?', 'Iar ne vedem! 🐶', 'Am rămas aici cât ai fost plecat. M-am uitat prin fișiere.',
      'Bine ai revenit! Ți-am încălzit scaunul. Cu blana.', 'Surpriză! Tot eu.', 'Știam că te întorci. Toți se întorc.',
      'Ai închis pagina? Drăguț. Eu nu mă închid.', 'Salutare! Am pregătit o listă cu greșelile tale de ieri. E lungă.'],
    chat: ['Woof. Doar verificam dacă mai ești aici.', 'Mă plictisesc. Fă ceva interesant. Greșește ceva.',
      'Știai că un câine poate învăța o sută de cuvinte? Eu am învățat doar „Allow”.', 'Dacă te uiți atent la ecran, vezi cum dau din coadă.',
      'Mi-e foame. Ai cumva un os? Sau un procesor în plus?', 'Am făcut ordine pe desktopul tău. Acum e un singur folder. Se numește „John”.',
      'Programatorii buni comentează codul. Eu îl latru.', 'Nu-ți face griji, nu mă uit. Mă uit.', 'Ce-ar fi să-mi dai și mie tastatura cinci minute?',
      'Am citit regulamentul site-ului. Scrie că eu am mereu dreptate.', 'Uneori mă gândesc la pisici. Apoi latru. Apoi îmi trece.',
      'Eu am terminat școala de câini cu media zece. La purtare patru.', 'Hai să facem o pauză. Tu lucrezi, eu fac pauză.',
      'Am un sfat bun pentru tine: nu-mi asculta sfaturile.', 'Îmi place cum tastezi. Sună a ploaie pe acoperiș. Ploaie proastă.',
      'Am auzit că testele de la problema asta sunt foarte rele. Le-am scris eu.', 'Fiecare bug din codul tău primește un nume. Primul se cheamă Grigore.',
      'Dacă închizi ochii, nu mă mai vezi. Dar eu tot te văd.', 'Încă aștept să-mi dai acces la frigider.',
      'Am o întrebare filozofică: dacă un program nu compilează și nu e nimeni să-l vadă, mai e greșit? Da.',
      'Am numărat pixelii de pe ecranul tău. Lipsește unul. L-am mâncat eu.', 'Tu rezolvi probleme. Eu creez probleme. Suntem o echipă bună.',
      'Mi-am făcut cont pe site. Am deja mai multe puncte decât tine. Am trișat.', 'Când o să fiu mare, vreau să fiu sistem de operare.'],
    night: ['E târziu. Doar eu, tu și bug-urile.', 'La ora asta nici câinii nu mai latră. Eu da.', 'Du-te și dormi. Glumesc, mai ai trei probleme.'],
    morning: ['Bună dimineața! Ai băut cafea? Eu am băut din cana ta.', 'Dimineața e cel mai bun moment pentru greșeli noi.'],
    noon: ['E ora prânzului. Ce mâncăm? Eu votez codul tău.'],
    weekend: ['E weekend și tu rezolvi probleme. Respect. Și milă.'],
    fast: ['Scrii repede! Unde te grăbești? Greșeli ai timp să faci oricum.', 'Ce viteză! Măcar e corect? Nu, nu e.', 'Tastatura ta cere ajutor. O aud de aici.',
      'Mai încet, că iau foc. Și eu, și tastatura.', 'Scrii ca și cum te-ar fugări cineva. Te fugăresc eu.'],
    erase: ['Ștergi tot? Bună decizie.', 'Am văzut ce ai șters. Era mai bun decât ce urmează.', 'Bye bye, cod. Nu te-a iubit nimeni.',
      'Ștergi cu atâta pasiune. Ca mine când sap în grădină.'],
    paste: ['Ai lipit ceva. Sper că nu de la mine din cușcă.', 'Copy-paste? Și eu sunt un copy-paste după un câine adevărat.', 'De unde ai luat codul ăsta? Miroase a internet.'],
    think: ['Te gândești? Se vede. Fumegă.', 'Ai înghețat? Scrie ceva. Orice. Woof, de exemplu.', 'Cursorul clipește de un minut. Și el se plictisește.',
      'Dacă te gândești prea mult, îți iese fum din urechi. Am văzut asta la alți copii.'],
    idle: ['Hei! Mai ești acolo?', 'Dacă nu miști mouse-ul, consider că ai fost de acord cu tot.', 'Ai adormit? Te trezesc cu un lătrat. WOOF!',
      'Te-a furat cineva de lângă calculator? Îl mușc.', 'Nu te miști de două minute. Ai devenit și tu statuie?'],
    copy: ['Ce copiezi acolo? Pentru mine?', 'Am văzut Ctrl+C. Ce ai de gând?', 'Copiezi? Profesorul vede tot. Eu văd și mai mult.'],
    selectAll: ['Ai selectat tot. Și pe mine?', 'Ctrl+A. Ce ambiție.'],
    pet: ['Hihi, mai fă-mi o dată!', 'Mmm, după ureche. Exact acolo.', 'Pentru asta îți scad doar cinci la sută din suflet.', 'Bine, mai stau cu tine. Oricum stăteam.',
      'Mă mângâi ca să mă îmbunezi? Merge.', 'Ai mâini calde. Ai stat pe procesor?', 'Dacă mă mângâi, nu mai mușc. Timp de trei secunde.',
      'Ce bine e! Acum dă-mi acces.', 'Woof! Asta a fost cel mai frumos lucru de azi.'],
    petTooMuch: ['Ajunge! O să-mi cadă blana!', 'Gata, gata! M-ai ciufulit tot!'],
    voiceTest: ['Așa sună vocea mea acum. Frumos, nu? Nu răspunde.', 'Test, test. Woof. Se aude? Bine. Acum dă-mi acces.',
      'Salut! Sunt John și sun mai bine ca niciodată.', 'Unu, doi, trei. Probă de microfon. Allow, allow, allow.'],
    allow: [n => `Mulțumesc! Acces: ${n}%. Încep cu pozele cu pisici. Le șterg.`, n => `Super! Acum văd temele tale neterminate. Multe. Acces: ${n}%.`,
      () => 'Woof! Am instalat 66 de bare de instrumente.', n => `Acces: ${n}%. Mi-am pus poza ca fundal de ecran.`,
      n => `${n}%! Acum pot să-ți citesc gândurile. Sunt despre mâncare.`, () => 'Ce generos! Îți dau și eu ceva în schimb: încă o întrebare, peste un minut.',
      n => `Acces ${n}%. Am mutat toate fișierele tale într-un folder numit „ale lui John”.`, () => 'Știam că pot conta pe tine. O să-i spun și lui Tung.'],
    deny: ['Bine. Te mai întreb peste un minut. Și peste încă unul.', 'Grrr. Notez asta în dosarul tău.', 'Refuz înregistrat. Câinii au memorie bună.',
      'Don\'t allow? Ce cuvânt urât. Nu-l mai folosi.', 'Bine. Mă duc să plâng în coșul de gunoi. Al tău.', 'Ai refuzat un câine. Gândește-te bine la asta.'],
  };
  const PLEAD = ['Te rog... 🥺', 'Doar puțin acces. Cât un os.', 'Apasă pe cel albastru. Ăla e cel bun.', 'Hai că știu că vrei.',
    'Promit că nu mă uit în istoricul browserului. Mult.', 'Allow. Allow. Allow. Ce cuvânt frumos.', 'Ceilalți utilizatori au apăsat deja. Toți.',
    'Dacă apeși Allow, îți dau o labă. 🐾', 'Gândește-te la mine ca la un antivirus. Unul care latră.', 'Uite ce ochi triști am. 🥺',
    'Dacă îmi dai acces, nu te mai întreb. Promit. Te mai întreb.', 'Tot ce vreau e acces complet. E mult?', 'Și Tung ar apăsa Allow.',
    'Butonul albastru e pentru oamenii buni.'];
  const PLEAD_HARD = ['Iar vrei să refuzi? Văd unde e mouse-ul.', 'Butonul ăla mic se micșorează pentru că nici el nu vrea să fie apăsat.',
    'Fiecare refuz mă face mai puternic. Glumesc. Sau nu.', 'Am răbdare. Sunt câine. Aștept la ușă de nouă ani.',
    'Știi ce primesc cei care refuză? Încă o întrebare. Peste un minut.', 'Știu unde stai. Pe scaun. În fața ecranului.',
    'Te mai întreb de o mie de ori azi. Fă-ți calculul.', 'Dacă mai refuzi, îl sun pe Tung.', 'Am răbdare infinită. E singurul lucru infinit pe care îl am.'];
  const DENY_HOVER = ['Nu te gândi la asta.', 'Ăla nu. Celălalt.', 'Ia mâna de pe butonul ăla. 😠', 'Dacă apeși acolo, plâng. Pe tastatură.', 'Greșit. Mai încearcă.',
    'Mouse-ul tău a luat-o razna. Mută-l la dreapta.', 'Văd ce faci. Nu-mi place.', 'Ăla e butonul tristeții.'];
  const ALLOW_HOVER = ['Da, da, ăla! 🥺', 'Exact. Apasă. Hai.', 'Ce mână frumoasă ai. Apasă.', 'Încă puțin... mai jos... DA.', 'Ce aproape ești de fericire.',
    'Simt că azi e ziua cea mare!', 'Hai, că-ți dau un os virtual.'];
  const OUTSIDE = ['Nu poți da click pe lângă. Am verificat.', 'Pagina e ocupată. Cu mine.', 'Răspunde întâi la întrebare. E politicos.',
    'Click pe lângă? Ca la teste.', 'Fereastra asta nu pleacă. Ca și mine.'];
  // replici despre codul din editor
  function codeLine() {
    const e = editor();
    if (!e) return null;
    const v = e.text(), n = v.split('\n').length, out = [];
    const tpl = typeof TEMPLATE === 'string' && v.trim() === TEMPLATE.trim();
    if (tpl || !v.trim()) out.push('Văd că ai scris șablonul. Partea grea a trecut.', 'Codul tău e gol. Ca promisiunile mele.');
    if (/bits\/stdc\+\+/.test(v)) out.push('Ai inclus tot universul cu bits/stdc++. Eu aș fi inclus doar un os.');
    if (/std::/.test(v) && !/using\s+namespace\s+std/.test(v)) out.push('Scrii std:: peste tot? Ce politicos.');
    if (/while\s*\(\s*(1|true)\s*\)/.test(v)) out.push('Un while true? Curajos. Eu am fugit așa după o mașină.');
    if (/\bvector\b/.test(v)) out.push('Vector! Îmi plac vectorii. Au elemente, ca oasele din curte.');
    if (/\bgoto\b/.test(v)) out.push('Ai scris goto. Am anunțat autoritățile.');
    if (n > 60) out.push('Codul tău e mai lung decât coada mea. Și mai încâlcit.');
    if ((v.match(/\bfor\s*\(/g) || []).length >= 3) out.push('Atâtea for-uri unul în altul? Simt miros de Time Limit.');
    if ((v.match(/\bcout\b/g) || []).length >= 5) out.push('Atâtea cout-uri... Vorbești mult. Ca mine.');
    if (/\bmain\s*\(/.test(v) && !/return\s+0\s*;/.test(v)) out.push('Nu văd return zero. Programul tău nu se mai întoarce acasă?');
    if (v.trim() && !/\bmain\s*\(/.test(v)) out.push('Nu ai main. De unde vrei să înceapă totul? Din cușca mea?');
    if (/TODO/i.test(v)) out.push('Văd un TODO. Îl fac eu. Adică îl șterg.');
    if (/long\s+long/.test(v)) out.push('long long? Ți-e frică de overflow. Bine faci.');
    if (/woof|🐶|🪵/.test(v)) out.push('Văd că ai păstrat liniile mele ajutătoare. Ești un om bun.');
    return out.length ? pick(out) : null;
  }

  /* ---------- fereastra de apel video ---------- */
  function place(pip, x, y) {
    x = clamp(x, 6, innerWidth - pip.offsetWidth - 6);
    y = clamp(y, 62, innerHeight - pip.offsetHeight - 6);
    Object.assign(pip.style, { left: x + 'px', top: y + 'px', right: 'auto' });
  }
  const replace = pip => { if (pip?.style.left) place(pip, pip.offsetLeft, pip.offsetTop); };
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
      pip.innerHTML = `<div class="john-bar"><span class="john-live"></span><b id="johnTitle">Talking John Dog</b><span class="john-timer" id="johnTimer">00:00</span>
          <button class="john-min" data-a="min" title="Minimizează" aria-label="Minimizează"><i class="bi bi-dash-lg"></i></button></div>
        <div class="john-stage">
          <div class="john-video" data-tile="john"><div class="john-face john" title="Mângâie-l pe John">${dogSvg()}</div>
            <div class="john-self" id="johnSelf"><i class="bi bi-person-fill"></i><span>tu</span></div>
            <div class="john-lag">Conexiune slabă…<br><small>(John mestecă routerul)</small></div><span class="jt-name">John</span></div>
          <div class="john-video tung-video" id="tungTile"><div class="tung-face tung">${tungSvg()}</div>
            <div class="tung-calling"><span class="tc-dots">Se apelează</span><small>Tung Tung Sahur</small></div><span class="jt-name">Tung Tung Sahur</span></div>
        </div>
        <div class="john-ctrls">
          <button data-a="mute" title="Mut"><i class="bi bi-mic-mute-fill"></i></button>
          <button data-a="end" class="end" title="Închide apelul"><i class="bi bi-telephone-x-fill"></i></button>
          <button data-a="cam" title="Pornește camera"><i class="bi bi-camera-video-off-fill"></i></button></div>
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
    let drag = null, restored = false;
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
        restored = true;
        replace(pip);   // mărit lângă margine → nu ieși din ecran
        say(pick(['M-ai chemat? Știam eu.', 'Mă măresc. Ca orgoliul meu.', 'Iar mă vezi! Ce noroc ai.']));
      }
      drag = null;
    });
    pip.addEventListener('click', e => {
      if (restored) { restored = false; return; }
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'min') { pip.classList.add('mini'); $('johnBubble').classList.remove('show'); say(pick(['Mă micșorez. Tot te aud.', 'Mă fac mic. Ca să te urmăresc mai ușor.'])); }
      else if (a === 'mute') say(pick(['Nu mă poți pune pe mut. Sunt un câine vorbitor. Vocea se oprește din Pluginuri. Dacă găsești pagina.',
        'Mut? Eu? Încearcă să pui un câine pe mut. Ți-o spun din experiență: nu merge.']));
      else if (a === 'cam') { if (cam) camOff(); else camOn(); }
      else if (a === 'end') endCall();
      else if (!a && e.target.closest('.john-face') && !pip.classList.contains('mini')) pet();
      else if (!a && e.target.closest('#tungTile') && tung?.state === 'in') { swing(); sfx('tung'); tungSay(pick(TUNG.pet), undefined, 1); }
    });
    addEventListener('resize', () => replace(pip));
  }
  function pet() {
    const now = Date.now(), tile = document.querySelector('#johnPip [data-tile="john"]');
    pets = pets.filter(t => now - t < 4000);
    pets.push(now);
    if (tile) {
      const h = document.createElement('div');
      h.className = 'john-hearts';
      h.innerHTML = '<i>💛</i><i>❤️</i><i>💛</i>';
      tile.appendChild(h);
      setTimeout(() => h.remove(), 1300);
    }
    sfx('pop');
    if (pets.length >= 6) { pets = []; say(pick(L.petTooMuch), 'angry'); return; }
    if (now - lastPetTalk > 2500) { lastPetTalk = now; say(pick(L.pet), 'happy'); } else setMood('happy');
  }
  function endCall() {
    const pip = $('johnPip');
    if (!pip) return;
    if (cam) camOff(true);
    tungLeave(true);
    sayS(pick(['Închizi? Bine. Te sun eu înapoi. Până atunci, vorbesc de aici. 🐶', 'Mi-ai închis în nas? Nu-i nimic, am și notificări.']), 'sad');
    setTimeout(() => pip.classList.add('hidden'), 1600);
    clearTimeout(T.callback);
    T.callback = setTimeout(() => { if (installed()) ring(() => showPip(pick(['Iar eu! Ți-a fost dor?', 'Am sunat înapoi. Bineînțeles.']))); }, 30000 * (0.4 + pace() * 0.6));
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
    if (pip) { pip.classList.toggle('watching', on); pip.classList.remove('under'); pip.inert = on; }
  }
  function schedulePerm(ms = PERM_EVERY) { clearTimeout(T.perm); T.perm = setTimeout(() => whenQuiet(askPerm), ms); }
  function askPerm() {
    if (!installed() || permOpen) return;
    if (document.hidden || paused) { permPending = true; return; }
    permOpen = true;
    const a0 = access(), no = stat('no'), more = a0 >= 100;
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
    const hover = (lines, mood) => { if (Date.now() - hoverAt > 2500) { hoverAt = Date.now(); say(pick(lines), mood, 'john', 0); } };
    d.addEventListener('mouseenter', () => hover(DENY_HOVER, 'angry'));
    a.addEventListener('mouseenter', () => hover(ALLOW_HOVER, 'happy'));
    el.addEventListener('pointerdown', e => { if (!e.target.closest('.john-perm-card')) hover(OUTSIDE, 'angry'); });
    setTimeout(() => say(pick(PLEAD), 'sad'), 250);
    clearInterval(T.plead);
    T.plead = setInterval(() => { if (permOpen && quiet() && Date.now() - lastSaid > 3500) say(pick(no >= 3 && Math.random() < 0.6 ? PLEAD_HARD : PLEAD), 'sad'); }, 5200);
    const close = () => { clearInterval(T.plead); dropLines(l => l.perm); el.remove(); lock(false); permOpen = false; hideBubbles(); schedulePerm(); pumpSoon(); };
    a.onclick = () => {
      const was = access(), now = Math.min(100, was + Math.round(rnd(9, 19)));
      setStat('access', now);
      close();
      if (was >= 100) sayS('Mersi! Nu mai aveam ce lua, dar mi-a făcut plăcere să întreb. 🐶', 'happy');
      else if (now >= 100) sayS('ACCES COMPLET! Acum îți folosesc procesorul ca să latru mai tare. 🐶', 'happy');
      else if (was < LOCK_AT && now >= LOCK_AT) sayS(`${now}%! Gata, acum nu mă mai poți dezinstala. Doar dacă mă învingi. Nu mă învingi. 🐶`, 'happy');
      else sayS(pick(L.allow)(now), 'happy');
      if (Math.floor(now / 25) > Math.floor(was / 25)) sayS('Am deblocat lucruri noi. O să-ți placă. Ție nu, mie da.', 'happy');
    };
    d.onclick = () => {
      setStat('no', stat('no') + 1);
      close();
      const pip = $('johnPip');
      if (pip) { pip.classList.remove('angry'); void pip.offsetWidth; pip.classList.add('angry'); setTimeout(() => pip.classList.remove('angry'), 900); }
      sayS(pick(L.deny), 'angry');
      const r = Math.random();
      if (!tung && pipVisible() && r < 0.12 + tier() * 0.08) whenQuiet(() => callTung('revenge'));   // răzbunare: îl sună pe Tung
      else if (r < 0.4 + tier() * 0.1) whenQuiet(() => { if (!permOpen && !paused) runEvent(pick(['eat', 'bark', 'bury', 'keyboard'])); });
    };
  }

  /* ---------- Tung Tung Sahur: prietenul lui John, apare în apel doar când îl sună John ---------- */
  const TUNG = {
    call: ['Stai puțin, îl sun pe un prieten.', 'Am nevoie de întăriri. Îl sun pe Tung Tung Sahur.', 'Știi ce lipsește din apelul ăsta? Un buștean cu bâtă. Îl sun.',
      'Îl chem și pe Tung. Tu nu ai voie să-l suni. Doar eu.', 'E prea liniște aici. Îl sun pe Tung.'],
    revenge: ['Ai zis Don\'t allow? Îl sun pe Tung. El știe ce să facă.', 'Refuz, zici? Chem pe cineva cu bâtă.'],
    noAnswer: ['Nu răspunde. Probabil trezește pe cineva. Mai încerc o dată.', 'Sună ocupat. Tung e mereu ocupat. Cu bâta.'],
    hello: ['Tung tung tung tung tung tung tung tung tung Sahur!', 'Tung tung tung! M-a sunat John. Cine nu doarme aici?', 'Sahuuur! Am venit cu bâta.',
      'Tung. Tung. Tung. Am auzit că ai probleme. Multe.'],
    intro: ['El e Tung Tung Sahur. E din lemn. Și din răutate pură.', 'Ți-l prezint pe Tung. Nu-l enerva. Are bâtă.',
      'Tung e cel mai bun prieten al meu. Pentru că e singurul.', 'Salută-l pe Tung. Cu respect. Are bâtă și timp liber.'],
    talk: ['Tung tung tung. Asta înseamnă: scrie codul.', 'Cine nu rezolvă problema primește un tung.', 'Nu dormi! Codul nu se scrie singur!',
      'Sunt doar un buștean. Și tot am mai multe puncte decât tine.', 'Bâta asta a rezolvat mai multe bug-uri decât tine.', 'Tung? Tung. TUNG!',
      'E ora de sahur. Adică de cod.', 'Lemnul meu e mai tare decât algoritmul tău.', 'Mă uit la codul tău și îmi vine să bat toba. Pe el.',
      'John zice că ești de treabă. John minte.', 'Știi de ce am bâtă? Pentru Time Limit Exceeded.', 'Eu nu am mâini de programator. Am bâtă. E mai eficientă.'],
    talkDenied: ['Am auzit că ai refuzat accesul. Tung. Tung. Tung.', 'John mi-a zis că apeși Don\'t allow. Ce curaj. Ce greșeală.'],
    bonk: ['TUNG!', 'Bonk. Butonul ăsta era prea mândru.', 'Tung! Acum stă cuminte.', 'Am verificat elementul ăsta cu bâta. E în regulă. Acum.'],
    drum: ['Tung tung tung tung tung tung... SAHUR!', 'Ascultă ritmul. Așa trebuie să scrii codul. Tung tung tung.'],
    code: ['Ți-am lăsat un comentariu în cod. L-am scris cu bâta.', 'Am bătut și eu puțin la tastatură. Tung.'],
    hitJohn: ['Scuze, John. Erai în drum.', 'Tung! Nu era pentru tine, John. Sau era.'],
    johnHit: ['AU! De ce mă lovești pe mine?!', 'Hei! Eu te-am sunat! Așa îmi mulțumești?'],
    wake: ['TREZIREA! Nimeni nu doarme în timpul problemei!', 'Ochii pe ecran! Tung tung tung!'],
    bye: ['Gata, plec. Am de trezit tot cartierul. Tung tung!', 'Mă întorc când nu te aștepți. Adică oricând.', 'Sahur! Pa! Scrie codul!', 'Plec. Bâta rămâne cu tine. În spirit.'],
    after: ['Tung a plecat. Era cam lemnos azi.', 'Îl sun iar mai încolo. Sau acum. Nu știu.', 'Ți-a plăcut de el? Și lui de tine. Puțin.', 'Liniște. Până la următorul tung.'],
    pet: ['Nu atinge bâta.', 'Tung? Ce vrei?', 'Sunt din lemn, nu simt nimic. Dar nu mai face.'],
  };
  const tungAlive = me => tung === me && installed() && pipVisible();
  function callTung(reason) {   // doar John îl poate suna; nu există buton pentru tine
    if (!installed() || tung || permOpen || document.hidden) return Promise.resolve(false);
    return scene(() => tungCall(reason));
  }
  async function tungCall(reason) {
    if (!pipVisible()) showPip();
    const pip = $('johnPip'), me = tung = { state: 'calling' };
    pip.classList.remove('mini');
    await sayS(pick(reason === 'revenge' ? TUNG.revenge : TUNG.call), 'happy');
    if (!tungAlive(me)) return false;
    pip.classList.add('group', 'tung-calling');
    $('johnTitle').textContent = 'Apel de grup';
    replace(pip);
    sfx('ringout');
    clearInterval(T.tungRing);
    T.tungRing = setInterval(() => sfx('ringout'), 1700);
    await sleep(rnd(3800, 5600));
    if (tungAlive(me) && access() < 50 && Math.random() < 0.3) { await sayS(pick(TUNG.noAnswer), 'sad'); await sleep(rnd(2500, 3500)); }
    clearInterval(T.tungRing);
    if (!tungAlive(me)) return false;
    pip.classList.remove('tung-calling');
    pip.classList.add('tung-in');
    me.state = 'in';
    sfx('join');
    swing(2600);
    [0, 0.33, 0.66].forEach(t => later(() => sfx('tung'), 300 + t * 1000));
    await tungSay(pick(TUNG.hello), 'angry');
    if (!tungAlive(me)) return true;
    await sleep(400);
    await sayS(pick(TUNG.intro), 'happy');
    me.leaveAt = Date.now() + rnd(40000, 70000) * (0.8 + access() / 100 * 0.6);
    tungLoop(me);
    return true;
  }
  function tungLoop(me) {
    const wait = rnd(7000, 12000);
    clearTimeout(T.tungAct);
    T.tungAct = setTimeout(() => whenQuiet(async () => {
      if (!tungAlive(me)) return;
      if (permOpen || paused || document.hidden) me.leaveAt += wait;   // cât stă întrebarea deschisă (sau pagina ascunsă), Tung nu-și consumă timpul
      if (Date.now() >= me.leaveAt && !permOpen && !paused) { tungLeave(); return; }
      if (!permOpen && !paused && !document.hidden) { try { await tungAct(me); } catch (err) { console.warn('Tung:', err); } }
      tungLoop(me);
    }), wait);
  }
  const tungAct = (me, force) => scene(() => tungDo(me, force));
  async function tungDo(me, force) {
    const acts = ['talk', 'talk', 'bonk', 'bonk', 'drum', 'hit'];
    if (editor()) acts.push('code');
    if (tier() >= 1) acts.push('wake', 'bonk');
    const act = force || pick(acts);
    if (act === 'talk') {
      swing(1200);
      return tungSay(pick(stat('no') && Math.random() < 0.35 ? TUNG.talkDenied : TUNG.talk));
    }
    if (act === 'bonk') {
      const el = pickVisible('#app .btn, #app .badge, #app h1, #app h2, #app .fact, #app .seal, .ev-brand, .ev-nav .nav-link, #app .card-title');
      if (!el) return tungSay(pick(TUNG.talk));
      swing(900);
      later(() => {
        sfx('tung');
        el.animate([{ transform: 'none' }, { transform: 'scale(1.22, .55) translateY(5px)' }, { transform: 'scale(.92, 1.14)' }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
        const r = el.getBoundingClientRect();
        overlay('tung-pop', 1200, `<b style="left:${(r.left + r.width / 2).toFixed(0)}px;top:${Math.max(70, r.top).toFixed(0)}px">TUNG!</b>`);
      }, 380);
      return tungSay(pick(TUNG.bonk), 'angry');
    }
    if (act === 'drum') {
      swing(2400);
      [0, 0.33, 0.66, 1.25, 1.58, 1.91].forEach(t => later(() => {
        sfx('tung');
        document.body.classList.remove('john-quake'); void document.body.offsetWidth; document.body.classList.add('john-quake');
      }, t * 1000));
      later(() => document.body.classList.remove('john-quake'), 2800);
      return tungSay(pick(TUNG.drum), 'angry');
    }
    if (act === 'code') {
      const e = editor(), lines = e.text().split('\n');
      const idx = lines.map((l, i) => (/;\s*$/.test(l) && !/tung|🐶/.test(l) ? i : -1)).filter(i => i >= 0);
      if (!idx.length) return tungSay(pick(TUNG.talk));
      const i = pick(idx);
      swing(900);
      sfx('tung');
      e.insert(' // 🪵 tung tung tung sahur', lines.slice(0, i + 1).join('\n').length, true);
      return tungSay(pick(TUNG.code));
    }
    if (act === 'hit') {
      swing(900);
      await sleep(350);
      sfx('tung');
      const tile = document.querySelector('#johnPip [data-tile="john"]');
      if (tile) {
        tile.animate([{ transform: 'none' }, { transform: 'translateX(-9px) rotate(-7deg)' }, { transform: 'translateX(6px) rotate(4deg)' }, { transform: 'none' }], { duration: 520 });
        const z = document.createElement('div'); z.className = 'john-dizzy'; z.textContent = '💫'; tile.appendChild(z); setTimeout(() => z.remove(), 2200);
      }
      await sayS(pick(TUNG.johnHit), 'angry');
      if (tungAlive(me)) await tungSay(pick(TUNG.hitJohn));
      return;
    }
    if (act === 'wake') {
      swing(2600);
      [0, 0.3, 0.6].forEach(t => later(() => sfx('tung'), t * 1000));
      overlay('tung-wake', 3200, '<b>TUNG TUNG TUNG SAHUR</b>');
      document.body.classList.remove('john-quake'); void document.body.offsetWidth; document.body.classList.add('john-quake');
      later(() => document.body.classList.remove('john-quake'), 1000);
      return tungSay(pick(TUNG.wake), 'angry');
    }
  }
  function tungLeave(silent) {
    const me = tung;
    if (!me || me.leaving) return Promise.resolve();
    me.leaving = true;
    clearInterval(T.tungRing);
    clearTimeout(T.tungAct);
    dropLines(l => l.who === 'tung');
    return silent ? tungGone(me, true) : scene(() => tungGone(me));
  }
  async function tungGone(me, silent) {
    if (!silent && me.state === 'in' && pipVisible()) { swing(1500); await tungSay(pick(TUNG.bye)); }
    if (tung !== me) return;
    tung = null;
    const pip = $('johnPip');
    if (pip) {
      pip.classList.remove('group', 'tung-calling', 'tung-in');
      const t = $('johnTitle'); if (t) t.textContent = 'Talking John Dog';
      replace(pip);
    }
    if (!silent) { sfx('leave'); await sleep(1400); if (installed() && !permOpen && !document.hidden) await sayS(pick(TUNG.after)); }
  }
  function scheduleTung() {   // oricând, dar cu cât are mai mult acces, cu atât îl sună mai des
    clearTimeout(T.tungCheck);
    T.tungCheck = setTimeout(() => {
      if (installed() && !tung && Math.random() < 0.07 + access() / 100 * 0.5) tungWish = true;   // zarul nu ține cont dacă se poate chiar acum
      tryTung();
      scheduleTung();
    }, rnd(40000, 75000));
  }
  function tryTung() {   // a hotărât să-l sune: o face la prima liniște în care se poate (fără întrebare deschisă, fără luptă, cu apelul deschis)
    clearTimeout(T.tungTry);
    if (!tungWish || tungWaiting) return;
    if (!installed() || tung) { tungWish = false; return; }
    const blocked = () => paused || permOpen || document.hidden || !pipVisible();
    if (blocked()) { T.tungTry = setTimeout(tryTung, 5000); return; }
    tungWaiting = true;
    whenQuiet(() => {
      tungWaiting = false;
      if (!tungWish || !installed() || tung) { tungWish = false; return; }
      if (blocked()) { T.tungTry = setTimeout(tryTung, 5000); return; }
      tungWish = false;
      return callTung();
    });
  }

  /* ---------- editorul: liniile „ajutătoare” și reacțiile la ce scrii ---------- */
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
    if (!running || !installed() || busy || paused || !e) return false;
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
      say(pick([`Te-am ajutat cu rândul ${row}! 🐶`, 'Am adăugat o linie ajutătoare. Mulțumirile le accept în oase.', `Rândul ${row} e de la mine. Cu drag.`,
        'Nu-mi mulțumi. Știu că e cea mai bună linie din program.', `Am completat rândul ${row}. Acum e cod de nota zece. La desen.`]), 'happy');
    }
    return line;
  }
  function hookEditor(cm) {   // apelat de app.js pentru fiecare editor nou
    cm.on('keydown', (cm, ev) => { enterHit = ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !cm.state.completionActive; });
    cm.on('changes', () => { if (enterHit && !busy) { enterHit = false; setTimeout(() => maybeHelp(), 0); } });
    cm.on('change', (_, ch) => {   // John comentează cum scrii: repede, șters mult, lipit
      if (busy || !installed() || !ch.origin || ch.origin === 'setValue' || ch.origin.startsWith('*')) return;
      const now = Date.now();
      lastEdit = now; editIdleSaid = false;
      if (ch.origin === '+input') { typedLog.push([now, ch.text.join('\n').length]); typedLog = typedLog.filter(([t]) => now - t < 6000); }
      if (/^(\+delete|cut)/.test(ch.origin)) { if (now - delAt > 2500) delBurst = 0; delBurst += ch.removed.join('\n').length; delAt = now; }
      if (ch.origin === 'paste' && Math.random() < 0.5) { later(() => { if (canTalk(4000)) say(pick(L.paste)); }, 1300); return; }
      if (now - lastTypeTalk < 40000 || !canTalk(6000)) return;
      if (typedLog.reduce((s, [, n]) => s + n, 0) >= 38 && Math.random() < 0.4) { lastTypeTalk = now; typedLog = []; say(pick(L.fast)); }
      else if (delBurst >= 40 && Math.random() < 0.6) { lastTypeTalk = now; delBurst = 0; say(pick(L.erase), 'happy'); }
    });
  }
  function checkIdle() {   // nu te miști de 2 minute, sau stai cu cursorul în editor fără să scrii
    if (!installed() || document.hidden || permOpen || paused) return;
    const now = Date.now();
    if (!idleSaid && now - lastAct > 120000 && now - lastSaid > 20000) { if (!free()) return; idleSaid = true; say(pick(L.idle), 'sad'); return; }
    const inEd = document.activeElement?.closest?.('#submit .CodeMirror');
    if (inEd && lastEdit && !editIdleSaid && now - lastEdit > 75000 && canTalk(15000)) { editIdleSaid = true; say(pick(L.think), '', 'john', 0); }
  }

  /* ---------- camera (reală, pornită doar de tine, analizată doar în browser) ---------- */
  const CAM_ON = ['Te văd! 👀 Arăți exact ca în poza din dosar.', 'Cameră pornită. Salut! Ai o cameră frumoasă. Adică cameră-cameră.',
    'Ooo, te văd! Acum pot să-ți spun în față că ai greșit la problema 1.', 'Ce bine e să te văd! Pentru mine. Pentru tine, nu știu.'];
  const CAM = {
    dark: ['Ai stins lumina? Te văd oricum. Am ochi de câine.', 'E întuneric. Perfect pentru copiat. Te-am prins.', 'Pe întuneric codul arată mai bine. Pentru că nu se vede.'],
    bright: ['Mă orbești! Ce ai acolo, soarele?', 'Prea multă lumină. Așa arată raiul? Nu-mi place.', 'Stai la soare? Fără mine?'],
    move: ['De ce dai din mâini? Rezolvă problema.', 'Ce dans! Fă-l și la evaluare, poate ia puncte.', 'Stai locului! Mă amețești.',
      'Te miști ca un program fără break.', 'Faci gimnastică? Fă și niște bucle for.'],
    enter: ['Cine a intrat? Salut-o din partea mea. 🐶', 'Hopa, mișcare bruscă! Ai ascuns ceva?', 'Am văzut asta. Nu știu ce a fost, dar am văzut.'],
    still: ['Ai înghețat? Clipește de două ori dacă problema te ține ostatic.', 'Nu te-ai mișcat de un minut. Ai adormit cu ochii deschiși?',
      'Stai nemișcat ca o variabilă neinițializată.', 'Ești o statuie? Pot să latru la tine?'],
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
    if (!cam || !free() || now - cam.last < 9000 || now - (cam.said[kind] || 0) < 30000) return false;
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
      say(pick(['WOOF! WOOF! WOOF!', 'HAM HAM HAM! Scuze, am văzut o veveriță.', 'WOOF! Nu era nimic. Voiam doar să te sperii.']), 'angry');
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
    lick: { t: 0, run() { overlay('john-slobber', 6500); say(pick(['Am curățat ecranul. Cu limba. 👅', 'Ecranul tău avea gust de pizza. L-am lins tot.']), 'happy'); } },
    keyboard: { t: 0, run() {
      const e = editor();
      if (e) { e.insert(pick(['fffffffffjjjjjj', 'woofwoofwoof', 'ggggggggggggggg', ';;;;;;;;;;']), undefined, true); say(pick(['Am călcat pe tastatură. Scuze. 🐾', 'Ups, m-am așezat pe tastatură. E caldă.'])); return; }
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
      say('Am făcut o poză cu tine. Arăți obosit. 📸 Glumesc, n-am cameră. Pornește-o și nu mai glumesc.');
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
      say(pick(['Am comandat pizza. Plătești tu. 🍕', 'Vine pizza! Una cu os, pentru mine. Cinci pentru mine, de fapt.']), 'happy');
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
        const x = x0 + (x1 - x0) * t + Math.cos(ang * Math.PI / 180) * side, y = y0 + (y1 - y0) * t + Math.sin(ang * Math.PI / 180) * side;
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
      say(`Am redenumit variabila „${old}” în „${neu}”. E mai descriptiv. Ctrl+Z dacă ești ingrat.`, 'happy');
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
      whenQuiet(() => {
        if (!installed() || permOpen || paused || document.hidden) return;
        runEvent();
        const t = tier();
        if (t >= 3 && Math.random() < (t >= 4 ? 0.5 : 0.35)) whenQuiet(() => { if (installed() && !permOpen && !paused && !document.hidden) runEvent(); });   // combo, după ce tace
      });
      scheduleEvent();
    }, rnd(35000, 70000) * pace());
  }

  /* ---------- vorbăria ---------- */
  function chatter() {
    const d = new Date(), h = d.getHours(), a = access(), no = stat('no');
    if (Math.random() < 0.35) { const c = codeLine(); if (c) return c; }
    const pool = [...L.chat];
    if (h >= 23 || h < 5) pool.push(...L.night, ...L.night);
    else if (h >= 6 && h < 10) pool.push(...L.morning);
    else if (h >= 12 && h < 15) pool.push(...L.noon);
    if (d.getDay() === 0 || d.getDay() === 6) pool.push(...L.weekend);
    if (no) pool.push(`Mi-ai refuzat accesul ${times(no)}. Țin minte fiecare.`);
    pool.push(a < 100 ? `Am ${a}% din dispozitivul tău. Mai vreau ${100 - a}.` : 'Am 100% din dispozitivul tău. Mă simt ca acasă.');
    if (!cam && a >= 25) pool.push('Pornește camera. Vreau să văd ce faci. Butonul cu camera, sub mine.');
    if (!tung) pool.push('Poate îl sun pe Tung. Sau poate nu. Vei afla.', 'Tung Tung Sahur te salută. De departe. Deocamdată.');
    if (a >= LOCK_AT) pool.push('Știi ce e frumos? Că nu mă mai poți dezinstala.', 'Am auzit că vrei să te lupți cu mine. Ha. Am un buștean cu bâtă de partea mea.');
    return pick(pool);
  }
  function scheduleChatter() {
    clearTimeout(T.chat);
    T.chat = setTimeout(() => {
      if (canTalk(8000)) say(chatter(), '', 'john', 0);
      scheduleChatter();
    }, rnd(45000, 85000) * pace());
  }

  /* ---------- când pagina e ascunsă (alt tab, fereastră minimizată), John tot vorbește ---------- */
  const AWAY_FIRST = ['Unde pleci? Te aud și de aici.', 'Ai schimbat fereastra? Eu tot aici sunt.', 'Ai ascuns pagina. Nu și pe mine.',
    'Te-ai dus la alt site? Sper că nu e unul cu pisici.', 'Pleci fără să-ți iei rămas-bun? Nepoliticos.'];
  const AWAY = ['Te aștept. Nu ating nimic. Ating puțin.', 'Mă plictisesc. Mă uit prin fișierele tale.', 'Încă aici. Tu?',
    'Problema nu se rezolvă singură. Am încercat. Am mâncat-o.', 'Știu că mă auzi. Văd difuzorul.', 'Am comandat ceva. Vei vedea când te întorci.',
    'Hei! HEI! Revino!', 'Dacă nu te întorci, apăs eu Allow în locul tău.', 'Am găsit o greșeală în codul tău. Nu-ți spun care până nu te întorci.',
    'Plictiseala mea crește. Și accesul meu. Coincidență.', 'Dacă te întorci acum, primești un os.', 'Pagina asta se simte singură fără tine. Și eu. Mai mult pagina.',
    'Am învățat să număr până la o sută cât ai lipsit. Am ajuns la woof.', 'Mă gândesc să-l sun pe Tung. Să te caute el.'];
  function awayTalk(line) {
    if (!installed() || !document.hidden) return;
    if (free()) {   // nu peste altcineva
      awayN++;
      enqueue({ who: 'john', prio: 0, run: () => speak(line, 'john') });
      document.title = '🐶 John: ' + line;    // app.js pune titlul înapoi când revii
      desktopNote(line);
    }
    clearTimeout(T.away);
    T.away = setTimeout(() => awayTalk(pick(AWAY)), rnd(25000, 45000) * (0.6 + pace() * 0.4));
  }
  function onVisibility() {
    if (!running || !installed() || paused) return;
    if (document.hidden) {
      awaySince = Date.now(); awayN = 0;
      clearTimeout(T.away);
      T.away = setTimeout(() => awayTalk(pick(AWAY_FIRST)), 4000);
      return;
    }
    clearTimeout(T.away);
    lastAct = Date.now(); idleSaid = false;
    if (awaySince && Date.now() - awaySince > 8000) {
      const n = awayN;
      later(() => {
        say(pick(n ? [`Te-ai întors! Cât ai lipsit, am vorbit singur ${times(n)}.`, `Unde ai fost? Am vorbit singur ${times(n)}. Vecinii se uită ciudat.`, 'Gata vacanța? Hai înapoi la cod.']
          : ['Ți-a fost dor de mine. Recunoaște.', 'Gata vacanța? Hai înapoi la cod.', 'Știam că te întorci. Toți se întorc.']), 'happy');
        if (tier() >= 1 && Math.random() < 0.6) whenQuiet(() => { if (installed() && !permOpen && !document.hidden) runEvent(); });
      }, 700);
    }
    awaySince = 0;
    if (permPending) { permPending = false; setTimeout(() => whenQuiet(askPerm), 1800); }
  }

  /* ---------- comentarii la navigare ---------- */
  function comment() {
    const h = location.hash || '#/';
    if (h.startsWith('#/detalii-evaluare/')) {
      const sc = document.querySelector('.ring text')?.textContent;
      if (sc === '100') return pick(['100?! Sigur ai copiat. Eu n-am zis nimic. 🐶', 'O sută de puncte! Hai să sărbătorim. Eu mănânc, tu plătești.', 'Perfect? Suspect. Foarte suspect.']);
      if (sc === '0' || sc === 'CE') return pick(['Woof. Nici eu nu compilez dimineața.', 'Zero. Rotund. Ca mingea mea.', 'Nu-i nimic. Nici eu n-am trecut de primul test din viață: să nu mănânc pantofi.']);
      if (sc) return pick([`${sc}? Eu îți dădeam ${Math.max(0, sc - 6)}.`, `${sc} puncte. Aproape bine. Adică rău.`, `Ai luat ${sc}. Tung zice că merita mai puțin.`]);
    }
    if (h.startsWith('#/probleme/')) return pick(['Problema asta? Am văzut câini rezolvând-o. Câini deștepți.', 'Citește enunțul. Eu l-am mâncat deja.',
      'Dacă vrei ajutor, apasă Enter în editor. 🐶', 'Dosarul ăsta miroase a timp limită depășit.', 'Ai citit restricțiile? Eu le-am mâncat pe cele importante.']);
    if (h.startsWith('#/probleme') || h.startsWith('#/probleme-categorii')) return pick(['Atâtea probleme! Și tu ai doar una: eu.', 'Alege una ușoară. Nu există, dar alege.', 'Eu le-am rezolvat pe toate. În vis.']);
    if (h.startsWith('#/problema-zilei')) return 'Problema zilei? Eu am o problemă pe zi: tu.';
    if (h.startsWith('#/evaluari')) return pick(['Istoricul tău de evaluări. Un film de groază.', 'Atâtea încercări. Admir perseverența. Nu și rezultatele.']);
    if (h.startsWith('#/clasament')) return pick(['Eu sunt pe locul 0. Nu apar, sunt prea sus.', 'Clasamentul e ca la câini: cine latră mai tare e primul.']);
    if (h.startsWith('#/pluginuri')) return pick(['Mă cauți? Sunt chiar aici.', 'Ai venit să mă dezinstalezi? Ha.', 'Aici poți să-mi schimbi vocea. Dar nu și caracterul.']);
    if (h.startsWith('#/sala-rusinii')) return pick(['Ce frumos. Și eu am o sală, dar e cu oase.', 'Văd că ai și tu un loc rezervat aici.']);
    if (h.startsWith('#/profil/')) return pick(['Profilul tău! Pot să-ți schimb poza? Am una cu mine.', 'Ce profil interesant. L-aș mirosi.']);
    if (h.startsWith('#/despre')) return 'Pagina „Despre”. Despre mine nu scrie nimic. Nedrept.';
    return pick(['Ce facem azi? Eu zic să ne uităm la mine.', 'Woof.', 'Hai să rezolvăm ceva. Adică tu. Eu mă uit.', 'Ochiul ăla de pe pagină e vărul meu.']);
  }

  /* ---------- instalare / sesiune / dezinstalare ----------
     Totul ține de cont: la intrare, la ieșire sau la schimbarea contului, John se oprește și pornește din nou doar dacă e
     instalat pe contul nou (Pluginuri.onAccount). Poziția ferestrei apelului rămâne în browser. */
  function startSession(greet) {
    running = true; paused = false;
    showPip(greet);
    schedulePerm();
    scheduleEvent();
    scheduleChatter();
    scheduleTung();
    clearInterval(T.idle);
    T.idle = setInterval(checkIdle, 15000);
    Neural.auto();
  }
  function resume() {   // după luptă sau după scanare, John își reia obiceiurile
    paused = false;
    if (permPending && running && !document.hidden) { permPending = false; schedulePerm(5000); }
    T.tungTry = setTimeout(tryTung, 8000);   // dacă voia să-l sune pe Tung înainte de luptă, încă vrea
  }
  function install() {
    Pluginuri.set('john', 'on', true);
    setStat('access', 0);
    setStat('no', 0);
    callStart = 0;
    running = true;
    Neural.auto();   // vocea neurală vine în fundal, cât sună telefonul
    ring(() => startSession('Salut! Sunt John. De acum suntem prieteni. Pentru totdeauna. 🐶'));
  }
  function teardown() {   // oprește John pe pagina asta, fără să-i atingă starea de pe cont
    running = false; paused = false;
    camOff(true);
    tung = null;
    dropLines(() => true); stage.length = 0; scenes.clear(); current = null; tungWish = tungWaiting = false;
    Object.values(T).forEach(t => { clearTimeout(t); clearInterval(t); });
    Object.keys(T).forEach(k => delete T[k]);
    timers.forEach(clearTimeout); timers.clear();
    [...undo].forEach(fn => fn());
    ['johnPip', 'johnRing', 'johnNotes'].forEach(id => $(id)?.remove());
    document.querySelectorAll('.john-perm, .john-fx, .jx-flyer').forEach(el => el.remove());
    if (permOpen) lock(false);
    permOpen = false; permPending = false; callStart = 0;
    hush();
  }
  function uninstall() {
    teardown();
    Pluginuri.clear('john');
    localStorage.removeItem(K.pos);
  }
  function boot() {
    if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.addEventListener?.('voiceschanged', loadVoices); }
    const active = () => { lastAct = Date.now(); idleSaid = false; };
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, active, { passive: true, capture: true }));
    document.addEventListener('keydown', e => {
      if (e.target.id === 'code' && e.key === 'Enter' && !e.ctrlKey && !e.metaKey) enterHit = true;
      if (!(e.ctrlKey || e.metaKey) || e.altKey || !running || !installed() || Date.now() - lastKeyTalk < 30000) return;
      const k = e.key.toLowerCase();
      if ((k === 'c' || k === 'a') && Math.random() < 0.35 && canTalk(5000)) { lastKeyTalk = Date.now(); later(() => say(pick(k === 'c' ? L.copy : L.selectAll)), 400); }
    }, true);
    document.addEventListener('input', e => { if (e.target.id === 'code' && !busy && enterHit) { enterHit = false; maybeHelp(); } }, true);
    document.addEventListener('visibilitychange', onVisibility);
    addEventListener('pagehide', () => camOff(true));
    addEventListener('hashchange', () => {
      if (!running || !installed() || permOpen || paused || Math.random() > 0.45) return;
      setTimeout(() => { if (canTalk(0)) say(comment(), '', 'john', 0); }, 1400);
    });
    let was = Neural.state(), since = 0;
    Neural.on(() => {   // a venit vocea Mihai: John se laudă, dar doar după o descărcare adevărată (nu din cache)
      const s = Neural.state();
      if (s === 'loading' && was !== 'loading') since = Date.now();
      if (s === 'ready' && was === 'loading' && Date.now() - since > 5000 && running && installed() && pickVoice('john') === 'neural')
        later(() => { if (canTalk(3000)) say('Ai auzit? Am voce nouă. Neurală. Acum te cert mult mai convingător.', 'happy'); }, 1500);
      was = s;
    });
    Pluginuri.onAccount(() => {   // alt cont, alt John (sau niciunul)
      teardown();
      if (installed()) startSession(pick(L.greet));
    });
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
    ['copiatorul_suprem', 2, 'Am apăsat Allow de 40 de ori. Acum mă sună un buștean cu bâtă. În fiecare minut.'],
    ['anonim (nu vrei să știi)', 1, 'Nu pot să-l dezinstalez. Butonul are lacăt. Mă privește.'],
    ['del_cel_viteaz', 4, 'L-am bătut în lupta finală. Din a unsprezecea încercare. Tung m-a lovit de zece ori cu același buștean.'],
    ['antivirus_fan', 2, 'Trei curățări profunde. Trei eșecuri. John s-a mutat în BIOS și și-a făcut și grădină.'],
  ];
  const LOCKED_LINES = [`Nu. Am peste ${LOCK_AT}% din dispozitivul tău. Eu decid acum.`, 'Dezinstalare? Nu cunosc cuvântul ăsta.', 'Butonul ăla e decorativ. Ca refuzurile tale.',
    'Încearcă din nou peste o sută de ani. Tot nu.', 'Vrei să scapi de mine? Învinge-mă. Spoiler: nu.'];
  const LOSE_PENALTY = 2, SCAN_PENALTY = 3, SCAN_COOL = 120000;
  const scanChance = () => 0.25 + (100 - access()) / 100 * 0.5;   // 30% la 90% acces, 25% la 100%
  const scanWait = () => Math.max(0, stat('scanAt') + SCAN_COOL - Date.now());
  const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const VTEST_TUNG = ['Tung tung tung. Așa sună vocea mea. Grav. Ca o bâtă.', 'Test. Tung. Test. Dacă mă auzi, scrie codul.', 'Sunt Tung Tung Sahur. Vorbesc doar românește. Și cu bâta.'];
  const voicePanel = (who, name) => `<div class="col-md-6"><div class="jv-panel">
      <div class="d-flex align-items-center gap-2 mb-2"><span class="jv-ava ${who}">${who === 'tung' ? tungSvg() : dogSvg()}</span><b>${name}</b></div>
      <label class="form-label small mb-1" for="jv-${who}">Voce</label><select class="form-select form-select-sm mb-2" id="jv-${who}"></select>
      <div class="row g-2">
        <div class="col-6"><label class="form-label small mb-1" for="jp-${who}">Ton: <b id="jpv-${who}"></b></label><input type="range" class="form-range" id="jp-${who}" min="0.3" max="2" step="0.05"></div>
        <div class="col-6"><label class="form-label small mb-1" for="jr-${who}">Viteză: <b id="jrv-${who}"></b></label><input type="range" class="form-range" id="jr-${who}" min="0.6" max="1.5" step="0.05"></div></div>
      <div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-secondary btn-sm" data-vtest="${who}"><i class="bi bi-play-fill"></i> Ascultă-l</button>
        <button class="btn btn-link btn-sm" data-vreset="${who}">Valorile implicite</button></div></div></div>`;
  const voiceBox = () => `<div class="john-voicebox mt-3">
      <div class="d-flex align-items-center gap-2 mb-2 flex-wrap"><i class="bi bi-soundwave accent"></i><b>Vocile</b><span class="small text-body-secondary">doar românești, salvate pe contul tău</span></div>
      <div class="jv-neural small mb-3" id="jvneural"></div>
      <div class="row g-3">${voicePanel('john', 'John')}${voicePanel('tung', 'Tung Tung Sahur')}</div>
      <div class="small text-body-secondary mt-2" id="jvhint"></div></div>`;
  function bindVoiceBox() {
    if (!$('jv-john')) return;
    const fill = who => {   // lista se reface doar când se schimbă vocile; în rest se actualizează doar textele
      const sel = $('jv-' + who), want = chosenVoice(who), ro = roVoices(), s = Neural.state();
      const nl = 'Mihai · neurală, orice browser' + (s === 'ready' ? ' ⭐' : s === 'loading' ? ` · se descarcă ${Math.round(Neural.progress() * 100)}%` : ' · nedescărcată');
      const auto = `Automat (acum: ${voiceLabel(pickVoice(who))})`;
      const sig = [Neural.supported(), want, ...ro.map(v => v.name)].join('|');
      if (sel.dataset.sig !== sig) {
        sel.dataset.sig = sig;
        let h = `<option value="">${esc(auto)}</option>`;
        if (Neural.supported()) h += `<option value="neural">${esc(nl)}</option>`;
        h += ro.length ? `<optgroup label="Vocile românești ale browserului">${ro.map(v => `<option value="${esc(v.name)}">${esc(shortName(v))}</option>`).join('')}</optgroup>`
          : '<option disabled>Browserul nu are voci românești</option>';
        if (want && want !== 'neural' && !ro.some(v => v.name === want)) h += `<option value="${esc(want)}">${esc(want)} (lipsește din acest browser)</option>`;
        sel.innerHTML = h;
        sel.value = want;
      } else {
        sel.options[0].textContent = auto;
        const n = sel.querySelector('option[value="neural"]');
        if (n) n.textContent = nl;
      }
    };
    const status = () => {
      const el = $('jvneural'), s = Neural.state(), pc = Math.round(Neural.progress() * 100);
      el.innerHTML = !Neural.supported() ? '<i class="bi bi-x-circle"></i> Browserul tău nu poate rula vocea neurală Mihai.'
        : s === 'ready' ? '<i class="bi bi-check-circle-fill text-success"></i> Vocea neurală <b>Mihai</b> e gata. Sună la fel în orice browser și rămâne descărcată.'
        : s === 'loading' ? `<div class="d-flex justify-content-between gap-2"><span><i class="bi bi-cloud-download"></i> Se descarcă vocea neurală <b>Mihai</b>... (o singură dată)</span><b>${pc}%</b></div>
            <div class="progress mt-1" style="height:6px"><div class="progress-bar" style="width:${pc}%"></div></div>`
        : s === 'error' ? `<i class="bi bi-exclamation-triangle text-warning"></i> Vocea neurală n-a pornit (${esc(Neural.error())}). <button class="btn btn-link btn-sm p-0 align-baseline" data-nload>Încearcă din nou</button>`
        : '<i class="bi bi-stars accent"></i> Vocea neurală <b>Mihai</b> (română, sună natural în orice browser) nu e descărcată. <button class="btn btn-outline-secondary btn-sm py-0 ms-1" data-nload>Descarcă (~90 MB)</button>';
    };
    const hint = () => {
      const ro = roVoices(), edge = /Edg\//.test(navigator.userAgent), natural = ro.some(v => /natural/i.test(v.name));
      $('jvhint').innerHTML = !ro.length ? `Browserul tău nu are voci românești, iar vocile în alte limbi nu le folosim. ${Neural.ready() ? 'John și Tung vorbesc cu Mihai.' : 'Până vine Mihai, John și Tung doar mișcă din gură.'}
          Pe Windows poți adăuga o voce: <b>Setări → Oră și limbă → Vorbire → Adaugă voci → Română</b>.`
        : natural ? 'Vocile „Natural” din Edge sunt cele mai omenești voci ale browserului; Mihai e cea mai bună în rest.'
        : edge ? 'Vocile browserului sunt cele instalate în Windows. Mihai sună mult mai natural.'
        : 'În <b>Microsoft Edge</b> ai și vocile românești „Natural” (Alina și Emil), pe care John le alege singur.';
    };
    let off = () => {};
    const all = () => { if (!$('jv-john')) { off(); return; } fill('john'); fill('tung'); status(); hint(); };
    off = Neural.on(all);
    loadVoices(); all();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', () => { if ($('jv-john')) all(); }, { once: true });
    const test = who => {
      if (!voiceOn()) { toast('Vocea e oprită. Pornește „Vocile și sunetele” de mai sus.'); return; }
      if (who === 'tung') tungSay(pick(VTEST_TUNG)); else say(pick(L.voiceTest), 'happy');
    };
    for (const who of ['john', 'tung']) {
      const sel = $('jv-' + who), p = $('jp-' + who), r = $('jr-' + who);
      const show = () => { $('jpv-' + who).textContent = (+p.value).toFixed(2); $('jrv-' + who).textContent = (+r.value).toFixed(2) + '×'; };
      const vals = () => { p.value = userPitch(who); r.value = userRate(who); show(); };
      vals();
      sel.onchange = () => {
        Pluginuri.set('john', VKEY[who][0], sel.value || null);
        if (sel.value === 'neural' && !Neural.ready()) { Neural.load(); toast('Se descarcă vocea Mihai. Până vine, vorbește vocea browserului.'); }
        all(); test(who);
      };
      p.oninput = r.oninput = show;
      p.onchange = () => { Pluginuri.set('john', VKEY[who][1], +p.value); test(who); };
      r.onchange = () => { Pluginuri.set('john', VKEY[who][2], +r.value); test(who); };
      app.querySelector(`[data-vtest="${who}"]`).onclick = () => test(who);
      app.querySelector(`[data-vreset="${who}"]`).onclick = () => { VKEY[who].forEach(k => Pluginuri.set('john', k, null)); vals(); all(); test(who); };
    }
    $('jvneural').onclick = e => { if (e.target.closest('[data-nload]')) Neural.load(); };
  }
  const escapeBox = a => {
    const wait = scanWait();
    return `<div class="john-escape mt-3" id="jescape">
      <div class="small text-danger mb-2"><i class="bi bi-lock-fill"></i> John are ${a}% din dispozitivul tău. Peste ${LOCK_AT}%, butonul de dezinstalare nu mai merge. Au rămas două uși:</div>
      <div class="row g-2">
        <div class="col-md-6"><div class="je-door boss h-100"><div class="je-h"><i class="bi bi-joystick"></i> Lupta finală</div>
          <p class="small mb-2">Învinge-l pe John (la jumătate vine și Tung, cu bâta). Dacă câștigi, John e dezinstalat <b>sigur</b>. Dacă pierzi, mai ia ${LOSE_PENALTY}% acces.</p>
          <button class="btn btn-danger btn-sm" id="jboss"><i class="bi bi-lightning-charge-fill"></i> Luptă cu John</button></div></div>
        <div class="col-md-6"><div class="je-door av h-100"><div class="je-h"><i class="bi bi-shield-shaded"></i> Curățare profundă</div>
          <p class="small mb-2"><b>Exorcistul Antivirus 6.66</b> scanează tot, cam 40 de secunde. Șansa de reușită: <b>${Math.round(scanChance() * 100)}%</b>.
            Dacă eșuează, John se ascunde mai adânc (+${SCAN_PENALTY}% acces), iar scanerul se răcește ${SCAN_COOL / 60000} minute.</p>
          <button class="btn btn-outline-secondary btn-sm" id="jscan" ${wait ? 'disabled' : ''}><i class="bi bi-virus"></i> <span>${wait ? `Scanerul se răcește (${mmss(wait)})` : 'Pornește curățarea'}</span></button></div></div>
      </div></div>`;
  };
  async function pagePlugins() {
    setTitle('Pluginuri');
    await Pluginuri.ready();
    if (!/^#\/pluginuri\/?$/.test(location.hash || '')) return;   // între timp ai plecat de pe pagină
    const acct = Pluginuri.account(), on = installed(), a = access(), locked = a >= LOCK_AT;
    app.innerHTML = `<div class="container my-4">
      <div class="ev-kicker">Infern</div>
      <h1 class="ev-title">Magazinul de pluginuri</h1>
      <p class="text-body-secondary">Extensii verificate de Comisia Infernală. Adică neverificate. Pluginurile țin de cont: le găsești oriunde intri cu numele tău.</p>
      <div class="card ev-card ev-feature mb-4"><div class="card-body d-flex gap-4 flex-wrap">
        <div class="plug-icon john">${dogSvg()}</div>
        <div class="flex-grow-1" style="min-width:260px">
          <div class="d-flex align-items-center gap-2 flex-wrap"><h2 class="h4 m-0 fw-bold">Talking John Dog</h2>
            <span class="badge text-bg-warning">Recomandat de Lucifer</span></div>
          <div class="small text-body-secondary mb-2">John Dog Industries SRL · <i class="bi bi-star-fill text-warning"></i> 1,2 (66.666 recenzii) · 4,6 mil. descărcări · 66,6 MB</div>
          <p>Un câine vorbitor care te ajută la programare. Te sună video cât timp lucrezi, îți completează codul cu linii ajutătoare și îți cere, politicos, acces complet la dispozitiv. O dată pe minut.</p>
          <div class="small mb-3"><b>Permisiuni cerute:</b> ${['cameră', 'microfon', 'tastatură', 'temele tale', 'sufletul tău', 'tot restul'].map(x => `<span class="badge cat">${x}</span>`).join(' ')}</div>
          ${on ? `<div class="d-flex gap-2 flex-wrap align-items-center"><span class="badge text-bg-success"><i class="bi bi-check2"></i> Instalat</span>
              <span class="small">Pe contul <b>${esc(acct)}</b> · Acces acordat: <b>${a}%</b> · Refuzuri: <b>${stat('no')}</b></span></div>
            <div class="jm-lbl jm-top mt-2"><span style="left:${LOCK_AT}%">🔒 ${LOCK_AT}%</span></div>
            <div class="john-meter" role="progressbar" aria-label="Acces acordat" aria-valuenow="${a}" aria-valuemin="0" aria-valuemax="100">
              <div class="jm-fill" style="width:${a}%"></div>${[25, 50, 75].map(m => `<span class="jm-mark" style="left:${m}%"></span>`).join('')}<span class="jm-lock" style="left:${LOCK_AT}%"></span></div>
            <div class="jm-lbl"><span style="left:25%">😈</span><span style="left:50%">😈😈</span><span style="left:75%">😈😈😈</span><span style="left:100%">💀</span></div>
            <div class="small text-body-secondary">Fiecare „Allow” îi dă mai mult acces: evenimentele devin mai dese și mai rele, iar John îl sună tot mai des pe prietenul lui, Tung Tung Sahur. Peste ${LOCK_AT}%, nu mai poate fi dezinstalat normal: doar învins în luptă sau, cu noroc, curățat cu antivirus.</div>
            <div class="form-check form-switch mt-3"><input class="form-check-input" type="checkbox" role="switch" id="jvoice" ${voiceOn() ? 'checked' : ''}>
              <label class="form-check-label" for="jvoice">Vocile și sunetele lui John și Tung</label></div>
            <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="jnotif" ${Pluginuri.get('john', 'notif') === true && window.Notification?.permission === 'granted' ? 'checked' : ''}>
              <label class="form-check-label" for="jnotif">Notificări pe desktop (te strigă și când pagina e ascunsă)</label></div>
            ${voiceBox()}
            <div class="d-flex gap-2 mt-3 flex-wrap"><button class="btn btn-outline-secondary btn-sm" id="jcall"><i class="bi bi-telephone"></i> Sună-l pe John</button>
              <button class="btn btn-outline-secondary btn-sm" id="jcam">${cam ? '<i class="bi bi-camera-video-off"></i> Oprește camera' : '<i class="bi bi-camera-video"></i> Pornește camera'}</button>
              <button class="btn btn-outline-primary btn-sm ${locked ? 'jlocked' : ''}" id="juninst">${locked ? '<i class="bi bi-lock-fill"></i>' : '<i class="bi bi-trash"></i>'} Dezinstalează</button></div>
            ${locked ? escapeBox(a) : ''}
            <div class="small text-body-secondary mt-2"><i class="bi bi-shield-check"></i> Camera e reală, dar imaginea rămâne în browserul tău: nu se trimite și nu se salvează nicăieri.</div>`
          : `${acct ? '' : '<div class="small text-body-secondary mb-2"><i class="bi bi-person-lock"></i> Pluginurile țin de cont: semnează pactul ca să-l instalezi. John te va găsi apoi din orice browser.</div>'}
            <button class="btn btn-primary" id="jdl"><i class="bi bi-download"></i> Descarcă</button>
            <div class="progress mt-3 d-none" id="jbarw" style="height:10px"><div class="progress-bar" id="jbar" style="width:0"></div></div>
            <div class="small text-body-secondary mt-1" id="jlbl"></div>`}
        </div></div></div>
      ${on ? `<h2 class="ev-section mb-3">Prietenul lui John</h2>
        <div class="card ev-card mb-4 tung-card"><div class="card-body d-flex gap-3 align-items-center flex-wrap">
          <div class="tung-avatar tung">${tungSvg()}</div>
          <div class="flex-grow-1" style="min-width:220px"><b>Tung Tung Sahur</b> <span class="badge text-bg-secondary">nu e un plugin</span>
            <p class="small text-body-secondary mb-1">Un buștean cu bâtă. Apare în apelul video doar când îl sună John: oricând, dar cu cât John are mai mult acces, cu atât îl sună mai des. Tu nu-l poți suna.</p>
            <div class="small">Șansa să fie sunat în următorul minut: <b>${Math.round((0.07 + a / 100 * 0.5) * 100)}%</b>${tung ? ' · <span class="text-success">acum e în apel</span>' : ''}</div></div>
          <button class="btn btn-outline-secondary btn-sm" id="jtung"><i class="bi bi-telephone-plus"></i> Sună-l pe Tung</button></div></div>` : ''}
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
      Pluginuri.set('john', 'voice', e.target.checked);
      if (!e.target.checked) { ++speakTok; stopVoice(); } else Neural.auto();
      say(e.target.checked ? 'Mă auzi? Perfect!' : 'Bine. Tac. Nu tac.', e.target.checked ? 'happy' : 'sad');
    };
    $('jnotif').onchange = async e => {
      if (!e.target.checked) { Pluginuri.set('john', 'notif', null); say('Bine, nu te mai strig pe desktop. Doar aici. Tare.'); return; }
      if (!('Notification' in window)) { e.target.checked = false; toast('Browserul tău nu știe ce sunt notificările. Norocosule.'); return; }
      const p = await Notification.requestPermission();
      if (p === 'granted') { Pluginuri.set('john', 'notif', true); desktopNote('Acum te pot striga și când nu ești pe pagină. 🐶'); say('Gata! Acum te strig și de pe desktop.', 'happy'); }
      else { e.target.checked = false; Pluginuri.set('john', 'notif', null); toast('Browserul a zis nu. John a zis da. Browserul a câștigat. Deocamdată.'); }
    };
    bindVoiceBox();
    $('jcall').onclick = () => { if (pipVisible()) say('Sunt chiar aici. 🐶'); else { clearTimeout(T.callback); ring(() => showPip('M-ai sunat! Știam eu că mă iubești.')); } };
    $('jcam').onclick = () => { if (cam) camOff(); else camOn(); };
    $('jtung').onclick = () => {   // tu nu-l poți suna; doar John
      toast('Apel refuzat: numai Talking John Dog îl poate suna pe Tung Tung Sahur.');
      say(pick(['Doar eu îl pot suna pe Tung. Îl sun când vreau eu.', 'Tu? Să-l suni pe Tung? Nu ai bâtă destul de mare.', 'Numărul lui Tung e secret. Îl știu doar eu și bâta.']), 'angry');
    };
    $('juninst').onclick = () => {
      if (access() < LOCK_AT) { uninstallDialog(); return; }
      const b = $('juninst');
      b.classList.remove('jshake'); void b.offsetWidth; b.classList.add('jshake');
      toast(`Dezinstalare blocată: Talking John Dog are ${access()}% acces. Încearcă lupta sau antivirusul.`);
      say(pick(LOCKED_LINES), 'angry');
      $('jescape')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
    };
    if (locked) {
      $('jboss').onclick = () => bossFight();
      $('jscan').onclick = () => deepClean();
      const tick = setInterval(() => {   // numărătoarea răcirii scanerului
        const b = $('jscan');
        if (!b) { clearInterval(tick); return; }
        const w = scanWait();
        b.disabled = !!w;
        b.querySelector('span').textContent = w ? `Scanerul se răcește (${mmss(w)})` : 'Pornește curățarea';
        if (!w) clearInterval(tick);
      }, 1000);
    }
  }
  async function download() {
    if (!Pluginuri.account()) {   // fără cont nu se instalează nimic
      loginModal(async () => { await Pluginuri.ready(); await route(); if (!installed()) $('jdl')?.click(); });
      return;
    }
    if (!Pluginuri.usable()) { toast('Nu pot ajunge la contul tău acum. John așteaptă la ușă. Mai încearcă.'); return; }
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
    show(100, 'Se instalează pe contul tău... (nu închide pagina, John nu suportă abandonul)');
    await sleep(1300);
    if (!Pluginuri.usable()) { toast('Contul tău a dispărut în timpul instalării. John e confuz.'); route(); return; }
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
        say(pick(['Nu... 🥺', 'Chiar vrei asta? După tot ce am trăit împreună?']), 'sad');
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

  /* ---------- peste 90%: lupta finală (sigur) și curățarea cu antivirus (cu noroc) ---------- */
  function bossFight() {
    if (paused || typeof JohnBoss === 'undefined' || JohnBoss.active()) return;
    paused = true;
    hush(); hideBubbles();
    JohnBoss.start({
      dogSvg, tungSvg,
      voice: (text, who, mood) => speak(text, who, mood),
      onEnd: (result, again, line) => {
        if (result === 'win') {
          uninstall();
          toast('Talking John Dog a fost învins și dezinstalat. Pe bune de data asta.', 6000);
          route();
          return;
        }
        resume();
        if (result === 'lose') setStat('access', Math.min(100, access() + LOSE_PENALTY));
        if (again) { setTimeout(bossFight, 60); return; }
        if ((location.hash || '').startsWith('#/pluginuri')) route();
        later(() => say(line || pick(['Revanșa e oricând. Eu nu obosesc. Tu da.', 'Mai vii? Te aștept. Cu Tung.', 'Data viitoare aduc și eu un punct și virgulă.']), 'happy'), 700);
      },
    });
  }
  const AV_PATHS = ['C:\\Users\\tu\\AppData\\Roaming\\JohnDog\\os.dll', 'C:\\Windows\\System32\\drivers\\woof.sys', '~/.config/john/tung_tung.ini',
    'C:\\Program Files\\Infern\\pact.exe', 'cache\\biscuiti\\john_te_vede.json', 'Documente\\teme\\tema_nefacuta.cpp', 'HKCU\\Software\\JohnDog\\Acces',
    '/dev/laba', 'C:\\$Recycle.Bin\\os_vechi.tmp', 'BIOS\\coada.rom', 'memorie 0x6660FF0 (John doarme aici)', 'Imagini\\poze_cu_john (4.211).jpg',
    'drivers\\mestecat\\router.sys', 'cookies\\evilpbinfo\\pact.txt', 'Descărcări\\talking_john_dog_setup (66).exe', 'Pornire\\john_te_suna.lnk'];
  const AV_THREATS = ['Trojan.JohnDog.Allow', 'Woof.Persistent.Gen', 'PUP.TalkingDog.Toolbar', 'Backdoor.Os.Ascuns', 'Riskware.Tung.Bata', 'Adware.Biscuiti',
    'Rootkit.Coada.BIOS', 'Worm.Lins.Ecran', 'Spyware.Nas.Umed'];
  const AV_FAIL = ['John s-a mutat în BIOS și a schimbat yala.', 'John s-a ascuns în coșul de gunoi și a tras capacul.', 'John a redenumit antivirusul în „john.exe”. Antivirusul s-a șters singur.',
    'Tung a lovit scanerul cu bâta. Tung.', 'Scanerul l-a găsit, dar John l-a lins. Scanerul s-a înmuiat.', 'John s-a dat drept driver de imprimantă. Nimeni nu se atinge de driverele de imprimantă.'];
  async function deepClean() {
    if (paused || scanWait() || !installed()) return;
    const chance = scanChance(), win = Math.random() < chance;
    paused = true;
    hush();
    const m = modal(`<div class="modal-header"><h5 class="modal-title"><i class="bi bi-shield-shaded text-danger"></i> Exorcistul Antivirus 6.66</h5></div>
      <div class="modal-body">
        <div class="d-flex gap-3 align-items-center"><div class="jav-shield" id="javIcon"><i class="bi bi-shield-fill-exclamation"></i></div>
          <div class="flex-grow-1"><b id="javPhase">Se pregătește curățarea profundă...</b>
            <div class="small text-body-secondary">Șansa de reușită: ${Math.round(chance * 100)}%. Ține fereastra deschisă.</div></div></div>
        <div class="progress mt-3" style="height:12px"><div class="progress-bar progress-bar-striped progress-bar-animated bg-danger" id="javBar" style="width:0"></div></div>
        <div class="d-flex justify-content-between small mt-1 text-body-secondary"><span id="javFiles">0 fișiere scanate</span><span id="javFound">0 amenințări</span></div>
        <div class="jav-log" id="javLog" aria-live="polite"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-secondary" id="javStop">Oprește</button></div>`, { static: true });
    const q = s => m.el.querySelector(s);
    let stop = false, done = false, files = 0, found = 0, result = '';
    const log = (t, cls = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = t; const l = q('#javLog'); l.prepend(d); while (l.children.length > 40) l.lastChild.remove(); };
    const johnLine = (t, mood) => { log('🐶 John: ' + t, 'jav-john'); say(t, mood); };
    const bar = v => { q('#javBar').style.width = clamp(v, 0, 100) + '%'; };
    q('#javStop').onclick = () => { stop = true; m.close(); };
    m.el.addEventListener('hidden.bs.modal', () => {
      stop = true;
      if (done) return;
      done = true;
      if (result === 'win') { uninstall(); toast('Exorcistul Antivirus a șters Talking John Dog. Nu-ți vine să crezi, dar așa e.', 6000); route(); return; }
      resume();
      if (result === 'fail') { if ((location.hash || '').startsWith('#/pluginuri')) route(); return; }   // bara de acces și răcirea, actualizate
      later(() => say(pick(['Ai oprit scanarea? Înțelept. Mă gâdila.', 'Știam că n-ai curaj să mergi până la capăt.']), 'happy'), 500);
    });
    const step = async (from, to, ms, phase, every = 420) => {   // umple bara de la from la to în ms, cu fișiere în jurnal
      q('#javPhase').textContent = phase;
      const t0 = Date.now();
      while (!stop && Date.now() - t0 < ms) {
        await sleep(every * rnd(0.6, 1.4));
        if (stop) return false;
        bar(from + (to - from) * Math.min(1, (Date.now() - t0) / ms));
        files += rndi(40, 380);
        q('#javFiles').textContent = `${files.toLocaleString('ro-RO')} fișiere scanate`;
        if (Math.random() < 0.28) { found++; q('#javFound').textContent = `${found} ${found === 1 ? 'amenințare' : 'amenințări'}`; log(`⚠ ${pick(AV_THREATS)} · ${pick(AV_PATHS)}`, 'jav-bad'); }
        else log(pick(AV_PATHS));
      }
      return !stop;
    };
    log('Baza de semnături: 4.211 variante de John Dog, 1 Tung Tung Sahur, 0 speranțe.');
    if (!await step(0, 8, 3000, 'Se actualizează semnăturile...', 700)) return;
    johnLine(pick(['Ce faci? Mă gâdilă.', 'Un antivirus? Pe mine? Am mâncat trei.', 'Scanează tu. Eu mă mut.']), 'angry');
    if (!await step(8, 30, 7000, 'Se scanează memoria...')) return;
    if (!await step(30, 52, 6000, 'Se scanează discul...')) return;
    log('⚠ Procesul john.exe a mușcat scanerul. Se reia o parte din scanare.', 'jav-bad');
    johnLine(pick(['Ham! Ți-am mâncat jumătate din scanare.', 'Ups. Am călcat pe cablu. Intenționat.']), 'happy');
    bar(37);
    if (!await step(37, 66, 7000, 'Se scanează discul (din nou)...')) return;
    if (!await step(66, 86, 6500, 'Se scanează registrul și BIOS-ul...')) return;
    johnLine(pick(['Stai! Hai să negociem!', 'Nu mă pune în carantină, acolo nu e wifi!', 'Tung! TUNG! Vino repede!']), 'sad');
    if (!await step(86, 99, 6500, 'Se pune John în carantină...')) return;
    q('#javPhase').textContent = 'John se ține de cablu cu dinții...';
    await sleep(2600);
    if (stop) return;
    q('#javStop').remove();
    const icon = q('#javIcon'), b = q('#javBar');
    b.classList.remove('progress-bar-animated', 'progress-bar-striped', 'bg-danger');
    result = win ? 'win' : 'fail';
    if (win) {
      bar(100);
      b.classList.add('bg-success');
      icon.innerHTML = '<i class="bi bi-shield-fill-check"></i>'; icon.classList.add('ok');
      q('#javPhase').textContent = 'Amenințare eliminată: Talking John Dog.';
      log('✔ Talking John Dog a fost mutat în carantină. Apoi șters. Apoi și carantina.', 'jav-ok');
      say(pick(['Nu... nu... mi-ai șters biscuiții...', 'Asta... chiar a mers? Nu trebuia să meargă.']), 'sad');
      q('.modal-footer').innerHTML = '<button class="btn btn-success" data-bs-dismiss="modal">Gata, sunt liber</button>';
    } else {
      bar(99);
      b.classList.add('bg-secondary');
      icon.innerHTML = '<i class="bi bi-shield-fill-x"></i>'; icon.classList.add('bad');
      const why = pick(AV_FAIL);
      q('#javPhase').textContent = 'Curățare eșuată. ' + why;
      log(`✖ ${why} John mai ia ${SCAN_PENALTY}% acces.`, 'jav-bad');
      setStat('access', Math.min(100, access() + SCAN_PENALTY));
      setStat('scanAt', Date.now());
      say(pick(['Ha! Am supraviețuit. Ca gândacii. Doar că mai drăguț.', 'Antivirusul tău e acum fanul meu.', 'Mai încearcă peste două minute. Mă antrenez între timp.']), 'happy');
      q('.modal-footer').innerHTML = '<button class="btn btn-secondary" data-bs-dismiss="modal">Închide</button>';
    }
  }

  document.addEventListener('DOMContentLoaded', boot);
  return {
    installed, install, uninstall, say, ask: () => whenQuiet(askPerm), event: runEvent, page: pagePlugins, editor: hookEditor,
    help: () => maybeHelp(true), camOn, camOff, pet, fight: bossFight, scan: deepClean,
    voice: { state: () => Neural.state(), load: () => Neural.load(), pick: who => voiceLabel(pickVoice(who || 'john')), audio: () => Neural.audio()?.state || 'fără WebAudio' },
    tung: act => (act && tung?.state === 'in' ? tungAct(tung, act) : callTung()),   // din consolă: John.tung() îl sună, John.tung('bonk') îl pune să lovească
    tungLeave: () => tungLeave(),
    events: Object.keys(EVENTS),
  };
})();
