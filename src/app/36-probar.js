/* ---------- 19e. 🧪 Probar continuaciones sin tocar la partida (J7, 1.73.0) ----------
   Las jugadas que se hacen en el modo prueba se añaden al árbol como una rama temporal: se puede ir y volver entre
   ellas (por ejemplo, probar Aa4, volver, probar Axc6) y pedir la respuesta del motor o cómo sigue cada rama. Al terminar
   se borran todas, y la partida, sus comentarios y sus variantes quedan como estaban; en el estudio también se pueden
   conservar como variante. Mientras dura, nada se guarda (ni en la biblioteca ni en el borrador): lo que se haya
   cambiado en la partida de verdad (un comentario) se guarda al terminar.
   Se usa en el estudio (botón «🧪 Probar») y en el entrenador, con el ejercicio ya resuelto. */
const Sandbox = { active: false, owner: "", base: null, created: new Set(), touched: false, busy: false, answer: "", token: 0 };
function sandboxStart(owner = "study") {
  if (Sandbox.active) return;
  if (editor.active) { toast("Cierra antes el editor de posición."); return; }
  if (owner === "study" && quiz()) { toast("Termina antes el ejercicio o la partida."); return; }
  if (owner === "coach" && !(Coach.active && ["solved", "shown"].includes(Coach.state))) return;
  stopAutoplay();
  if (SqQ.active) sqForget();
  Object.assign(Sandbox, { active: true, owner, base: cur(), created: new Set(), touched: false, busy: false, answer: "" });
  render();
  sandboxRender();
}
/* Una jugada en el tablero durante la prueba: si ya existía se recorre; si no, se crea en la rama temporal */
function sandboxMove(move) {
  const n = cur(), existing = n.children.find(c => Pgn.sameMove(c.move, move));
  const child = existing || Pgn.addMove(n, move);
  if (!existing) Sandbox.created.add(child);
  game.current = child;
  ui.selected = null;
  Sandbox.answer = "";
  soundFor(child);
  render();
  sandboxRender();
}
/* Terminar: sin «keep» se borra la rama temporal y se vuelve a donde empezó; con «keep» se queda como variante */
function sandboxStop(keep = false) {
  if (!Sandbox.active) return;
  const { created, base, owner, touched } = Sandbox;
  Object.assign(Sandbox, { active: false, owner: "", busy: false, answer: "", created: new Set() });
  Sandbox.token++;
  if (keep) { if (created.size || touched) markDirty(); }
  else {
    for (const c of created) if (!created.has(c.parent)) Pgn.deleteNode(c);
    game.current = base;
    if (touched) markDirty();
  }
  ui.selected = null;
  $("sandboxBox").hidden = true;
  render();
  if (owner === "coach") coachPanel();
  if (keep && created.size) toast("➕ Las jugadas de la prueba se quedan como variante.");
}
/* Al cambiar de partida (setGame) la prueba deja de tener sentido: se olvida sin tocar nada */
function sandboxForget() { if (!Sandbox.active) return; Object.assign(Sandbox, { active: false, owner: "", busy: false, answer: "", created: new Set() }); Sandbox.token++; $("sandboxBox").hidden = true; }
/* Lo que hay que mirar en una línea, jugada a jugada (con «me», Tú / Rival; sin él, Blancas / Negras) */
function lineStepsHtml(state, ucis, n = 4, me = 0) {
  const g = Pgn.newGame(Chess.toFen(state));
  let node = g.root;
  const steps = [];
  for (let k = 0; k < Math.min(n, ucis.length); k++) {
    const m = Chess.moveFromUci(node.state, ucis[k]);
    if (!m) break;
    const before = node.state, c = Pgn.addMove(node, m);
    const who = me ? (before.t === me ? "Tú" : "Rival") : before.t === 1 ? "Blancas" : "Negras";
    steps.push(`<li>${who}: <b>${esc(numPrefix(before) + formatSan(c.san, settings.lang, before.t))}</b> — ${esc(thinkStepText(c, ucis[k + 1]))}</li>`);
    node = c;
  }
  return steps.length ? `<ol>${steps.join("")}</ol>` : "";
}
/* El motor desde la posición de la prueba: «reply» hace su jugada; «cont» explica cómo sigue. Una respuesta que llega
   cuando ya se ha cambiado de posición o de prueba se descarta */
async function sandboxEngine(kind) {
  if (!Sandbox.active || Sandbox.busy) return;
  const node = cur();
  if (gameStatus(node).over) { Sandbox.answer = "La partida ha terminado en esta posición."; sandboxRender(); return; }
  if (!Engine.ready) { toast("El motor aún se está cargando."); return; }
  const tok = ++Sandbox.token;
  Sandbox.busy = true;
  Sandbox.answer = "";
  sandboxRender();
  const r = await evalState(node.state, Engine.kind === "stockfish" ? 1200 : 1500, 1);
  if (tok !== Sandbox.token || !Sandbox.active) return;
  Sandbox.busy = false;
  if (cur() !== node) { sandboxRender(); return; }
  const l = r && r.lines && r.lines[0];
  if (!l || !l.pv || !l.pv.length) { Sandbox.answer = "El motor no ha devuelto ninguna jugada: inténtalo otra vez."; sandboxRender(); return; }
  if (kind === "reply") { const m = Chess.moveFromUci(node.state, l.pv[0]); if (m) { sandboxMove(m); return; } }
  const me = Sandbox.owner === "coach" && Coach.ex ? Coach.ex.node.state.t : 0;
  Sandbox.answer = `Desde aquí, según ${esc(Engine.name || "el motor")} (${esc(fmtEval(lineEv(l)))}):${lineStepsHtml(node.state, l.pv, 4, me)}`;
  sandboxRender();
}
const sandboxCount = () => Sandbox.created.size;
function sandboxHtml() {
  const n = sandboxCount(), coach = Sandbox.owner === "coach", ex = coach && Coach.ex;
  const rel = cur() === Sandbox.base ? "Estás donde empezó la prueba." : `Estás en ${esc(cur().parent ? numPrefix(cur().parent.state) + dispSan(cur()) : "el inicio")}.`;
  let h = `<div class="retry-head">🧪 Probando sin tocar la partida <span class="small">· ${n} jugada${n === 1 ? "" : "s"} de prueba</span></div>
    <div class="small">Mueve las piezas de los dos bandos. Puedes volver atrás y probar otra cosa: al terminar, lo probado desaparece. ${rel}</div>
    <div class="controls">
      <button type="button" class="sm-btn primary" data-sbx="reply"${Sandbox.busy ? " disabled" : ""} title="El motor juega su respuesta en esta posición">▶ Respuesta del motor</button>
      <button type="button" class="sm-btn" data-sbx="cont"${Sandbox.busy ? " disabled" : ""} title="El motor explica cómo seguiría desde aquí, jugada a jugada">❓ ¿Cómo sigue?</button>
      <button type="button" class="sm-btn" data-sbx="base"${cur() === Sandbox.base ? " disabled" : ""} title="Vuelve a la posición donde empezó la prueba (lo probado sigue ahí para compararlo)">↩ Volver al inicio de la prueba</button>`;
  if (coach && ex) {
    h += `<button type="button" class="sm-btn" data-sbx="ex"${cur() === ex.node ? " disabled" : ""} title="La posición del ejercicio, antes de tu jugada">🎯 Posición del ejercicio</button>`;
    if (Coach.played && Coach.played.uci !== ex.best) h += `<button type="button" class="sm-btn" data-sbx="engine" title="Desde la posición del ejercicio, juega la del motor para compararla con la tuya">⇄ Probar la del motor</button>`;
  }
  if (!coach) h += `<button type="button" class="sm-btn" data-sbx="keep"${n ? "" : " disabled"} title="Termina y conserva lo probado como variante de la partida">➕ Quedármela como variante</button>`;
  h += `<button type="button" class="sm-btn danger" data-sbx="stop" title="Borra lo probado y vuelve a donde empezó">✔ Terminar la prueba</button></div>`;
  if (Sandbox.busy) h += `<div class="small">⏳ ${esc(Engine.name || "El motor")} piensa…</div>`;
  if (Sandbox.answer) h += `<div class="coach-msg">${Sandbox.answer}</div>`;
  return h;
}
function wireSandbox(box) {
  box.querySelectorAll("[data-sbx]").forEach(b => b.onclick = () => sandboxAction(b.dataset.sbx));
}
function sandboxAction(a) {
  if (!Sandbox.active) return;
  const ex = Coach.ex;
  if (a === "reply" || a === "cont") sandboxEngine(a);
  else if (a === "base") { goTo(Sandbox.base); sandboxRender(); }
  else if (a === "ex" && ex) { goTo(ex.node); sandboxRender(); }
  else if (a === "engine" && ex) { goTo(ex.node); const m = Chess.moveFromUci(ex.node.state, ex.best); if (m) sandboxMove(m); }
  else if (a === "keep") sandboxStop(true);
  else if (a === "stop") sandboxStop(false);
}
/* En el estudio, su recuadro; en el entrenador, dentro del recuadro del entrenador */
function sandboxRender() {
  if (!Sandbox.active) { $("sandboxBox").hidden = true; return; }
  if (Sandbox.owner === "coach") { $("sandboxBox").hidden = true; coachPanel(); return; }
  const box = $("sandboxBox");
  box.hidden = false;
  box.innerHTML = sandboxHtml();
  wireSandbox(box);
}
