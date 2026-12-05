#!/usr/bin/env python3
"""Genera assets/maia/maia2-rapid.bin (los pesos de Maia-2 «rapid» para el rival humano) a partir del modelo ONNX.

Maia-2 (CSSLab, Universidad de Toronto, NeurIPS 2024) es una red neuronal entrenada con partidas rápidas de Lichess
que predice qué jugada haría una persona de un Elo dado. Código y pesos: licencia MIT (https://github.com/CSSLab/maia2).

El ONNX es una exportación de los pesos oficiales (rapid_model.pt) sin la cabeza auxiliar que no se usa al jugar:
  · el paquete npm «maia2-js» 1.0.3 lo trae en models/maia2_rapid.onnx (85 MB, float32), o
  · se genera con el script de https://github.com/IndieFoundry/maia2-onnx (maia2-rapid.onnx).
Comprobación: con 1500 contra 1500, desde la posición inicial, Maia-2 da Cf3 ≈ 33 %, Cc3 ≈ 24 % y Ca3 ≈ 8 %
(cifras publicadas por maia2-onnx a partir de PyTorch); este script lo comprueba antes de escribir nada.

Formato del .bin (lo lee src/maia.js):
  «MAIA2W\\0\\1» (8 bytes) · longitud de la cabecera (uint32, little endian) · cabecera JSON · datos.
  Cada tensor va en el orden en que lo usa el cálculo, como matriz [salidas, entradas]:
   · convoluciones en float16 («f16»): son la parte delicada; en int8 la probabilidad de una jugada cambiaba hasta 2-4 puntos;
   · las demás matrices grandes en int8 por bloques de 32 con una escala float16 por bloque («q8»; cuantización
     simétrica sólo de los pesos, el cálculo se hace en float32);
   · sesgos, normalizaciones y embeddings en float32.
  Así pesa unos 29 MB en lugar de 85, y sobre 300 posiciones de partidas reales la jugada más probable es la misma que
  con el modelo original en todas, con 1,1 puntos de diferencia como mucho en la probabilidad de una jugada.

Uso: python3 tools/maia_pesos.py RUTA/maia2_rapid.onnx [--f32]    (necesita numpy, onnx y onnxruntime)
"""
import json
import struct
import sys
from pathlib import Path

import numpy as np
import onnx
from onnx import numpy_helper

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "maia" / "maia2-rapid.bin"


def tensors(onnx_path):
    """Los pesos del ONNX, ordenados y con la forma [salidas, entradas] que usa src/maia.js."""
    m = onnx.load(onnx_path)
    W = {t.name: numpy_helper.to_array(t).astype(np.float32) for t in m.graph.initializer}
    convs, mats = [], []
    for n in m.graph.node:
        if n.op_type == "Conv":
            convs.append((W[n.input[1]], W[n.input[2]]))   # BatchNorm ya va fundida en la convolución
        if n.op_type == "MatMul" and n.input[1] in W:
            mats.append(W[n.input[1]])                       # [entradas, salidas]
    if len(convs) != 12 or len(mats) != 11:
        raise SystemExit(f"El ONNX no tiene la forma de Maia-2 ({len(convs)} convoluciones, {len(mats)} productos)")
    out = []
    for i, (w, b) in enumerate(convs):
        out += [(f"conv{i}.w", w.reshape(w.shape[0], -1)), (f"conv{i}.b", b)]
    out += [("patch.w", mats[0].T), ("patch.b", W["to_patch_embedding.0.bias"]),
            ("patch.ln.g", W["to_patch_embedding.1.weight"]), ("patch.ln.b", W["to_patch_embedding.1.bias"]),
            ("pos", W["pos_embedding"].reshape(8, 1024)), ("elo", W["elo_embedding.weight"])]
    for b in range(2):
        qkv, eloq, o, ff1, ff2 = mats[1 + 5 * b: 6 + 5 * b]
        p = f"transformer.elo_layers.{b}"
        out += [(f"b{b}.ln1.g", W[f"{p}.0.norm.weight"]), (f"b{b}.ln1.b", W[f"{p}.0.norm.bias"]),
                (f"b{b}.qkv", qkv.T), (f"b{b}.eloq", eloq.T), (f"b{b}.out.w", o.T), (f"b{b}.out.b", W[f"{p}.0.to_out.0.bias"]),
                (f"b{b}.ln2.g", W[f"{p}.1.net.0.weight"]), (f"b{b}.ln2.b", W[f"{p}.1.net.0.bias"]),
                (f"b{b}.ff1.w", ff1.T), (f"b{b}.ff1.b", W[f"{p}.1.net.1.bias"]), (f"b{b}.ff2.w", ff2.T), (f"b{b}.ff2.b", W[f"{p}.1.net.4.bias"])]
    out += [("norm.g", W["transformer.norm.weight"]), ("norm.b", W["transformer.norm.bias"]),
            ("last.g", W["last_ln.weight"]), ("last.b", W["last_ln.bias"]),
            ("fc1.w", W["fc_1.weight"]), ("fc1.b", W["fc_1.bias"]),
            ("fc31.w", W["fc_3_1.weight"]), ("fc31.b", W["fc_3_1.bias"]), ("fc3.w", W["fc_3.weight"]), ("fc3.b", W["fc_3.bias"])]
    return [(n, np.ascontiguousarray(a, np.float32)) for n, a in out]


def vocab():
    """Las 1880 jugadas de maia2 (get_all_possible_moves): las de dama y caballo desde cada casilla con el tablero vacío,
    en el orden de python-chess (destinos de mayor a menor), y las 88 coronaciones blancas. Igual que en src/maia.js."""
    name = lambda s: "abcdefgh"[s % 8] + str(s // 8 + 1)
    out = []
    for sq in range(64):
        r, c = divmod(sq, 8)
        q = [(r + dr * k) * 8 + c + dc * k for dr, dc in ((-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1))
             for k in range(1, 8) if 0 <= r + dr * k < 8 and 0 <= c + dc * k < 8]
        n = [(r + dr) * 8 + c + dc for dr, dc in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)) if 0 <= r + dr < 8 and 0 <= c + dc < 8]
        out += [name(sq) + name(t) for t in sorted(q, reverse=True)] + [name(sq) + name(t) for t in sorted(n, reverse=True)]
    for i, f in enumerate("abcdefgh"):
        for t in [f] + (["abcdefgh"[i - 1]] if i else []) + (["abcdefgh"[i + 1]] if i < 7 else []):
            out += [f"{f}7{t}8{p}" for p in "qrbn"]
    return out


def check(onnx_path):
    """Cf3, Cc3 y Ca3 desde la posición inicial a 1500 contra 1500, como en PyTorch."""
    import onnxruntime as ort
    x = np.zeros((1, 18, 8, 8), np.float32)
    back = "rnbqkbnr"
    for f in range(8):
        x[0, 0, 1, f] = 1; x[0, 6, 6, f] = 1
        x[0, "pnbrqk".index(back[f]), 0, f] = 1; x[0, 6 + "pnbrqk".index(back[f]), 7, f] = 1
    x[0, 12:17] = 1
    s = ort.InferenceSession(str(onnx_path))
    lo = s.run(None, {"boards": x, "elos_self": np.array([5], np.int64), "elos_oppo": np.array([5], np.int64)})[0][0]
    V = vocab()
    ucis = [f"{f}2{f}{r}" for f in "abcdefgh" for r in "34"] + ["b1a3", "b1c3", "g1f3", "g1h3"]
    legal = [V.index(u) for u in ucis]
    p = np.exp(lo[legal] - lo[legal].max()); p /= p.sum()
    got = {u: float(p[ucis.index(u)]) for u in ("g1f3", "b1c3", "b1a3")}
    ok = abs(got["g1f3"] - 0.334) < 0.01 and abs(got["b1c3"] - 0.241) < 0.01 and abs(got["b1a3"] - 0.076) < 0.01
    print("Posición inicial, 1500 contra 1500: " + ", ".join(f"{u} {v:.1%}" for u, v in got.items()) + (" ✓" if ok else " ✗"))
    if not ok:
        raise SystemExit("El modelo no da las probabilidades publicadas de Maia-2 rapid: no se escribe nada")


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1])
    check(src)
    f32 = "--f32" in sys.argv
    head, blobs, off = [], [], 0
    for name, a in tensors(src):
        rows, cols = (a.shape if a.ndim == 2 else (1, a.size))
        if name.startswith("conv") and name.endswith(".w") and not f32:
            h = a.astype(np.float16)
            head.append({"n": name, "s": [rows, cols], "t": "f16", "o": off})
            blobs.append(h.tobytes()); off += h.nbytes
        elif a.ndim == 2 and a.size >= 16384 and cols % 32 == 0 and not f32:
            b = a.reshape(rows, cols // 32, 32)
            scale = (np.abs(b).max(axis=2) / 127.0).astype(np.float16).astype(np.float32)
            scale[scale == 0] = 1.0
            q = np.clip(np.rint(b / scale[:, :, None]), -127, 127).astype(np.int8)
            head.append({"n": name, "s": [rows, cols], "t": "q8", "o": off, "so": off + q.nbytes})
            blobs.append(q.tobytes()); blobs.append(scale.astype(np.float16).tobytes())
            off += q.nbytes + scale.size * 2
        else:
            head.append({"n": name, "s": [rows, cols], "t": "f32", "o": off})
            blobs.append(a.astype(np.float32).tobytes()); off += a.size * 4
        pad = (-off) % 4
        if pad:
            blobs.append(b"\0" * pad); off += pad
    hj = json.dumps({"model": "maia2-rapid", "license": "MIT, (c) 2024 CSSLab (https://github.com/CSSLab/maia2)", "tensors": head}, separators=(",", ":")).encode()
    hj += b" " * ((-(len(hj) + 12)) % 4)
    out = OUT if not f32 else OUT.with_name("maia2-rapid-f32.bin")
    if len(sys.argv) > 3 and not sys.argv[-1].startswith("--"):
        out = Path(sys.argv[-1])
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "wb") as fh:
        fh.write(b"MAIA2W\0\1" + struct.pack("<I", len(hj)) + hj)
        for b in blobs:
            fh.write(b)
    print(f"Escrito {out} ({out.stat().st_size / 1e6:.1f} MB, {len(head)} tensores)")


if __name__ == "__main__":
    main()
