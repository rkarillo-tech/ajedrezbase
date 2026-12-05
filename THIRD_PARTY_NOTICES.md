# Componentes y servicios de terceros

El código de AjedrezBase (reglas, motor interno, lector PGN, enciclopedia ECO en español, interfaz y biblioteca) es
propio y se distribuye con licencia [MIT](LICENSE). Además, la aplicación usa:

| Componente | Uso | Licencia | ¿Incluido en el repositorio? |
| --- | --- | --- | --- |
| [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19 Lite single-threaded (WebAssembly) — © Chess.com, LLC / Nathan Rugg, basado en Stockfish de T. Romstad, M. Costalba, J. Kiiski, G. Linscott y colaboradores; red NNUE de Chris Bao | Motor de análisis principal | [GPL v3](https://www.gnu.org/licenses/gpl-3.0.html) · [código fuente de Stockfish](https://github.com/official-stockfish/Stockfish) | **No.** El navegador lo descarga de [jsDelivr](https://www.jsdelivr.com/package/npm/stockfish) (`stockfish@19.0.1`), o de [unpkg](https://unpkg.com/stockfish@19.0.1/) si jsDelivr no responde, al usarlo; si se instala la aplicación, lo guarda en su caché para usarlo sin conexión |
| [stockfish.js](https://github.com/niklasf/stockfish.js) 10.0.2 (asm.js) — compilado a JavaScript por Niklas Fiekas | Motor de respaldo para navegadores sin WebAssembly | [GPL v3](https://www.gnu.org/licenses/gpl-3.0.html) | **No.** Se descarga de [cdnjs](https://cdnjs.com/libraries/stockfish.js) sólo si hace falta |
| [Three.js](https://threejs.org) 0.170.0 — © three.js authors | Tablero en 3D (opcional) | [MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE) | **No.** Se descarga de [jsDelivr](https://www.jsdelivr.com/package/npm/three) (`three@0.170.0`), o de unpkg, sólo si se activa el tablero en 3D; la aplicación instalada lo guarda para usarlo sin conexión. Las piezas 3D son propias (generadas por código) |
| Piezas Staunton del tablero 3D: «[Chess board & pieces](https://opengameart.org/content/chess-board-pieces)» de OpenGameArt | Piezas del tablero en 3D (simplificadas por `tools/modelos_3d.js`) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (dominio público) | Sí, en `assets/3d/piezas.bin` (se descarga sólo si se usa el tablero en 3D) |
| [Maia-2](https://github.com/CSSLab/maia2) (modelo «rapid») — © 2024 CSSLab, Universidad de Toronto (Z. Tang, D. Jiao, R. McIlroy-Young, J. Kleinberg, S. Sen, A. Anderson) | Rival humano: probabilidad de cada jugada según el Elo | [MIT](https://github.com/CSSLab/maia2/blob/main/LICENSE) | Sí, sus pesos en `assets/maia/maia2-rapid.bin` (se descargan sólo si se juega contra el rival humano con Maia-2). Convertidos con `tools/maia_pesos.py` desde la exportación ONNX del paquete npm [`maia2-js`](https://www.npmjs.com/package/maia2-js) 1.0.3 (MIT) y comprobados con las probabilidades publicadas por maia2 en PyTorch. El cálculo de la red (`src/maia.js`) es propio |
| Piezas «Clásicas» de [Colin M. L. Burnett](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces) (Wikimedia Commons) | Dibujo de las piezas y del icono | Licencia múltiple GPL / BSD / GFDL | Sí, en `src/pieces.js` y `assets/icon.svg` |

## Servicios en línea

Sólo se consultan cuando el usuario los usa, directamente desde su navegador:

| Servicio | Para qué | Notas |
| --- | --- | --- |
| [Lichess](https://lichess.org) — explorador de aperturas (`explorer.lichess.ovh`) | Estadísticas de maestros y de partidas online | Requiere un token personal gratuito del usuario, que se guarda sólo en su navegador |
| Lichess — evaluación en la nube (`lichess.org/api/cloud-eval`) | Análisis profundo ya calculado | Sólo al pulsar «☁ Nube» |
| Lichess — tablas Syzygy (`tablebase.lichess.ovh`) | Resultado exacto de finales de hasta 7 piezas | Sólo en la pestaña Finales |
| Lichess — [base de problemas](https://database.lichess.org/#puzzles) | Los paquetes de problemas descargables (`problemas/*.json`) son una selección de esa base | Dominio público (CC0). Se descargan del sitio de AjedrezBase, no de Lichess, y sólo al pulsar «⬇ Descargar» |

Las partidas de la antología y de los finales clásicos son partidas y posiciones históricas.
