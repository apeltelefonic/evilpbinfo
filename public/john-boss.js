'use strict';
/* Lupta finală cu Talking John Dog: calea sigură de a scăpa de el după ce are peste 90% acces.
   Tu ești tasta DEL și tragi singur cu „;”. John aruncă butoane „Allow”, cercuri de lătrat și oase; la jumătate îl sună pe
   Tung Tung Sahur, care aruncă bușteni și trimite unde „TUNG” (treci prin gaură). Sub 20%, John se înfurie și lovește cu laba
   (fugi din coloanele roșii). Câștigi → John e dezinstalat sigur. Pierzi toate cele 3 vieți → John mai ia puțin acces. Esc → fugi.
   Te miști cu mouse-ul, cu degetul (tragi de oriunde) sau cu săgețile/WASD (Shift = încet). Pe pagina ascunsă, lupta stă.
   Se pornește din john.js: JohnBoss.start({ dogSvg, tungSvg, voice(text, who, mood), onEnd(rezultat, revanșă, replică) }),
   unde rezultatul e 'win', 'lose' sau 'quit'. */

const JohnBoss = (() => {
  let cur = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const LINES = {
    start: ['Vrei să te lupți cu mine? Pe pagina MEA? Bine. Ultimul care a încercat e acum un fișier .tmp.',
      'O luptă? Cu o tastă DEL? Am mai mâncat tastaturi întregi.', 'Bine. Dacă pierzi, îmi dai acces. Dacă câștigi... nu câștigi.'],
    hitYou: ['Ha! Încă o viață, încă un Allow.', 'Au. Pe tine te-a durut, nu pe mine.', 'Dă-mi acces și se termină durerea.', 'Prea încet. Ca la teme.'],
    hurt: ['Au! Ăla a fost un punct și virgulă? Ce barbar.', 'Nu în bot! Am bot sensibil!', 'Asta o să te coste un refuz. Și o recenzie de o stea.'],
    callTung: ['TUNG! Ajutor! Adu bâta!', 'Gata, îl sun pe Tung. Tu ai cerut-o.'],
    tungIn: ['Tung. Tung. Tung. Cine se atinge de John primește bâta.', 'Am venit. Am adus bâta. Și pe verișorul ei, bâta mică.'],
    tungThrow: ['TUNG!', 'Prinde!', 'Buștean de pomană!', 'Tung tung!'],
    rage: ['Gata. Fără politețe. Fără Allow. Doar labe.', 'M-ai supărat. Acum vin cu laba din cer.'],
    beg: ['Stai! Hai să negociem! Îți dau înapoi zece la sută! Și un os!', 'Gândește-te la pui! Am patru! Unul se numește după tine!'],
    win: ['Nu... mi-ai șters... biscuiții...', 'Asta nu se termină aici. Se termină aici. Dar nu-mi place.'],
    tungWin: ['Eu plec. N-am fost aici. Tung.', 'Tung... tung... tung... (pleacă încet, cu bâta pe umăr)'],
    lose: ['Am câștigat! Ca de obicei. Mai iau puțin acces, pentru deranj.', 'Ai pierdut împotriva unui câine. Pe pagina ta. Vino mai încolo, mai pierzi o dată.'],
    quit: ['Fugi? Știam. Toți fug. Apoi se întorc.', 'Bine, du-te. Eu rămân. Ca de obicei.'],
  };

  function start(o) {
    if (cur) return false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ov = document.createElement('div');
    ov.className = 'jboss';
    ov.tabIndex = -1;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Lupta cu Talking John Dog');
    ov.innerHTML = `<canvas class="jb-cv"></canvas>
      <div class="jb-boss john" id="jbJohn">${o.dogSvg()}<div class="jb-say" id="jbSayJ"></div></div>
      <div class="jb-boss jb-tung tung" id="jbTung">${o.tungSvg()}<div class="jb-say tung" id="jbSayT"></div></div>
      <div class="jb-hud">
        <div class="jb-hp"><div class="jb-name">Talking John Dog <span id="jbPct">100%</span></div><div class="jb-bar"><div class="jb-fill" id="jbHp"></div><span class="jb-mark" style="left:50%"></span><span class="jb-mark" style="left:20%"></span></div></div>
        <div class="jb-lives" id="jbLives" aria-label="Vieți"></div>
        <button type="button" class="jb-quit" id="jbQuit">Fugi <kbd>Esc</kbd></button>
      </div>
      <div class="jb-center" id="jbCenter" aria-live="assertive"></div>
      <div class="jb-help">Mouse, deget sau săgeți: te miști · Shift: încet · tragi singur cu „;” · Esc: fugi</div>`;
    const blocked = [...document.body.children].filter(el => !el.inert);
    blocked.forEach(el => { el.inert = true; });
    document.body.appendChild(ov);
    ov.focus();
    const $ = s => ov.querySelector(s);
    const cv = $('.jb-cv'), cx = cv.getContext('2d');
    const elJ = $('#jbJohn'), elT = $('#jbTung'), hpFill = $('#jbHp'), hpPct = $('#jbPct'), livesEl = $('#jbLives'), center = $('#jbCenter');
    let W = 0, H = 0, dpr = 1, S = 1, jw = 160, jh = 176, tw = 120, th = 132;
    function size() {
      W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      S = clamp(Math.min(W, H) / 800, 0.65, 1.25);
      jw = clamp(W * 0.2, 112, 210); jh = jw * 1.1;
      tw = jw * 0.72; th = tw * 1.1;
      elJ.style.width = jw + 'px'; elT.style.width = tw + 'px';
    }
    size();

    const MAX = 110;   // cam 30–45 de secunde de luptă
    const me = { x: W / 2, y: H * 0.84, r: 5, lives: 3, inv: 0, fire: 0 };
    const john = { x: W / 2, y: H * 0.2, hp: MAX, t: 0, cool: 2.2, flash: 0, said75: false, saidBeg: false };
    const tung = { on: false, x: W * 0.86, y: H * 0.34, side: 1, cool: 2.5, wave: 6, t: 0, arrive: 0 };
    let shots = [], bullets = [], waves = [], slams = [], sparks = [];
    let phase = 1, state = 'intro', last = performance.now(), raf = 0, shake = 0, lastTalk = 0, ended = false;
    let target = null, touch = null;
    const keys = new Set();

    function lives() { livesEl.innerHTML = [0, 1, 2].map(i => `<i class="bi bi-heart${i < me.lives ? '-fill' : ''}"></i>`).join(''); }
    lives();
    function hp() { const p = Math.max(0, john.hp / MAX); hpFill.style.width = (p * 100) + '%'; hpPct.textContent = Math.ceil(p * 100) + '%'; }
    hp();
    const bubbleT = {};
    function talk(who, text, mood, force) {
      const now = performance.now();
      if (!force && now - lastTalk < 2600) return;
      lastTalk = now;
      const b = who === 'tung' ? $('#jbSayT') : $('#jbSayJ');
      b.textContent = text;
      b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
      clearTimeout(bubbleT[who]);
      bubbleT[who] = setTimeout(() => b.classList.remove('show'), clamp(text.length * 75, 2200, 6000));
      if (who === 'john') { elJ.classList.remove('angry', 'sad', 'happy'); if (mood) elJ.classList.add(mood); }
      try { o.voice?.(text, who, mood); } catch { /* fără voce */ }
    }
    function banner(text, ms = 900) {
      center.textContent = text;
      center.classList.remove('show'); void center.offsetWidth; center.classList.add('show');
      return new Promise(r => setTimeout(() => { center.classList.remove('show'); r(); }, ms));
    }

    /* ---------- intrări ---------- */
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); finish('quit'); return; }
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'shift', ' '].includes(k)) {
        e.preventDefault();
        if (e.type === 'keydown') { keys.add(k); target = null; } else keys.delete(k);
      }
    };
    const onDown = e => {
      if (e.target.closest('.jb-quit, .jb-end')) return;
      if (e.pointerType === 'mouse') target = { x: e.clientX, y: e.clientY };
      else touch = { id: e.pointerId, x: e.clientX, y: e.clientY };   // pe ecran tactil tragi de oriunde, ca să nu acoperi tasta
    };
    const onMove = e => {
      if (e.pointerType === 'mouse') { target = { x: e.clientX, y: e.clientY }; return; }
      if (!touch || touch.id !== e.pointerId) return;
      me.x += (e.clientX - touch.x) * 1.25; me.y += (e.clientY - touch.y) * 1.25;
      touch.x = e.clientX; touch.y = e.clientY;
    };
    const onUp = e => { if (touch && touch.id === e.pointerId) touch = null; };
    const onVis = () => { last = performance.now(); keys.clear(); };
    const onBlur = () => keys.clear();
    addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true);
    ov.addEventListener('pointerdown', onDown); ov.addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    addEventListener('resize', size); addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    $('#jbQuit').onclick = () => finish('quit');

    /* ---------- atacuri ---------- */
    const mouth = () => ({ x: john.x, y: john.y + jh * 0.15 });
    function spread() {   // butoane „Allow”, în evantai spre tine
      const m = mouth(), n = phase >= 3 ? 7 : 5, a0 = Math.atan2(me.y - m.y, me.x - m.x), sp = 210 * S * (phase >= 3 ? 1.15 : 1);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2; bullets.push({ k: 'allow', x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 9 * S }); }
    }
    function ring() {     // un cerc de lătrături
      const m = mouth(), n = phase >= 3 ? 22 : 16, off = Math.random() * Math.PI, sp = 150 * S;
      for (let i = 0; i < n; i++) { const a = off + i / n * Math.PI * 2; bullets.push({ k: 'woof', x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7 * S }); }
    }
    function bones() {    // ploaie de oase
      const n = phase >= 3 ? 10 : 7;
      for (let i = 0; i < n; i++) bullets.push({ k: 'bone', x: rnd(20, W - 20), y: -20 - rnd(0, 160), vx: rnd(-20, 20), vy: rnd(170, 240) * S, r: 8 * S, rot: rnd(0, 6), vr: rnd(-5, 5) });
    }
    function slam() {     // laba din cer: coloana roșie avertizează, apoi lovește
      const n = W > 700 ? 3 : 2, w = clamp(W * 0.12, 70, 130);
      for (let i = 0; i < n; i++) slams.push({ x: clamp(i === 0 ? me.x : rnd(w, W - w), w / 2, W - w / 2), w, t: 0, warn: 0.95, hit: 0.35 });
    }
    function tungThrow() {
      const T = 1.15, g = 620 * S, sx = tung.x, sy = tung.y;
      bullets.push({ k: 'log', x: sx, y: sy, vx: (me.x - sx) / T, vy: (me.y - sy) / T - 0.5 * g * T, g, r: 11 * S, rot: 0, vr: tung.side * -7 });
      elT.classList.remove('swing'); void elT.offsetWidth; elT.classList.add('swing');
      if (Math.random() < 0.35) talk('tung', pick(LINES.tungThrow));
    }
    function tungWave() { const gap = clamp(150 * S, 110, 190); waves.push({ y: tung.y + th * 0.3, gx: rnd(gap / 2 + 10, W - gap / 2 - 10), gap, sp: 150 * S }); }

    function hitMe() {
      if (me.inv > 0 || state !== 'fight') return;
      me.lives--; me.inv = 2; lives();
      if (!reduced) shake = 0.3;
      for (let i = 0; i < 14; i++) sparks.push({ x: me.x, y: me.y, vx: rnd(-220, 220), vy: rnd(-220, 220), t: 0.5, c: '#ff5468' });
      if (me.lives <= 0) { finish('lose'); return; }
      talk('john', pick(LINES.hitYou), 'happy');
    }

    /* ---------- bucla ---------- */
    function update(dt) {
      // tu
      const slow = keys.has('shift') ? 0.45 : 1, sp = 400 * S * slow;
      let dx = 0, dy = 0;
      if (keys.has('arrowleft') || keys.has('a')) dx--;
      if (keys.has('arrowright') || keys.has('d')) dx++;
      if (keys.has('arrowup') || keys.has('w')) dy--;
      if (keys.has('arrowdown') || keys.has('s')) dy++;
      if (dx || dy) { const l = Math.hypot(dx, dy); me.x += dx / l * sp * dt; me.y += dy / l * sp * dt; }
      else if (target) { const k = Math.min(1, dt * 14 * slow); me.x += (target.x - me.x) * k; me.y += (target.y - me.y) * k; }
      me.x = clamp(me.x, 18, W - 18); me.y = clamp(me.y, H * 0.32, H - 18);
      if (me.inv > 0) me.inv -= dt;
      if (state === 'fight' && (me.fire -= dt) <= 0) { me.fire = 0.1; shots.push({ x: me.x, y: me.y - 16 }); }

      // John
      john.t += dt * (phase >= 3 ? 1.45 : 1);
      john.x = W / 2 + Math.sin(john.t * 0.5) * W * 0.3;
      john.y = H * 0.19 + Math.sin(john.t * 1.4) * 14;
      if (john.flash > 0) john.flash -= dt;
      if (state === 'fight' && (john.cool -= dt) <= 0) {
        const pool = phase === 1 ? [spread, spread, ring, bones] : phase === 2 ? [spread, ring, bones] : [spread, ring, bones, slam, slam];
        pick(pool)();
        john.cool = phase === 1 ? rnd(1.5, 2.1) : phase === 2 ? rnd(1.6, 2.2) : rnd(1.05, 1.5);
      }
      // Tung
      if (tung.on) {
        tung.t += dt;
        if (tung.arrive < 1) tung.arrive = Math.min(1, tung.arrive + dt * 1.2);
        const hx = tung.side > 0 ? W - tw * 0.75 : tw * 0.75;
        tung.x = hx + (1 - tung.arrive) * tung.side * tw * 2;
        tung.y = H * 0.34 + Math.sin(tung.t * 0.9) * H * 0.06;
        if (state === 'fight' && tung.arrive >= 1) {
          if ((tung.cool -= dt) <= 0) { tungThrow(); tung.cool = rnd(2.1, 3.1) * (phase >= 3 ? 0.8 : 1); }
          if ((tung.wave -= dt) <= 0 && !waves.length) { tungWave(); tung.wave = rnd(5, 7); }
          if (tung.t > 9 && Math.random() < dt / 9) { tung.side *= -1; tung.arrive = 0; tung.t = 0; }   // schimbă partea
        }
      }

      // gloanțele tale
      const rx = jw * 0.4, ry = jh * 0.4;
      for (const s of shots) {
        s.y -= 820 * S * dt;
        if (state !== 'fight') continue;
        const ex = (s.x - john.x) / rx, ey = (s.y - john.y) / ry;
        if (ex * ex + ey * ey < 1) {
          s.dead = true; john.hp--; john.flash = 0.08;
          if (Math.random() < 0.3) sparks.push({ x: s.x, y: s.y, vx: rnd(-90, 90), vy: rnd(-60, 30), t: 0.35, c: '#ffd36b' });
          hp();
          onDamage();
          continue;
        }
        if (tung.on && Math.abs(s.x - tung.x) < tw * 0.3 && Math.abs(s.y - tung.y) < th * 0.4) {   // bâta lui Tung le respinge
          s.dead = true;
          if (Math.random() < 0.25) sparks.push({ x: s.x, y: s.y, vx: rnd(-120, 120), vy: rnd(40, 160), t: 0.4, c: '#ead7ae', txt: 'bonk' });
        }
      }
      shots = shots.filter(s => !s.dead && s.y > -20);

      // gloanțele lor
      for (const b of bullets) {
        if (b.g) b.vy += b.g * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.vr) b.rot += b.vr * dt;
        if (Math.hypot(b.x - me.x, b.y - me.y) < b.r + me.r) { b.dead = true; hitMe(); }
      }
      bullets = bullets.filter(b => !b.dead && b.x > -80 && b.x < W + 80 && b.y < H + 80 && b.y > -260);
      for (const w of waves) {
        w.y += w.sp * dt;
        if (Math.abs(w.y - me.y) < 9 * S + me.r && Math.abs(me.x - w.gx) > w.gap / 2 - me.r) hitMe();
      }
      waves = waves.filter(w => w.y < H + 20);
      for (const s of slams) {
        s.t += dt;
        if (s.t > s.warn && s.t < s.warn + s.hit && Math.abs(me.x - s.x) < s.w / 2) hitMe();
        if (s.t > s.warn && !s.boom) { s.boom = true; if (!reduced) shake = Math.max(shake, 0.15); }
      }
      slams = slams.filter(s => s.t < s.warn + s.hit + 0.2);
      for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }
      sparks = sparks.filter(p => p.t > 0);
      if (shake > 0) shake -= dt;
    }

    function onDamage() {
      const p = john.hp / MAX;
      if (john.hp <= 0) { finish('win'); return; }
      if (!john.said75 && p <= 0.75) { john.said75 = true; talk('john', pick(LINES.hurt), 'angry', true); }
      if (phase === 1 && p <= 0.5) {
        phase = 2;
        talk('john', pick(LINES.callTung), 'angry', true);
        setTimeout(() => {
          if (ended) return;
          tung.on = true; tung.arrive = 0; elT.classList.add('in');
          setTimeout(() => { if (!ended) talk('tung', pick(LINES.tungIn), '', true); }, 900);
        }, 1400);
      }
      if (phase === 2 && p <= 0.2) {
        phase = 3;
        elJ.classList.add('rage');
        talk('john', pick(LINES.rage), 'angry', true);
      }
      if (!john.saidBeg && p <= 0.08) { john.saidBeg = true; talk('john', pick(LINES.beg), 'sad', true); }
    }

    function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); }
    function draw() {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      if (shake > 0) cx.translate(rnd(-6, 6), rnd(-6, 6));
      // laba: avertismentul și lovitura
      for (const s of slams) {
        const hit = s.t > s.warn;
        cx.fillStyle = hit ? 'rgba(255,60,80,.55)' : `rgba(255,60,80,${0.08 + 0.14 * Math.abs(Math.sin(s.t * 14))})`;
        cx.fillRect(s.x - s.w / 2, 0, s.w, H);
        if (hit) { cx.font = `${Math.round(s.w * 0.6)}px serif`; cx.textAlign = 'center'; cx.fillText('🐾', s.x, H - s.w * 0.4); }
      }
      // undele lui Tung
      for (const w of waves) {
        cx.fillStyle = '#c8935a';
        cx.fillRect(0, w.y - 7 * S, w.gx - w.gap / 2, 14 * S);
        cx.fillRect(w.gx + w.gap / 2, w.y - 7 * S, W, 14 * S);
        cx.fillStyle = '#2e1a0b'; cx.font = `bold ${Math.round(11 * S)}px system-ui, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        for (let x = 40; x < W; x += 90) if (Math.abs(x - w.gx) > w.gap / 2 + 24) cx.fillText('TUNG', x, w.y);
      }
      // gloanțele lor
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const b of bullets) {
        cx.save(); cx.translate(b.x, b.y);
        if (b.k === 'allow') {
          rr(-22 * S, -9 * S, 44 * S, 18 * S, 9 * S); cx.fillStyle = '#2b6fff'; cx.fill();
          cx.fillStyle = '#fff'; cx.font = `bold ${Math.round(10 * S)}px system-ui, sans-serif`; cx.fillText('Allow', 0, 0.5);
        } else if (b.k === 'woof') {
          cx.beginPath(); cx.arc(0, 0, b.r, 0, 7); cx.fillStyle = '#f5d9a4'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#8a5a2b'; cx.stroke();
          cx.fillStyle = '#8a5a2b'; cx.beginPath(); cx.arc(0, 1.5 * S, 2.6 * S, 0, 7); cx.fill();
        } else if (b.k === 'bone') {
          cx.rotate(b.rot); cx.fillStyle = '#f3ead7';
          cx.fillRect(-10 * S, -3 * S, 20 * S, 6 * S);
          for (const [x, y] of [[-10, -3], [-10, 3], [10, -3], [10, 3]]) { cx.beginPath(); cx.arc(x * S, y * S, 3.6 * S, 0, 7); cx.fill(); }
        } else if (b.k === 'log') {
          cx.rotate(b.rot); rr(-22 * S, -8 * S, 44 * S, 16 * S, 7 * S); cx.fillStyle = '#a8743f'; cx.fill();
          cx.fillStyle = '#e3b880'; cx.beginPath(); cx.ellipse(20 * S, 0, 4 * S, 7 * S, 0, 0, 7); cx.fill();
        }
        cx.restore();
      }
      // gloanțele tale
      cx.fillStyle = '#9dff7a'; cx.font = `bold ${Math.round(20 * S)}px ui-monospace, Consolas, monospace`;
      for (const s of shots) cx.fillText(';', s.x, s.y);
      // scântei
      for (const p of sparks) {
        cx.globalAlpha = clamp(p.t * 2.5, 0, 1);
        if (p.txt) { cx.fillStyle = p.c; cx.font = `bold ${Math.round(12 * S)}px system-ui, sans-serif`; cx.fillText(p.txt, p.x, p.y); }
        else { cx.fillStyle = p.c; cx.fillRect(p.x - 2, p.y - 2, 4, 4); }
      }
      cx.globalAlpha = 1;
      // tu: tasta DEL (punctul din mijloc e locul în care poți fi lovit)
      if (state !== 'lost' && !(me.inv > 0 && Math.floor(me.inv * 12) % 2)) {
        const kw = 40 * S, kh = 28 * S;
        rr(me.x - kw / 2, me.y - kh / 2 + 3, kw, kh, 6 * S); cx.fillStyle = '#1a1a22'; cx.fill();
        rr(me.x - kw / 2, me.y - kh / 2, kw, kh, 6 * S); cx.fillStyle = '#f1f1f4'; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = '#9aa0ad'; cx.stroke();
        cx.fillStyle = '#c4122f'; cx.font = `bold ${Math.round(12 * S)}px system-ui, sans-serif`; cx.fillText('DEL', me.x, me.y - 3 * S);
        cx.beginPath(); cx.arc(me.x, me.y + 7 * S, me.r * 0.8, 0, 7); cx.fillStyle = '#ff2d55'; cx.fill();
      }
      // pozițiile lui John și Tung (sunt desene SVG, ca să-și miște gura când vorbesc)
      elJ.style.transform = `translate(${john.x - jw / 2}px, ${john.y - jh / 2}px)`;
      elJ.classList.toggle('hit', john.flash > 0);
      elT.style.transform = `translate(${tung.x - tw / 2}px, ${tung.y - th / 2}px) scaleX(${tung.side > 0 ? 1 : -1})`;
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      if (state === 'fight' || state === 'intro') update(state === 'intro' ? dt * 0.4 : dt);
      draw();
    }
    raf = requestAnimationFrame(frame);

    (async () => {
      talk('john', pick(LINES.start), 'angry', true);
      await new Promise(r => setTimeout(r, 1800));
      for (const t of ['3', '2', '1']) { if (ended) return; await banner(t, 650); }
      if (ended) return;
      banner('LUPTĂ!', 700);
      state = 'fight';
    })();

    function cleanup() {
      cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true);
      removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      removeEventListener('resize', size); removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
      Object.values(bubbleT).forEach(clearTimeout);
      ov.remove();
      blocked.forEach(el => { el.inert = false; });
      cur = null;
    }
    function finish(result) {
      if (ended) return;
      ended = true;
      if (result === 'quit') { cleanup(); o.onEnd?.('quit', false, pick(LINES.quit)); return; }
      state = result === 'win' ? 'won' : 'lost';
      bullets = []; waves = []; slams = []; shots = [];
      elJ.classList.remove('hit');
      if (result === 'win') {
        elJ.classList.add('dead');
        talk('john', pick(LINES.win), 'sad', true);
        if (tung.on) setTimeout(() => { talk('tung', pick(LINES.tungWin), '', true); elT.classList.add('leave'); }, 2600);
      } else talk('john', pick(LINES.lose), 'happy', true);
      setTimeout(() => {
        const end = document.createElement('div');
        end.className = 'jb-end ' + result;
        end.innerHTML = result === 'win'
          ? `<h2>AI CÂȘTIGAT</h2><p>Talking John Dog a fost învins. Se dezinstalează... de data asta pe bune.</p><button type="button" class="btn btn-primary" data-r="ok">Gata, sunt liber</button>`
          : `<h2>AI PIERDUT</h2><p>John a câștigat și și-a mai luat puțin acces, pentru deranj.</p>
             <div class="d-flex gap-2 justify-content-center flex-wrap"><button type="button" class="btn btn-primary" data-r="again">Mai încearcă</button><button type="button" class="btn btn-outline-light" data-r="ok">Renunță</button></div>`;
        ov.appendChild(end);
        end.querySelector('button').focus();
        end.onclick = e => {
          const r = e.target.closest('[data-r]')?.dataset.r;
          if (!r) return;
          cleanup();
          o.onEnd?.(result, r === 'again');   // john.js pornește din nou lupta, dacă vrei revanșa
        };
      }, result === 'win' ? 4200 : 2400);
    }
    cur = { finish };
    return true;
  }

  return { start, active: () => !!cur, stop: () => cur?.finish('quit') };
})();
