#!/usr/bin/env node
/* Pruebas de Maia-2 (src/maia.js) con los pesos reales (assets/maia/maia2-rapid.bin): vocabulario, codificación de la
   posición, las probabilidades publicadas por maia2 (PyTorch), el cálculo con SIMD frente al de JavaScript puro,
   la simetría entre blancas y negras y la elección de jugada. Uso: node tests/test_maia.js */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const { Chess, Maia } = new Function(["core.js", "maia.js"].map(f => fs.readFileSync(path.join(ROOT, "src", f), "utf8")).join("\n") + ";return { Chess, Maia };")();

const fallos = [];
function comprobar(cond, msg) {
  console.log((cond ? "  ✓ " : "  ✗ ") + msg);
  if (!cond) { fallos.push(msg); if (process.env.GITHUB_ACTIONS) console.log(`::error title=Prueba fallida::${msg}`); }
}
const t0 = Date.now();
const START = Chess.START_FEN;
const probsOf = (net, fen, a, b) => {
  const s = Chess.parseFen(fen), L = Chess.legal(s), r = Maia.predict(net, s, L, a, b);
  const m = {}; L.forEach((x, i) => { m[Chess.uci(x)] = r.probs[i]; });
  return { m, value: r.value, top: Object.entries(m).sort((x, y) => y[1] - x[1]) };
};

console.log("Vocabulario y franjas de Elo");
comprobar(Maia.VOCAB.length === 1880 && new Set(Maia.VOCAB).size === 1880, "1880 jugadas distintas, como maia2");
comprobar(Maia.VIDX.get("g1f3") === 169 && Maia.VIDX.get("b1c3") === 44 && Maia.VOCAB[0] === "a1h8" && Maia.VOCAB[1879] === "h7g8n", "en el orden de maia2 (python-chess): g1f3 es la 169, b1c3 la 44, la primera a1h8 y la última h7g8n");
comprobar(["e1g1", "e1c1", "a7a8q", "b7a8n", "g7h8r"].every(u => Maia.VIDX.has(u)) && !Maia.VIDX.has("a2a1q"), "incluye los enroques y las coronaciones blancas (las negras se ven reflejadas)");
comprobar([[800, 0], [1099, 0], [1100, 1], [1550, 5], [1999, 9], [2000, 10], [2600, 10]].every(([e, c]) => Maia.eloCat(e) === c), "franjas de Elo: <1100, de 100 en 100 y ≥2000");

console.log("Codificación de la posición");
{
  const s = Chess.parseFen(START), { planes, idx } = Maia.encode(s, Chess.legal(s));
  const on = (ch, sq) => planes[ch * 64 + sq] === 1;
  comprobar(on(0, 8) && on(0, 15) && on(5, 4) && on(6, 48) && on(11, 60) && on(3, 0) && on(9, 63), "posición inicial: peones, reyes y torres en sus planos (a1 = 0)");
  comprobar([12, 13, 14, 15, 16].every(ch => planes.subarray(ch * 64, ch * 64 + 64).every(v => v === 1)) && planes.subarray(17 * 64).every(v => v === 0), "turno y los cuatro enroques llenos; sin casilla al paso");
  comprobar(idx.length === 20 && idx.every(i => i >= 0), "las 20 jugadas legales están en el vocabulario");
  // Con negras se da la vuelta al tablero: la misma posición con los colores cambiados se codifica igual
  const a = Chess.parseFen("r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4");
  const b = Chess.parseFen("rnbqk2r/pppp1ppp/5n2/2b1p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 4 4");
  const ea = Maia.encode(a, Chess.legal(a)), eb = Maia.encode(b, Chess.legal(b));
  comprobar(ea.planes.every((v, i) => v === eb.planes[i]) && JSON.stringify([...ea.idx].sort()) === JSON.stringify([...eb.idx].sort()), "con negras se refleja el tablero y se cambian los colores (como python-chess mirror)");
  const c = Chess.parseFen("rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b Kq e3 0 3");
  const ec = Maia.encode(c, Chess.legal(c));
  const lleno = ch => ec.planes.subarray(ch * 64, ch * 64 + 64).every(v => v === 1), vacio = ch => ec.planes.subarray(ch * 64, ch * 64 + 64).every(v => v === 0);
  // Juegan negras con e3 al paso y enroques «Kq»: reflejado, al paso en e6; las negras (q) pasan a «Q» y las blancas (K) a «k»
  comprobar(ec.planes[17 * 64 + 5 * 8 + 4] === 1 && vacio(13) && lleno(14) && lleno(15) && vacio(16), "con negras, la casilla al paso y los enroques también se reflejan");
  const d = Chess.parseFen("rnbqkbnr/pppp1ppp/8/8/4p3/8/PPPPPPPP/RNBQKBNR w KQkq e6 0 3");
  comprobar(Maia.encode(d, Chess.legal(d)).planes.subarray(17 * 64).every(v => v === 0), "la casilla al paso sólo cuenta si la captura es legal (como en las partidas de entrenamiento)");
}

console.log("La red, con los pesos de assets/maia/maia2-rapid.bin");
const file = path.join(ROOT, "assets", "maia", "maia2-rapid.bin");
const buf = fs.readFileSync(file);
comprobar(buf.length > 25e6 && buf.length < 32e6, `el archivo de pesos pesa ${(buf.length / 1e6).toFixed(1)} MB`);
let t1 = Date.now();
const W = Maia.load(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
const net = Maia.createNet(W), netJs = Maia.createNet(W, { simd: false });
comprobar(net.simd, `se usa el producto de matrices con SIMD de WebAssembly (carga en ${Date.now() - t1} ms)`);
t1 = Date.now();
const ini = probsOf(net, START, 1500, 1500);
const ms = Date.now() - t1;
comprobar(Math.abs(ini.m.g1f3 - 0.334) < 0.01 && Math.abs(ini.m.b1c3 - 0.241) < 0.01 && Math.abs(ini.m.b1a3 - 0.076) < 0.01,
  `posición inicial, 1500 contra 1500: Cf3 ${(ini.m.g1f3 * 100).toFixed(1)} %, Cc3 ${(ini.m.b1c3 * 100).toFixed(1)} %, Ca3 ${(ini.m.b1a3 * 100).toFixed(1)} % (maia2 en PyTorch: 33,4 · 24,1 · 7,6)`);
comprobar(Math.abs(ini.value - 0.409) < 0.02, `valoración de la posición inicial para las blancas ≈ 0,41 (${ini.value.toFixed(3)})`);
const chig = probsOf(net, "r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/5N1P/PPBN1PP1/R1BQR1K1 w - - 0 13", 1500, 1500);
comprobar(chig.top[0][0] === "d2f1" && chig.top[0][1] > 0.6, `Ruy López, Chigorin: lo más jugado a 1500 es Cf1 (${(chig.top[0][1] * 100).toFixed(0)} %; maia2: ≈ 66 %)`);
{
  const s = Chess.parseFen(START), { planes } = Maia.encode(s, Chess.legal(s));
  const a = net.run(planes, 5, 5).logits, b = netJs.run(planes, 5, 5).logits;
  let d = 0;
  for (let i = 0; i < 1880; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
  comprobar(d < 1e-3, `el cálculo con SIMD y el de JavaScript puro coinciden (máxima diferencia ${d.toExponential(1)})`);
}
// Simetría: la misma posición con los colores cambiados da las mismas probabilidades (jugadas reflejadas)
{
  const wfen = "r2q1rk1/pp2bppp/2n1bn2/3p4/3P4/2NBBN2/PP3PPP/R2Q1RK1 w - - 4 11", bfen = "r2q1rk1/pp3ppp/2nbbn2/3p4/3P4/2N1BN2/PP2BPPP/R2Q1RK1 b - - 4 11";
  const pw = probsOf(net, wfen, 1300, 1700), pb = probsOf(net, bfen, 1300, 1700);
  const flip = u => u[0] + (9 - +u[1]) + u[2] + (9 - +u[3]) + u.slice(4);
  const d = Math.max(...Object.entries(pw.m).map(([u, p]) => Math.abs(p - (pb.m[flip(u)] ?? 9))));
  comprobar(d < 1e-5 && Math.abs(pw.value - pb.value) < 1e-5, "blancas y negras se tratan igual: posición reflejada, mismas probabilidades");
}
// El Elo importa: la misma posición, con otro nivel, da otras probabilidades
{
  const fen = "r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/5N1P/PPBN1PP1/R1BQR1K1 w - - 0 13";
  const f = probsOf(net, fen, 1100, 1100), g = probsOf(net, fen, 1900, 1900);
  const d = Math.max(...Object.keys(f.m).map(u => Math.abs(f.m[u] - g.m[u])));
  comprobar(d > 0.02, `con otro Elo cambian las probabilidades (hasta ${(d * 100).toFixed(1)} puntos entre 1100 y 1900)`);
}
comprobar(ms < 3000, `una posición tarda ${ms} ms`);

console.log("Elección de la jugada");
{
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const probs = [0.6, 0.3, 0.095, 0.005];
  const n = [0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) n[Maia.sample(probs, { rnd })]++;
  comprobar(Math.abs(n[0] / 20000 - 0.603) < 0.02 && Math.abs(n[1] / 20000 - 0.302) < 0.02 && n[3] === 0, `al azar según las probabilidades (${n.map(x => (x / 200).toFixed(0) + " %").join(", ")}) y nunca las de menos del 1 %`);
  const m = [0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) m[Maia.sample(probs, { rnd, temp: 0.5 })]++;
  comprobar(m[0] > n[0] * 1.15, "con menos «temperatura» elige más a menudo la más probable (rival más fuerte)");
}

console.log(fallos.length ? `\n${fallos.length} prueba(s) de Maia-2 fallida(s) (${((Date.now() - t0) / 1000).toFixed(1)} s).` : `\nTodas las pruebas de Maia-2 superadas (${((Date.now() - t0) / 1000).toFixed(1)} s).`);
process.exit(fallos.length ? 1 : 0);
