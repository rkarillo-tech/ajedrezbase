/* ---------- 🧠 Rival humano con Maia-2 ----------
   Maia-2 (CSSLab, Universidad de Toronto; licencia MIT) es una red neuronal entrenada con millones de partidas rápidas
   de Lichess: para cada posición da la probabilidad de cada jugada según la haría una persona de un Elo dado.
   El rival humano elige al azar con esas probabilidades, así que comete los errores típicos de su nivel.
   Comparada con el rival de «Stockfish + reglas» sobre 3000 posiciones de partidas rápidas reales de octubre de 2026
   (notas/v1.70.0.md): su jugada favorita es la que hizo la persona el 53 % de las veces (39,7 % antes) y juega fuera
   de las 5 mejores de Stockfish el 27 % de las veces, como las personas (26 %; antes, el 7 %).
   La red (src/maia.js, cálculo propio sin bibliotecas) va en un Web Worker; los pesos (assets/maia/maia2-rapid.bin,
   28 MB) se descargan una sola vez del sitio de AjedrezBase y se guardan en el navegador (IndexedDB), así que después
   funciona sin conexión. Si no está o falla, el rival sigue jugando con Stockfish y reglas. */
const MAIA_FILE = "assets/maia/maia2-rapid.bin", MAIA_KEY = "maia2-rapid-1", MAIA_LS = "ajedrezMaia", MAIA_MB = 28;
const maiaStored = () => !!LS.get(MAIA_LS, null);
const MaiaRival = {
  w: null, local: null, ready: false, stored: false, busy: null, progress: 0, error: "", simd: false, seq: 0, wait: new Map(), ms: 0,
  url() { return (servedOverHttp() ? "" : B3_MODEL_WEB) + MAIA_FILE; },
  /* Deja la red lista: la copia guardada o, si no hay, la descarga (con progreso). Devuelve si se ha podido. */
  load() {
    if (this.ready) return Promise.resolve(true);
    if (this.busy) return this.busy;
    this.error = "";
    this.busy = (async () => {
      let cached = false;
      try {
        let buf = await EngineCache.get(MAIA_KEY), saved = true;
        cached = buf instanceof ArrayBuffer && buf.byteLength >= 1e6;
        if (!cached) {
          buf = await this.download();
          saved = !!(await EngineCache.put(MAIA_KEY, buf));
          if (!saved) console.warn("Maia-2: no se pudo guardar en el navegador (¿sin espacio?); se usará sólo en esta sesión");
        }
        const bytes = buf.byteLength;
        await this.start(buf);
        // 1.70.1: «descargada en este navegador» sólo si de verdad quedó guardada y arranca (antes se decía aunque fallara el guardado)
        this.stored = saved;
        if (saved) LS.set(MAIA_LS, { v: 1, bytes, at: Date.now() });
        else { try { localStorage.removeItem(MAIA_LS); } catch {} }
        this.ready = true;
        return true;
      } catch (e) {
        console.warn("Maia-2:", e);
        this.error = isNetErr(e) ? netMsg() : (e && e.message) || String(e);
        // La copia guardada no arranca (dañada o de otra versión): se borra para descargarla de nuevo la próxima vez
        // (si sólo tardó demasiado, en un dispositivo lento, se conserva)
        if (cached && !/a tiempo/.test(this.error)) { await EngineCache.del(MAIA_KEY); try { localStorage.removeItem(MAIA_LS); } catch {} }
        return false;
      } finally {
        this.busy = null; this.progress = 0;
        renderMaiaStatus();
      }
    })();
    renderMaiaStatus();
    return this.busy;
  },
  async download() {
    const res = await fetch(this.url());
    if (!res.ok) throw Error(`el sitio de AjedrezBase respondió ${res.status}`);
    const total = +res.headers.get("Content-Length") || MAIA_MB * 1e6;
    let buf;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader(), parts = [];
      let got = 0, shown = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value); got += value.length;
        this.progress = Math.min(0.99, got / total);
        if (this.progress - shown >= 0.02) { shown = this.progress; renderMaiaStatus(); }
      }
      const out = new Uint8Array(got);
      let o = 0;
      for (const p of parts) { out.set(p, o); o += p.length; }
      buf = out.buffer;
    } else buf = await res.arrayBuffer();
    if (String.fromCharCode(...new Uint8Array(buf, 0, 6)) !== "MAIA2W") throw Error("lo descargado no es la red Maia-2");
    return buf;
  },
  /* La red en su propio Worker (con el código de src/maia.js); si el navegador no deja crearlo, en la página */
  start(buf) {
    return new Promise((res, rej) => {
      let w, url;
      try {
        url = URL.createObjectURL(new Blob([$("maiaLib").textContent + "\nMaia.workerMain();"], { type: "application/javascript" }));
        w = new Worker(url);
      } catch {
        try { this.local = Maia.createNet(Maia.load(buf)); this.simd = this.local.simd; res(); } catch (e) { rej(e); }
        return;
      }
      const fail = msg => {
        clearTimeout(timer);
        try { w.terminate(); } catch {}
        if (this.w === w) { this.w = null; this.ready = false; }
        for (const f of this.wait.values()) f(null);
        this.wait.clear();
        rej(Error(msg));
      };
      const timer = setTimeout(() => fail("la red no ha arrancado a tiempo"), 60000);
      w.onmessage = e => {
        const d = e.data || {};
        if (d.type === "ready") { clearTimeout(timer); URL.revokeObjectURL(url); this.w = w; this.simd = !!d.simd; res(); }
        else if (d.type === "result" || d.type === "error") {
          const f = this.wait.get(d.id);
          if (f) { this.wait.delete(d.id); f(d.type === "result" ? d : null); }
          else if (d.type === "error" && !this.w) fail(d.message);
        }
      };
      w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail("la red ha fallado al ejecutarse"); };
      w.postMessage({ type: "load", buf }, [buf]);
    });
  },
  /* Probabilidad de cada jugada de legal (Chess.legal) para un jugador de eloSelf contra eloOppo; null si no se puede */
  predict(state, legal, eloSelf, eloOppo) {
    if (!this.ready) return Promise.resolve(null);
    const t0 = Date.now();
    if (this.local) {
      try { const r = Maia.predict(this.local, state, legal, eloSelf, eloOppo); this.ms = Date.now() - t0; return Promise.resolve(r); }
      catch { return Promise.resolve(null); }
    }
    const id = ++this.seq;
    return new Promise(res => {
      const timer = setTimeout(() => { this.wait.delete(id); res(null); }, 20000);
      this.wait.set(id, d => { clearTimeout(timer); if (d) this.ms = d.ms; res(d); });
      try {
        this.w.postMessage({ type: "predict", id, state: { b: state.b, t: state.t, c: state.c, ep: state.ep },
          legal: legal.map(m => ({ from: m.from, to: m.to, promotion: m.promotion || "", flag: m.flag || "" })), eloSelf, eloOppo });
      } catch { this.wait.delete(id); clearTimeout(timer); res(null); }
    });
  },
  async remove() {
    if (this.w) { try { this.w.terminate(); } catch {} }
    this.w = null; this.local = null; this.ready = false;
    await EngineCache.del(MAIA_KEY);
    try { localStorage.removeItem(MAIA_LS); } catch {}
    this.stored = false;
    renderMaiaStatus();
  }
};

/* Cuánto se aparta de lo más probable: Maia-2 distingue Elos entre 1100 y 2000; por debajo se le añade imprecisión
   y por encima se le quita (elige más a menudo lo que casi todos jugarían). Con poco tiempo en el reloj, más imprecisa. */
function maiaTemp(elo, side) {
  let t = elo < 1100 ? 1 + (1100 - elo) / 1000 : elo > 2000 ? Math.max(0.7, 1 - (elo - 2000) / 1000) : 1;
  if (Clock.running && Clock.base) { const left = clockLeft(side); if (left < Math.max(15000, Clock.base * 0.1)) t *= 1.25; }
  return t;
}
/* Puntuación esperada (0-1) del bando que juega → evaluación «cp» desde las blancas, para aceptar o no tablas */
function maiaEval(value, turn) {
  const w = Math.min(0.99, Math.max(0.01, turn === 1 ? value : 1 - value));
  return { cp: Math.round(Math.log(w / (1 - w)) / 0.00368208) };
}
/* La jugada del rival humano con Maia-2, o null si no se puede (entonces juega con Stockfish y reglas) */
async function maiaCpuMove(node, elo) {
  const s = node.state, L = Chess.legal(s);
  const r = await MaiaRival.predict(s, L, elo, elo);
  if (!r || !r.probs || r.probs.length !== L.length) return null;
  ui.cpu.lastEval = maiaEval(r.value, s.t);
  return Chess.uci(L[Maia.sample(r.probs, { temp: maiaTemp(elo, s.t), minP: 0.01 })]);
}
/* Antes de empezar contra el rival humano: si hace falta descargar la red, se pregunta una vez */
function maiaAskDownload() {
  const ok = confirm(`🧠 El rival humano puede jugar con Maia-2, una red neuronal entrenada con millones de partidas de Lichess: elige sus jugadas como una persona de su Elo, con sus errores típicos.\n\nSe descarga una sola vez (${MAIA_MB} MB) y después funciona sin conexión.\n\n¿Descargarla ahora? Si no, el rival juega con Stockfish y reglas (lo puedes cambiar en «Cómo decide el rival humano»).`);
  if (!ok) { settings.humanEngine = "rules"; saveSettings(); }
  return ok;
}
function maiaPrepare() {
  if (MaiaRival.ready) return;
  const first = !maiaStored();
  MaiaRival.load().then(ok => {
    if (!ui.cpu.on || !ui.cpu.maia) return;
    if (!ok) toast(`No se pudo preparar Maia-2 (${MaiaRival.error}): el rival juega con Stockfish y reglas.`, 6000);
    else if (first) toast("🧠 Maia-2 lista: el rival humano ya juega con la red neuronal.", 3500);
    cpuPanel();
  });
}
const maiaShort = () => (MaiaRival.ready ? "🧠 Maia-2" : MaiaRival.busy ? `🧠 Maia-2 (${MaiaRival.progress ? "descargando " + Math.round(MaiaRival.progress * 100) + " %" : "preparando"})` : "🎲 Stockfish y reglas");

/* Estado en ⚙ Ajustes › Motor y en el diálogo de jugar */
function renderMaiaStatus() {
  const st = $("maiaStatus"), btns = $("maiaBtns");
  if (st) {
    const kb = (LS.get(MAIA_LS, null) || {}).bytes;
    st.textContent = MaiaRival.ready ? `🟢 Lista ${MaiaRival.stored ? "en este navegador" : "sólo en esta sesión: no se pudo guardar en el navegador (¿sin espacio?), así que sin conexión no estará la próxima vez"}${MaiaRival.ms ? ` · ${MaiaRival.ms} ms por jugada` : ""}${MaiaRival.simd ? "" : " (sin SIMD: más lenta)"}.`
      : MaiaRival.busy ? `⏳ ${MaiaRival.progress ? `Descargando… ${Math.round(MaiaRival.progress * 100)} %` : "Preparando…"}`
      : maiaStored() ? `💾 Descargada en este navegador (${kb ? Math.round(kb / 1e6) : MAIA_MB} MB): se prepara al jugar contra el rival humano.`
      : `⚪ Sin descargar (${MAIA_MB} MB, una sola vez). Se pide al jugar contra el rival humano con «🧠 Maia-2».${MaiaRival.error ? ` Último intento: ${MaiaRival.error}.` : ""}`;
    const html = MaiaRival.busy ? "" : maiaStored() || MaiaRival.ready ? '<button class="sm-btn" data-maia="del" title="Borra la red de este navegador para liberar espacio; se puede volver a descargar">🗑 Borrar Maia-2</button>'
      : `<button class="sm-btn info-btn" data-maia="get">⬇ Descargar Maia-2 (${MAIA_MB} MB)</button>`;
    if (btns && btns.dataset.html !== html) { btns.innerHTML = html; btns.dataset.html = html; }
  }
  const info = $("cpuMaiaInfo");
  if (info) {
    const show = !!humanElo($("cpuLevel").value) && $("cpuOpponent").value !== "two" && $("cpuHumanEngine").value === "maia";
    info.hidden = !show;
    if (show) info.textContent = maiaStored() ? "🧠 Maia-2 ya está en este navegador: funciona sin conexión."
      : MaiaRival.ready ? "🧠 Maia-2 está lista en esta sesión, pero no se pudo guardar en el navegador: sin conexión no estará la próxima vez."
      : `🧠 La primera vez hay que descargar la red Maia-2 (${MAIA_MB} MB, una sola vez). Mientras se descarga, el rival juega las primeras jugadas con el libro de aperturas.`;
  }
  if (ui.cpu.on && ui.cpu.maia && !ui.cpu.two) {
    const now = maiaShort();
    if (now !== ui.cpu.maiaShown) { ui.cpu.maiaShown = now; cpuPanel(); }
  }
}
renderMaiaStatus();
$("maiaBtns").onclick = async e => {
  const b = e.target.closest("[data-maia]");
  if (!b) return;
  if (b.dataset.maia === "get") {
    if (await MaiaRival.load()) toast("🧠 Maia-2 descargada: el rival humano ya puede usarla, también sin conexión.", 4000);
    else toast(`No se pudo descargar Maia-2: ${MaiaRival.error}.`, 6000);
  } else if (confirm("¿Borrar la red Maia-2 de este navegador? El rival humano jugará con Stockfish y reglas hasta que la vuelvas a descargar.")) {
    await MaiaRival.remove();
    toast("Maia-2 borrada de este navegador.");
  }
};
