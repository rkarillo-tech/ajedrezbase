/* =========================================================================
   MAIA-2: la red neuronal del rival humano, en JavaScript puro (sin bibliotecas)
   Maia-2 (CSSLab, Universidad de Toronto, NeurIPS 2024; código y pesos con licencia MIT,
   https://github.com/CSSLab/maia2) se entrenó con millones de partidas rápidas de Lichess: dada una
   posición y los Elos de los dos jugadores, da la probabilidad de cada jugada legal según la haría
   una persona de ese nivel. Este archivo reproduce su cálculo (convoluciones + transformer con
   atención según el Elo) con los pesos de assets/maia/maia2-rapid.bin (tools/maia_pesos.py).
   Sin DOM: se ejecuta en un Web Worker (Maia.workerMain) y en Node para las pruebas.
   ========================================================================= */
var Maia = (function () {
  const FILES = "abcdefgh";
  const sq = s => FILES[s & 7] + ((s >> 3) + 1);

  /* Las 1880 jugadas que conoce la red (maia2 get_all_possible_moves), siempre desde el punto de vista de las
     blancas: las de dama y de caballo desde cada casilla con el tablero vacío, en el orden de python-chess
     (destinos de mayor a menor), y las 88 coronaciones desde la séptima. El orden importa: es el de la salida. */
  const VOCAB = (() => {
    const out = [];
    for (let s = 0; s < 64; s++) {
      const r = s >> 3, c = s & 7, q = [], n = [];
      for (const [dr, dc] of [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]])
        for (let k = 1; k < 8; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) break; q.push(rr * 8 + cc); }
      for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) n.push(rr * 8 + cc);
      }
      q.sort((a, b) => b - a).forEach(t => out.push(sq(s) + sq(t)));
      n.sort((a, b) => b - a).forEach(t => out.push(sq(s) + sq(t)));
    }
    for (let i = 0; i < 8; i++)
      for (const t of [i, i - 1, i + 1]) if (t >= 0 && t < 8) for (const p of "qrbn") out.push(FILES[i] + "7" + FILES[t] + "8" + p);
    return out;
  })();
  const VIDX = new Map(VOCAB.map((u, i) => [u, i]));

  /* Franjas de Elo de maia2: <1100, 1100-1199, …, 1900-1999, ≥2000 (11 en total) */
  const eloCat = e => (e < 1100 ? 0 : e >= 2000 ? 10 : 1 + Math.floor((e - 1100) / 100));

  /* La posición (estado de core.js: tablero 0x88, fila 0 = octava) en los 18 planos de 8×8 que espera la red.
     Si juegan las negras se da la vuelta al tablero y se cambian los colores (como python-chess mirror()):
     la red siempre ve «juegan blancas». Planos: 0-5 piezas del que juega (P C A T D R), 6-11 las del rival,
     12 turno (todo unos), 13-16 enroques K Q k q, 17 casilla al paso (sólo si la captura es legal, como en las
     partidas con las que se entrenó). Devuelve también, para cada jugada legal, su índice en la salida. */
  function encode(s, legal) {
    const planes = new Float32Array(18 * 64), white = s.t === 1;
    for (let i = 0; i < 128; i++) {
      if (i & 0x88) { i += 7; continue; }
      const p = s.b[i];
      if (p === ".") continue;
      const own = (p < "a") === white, k = "pnbrqk".indexOf(p.toLowerCase());
      const rank = white ? 7 - (i >> 4) : i >> 4;
      planes[(k + (own ? 0 : 6)) * 64 + rank * 8 + (i & 7)] = 1;
    }
    planes.fill(1, 12 * 64, 13 * 64);
    const c = s.c, rights = white ? [c & 1, c & 2, c & 4, c & 8] : [c & 4, c & 8, c & 1, c & 2];
    rights.forEach((r, j) => { if (r) planes.fill(1, (13 + j) * 64, (14 + j) * 64); });
    const ep = legal.find(m => m.flag === "ep");
    if (ep) planes[17 * 64 + (white ? 7 - (ep.to >> 4) : ep.to >> 4) * 8 + (ep.to & 7)] = 1;
    const name = i => FILES[i & 7] + (white ? 8 - (i >> 4) : (i >> 4) + 1);
    const idx = legal.map(m => VIDX.get(name(m.from) + name(m.to) + (m.promotion || "")));
    return { planes, idx };
  }

  /* ---------------- Pesos (assets/maia/maia2-rapid.bin, ver tools/maia_pesos.py) ---------------- */
  let H2F = null;   // float16 → float32, con una tabla de las 65536 combinaciones
  function halfTable() {
    if (H2F) return H2F;
    H2F = new Float32Array(65536);
    for (let h = 0; h < 65536; h++) {
      const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023;
      H2F[h] = e === 0 ? s * f * Math.pow(2, -24) : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * Math.pow(2, e - 15);
    }
    return H2F;
  }
  function load(buf) {
    const u8 = new Uint8Array(buf);
    if (String.fromCharCode(...u8.subarray(0, 6)) !== "MAIA2W" || u8[7] !== 1) throw Error("El archivo no es de pesos de Maia-2.");
    const hlen = new DataView(buf).getUint32(8, true);
    const head = JSON.parse(new TextDecoder().decode(u8.subarray(12, 12 + hlen)));
    const base = 12 + hlen, W = {}, T = halfTable();
    for (const t of head.tensors) {
      const [rows, cols] = t.s, n = rows * cols, a = new Float32Array(n), o = base + t.o;
      if (t.t === "f32") a.set(new Float32Array(buf.slice(o, o + n * 4)));
      else if (t.t === "f16") { const h = new Uint16Array(buf.slice(o, o + n * 2)); for (let i = 0; i < n; i++) a[i] = T[h[i]]; }
      else if (t.t === "q8") {   // int8 por bloques de 32 a lo largo de cada fila, con una escala float16 por bloque
        const q = new Int8Array(buf, o, n), sc = new Uint16Array(buf.slice(base + t.so, base + t.so + (n / 32) * 2));
        for (let i = 0; i < n; i++) a[i] = q[i] * T[sc[i >> 5]];
      } else throw Error("Tipo de tensor desconocido: " + t.t);
      W[t.n] = { a, rows, cols };
    }
    if (["conv0.w", "conv11.w", "patch.w", "b1.ff2.w", "fc1.w", "fc3.b"].some(k => !W[k])) throw Error("Al archivo de pesos de Maia-2 le faltan partes.");
    return W;
  }

  /* ---------------- Producto de matrices: C[M×N] = A[M×K]·B[N×K]ᵀ ----------------
     Con SIMD de WebAssembly (tools/maia_gemm.wat, 737 bytes) va unas 4 veces más rápido; si el navegador no lo
     admite, se hace en JavaScript. Todo lo que se multiplica vive en la memoria del módulo. */
  const GEMM_WASM = "AGFzbQEAAAABDwJgAXsBfWAGf39/f39/AAMDAgABBQMBAAEHDgIDbWVtAgAEZ2VtbQABCqsFAhkAIAD9HwAgAP0fAZIgAP0fAiAA/R8DkpILjgUDDH8LewJ/IAVBAnQhBkEAIQcCQANAIAcgA08NASAHQQFqIANJIQogACAHIAZsaiEMIAwgBmogDCAKGyENQQAhCAJAA0AgCCAETw0BQQRBASAIQQRqIARNGyELIAEgCCAGbGohDiAOIAZqIA4gC0EERhshDyAPIAZqIA4gC0EERhshECAQIAZqIA4gC0EERhshEf0MAAAAAAAAAAAAAAAAAAAAACEV/QwAAAAAAAAAAAAAAAAAAAAAIRb9DAAAAAAAAAAAAAAAAAAAAAAhF/0MAAAAAAAAAAAAAAAAAAAAACEY/QwAAAAAAAAAAAAAAAAAAAAAIRn9DAAAAAAAAAAAAAAAAAAAAAAhGv0MAAAAAAAAAAAAAAAAAAAAACEb/QwAAAAAAAAAAAAAAAAAAAAAIRxBACEJAkADQCAJIAZPDQEgDCAJav0ABAAhEiANIAlq/QAEACETIA4gCWr9AAQAIRQgFSASIBT95gH95AEhFSAZIBMgFP3mAf3kASEZIA8gCWr9AAQAIRQgFiASIBT95gH95AEhFiAaIBMgFP3mAf3kASEaIBAgCWr9AAQAIRQgFyASIBT95gH95AEhFyAbIBMgFP3mAf3kASEbIBEgCWr9AAQAIRQgGCASIBT95gH95AEhGCAcIBMgFP3mAf3kASEcIAlBEGohCQwACwsgAiAHIARsIAhqQQJ0aiEdIB0gBEECdGohHiAdIBUQADgCACAKBEAgHiAZEAA4AgALIAtBBEYEQCAdIBYQADgCBCAdIBcQADgCCCAdIBgQADgCDCAKBEAgHiAaEAA4AgQgHiAbEAA4AgggHiAcEAA4AgwLCyAIIAtqIQgMAAsLIAdBAkEBIAobaiEHDAALCws=";
  function simdModule() {
    try {
      const bin = typeof atob === "function" ? Uint8Array.from(atob(GEMM_WASM), ch => ch.charCodeAt(0)) : Uint8Array.from(Buffer.from(GEMM_WASM, "base64"));
      return typeof WebAssembly === "object" && WebAssembly.validate(bin) ? new WebAssembly.Module(bin) : null;
    } catch { return null; }
  }
  function jsGemm(A, B, C, M, N, K) {
    for (let m = 0; m < M; m++) {
      const ao = m * K;
      for (let n = 0; n < N; n++) {
        const bo = n * K;
        let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
        for (let k = 0; k < K; k += 4) {
          s0 += A[ao + k] * B[bo + k]; s1 += A[ao + k + 1] * B[bo + k + 1];
          s2 += A[ao + k + 2] * B[bo + k + 2]; s3 += A[ao + k + 3] * B[bo + k + 3];
        }
        C[m * N + n] = s0 + s1 + s2 + s3;
      }
    }
  }

  /* Prepara la red: reparte la memoria (pesos de las multiplicaciones y espacio de trabajo) y devuelve
     run(planes, eloSelf, eloOppo) → { logits (1880), value }. simd: false obliga a usar JavaScript. */
  function createNet(W, { simd = true } = {}) {
    const T = 8, D = 1024, K0 = 164;   // la primera convolución tiene 18·9 = 162 entradas: se rellena hasta 164
    const plan = [["conv0", 256 * K0]];
    for (let i = 1; i <= 10; i++) plan.push(["conv" + i, 256 * 2304]);
    plan.push(["conv11", 8 * 2304], ["patch", D * 64]);
    for (let b = 0; b < 2; b++) plan.push([`b${b}.qkv`, 3 * D * D], [`b${b}.eloq`, D * 256], [`b${b}.out`, D * D], [`b${b}.ff1`, D * D], [`b${b}.ff2`, D * D]);
    plan.push(["fc1", 1880 * D], ["fc31", 128 * D], ["fc3", 128],
      ["col", 64 * 2304], ["x", 256 * 64], ["y", 256 * 64], ["z", 256 * 64], ["tok", T * 64], ["h", T * D], ["t", T * D], ["n1", T * D],
      ["qkv", T * 3 * D], ["elo", 256], ["eq", D], ["att", T * D], ["o1", T * D], ["f1", T * D], ["m", D], ["fin", D], ["logits", 1880], ["v1", 128], ["v", 4]);
    let total = 0;
    const offs = {};
    for (const [k, n] of plan) { offs[k] = total; total += Math.ceil(n / 4) * 4; }
    const mod = simd ? simdModule() : null;
    let buffer, gemm = null;
    if (mod) {
      const inst = new WebAssembly.Instance(mod, {}), mem = inst.exports.mem;
      const need = Math.ceil((total * 4) / 65536) - mem.buffer.byteLength / 65536;
      if (need > 0) mem.grow(need);
      buffer = mem.buffer; gemm = inst.exports.gemm;
    } else buffer = new ArrayBuffer(total * 4);
    const V = {};
    for (const [k, n] of plan) V[k] = new Float32Array(buffer, offs[k] * 4, n);
    // Pesos de las convoluciones (la primera, con relleno) y de las capas lineales
    for (let r = 0; r < 256; r++) V.conv0.set(W["conv0.w"].a.subarray(r * 162, r * 162 + 162), r * K0);
    for (let i = 1; i <= 11; i++) V["conv" + i].set(W[`conv${i}.w`].a);
    V.patch.set(W["patch.w"].a);
    for (let b = 0; b < 2; b++) {
      V[`b${b}.qkv`].set(W[`b${b}.qkv`].a); V[`b${b}.eloq`].set(W[`b${b}.eloq`].a); V[`b${b}.out`].set(W[`b${b}.out.w`].a);
      V[`b${b}.ff1`].set(W[`b${b}.ff1.w`].a); V[`b${b}.ff2`].set(W[`b${b}.ff2.w`].a);
    }
    V.fc1.set(W["fc1.w"].a); V.fc31.set(W["fc31.w"].a); V.fc3.set(W["fc3.w"].a);
    const mm = gemm ? (A, B, C, M, N, K) => gemm(A.byteOffset, B.byteOffset, C.byteOffset, M, N, K) : jsGemm;

    // Convolución 3×3 con relleno 1: col[p·K + (c·9 + ky·3 + kx)] = x[c, y+ky-1, x+kx-1]; out[O×64] = Wc·colᵀ + b
    function conv(x, C, K, w, b, out, O) {
      const col = V.col;
      for (let p = 0; p < 64; p++) {
        const y = p >> 3, xx = p & 7, row = p * K;
        let k = 0;
        for (let ch = 0; ch < C; ch++) {
          const xo = ch * 64;
          for (let ky = -1; ky <= 1; ky++) {
            const yy = y + ky, ok = yy >= 0 && yy < 8;
            for (let kx = -1; kx <= 1; kx++, k++) { const sx = xx + kx; col[row + k] = ok && sx >= 0 && sx < 8 ? x[xo + yy * 8 + sx] : 0; }
          }
        }
        for (; k < K; k++) col[row + k] = 0;
      }
      mm(w, col, out, O, 64, K);
      const B = b.a;
      for (let o = 0; o < O; o++) { const bo = B[o]; for (let p = 0; p < 64; p++) out[o * 64 + p] += bo; }
    }
    function linear(x, Tn, w, b, y, N, K) {
      mm(x, w, y, Tn, N, K);
      if (b) { const B = b.a; for (let t = 0; t < Tn; t++) for (let n = 0; n < N; n++) y[t * N + n] += B[n]; }
      return y;
    }
    function layerNorm(x, Tn, g, b, y) {
      const G = g.a, Bb = b.a;
      for (let t = 0; t < Tn; t++) {
        const o = t * D;
        let mu = 0;
        for (let i = 0; i < D; i++) mu += x[o + i];
        mu /= D;
        let v = 0;
        for (let i = 0; i < D; i++) { const d = x[o + i] - mu; v += d * d; }
        const inv = 1 / Math.sqrt(v / D + 1e-5);
        for (let i = 0; i < D; i++) y[o + i] = (x[o + i] - mu) * inv * G[i] + Bb[i];
      }
      return y;
    }
    function run(planes, eloSelf, eloOppo) {
      const { x, y, z, tok, h, t, n1, qkv, elo, eq, att, o1, f1, m, fin, logits, v1 } = V;
      conv(planes, 18, K0, V.conv0, W["conv0.b"], x, 256);
      for (let i = 0; i < x.length; i++) if (x[i] < 0) x[i] = 0;
      for (let i = 0; i < 5; i++) {
        conv(x, 256, 2304, V["conv" + (1 + 2 * i)], W[`conv${1 + 2 * i}.b`], y, 256);
        for (let j = 0; j < y.length; j++) if (y[j] < 0) y[j] = 0;
        conv(y, 256, 2304, V["conv" + (2 + 2 * i)], W[`conv${2 + 2 * i}.b`], z, 256);
        for (let j = 0; j < z.length; j++) { const v = z[j] + x[j]; x[j] = v > 0 ? v : 0; }
      }
      conv(x, 256, 2304, V.conv11, W["conv11.b"], tok, 8);
      // 8 «fichas» de 64 → 1024, normalización y posición
      linear(tok, T, V.patch, W["patch.b"], h, D, 64);
      layerNorm(h, T, W["patch.ln.g"], W["patch.ln.b"], t);
      const pos = W.pos.a;
      for (let i = 0; i < T * D; i++) t[i] += pos[i];
      const E = W.elo.a;
      elo.set(E.subarray(eloSelf * 128, eloSelf * 128 + 128), 0);
      elo.set(E.subarray(eloOppo * 128, eloOppo * 128 + 128), 128);
      const sc = new Float32Array(T);
      for (let b = 0; b < 2; b++) {
        // Atención en la que la consulta depende del Elo de los dos jugadores (16 cabezas de 64)
        layerNorm(t, T, W[`b${b}.ln1.g`], W[`b${b}.ln1.b`], n1);
        linear(n1, T, V[`b${b}.qkv`], null, qkv, 3 * D, D);
        linear(elo, 1, V[`b${b}.eloq`], null, eq, D, 256);
        for (let hh = 0; hh < 16; hh++) {
          const ho = hh * 64;
          for (let i = 0; i < T; i++) {
            let mx = -Infinity;
            for (let j = 0; j < T; j++) {
              let d = 0;
              for (let k = 0; k < 64; k++) d += (qkv[i * 3 * D + ho + k] + eq[ho + k]) * qkv[j * 3 * D + D + ho + k];
              sc[j] = d * 0.125;
              if (sc[j] > mx) mx = sc[j];
            }
            let sum = 0;
            for (let j = 0; j < T; j++) { sc[j] = Math.exp(sc[j] - mx); sum += sc[j]; }
            for (let k = 0; k < 64; k++) {
              let v = 0;
              for (let j = 0; j < T; j++) v += sc[j] * qkv[j * 3 * D + 2 * D + ho + k];
              att[i * D + ho + k] = v / sum;
            }
          }
        }
        linear(att, T, V[`b${b}.out`], W[`b${b}.out.b`], o1, D, D);
        for (let i = 0; i < T * D; i++) t[i] += o1[i];
        // Red de dos capas con GELU
        layerNorm(t, T, W[`b${b}.ln2.g`], W[`b${b}.ln2.b`], n1);
        linear(n1, T, V[`b${b}.ff1`], W[`b${b}.ff1.b`], f1, D, D);
        for (let i = 0; i < T * D; i++) { const v = f1[i]; f1[i] = 0.5 * v * (1 + erf(v / Math.SQRT2)); }
        linear(f1, T, V[`b${b}.ff2`], W[`b${b}.ff2.b`], o1, D, D);
        for (let i = 0; i < T * D; i++) t[i] += o1[i];
      }
      layerNorm(t, T, W["norm.g"], W["norm.b"], n1);
      m.fill(0);
      for (let i = 0; i < T; i++) for (let k = 0; k < D; k++) m[k] += n1[i * D + k] / T;
      layerNorm(m, 1, W["last.g"], W["last.b"], fin);
      linear(fin, 1, V.fc1, W["fc1.b"], logits, 1880, D);
      linear(fin, 1, V.fc31, W["fc31.b"], v1, 128, D);
      for (let i = 0; i < 128; i++) if (v1[i] < 0) v1[i] = 0;
      linear(v1, 1, V.fc3, W["fc3.b"], V.v, 1, 128);
      return { logits: Float32Array.from(logits), value: Math.min(1, Math.max(0, V.v[0] / 2 + 0.5)) };
    }
    return { run, simd: !!gemm, bytes: total * 4 };
  }
  // erf de Abramowitz y Stegun 7.1.26 (error < 1,5·10⁻⁷), para la GELU exacta de PyTorch
  function erf(x) {
    const s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
  }

  /* Probabilidad de cada jugada legal para el que juega (Elo propio y del rival). legal: Chess.legal(s).
     value: puntuación esperada del que juega (0 pierde, 0,5 igualado, 1 gana), según la red. */
  function predict(net, s, legal, eloSelf, eloOppo) {
    const { planes, idx } = encode(s, legal);
    const { logits, value } = net.run(planes, eloCat(eloSelf), eloCat(eloOppo));
    let mx = -Infinity;
    for (const i of idx) if (logits[i] > mx) mx = logits[i];
    const ps = idx.map(i => Math.exp(logits[i] - mx)), tot = ps.reduce((a, b) => a + b, 0);
    return { probs: ps.map(p => p / tot), value };
  }

  /* Elige una jugada como lo haría una persona: al azar según sus probabilidades. temp > 1 la hace más
     imprecisa; las de menos de minP (relativa a la suma) no se juegan (evita disparates muy raros). */
  function sample(probs, { temp = 1, minP = 0.01, rnd = Math.random } = {}) {
    let w = probs.map(p => (p >= minP ? Math.pow(p, 1 / temp) : 0));
    let tot = w.reduce((a, b) => a + b, 0);
    if (!tot) { w = probs.slice(); tot = 1; }
    let r = rnd() * tot;
    for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; }
    return probs.indexOf(Math.max(...probs));
  }

  /* Código del Web Worker: recibe los pesos una vez y luego posiciones (con sus jugadas legales ya calculadas) */
  function workerMain() {
    let net = null;
    self.onmessage = e => {
      const d = e.data;
      try {
        if (d.type === "load") { net = Maia.createNet(Maia.load(d.buf)); self.postMessage({ type: "ready", simd: net.simd }); }
        else if (d.type === "predict") {
          const t0 = Date.now(), r = Maia.predict(net, d.state, d.legal, d.eloSelf, d.eloOppo);
          self.postMessage({ type: "result", id: d.id, probs: r.probs, value: r.value, ms: Date.now() - t0 });
        }
      } catch (err) { self.postMessage({ type: "error", id: d.id, message: String(err && err.message || err) }); }
    };
  }

  return { VOCAB, VIDX, eloCat, encode, load, createNet, predict, sample, workerMain };
})();
