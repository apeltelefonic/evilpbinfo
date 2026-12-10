'use strict';
/* Starea pluginurilor (Talking John Dog, Verity Checker), legată de cont.
   Stă pe server, la /api/pluginuri/<utilizator>: o vezi din orice browser în care intri cu același nume, iar alt cont
   din același browser are pluginurile lui. Fără cont nu rulează niciun plugin. app.js anunță contul (use) la pornire
   și la fiecare intrare/ieșire; pluginurile ascultă cu onAccount și citesc/scriu cu get/set. */

const Pluginuri = (() => {
  let who = '';            // contul pentru care e încărcată starea
  let state = {};          // { john: {...}, verity: {...} }
  let ok = false;          // starea s-a citit de pe server (altfel nu scriem nimic peste ea)
  let gen = 0, loadedGen = -1, saveT = 0, dirty = false;
  let ready = Promise.resolve();
  const subs = new Set();

  // pluginurile instalate înainte să fie legate de cont stăteau în browser: le mută în primul cont care intră aici
  const OLD = {
    john: { on: ['evilpb_john', v => v === '1'], access: ['evilpb_john_access', Number], no: ['evilpb_john_no', Number],
      voice: ['evilpb_john_voice', v => v !== '0'], notif: ['evilpb_john_notif', v => v === '1'],
      jPitch: ['evilpb_john_pitch', Number], jRate: ['evilpb_john_rate', Number] },
    verity: { on: ['evilpb_verity', v => v === '1'], tips: ['evilpb_verity_tips', v => v !== '0'] },
  };
  function migrate() {
    for (const [name, keys] of Object.entries(OLD)) {
      if (localStorage.getItem(keys.on[0]) !== '1') continue;
      if (!state[name]?.on) {
        const o = {};
        for (const [k, [ls, conv]] of Object.entries(keys)) {
          const raw = localStorage.getItem(ls);
          if (raw === null) continue;
          const v = conv(raw);
          if (typeof v !== 'number' || Number.isFinite(v)) o[k] = v;
        }
        state[name] = o;
        dirty = true;
      }
      for (const [ls] of Object.values(keys)) localStorage.removeItem(ls);
    }
    ['evilpb_john_vname', 'evilpb_john_friends'].forEach(k => localStorage.removeItem(k));
    if (dirty) queue();
  }

  function queue() { dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, 600); }
  function flush() {
    clearTimeout(saveT);
    if (!dirty || !who || !ok) return Promise.resolve();
    dirty = false;
    const u = who, body = JSON.stringify(state);
    return fetch('/api/pluginuri/' + encodeURIComponent(u), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body, keepalive: body.length < 60000 })
      .then(r => { if (!r.ok) throw new Error(r.status); })
      .catch(() => { if (u === who) { dirty = true; saveT = setTimeout(flush, 8000); } });   // serverul doarme: mai încearcă
  }

  function use(u) {
    u = u || '';
    if (u === who && loadedGen === gen) return ready;
    flush();                                   // ce a rămas nesalvat pentru contul vechi
    const g = ++gen;
    who = u; state = {}; ok = false; dirty = false;
    ready = (async () => {
      if (who) {
        try {
          const r = await fetch('/api/pluginuri/' + encodeURIComponent(who), { cache: 'no-store' });
          if (!r.ok) throw new Error(r.status);
          const j = await r.json();
          if (g !== gen) return;
          state = j && typeof j === 'object' && !Array.isArray(j) ? j : {};
          ok = true;
          migrate();
        } catch (e) { if (g === gen) console.warn('Pluginuri: nu pot citi starea contului', e); }
      }
      if (g !== gen) return;
      loadedGen = g;
      subs.forEach(fn => { try { fn(who); } catch (e) { console.warn('Pluginuri:', e); } });
    })();
    return ready;
  }

  const get = (p, k, d) => { const v = state[p]?.[k]; return v === undefined ? d : v; };
  function set(p, k, v) {
    if (!who || !ok) return false;
    const o = state[p] || (state[p] = {});
    if (v === undefined || v === null) delete o[k]; else o[k] = v;
    queue();
    return true;
  }
  function clear(p) { if (!who || !ok) return; delete state[p]; queue(); }

  addEventListener('pagehide', () => { flush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  return {
    use, get, set, clear, flush,
    account: () => who,
    usable: () => !!who && ok,               // e un cont și i-am citit starea
    ready: () => ready,
    onAccount(fn) { subs.add(fn); if (loadedGen === gen) { try { fn(who); } catch (e) { console.warn('Pluginuri:', e); } } },
  };
})();
