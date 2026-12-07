/* ---------- 19d0. «🔁 ¿Qué ha cambiado?»: la última jugada, de cualquiera de los dos bandos, explicada (1.72.0) ----------
   Compara la posición anterior con la actual y cuenta sólo hechos comprobados en el tablero, sin motor: qué hace la jugada,
   el jaque (también a la descubierta), qué ataca ahora sin defensa o con una pieza de menos valor, si amenaza mate en una,
   qué pieza se queda sin defensor y qué pieza atacada pasa a estar defendida. Cada hecho lleva sus flechas, que se pueden
   ocultar, y el recuadro se cierra al cambiar de posición. Contra la CPU sirve para entender por qué el rival ha movido. */
const Change = { node: null, data: null, shapes: [], show: true, auto: false };
const chgName = (st, i) => `${PIECE_ART[st.b[i].toLowerCase()]} de ${Chess.sqName(i)}`;
const chgVal = p => Chess.VAL[p.toLowerCase()];
const chgFem = p => "qr".includes(p.toLowerCase());   // la dama, la torre
function chgPieces(st, c, fn) { for (let i = 0; i < 128; i++) { if (i & 0x88) { i += 7; continue; } const x = st.b[i]; if (x !== "." && Chess.color(x) === c && x.toLowerCase() !== "k") fn(i, x); } }
/* La lista de hechos de la jugada que lleva a «node»: [{ kind, txt, shapes: [{ color, from, to }], ans }] (casillas 0x88).
   «ans» son las casillas que responden a la pregunta de ese hecho (J8, 37-preguntas.js): la pieza atacada, la que da el
   jaque a la descubierta, la casilla del mate, la pieza que se queda sin defensa… */
function moveChanges(node) {
  const p = node.parent, before = p.state, after = node.state, m = node.move, me = before.t, op = -me;
  const N = Chess.sqName, out = [];
  const add = (kind, txt, shapes = [], ans = []) => out.push({ kind, txt, shapes, ans });
  const capSq = m.flag === "ep" ? m.to + 16 * me : m.to;
  // Lo que hace la jugada (desarrollo, centro, enroque, captura, columnas, estructura…), sin repetir el jaque
  const motif = describeMotif(node).replace(/\s*(Da jaque\.|¡Jaque mate!)/, "").trim();
  add("move", motif || (m.piece.toLowerCase() === "p" ? `Avanza el peón a ${N(m.to)}.` : `${cap(PIECE_ART[m.piece.toLowerCase()])} pasa de ${N(m.from)} a ${N(m.to)}.`), [{ color: "blue", from: m.from, to: m.to }], m.flag === "ep" ? [capSq] : []);
  // Jaque o mate, y quién lo da
  const k = Chess.kingSq(after.b, op), checkers = k >= 0 ? Chess.attackers(after.b, k, me) : [];
  if (checkers.length) {
    const mate = !Chess.legal(after).length, disc = checkers.filter(i => i !== m.to), direct = checkers.includes(m.to);
    const how = disc.length && direct ? `jaque doble, con ${chgName(after, m.to)} y ${chgName(after, disc[0])}` : disc.length ? `a la descubierta: al apartarse, deja ver ${chgName(after, disc[0])}` : "";
    add("check", mate ? `¡Jaque mate${how ? ` (${how})` : ""}!` : disc.length && direct ? `Da ${how}.` : `Da jaque${how ? ` ${how}` : ""}.`, checkers.map(i => ({ color: "red", from: i, to: k })), disc);
    if (mate) return out;
  }
  // La captura: si el rival puede recuperar en esa casilla
  if (m.captured !== "." && Chess.attackers(after.b, m.to, op).length) add("recapture", `El rival puede recuperar en ${N(m.to)}.`);
  // Lo que ataca ahora y antes no: piezas sin defensa o que valen más que la que ataca (no se afirma que se ganen)
  const targets = [];
  chgPieces(after, op, (i, x) => {
    const was = Chess.attackers(before.b, i, me);
    const fresh = Chess.attackers(after.b, i, me).filter(a => !was.includes(a === m.to ? m.from : a));
    if (!fresh.length || before.b[i] !== x) return;
    const loose = !Chess.attackers(after.b, i, op).length, cheap = fresh.filter(a => chgVal(after.b[a]) < chgVal(x));
    if (loose || cheap.length) targets.push({ i, a: (cheap.length ? cheap : fresh)[0], loose });
  });
  targets.sort((x, y) => chgVal(after.b[y.i]) - chgVal(after.b[x.i]));
  const tShapes = targets.slice(0, 2).map(t => ({ color: "red", from: t.a, to: t.i }));
  const tTxt = t => `${chgName(after, t.i)}${t.loose ? ", que no tiene defensa" : ` con ${PIECE_ART[after.b[t.a].toLowerCase()]}, que vale menos`}`;
  if (targets.length > 1) add("threat", `Ataque doble: ahora ataca ${tTxt(targets[0])}, y ${tTxt(targets[1])}.`, tShapes, targets.map(t => t.i));
  else if (targets.length) add("threat", `Ahora ataca ${tTxt(targets[0])}.`, tShapes, [targets[0].i]);
  // Amenaza de mate en una: si pudiera volver a mover, ¿daría mate? (sólo si no es jaque)
  if (!checkers.length) {
    const again = Object.assign(Chess.clone(after), { t: me, ep: -1 }), L = Chess.legal(again);
    const mates = L.filter(x => { const s3 = Chess.apply(again, x); return Chess.inCheck(s3) && !Chess.legal(s3).length; }), mm = mates[0];
    if (mm) add("mate", `Amenaza mate: si no se defiende, ${formatSan(Chess.san(again, mm, L), settings.lang, me)} sería mate.`, [{ color: "red", from: mm.from, to: mm.to }], [...new Set(mates.map(x => x.to))]);
  }
  // Piezas que se quedan sin defensor: las propias que defendía la pieza movida, y las del rival que defendía la capturada
  const left = [];
  chgPieces(after, me, (i, x) => {
    if (i === m.to || before.b[i] !== x || !Chess.attackers(before.b, i, me).includes(m.from)) return;
    if (!Chess.attackers(after.b, i, me).length && Chess.attackers(after.b, i, op).length) left.push(i);
  });
  if (left.length) add("undefended", `Deja sin defensa ${chgName(after, left[0])}, que está atacad${chgFem(after.b[left[0]]) ? "a" : "o"}.`, Chess.attackers(after.b, left[0], op).slice(0, 1).map(a => ({ color: "yellow", from: a, to: left[0] })).concat([{ color: "yellow", from: left[0], to: left[0] }]), left);
  if (m.captured !== ".") {
    const orphan = [];
    chgPieces(after, op, (i, x) => {
      if (targets.some(t => t.i === i) || before.b[i] !== x || !Chess.attackers(before.b, i, op).includes(capSq)) return;
      if (!Chess.attackers(after.b, i, op).length && Chess.attackers(after.b, i, me).length) orphan.push(i);
    });
    if (orphan.length) add("orphan", `Al capturar, ${chgName(after, orphan[0])} se queda sin defensa.`, [{ color: "yellow", from: orphan[0], to: orphan[0] }], orphan);
  }
  // Defensa nueva (la pieza movida defiende algo que estaba atacado)
  const df = defendedTargets(node);
  if (df.length) add("defends", `Defiende ${df.slice(0, 2).map(i => chgName(after, i)).join(" y ")}, que ${df.length > 1 ? "estaban atacados" : `estaba atacad${chgFem(after.b[df[0]]) ? "a" : "o"}`}.`, df.slice(0, 2).map(i => ({ color: "green", from: m.to, to: i })), df);
  return out;
}

/* ---------- El recuadro ---------- */
function changeWho(node) {
  const mover = node.parent.state.t, side = mover === 1 ? "las blancas" : "las negras";
  if (ui.cpu.on && !ui.cpu.two) return mover === ui.cpu.side ? { who: "El rival", rival: true } : { who: "Tú", rival: false };
  return { who: cap(side), rival: null };
}
function renderChange() {
  const box = $("changeBox"), node = cur();
  if (!Change.data || Change.node !== node) { box.hidden = true; return; }
  const items = Change.data, W = changeWho(node);
  const san = numPrefix(node.parent.state) + dispSan(node);
  // Lo que exige respuesta al otro bando (jaque, ataque, mate, defensor perdido al capturar); «undefended» es lo contrario: una ocasión
  const urgent = items.some(x => ["check", "threat", "mate", "orphan"].includes(x.kind)), chance = items.some(x => x.kind === "undefended");
  const advice = W.rival === true ? (urgent ? "Antes de jugar, decide cómo responder a eso." : chance ? "No crea ninguna amenaza directa, y ha dejado una pieza sin defensa: mira si puedes aprovecharlo." : "No crea ninguna amenaza directa: puedes seguir con tu plan.") : "";
  Change.shapes = Change.show ? items.flatMap(x => x.shapes) : [];
  box.hidden = false;
  // J8: con una pregunta abierta, la lista (que tiene la respuesta) espera a que se conteste
  const asking = SqQ.active && SqQ.owner === "change" && SqQ.node === node, hide = asking && !SqQ.done;
  const canAsk = !SqQ.active && items.some(x => x.ans && x.ans.length);
  box.innerHTML = `<div class="retry-head">🔁 ¿Qué ha cambiado? <span class="small">· ${esc(W.who)} ${W.rival === false ? "has jugado" : W.rival ? "ha jugado" : "han jugado"} ${esc(san)}</span></div>
    ${asking ? sqHtml() : ""}
    ${hide ? "" : `<ul class="scan-list">${items.map(x => `<li>${esc(x.txt)}</li>`).join("")}</ul>`}
    ${advice && !hide ? `<div class="small">${esc(advice)}</div>` : ""}
    ${Change.auto ? `<div class="small">🧭 Modo guiado: se abre solo cuando la jugada de la CPU exige respuesta. Se desactiva con «🧭 Guiado».</div>` : ""}
    <div class="controls">${canAsk ? `<button type="button" class="sm-btn" data-chg="ask" title="Una pregunta sobre esta jugada que se contesta tocando una casilla del tablero">🎯 Pregúntame</button>` : ""}${hide ? "" : `<button type="button" class="sm-btn" data-chg="arrows" aria-pressed="${Change.show}">${Change.show ? "🙈 Ocultar flechas" : "🏹 Mostrar flechas"}</button>`}<button type="button" class="sm-btn" data-chg="close">Cerrar</button></div>
    <div class="small">Sólo cuenta lo que se ve en el tablero (quién ataca y defiende cada pieza); si se gana algo, lo dirá el cálculo.</div>`;
  box.querySelectorAll("[data-chg]").forEach(b => b.onclick = () => {
    if (b.dataset.chg === "close") closeChange();
    else if (b.dataset.chg === "ask") { if (!sqAsk(node, "change")) toast("Esta jugada no deja nada que preguntar."); }
    else { Change.show = !Change.show; renderChange(); }
  });
  wireSqQ(box);
  renderShapes();
}
function closeChange() { if (SqQ.active && SqQ.owner === "change") sqForget(); Change.node = null; Change.data = null; Change.shapes = []; $("changeBox").hidden = true; renderShapes(); }
/* «🔁 ¿Qué ha cambiado?» (tecla Q). Contra la CPU cuenta como ayuda, como «Lee el tablero» */
function whatChanged() {
  const node = cur();
  if (Change.node === node && !$("changeBox").hidden) { closeChange(); return; }
  if (!node.parent || !node.move) { toast("Todavía no se ha jugado nada: haz una jugada o avanza por la partida."); return; }
  const blocked = cpuHelpMode() && ui.cpu.thinking ? "Espera a que juegue la CPU." : editor.active ? "Cierra antes el editor de posición." : !cpuHelpMode() && quiz() ? "Termina antes el ejercicio o la partida." : null;
  if (blocked) { toast(blocked); return; }
  noteCpuHelp();
  Object.assign(Change, { node, data: moveChanges(node), auto: false });
  renderChange();
}
