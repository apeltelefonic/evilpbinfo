'use strict';
/* Vocea neurală „Mihai” pentru John și Tung: un model Piper în română (date de antrenare CC0), rulat în browser.
   Pronunția o face espeak-ng compilat în WebAssembly (piper-phonemize), iar vocea o generează modelul ONNX, prin
   onnxruntime-web. Totul rulează în acest worker, ca pagina și editorul să nu se blocheze cât se generează vocea.
   Fișierele (~90 MB) vin de pe CDN-uri publice o singură dată și rămân în cache-ul browserului (Cache API).
   Mesaje primite: { t: 'load', model, cache } și { t: 'say', id, text, len }.
   Mesaje trimise: progress { loaded, total }, ready, error { msg }, audio { id, pcm, rate }, fail { id, msg }. */

const ORT = 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/';
const PHON = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const RATE = 22050, NOISE = 0.5, NOISE_W = 0.333;   // setările modelului (din fișierul lui .onnx.json)

let loading = null, session = null, phonWasm = null, phonData = null, cacheName = 'evilpb-voce';
let chain = Promise.resolve();

async function bytes(url, onProgress) {
  let cache = null;
  try {
    cache = await caches.open(cacheName);
    const hit = await cache.match(url);
    if (hit) { const b = await hit.arrayBuffer(); onProgress(b.byteLength, b.byteLength); return b; }
  } catch { cache = null; }   // fără Cache API (de ex. pe http): browserul ține oricum o copie, dacă poate
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url.split('/').pop()}: ${r.status}`);
  const total = +r.headers.get('Content-Length') || 0, parts = [];
  let got = 0;
  if (r.body?.getReader) {
    const reader = r.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      onProgress(got, total || got);
    }
  } else { const b = new Uint8Array(await r.arrayBuffer()); parts.push(b); got = b.length; onProgress(got, got); }
  const blob = new Blob(parts);
  if (cache) { try { await cache.put(url, new Response(blob, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch { /* cache plin */ } }
  return blob.arrayBuffer();
}

function load(model) {
  if (loading) return loading;
  loading = (async () => {
    importScripts(ORT + 'ort.wasm.min.js', PHON + '.js');
    ort.env.wasm.wasmPaths = ORT;
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    // cât descarcă fiecare fișier: modelul, datele espeak-ng (toate limbile) și pronunția compilată
    const sizes = { model: 63221984, data: 18077249, wasm: 635212 }, got = { model: 0, data: 0, wasm: 0 };
    let last = 0;
    const prog = k => (n, total) => {
      got[k] = n; if (total) sizes[k] = total;
      const now = Date.now();
      if (now - last < 150 && n < total) return;
      last = now;
      postMessage({ t: 'progress', loaded: got.model + got.data + got.wasm, total: sizes.model + sizes.data + sizes.wasm });
    };
    const [m, d, w] = await Promise.all([bytes(model, prog('model')), bytes(PHON + '.data', prog('data')), bytes(PHON + '.wasm', prog('wasm'))]);
    phonData = d; phonWasm = w;
    session = await ort.InferenceSession.create(m, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  })();
  loading.catch(() => { loading = null; });
  return loading;
}

// textul → coduri de foneme, cu espeak-ng („ro”); fiecare apel are instanța lui (programul se oprește după un rând)
function phonemize(text) {
  return new Promise((resolve, reject) => {
    let ids = null;
    createPiperPhonemize({
      print: line => { try { const j = JSON.parse(line); if (j.phoneme_ids) ids = j.phoneme_ids; } catch { /* alt rând */ } },
      printErr: () => {},
      wasmBinary: phonWasm,
      getPreloadedPackage: () => phonData,
      locateFile: f => (f.endsWith('.wasm') ? PHON + '.wasm' : f.endsWith('.data') ? PHON + '.data' : f),
    }).then(mod => {
      try { mod.callMain(['-l', 'ro', '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']); } catch { /* ieșirea programului */ }
      if (ids && ids.length) resolve(ids); else reject(new Error('fonetizare eșuată'));
    }, reject);
  });
}

async function synth(text, len) {
  const ids = await phonemize(text);
  const out = await session.run({
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([NOISE, Math.max(0.4, Math.min(2.5, len || 1)), NOISE_W]), [3]),
  });
  return out.output.data;
}

onmessage = e => {
  const m = e.data || {};
  if (m.t === 'load') {
    if (m.cache) cacheName = m.cache;
    load(m.model).then(() => postMessage({ t: 'ready' }), err => postMessage({ t: 'error', msg: String(err && err.message || err) }));
  } else if (m.t === 'say') {
    chain = chain.then(async () => {   // pe rând: o singură sesiune ONNX
      try {
        await loading;
        const pcm = await synth(String(m.text || '').slice(0, 400), m.len);
        const copy = new Float32Array(pcm);
        postMessage({ t: 'audio', id: m.id, pcm: copy, rate: RATE }, [copy.buffer]);
      } catch (err) { postMessage({ t: 'fail', id: m.id, msg: String(err && err.message || err) }); }
    });
  }
};
