/* ---------- 19e2. 🎯 Preguntas de «toca la casilla» (J8, 1.73.0) ----------
   Para saber si se ha entendido una jugada no basta con leer la explicación: se pregunta por el hecho más importante
   que cambia en el tablero y se contesta tocando una casilla (con el ratón, el dedo o el teclado del tablero, B6).
   ¿Qué pieza queda atacada? ¿Qué pieza da el jaque a la descubierta? ¿En qué casilla se daría el mate? ¿Qué pieza se
   queda sin defensa? ¿Dónde estaba el peón capturado al paso? Las respuestas salen de «¿Qué ha cambiado?» (32-cambios.js),
   que sólo cuenta hechos comprobados en el tablero, así que la corrección no depende del motor.
   Al fallar se da una pista; al segundo fallo se enseña la respuesta. Se usa en el entrenador, al resolver un ejercicio
   (con su jugada), y en el recuadro «¿Qué ha cambiado?» («🎯 Pregúntame»). En el entrenador el resultado queda en la
   memoria de las clases, por tipo de idea, para saber qué cuesta ver. */
const SqQ = { active: false, owner: "", node: null, kind: "", item: null, q: "", hint: "", tries: 0, done: false, ok: false, bad: -1, good: [], shapes: [], msg: "" };
const SQQ_ORDER = ["move", "mate", "check", "threat", "orphan", "undefended", "defends"];
/* El nombre de cada tipo de idea, para la memoria del entrenador */
const SQQ_NAMES = { move: "la captura al paso", mate: "las amenazas de mate", check: "los jaques a la descubierta", threat: "las piezas atacadas", orphan: "las piezas que pierden su defensor", undefended: "las piezas que se quedan sin defensa", defends: "lo que defiende una jugada" };
const sqSide = c => (c === 1 ? "blanca" : "negra");
/* La pregunta de la jugada que lleva a «node» (o null si no cambia nada que se pueda preguntar) */
function sqQuestionFor(node) {
  if (!node || !node.parent || !node.move) return null;
  const items = moveChanges(node), m = node.move, after = node.state, me = node.parent.state.t, N = Chess.sqName;
  const san = numPrefix(node.parent.state) + dispSan(node), moved = chgName(after, m.to);
  for (const kind of SQQ_ORDER) {
    const item = items.find(x => x.kind === kind && x.ans && x.ans.length);
    if (!item) continue;
    const many = item.ans.length > 1 ? " (hay más de una: vale cualquiera)" : "";
    const T = {
      move: [`${san} es una captura al paso. ¿En qué casilla estaba el peón capturado? Toca la casilla.`, `No estaba en ${N(m.to)}, la casilla de llegada: estaba en la misma fila de la que salió el peón que captura.`],
      mate: [`Tras ${san} hay una amenaza de mate en una. ¿En qué casilla se daría el mate?${many} Toca la casilla.`, `Busca una jugada de las ${me === 1 ? "blancas" : "negras"} que dé jaque y deje al rey sin ninguna salida.`],
      check: [`${san} da jaque a la descubierta. ¿Qué pieza da el jaque? Toca su casilla.`, `No es ${moved}, la que se ha movido: mira qué línea hacia el rey ha dejado abierta al apartarse.`],
      threat: [`Tras ${san}, ¿qué pieza ${sqSide(-me)} queda atacada${many}? Toca su casilla.`, `Mira lo que ataca ahora ${moved} (y lo que ha dejado ver al apartarse): busca una pieza sin defensa o que valga más que la que la ataca.`],
      orphan: [`Al capturar en ${N(m.flag === "ep" ? m.to + 16 * me : m.to)}, una pieza ${sqSide(-me)} se ha quedado sin defensor y está atacada. ¿Cuál? Toca su casilla.`, `Piensa a quién defendía la pieza capturada antes de desaparecer.`],
      undefended: [`Con ${san}, una pieza ${sqSide(me)} se ha quedado sin defensa y está atacada. ¿Cuál? Toca su casilla.`, `Piensa a quién defendía ${PIECE_ART[m.piece.toLowerCase()]} cuando estaba en ${N(m.from)}.`],
      defends: [`Tras ${san}, ¿qué pieza ${sqSide(me)} que estaba atacada defiende ahora ${moved}?${many} Toca su casilla.`, `Mira las casillas que toca ${moved} desde ${N(m.to)}.`]
    }[kind];
    return { kind, item, q: T[0], hint: T[1] };
  }
  return null;
}
function sqAsk(node, owner) {
  const Q = sqQuestionFor(node);
  if (!Q) return false;
  Object.assign(SqQ, { active: true, owner, node }, Q, { tries: 0, done: false, ok: false, bad: -1, good: [], shapes: [], msg: "" });
  ui.selected = null;
  renderBoard();
  sqRender();
  boardSay(`Pregunta: ${chessToSpeech(SqQ.q)}`);
  return true;
}
/* Una casilla tocada: acierto (cualquiera de las respuestas), pista al primer fallo, la respuesta al segundo */
function sqAnswer(i) {
  if (!SqQ.active || SqQ.done) return;
  if (cur() !== SqQ.node) { sqStop(); return; }
  const ans = SqQ.item.ans, N = Chess.sqName;
  if (ans.includes(i)) {
    Object.assign(SqQ, { done: true, ok: true, bad: -1, good: ans.slice(), shapes: SqQ.item.shapes, msg: `✔ <b>¡Eso es${SqQ.tries ? "" : ", a la primera"}!</b> ${esc(SqQ.item.txt)}` });
    Sound.play("ok");
  } else {
    SqQ.tries++;
    SqQ.bad = i;
    if (SqQ.tries >= 2) Object.assign(SqQ, { done: true, ok: false, good: ans.slice(), shapes: SqQ.item.shapes, msg: `✗ Era ${ans.map(N).join(" o ")} (en verde): ${esc(SqQ.item.txt)}` });
    else { SqQ.msg = `✗ ${N(i)} no es. <b>Pista:</b> ${esc(SqQ.hint)}`; Sound.play("error"); }
  }
  renderBoard();
  renderShapes();
  sqRender();
  boardSay(chessToSpeech(SqQ.msg.replace(/<[^>]+>/g, "")));
  if (SqQ.done) sqFinished();
}
/* «👁 Ver la respuesta» sin contestar: cuenta como no vista */
function sqReveal() {
  if (!SqQ.active || SqQ.done) return;
  SqQ.tries = Math.max(SqQ.tries, 2);
  Object.assign(SqQ, { done: true, ok: false, bad: -1, good: SqQ.item.ans.slice(), shapes: SqQ.item.shapes, msg: `Era ${SqQ.item.ans.map(Chess.sqName).join(" o ")} (en verde): ${esc(SqQ.item.txt)}` });
  renderBoard();
  renderShapes();
  sqRender();
  sqFinished();
}
/* El resultado: «first» (a la primera), «hint» (con la pista) o «miss» */
const sqResult = () => (SqQ.ok ? (SqQ.tries ? "hint" : "first") : "miss");
function sqFinished() {
  if (SqQ.owner === "coach" && typeof coachIdeaResult === "function") coachIdeaResult(SqQ.kind, sqResult());
}
function sqStop() {
  if (!SqQ.active) return;
  const owner = SqQ.owner;
  Object.assign(SqQ, { active: false, owner: "", node: null, item: null, done: false, bad: -1, good: [], shapes: [], msg: "" });
  renderBoard();
  renderShapes();
  if (owner === "change") renderChange();
  else if (owner === "coach" && Coach.active) coachPanel();
}
/* Sin dibujar nada: al cambiar de posición o de partida, o al cerrar el recuadro que la hacía */
function sqForget() { Object.assign(SqQ, { active: false, owner: "", node: null, item: null, done: false, bad: -1, good: [], shapes: [], msg: "" }); }
/* El bloque de la pregunta, dentro del recuadro de quien la hace */
function sqHtml() {
  if (!SqQ.active) return "";
  let h = `<div class="sqq"><div class="retry-q">🎯 ${esc(SqQ.q)}</div>`;
  if (SqQ.msg) h += `<div class="retry-msg">${SqQ.msg}</div>`;
  if (!SqQ.done) h += `<div class="small">Toca la casilla en el tablero (o llega con el tabulador y elige con las flechas e Intro).</div>`;
  h += `<div class="controls">${SqQ.done ? `<button type="button" class="sm-btn" data-sqq="close">✔ Seguir</button>` : `<button type="button" class="sm-btn" data-sqq="reveal">👁 Ver la respuesta</button>`}</div></div>`;
  return h;
}
function wireSqQ(box) {
  box.querySelectorAll("[data-sqq]").forEach(b => b.onclick = () => (b.dataset.sqq === "reveal" ? sqReveal() : sqStop()));
}
function sqRender() {
  if (SqQ.owner === "change") renderChange();
  else if (SqQ.owner === "coach" && Coach.active) coachPanel();
}
