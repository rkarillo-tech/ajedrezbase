# AjedrezBase

Analiza, comenta y entrena **tus partidas de ajedrez** en el navegador: variantes, PGN completo, motor Stockfish,
aperturas, finales, biblioteca con marcadores y repaso con repetición espaciada. Todo en **español** y en
**un único archivo HTML**: sin servidor, sin cuentas y sin instalar nada. Tus partidas se quedan en tu navegador.

### ▶️ [Abrir en el navegador](https://rkarillo-tech.github.io/ajedrezbase/) · [Descargar el HTML](https://github.com/rkarillo-tech/ajedrezbase/releases/latest/download/ajedrezbase.html) · [Guía de uso](GUIA.md)

> La versión web se puede **instalar como aplicación** (botón «⬇ Instalar» o «Añadir a pantalla de inicio» en el móvil)
> y entonces **funciona sin conexión**, Stockfish incluido.
> Si prefieres el archivo suelto, guárdalo donde quieras y ábrelo con Chrome, Edge, Firefox o Safari.
> Todas las versiones están en [Releases](https://github.com/rkarillo-tech/ajedrezbase/releases) (apartado «Assets» de cada una).

![AjedrezBase analizando la Partida de la Ópera](assets/captura.png)

## Qué incluye

| | |
| --- | --- |
| **Tablero** | Arrastrar o clic-clic, coronación a elegir, flechas y círculos de colores (clic derecho, Ctrl + arrastrar o el botón ✏, que va bien con el dedo y con los paneles táctiles), 4 estilos de piezas, 5 colores de tablero, **🧊 tablero en 3D** opcional con piezas Staunton de torneo (gira la vista con el dedo o el ratón), tamaño ajustable y aspecto oscuro, claro o automático |
| **Variantes** | Árbol completo: variantes anidadas, promover, hacer principal, cortar; comentarios y símbolos `!` `?` `±`… en cada jugada |
| **PGN** | Importa notación española (`Cf3`), inglesa, figurines, coordenadas y PGN completos de Lichess, Chess.com o ChessBase; exporta PGN estándar; conserva los tiempos de reloj (`[%clk]`) y muestra cuánto se tardó en cada jugada |
| **Motor** | Stockfish 19 (NNUE) en el navegador: hasta 3 líneas, flecha, barra de evaluación, **🧠 Piensa conmigo** (`T`: el razonamiento de la mejor jugada explicado en palabras, con la línea paso a paso, las alternativas y la jugada tentadora que falla) **🗣 Habla con tus piezas** (`H`: entrevista a cada pieza, la más infeliz cuenta su casilla soñada y la ruta para llegar, revisada por el motor; también con las piezas del rival, para la profilaxis) y **👁 Ver amenaza** (`X`); nube de Lichess y motor propio de respaldo sin conexión, **🔎 Lee el tablero** (`L`: el método previo al cálculo en cinco pasos —material, reyes, amenazas del rival con rayos X, tus oportunidades y las jugadas forzadas—, sin motor) |
| **Análisis** | Analiza la partida (o una variante): marca `??` `?` `?!` `!`, redacta comentarios en español (también estratégicos: peones pasados o aislados, casillas fuertes, pareja de alfiles…), calcula la precisión y dibuja el gráfico |
| **Informe** | Resumen de cómo fue la partida, momentos clave por impacto, precisión por fases, ⏰ cómo se usó el reloj (y los errores con apuros de tiempo) y qué practicar |
| **Aprende de tus errores** | Tras el análisis, repasa cada `?` y `??` buscando tú la jugada buena; acepta alternativas casi igual de buenas y guarda los que quieras como tarjetas |
| **Aperturas** | Explorador de Lichess (maestros y online) con la **valoración del motor** de cada jugada, explorador de **tus propias partidas** sin conexión, **📖 aperturas explicadas** (qué es cada una, sus ideas, cómo jugarla con cada color, sus trampas y su origen; pulsa el nombre de la apertura en la barra superior), **sorpresas y trampas** de cada posición (con Stockfish), **🎯 preparar un rival** con sus partidas de Lichess y 170 aperturas ECO en español |
| **Finales** | Tablas Syzygy de 7 piezas con práctica contra la defensa perfecta, y finales fundamentales (Lucena, Philidor, Saavedra…) |
| **Lichess y Chess.com** | Descarga tus últimas partidas públicas por nombre de usuario (sin token), con sus análisis (Lichess) y tiempos de reloj; también puedes soltar un `.pgn` en la página o pegar una partida con Ctrl + V |
| **Estadísticas** | Con tus partidas guardadas: puntuación y precisión por color, ritmo y fase, tus errores más frecuentes, cómo te va con cada apertura, evolución por meses y conclusiones; analiza de golpe las pendientes |
| **Buscar posición** | Encuentra en tu biblioteca o en un `.pgn` las partidas con la posición del tablero, su estructura de peones o su material, y ábrelas en ese momento; con un índice que se prepara en segundo plano, es instantáneo también con miles de partidas |
| **Biblioteca** | Guardas sólo lo que te interesa: ⭐ favoritas, etiquetas, buscador y **filtros avanzados** (Elo, años, ritmo, resultado, tu color y apertura, con resumen de resultados; también en los `.pgn` abiertos), borrado individual, exportar y copias de seguridad; 🕘 versiones de cada partida (el original nunca se pierde) y guardar como copia |
| **Marcadores** | 📌 Marca jugadas como favorita, idea, táctica, error típico, plan… con una nota; las de la partida abierta aparecen debajo de la lista de jugadas y todas en la biblioteca, para volver a ellas con un clic |
| **Cursos** | 📥 Añade tus propios cursos desde un `.pgn` (ver [`cursos-extra/`](cursos-extra/)). Más de 125 lecciones en español comentadas paso a paso: aperturas (y cómo estudiarlas), **🤔 ¿Qué hago ahora?** (25 situaciones para aprender a decidir si toca comer, cambiar, defender, retroceder, atacar o avanzar, y por qué), planes de apertura (encuentra tú el plan), 8 repertorios para entrenar (con repasos espaciados), táctica (con ejercicios), patrones de mate y ataque al rey, estrategia, finales, geometría del tablero (Réti, caballo contra peón, casillas conjugadas), partidas magistrales y trampas y miniaturas, con flechas, variantes y práctica; también se pueden descargar en PGN |
| **Jugar contra la CPU** | También 👥 **dos jugadores** en el mismo dispositivo (con reloj y tablero que gira) y **ventaja de material** (la CPU o tú sin una pieza). 8 niveles más uno 🎯 adaptativo que se ajusta a tus resultados, 👤 **rival humano** de ~800 a ~2200 de Elo (juega como una persona: aperturas de su nivel y errores humanos, con 🧠 **Maia-2**, una red neuronal entrenada con partidas reales de Lichess, o con Stockfish y reglas), 5 estilos (equilibrado, ⚔ agresivo, 🏰 posicional, 🛡 defensivo, 🎲 humano), reloj de 1+0 a 30+0 con incremento, rendirse, tablas, deshacer sin reloj y revancha; también a ciegas. Al acabar, 📋 informe del entrenador con tus errores más caros para practicarlos |
| **Problemas de táctica** | 📦 Más 7.500 problemas en cinco paquetes descargables por nivel (de la base de Lichess), que se guardan en el navegador. Banco de problemas generados y comprobados con Stockfish, por temas (mates, horquilla, clavada, descubierta, sacrificio, final…) y dificultad, con repaso espaciado y nivel aproximado tipo Elo |
| **Adivina la jugada** | Reproduce una partida clásica o tuya acertando las jugadas de un bando: el motor puntúa cada intento de 0 a 5 y comparas tu puntuación con la del jugador |
| **A ciegas y visualización** | Piezas ocultas (`B`) para jugar a ciegas, «sigue la línea» de memoria (2 a 8 medias jugadas), color de las casillas, encuentra la casilla en 30 s con récord, 🐴 ruta del caballo (también esquivando un alfil), 🔁 rebotes del alfil y 🧩 problemas a ciegas (ves la posición unos segundos y la resuelves de memoria) |
| **Día a día** | 📅 Plan de hoy con objetivos, racha 🔥 y calendario de actividad; 📏 examen adaptativo que estima tu nivel en táctica; acierto por temas y entrenamiento de tus temas flojos; comparación de tus partidas con tu repertorio |
| **Mis repertorios** | Crea tus repertorios jugando en el tablero (o copia uno del curso), entrénalos con repaso espaciado y **revísalos**: huecos (respuestas frecuentes del rival que no tienes, con el explorador de Lichess), líneas sin terminar, jugadas dudosas según Stockfish y cómo te va con ellos en tus partidas |
| **🧑‍🏫 Entrenador** | Una clase a tu medida: mira tus errores y tus temas flojos, elige qué trabajar, te pregunta en posiciones de tus partidas y problemas del tema, comprueba tus jugadas con Stockfish, te da pistas sin decirte la solución (qué tipo de motivo buscar: horquilla, clavada…), te explica la idea con el motivo táctico y la línea del motor y adapta la dificultad |
| **Entrenar** | Repertorio contra tus variantes, **ejercicios con los errores de todas tus partidas** (táctica, mates, defensa, convertir la ventaja, finales…) y **tarjetas** de tus marcadores, con repetición espaciada (1, 3, 7, 16, 35, 75 días) |
| **Compartir** | Imagen PNG de la posición (también al portapapeles), impresión o PDF de la partida comentada con diagramas, y enlace que abre la partida en una jugada |
| **🔎 Buscador** | `Ctrl + K` o `/`: escribe lo que quieres hacer y lo encuentra: funciones, ajustes, apartados de la ayuda, lecciones, aperturas (las pone en el tablero), partidas de tu biblioteca o del `.pgn` abierto, jugadas («Cf3») y FEN. Entiende órdenes («jugar con negras nivel 5 a 5+3», «ir a la jugada 20», «Carlsen contra Nakamura», «modo oscuro») y perdona las erratas |
| **Más** | Editor de posición arrastrando piezas, jugar escribiendo la jugada, planilla de dos columnas, rueda del ratón, ficheros `.pgn` de miles de partidas, medidor de memoria |

## Cómo se usa

1. Pega una partida (PGN o jugadas sueltas, en español o en inglés) en **📖 Estudio** y pulsa **Importar**.
   También puedes jugar directamente en el tablero o abrir un `.pgn` en **📚 Biblioteca › 🗂 Abrir .pgn**.
2. Recórrela con `←` `→`. El motor analiza cada posición; activa o pausa el análisis con `E`.
3. Pulsa **🤖 Analizar y comentar** para que marque los errores, escriba comentarios y calcule la precisión.
   Después, **🎯 Aprende de tus errores** te pide que encuentres tú la jugada buena en cada error.
4. Añade tus variantes moviendo en el tablero, tus comentarios y tus flechas.
5. Si la partida te interesa, **💾 Guardar en biblioteca**. A partir de ahí sus cambios se guardan solos.
6. Marca con **📌** (o `M`) las posiciones que quieras recordar y repásalas en **🎯 Entrenar › Tarjetas**.
7. Con tus partidas en la biblioteca (por ejemplo, descargadas de Lichess), pon tu nombre en **📚 Biblioteca › 📊 Estadísticas**
   para ver en qué fallas, y entrénalo en **🎯 Entrenar › Errores de tus partidas**.

Todo está explicado con ejemplos en la **[guía de uso](GUIA.md)**, que también está dentro de la aplicación (botón **❓ Ayuda** o tecla `?`).

## Atajos

`←` `→` jugada anterior / siguiente · `↑` `↓` cambiar de variante · `Inicio` `Fin` · `Espacio` reproducir ·
`F` girar el tablero · `E` análisis on/off · `X` ver amenaza · `M` marcar posición · `B` piezas ocultas · `P` pantalla completa · `C` colores en las jugadas · `R` radar de piezas en peligro · `Ctrl + K` o `/` buscador · `?` ayuda · `Esc` cerrar ·
rueda del ratón sobre el tablero para avanzar y retroceder.

## Preguntas frecuentes

**¿Dónde se guardan mis partidas?** Sólo en tu navegador (IndexedDB). Nada se sube a ningún servidor.
La biblioteca depende del navegador y de la dirección: no es la misma en la versión web que en el archivo descargado.
Para pasarla de un sitio a otro, usa **⬇ Copia de seguridad** y **⬆ Restaurar copia** (llevan también el progreso y los ajustes).

**¿Puedo tener lo mismo en el ordenador y en el móvil?** Sí, de dos maneras:

| Navegador | Cómo | Qué hace falta |
| --- | --- | --- |
| Chrome y Edge para ordenador | ⚙ Ajustes → «🔄 Sincronizar entre dispositivos»: vinculas un archivo `.json` de tu carpeta de Google Drive, OneDrive o Dropbox | La aplicación de Drive (u otra) para escritorio, que mantiene la carpeta al día. Cada cambio se guarda solo |
| Chrome reciente para Android | Lo mismo, pero sólo con **📂 Usar un archivo que ya existe** si no deja crear uno (el de otro dispositivo o una copia guardada en Drive) | Al volver a abrir la aplicación suele pedir que autorices el archivo otra vez |
| Edge, Firefox y Samsung Internet para Android; Firefox; Safari; iPhone y iPad | A mano: **📤 Enviar copia** (o ⬇ Guardar copia) a Drive y, en el otro dispositivo, **⬆ Restaurar copia** | Nada: al restaurar se combina igual que la sincronización |

**¿Se guarda todo lo que importo?** No. Importar o abrir un `.pgn` no guarda nada; sólo lo que guardas con 💾.
En **📚 Biblioteca** tienes un medidor de lo que ocupa todo.

**¿De dónde salen las estadísticas?** De las partidas guardadas en tu biblioteca en las que juegas tú (por eso hay que
poner tu nombre tal como sale en las partidas). La precisión y los errores salen de las analizadas: las que traen el análisis
de Lichess cuentan directamente, y el resto se analiza con el botón **🤖 Analizarlas ahora**.

**¿Necesito internet?** Instalada desde la versión web, no: la aplicación y Stockfish quedan guardados. Con el archivo descargado, tampoco a partir de la primera vez que Stockfish 19 cargue con conexión: se guarda una copia en el navegador.
Hace falta conexión **la primera vez** para lo que se descarga aparte: la red Maia-2 del rival humano (28 MB), los paquetes de problemas y el tablero en 3D. Después quedan en el navegador y funcionan sin conexión (en ⚙ Ajustes se ve si están).
Siempre necesitan conexión el explorador de Lichess, la evaluación en la nube, las tablas Syzygy y traer tus partidas de Lichess o Chess.com.

**El explorador de aperturas dice que falta un token.** Lichess exige ahora un token personal gratuito.
Créalo **sin marcar ningún permiso** en [lichess.org › API access tokens](https://lichess.org/account/oauth/token/create?description=AjedrezBase)
y pégalo en **⚙ Ajustes** (botón «🔌 Probar token»). Se guarda sólo en tu navegador. Mientras tanto puedes usar
el explorador de tus propias partidas o la enciclopedia ECO, que funcionan sin conexión.

**¿Qué motor usa?** Stockfish 19 Lite (WebAssembly, con red neuronal NNUE; 1,9 MB), descargado de jsDelivr o, si no responde, de unpkg.
Si el navegador no puede, pasa a Stockfish 10 y, sin conexión la primera vez, al motor propio. Una vez cargado, queda guardado
para usarlo sin conexión (en la versión instalada y también en el archivo descargado).

**Tengo conexión, pero sale Stockfish 10 (o el motor interno).** Stockfish 19 se descarga de jsDelivr o, si no responde, de unpkg: casi siempre lo impide un bloqueador de anuncios, el antivirus o la red. Permite `cdn.jsdelivr.net` y `unpkg.com` y pulsa **⚙ Ajustes › 🔄 Reintentar Stockfish 19** (ahí verás también el motivo exacto).

**Sale «Motor interno ⚠» en vez de Stockfish.** El navegador no ha dejado arrancar Stockfish (suele pasar al abrir el
archivo en una vista previa). Usa la versión web o abre el archivo directamente con el navegador.

**¿Puedo usarlo, modificarlo o compartirlo?** Sí, con licencia MIT (ver abajo).

**¿Hay soporte?** Es un proyecto personal que se comparte tal cual, sin garantía.

## Licencia

[MIT](LICENSE) © 2026 Rafael Karino Arillo ([rkarillo-tech](https://github.com/rkarillo-tech)).
Puedes usarlo, copiarlo, modificarlo y distribuirlo libremente, manteniendo el aviso de autoría.
Componentes y servicios de terceros: ver [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
Stockfish (GPL v3) **no** forma parte de este repositorio: el navegador lo descarga de jsDelivr (o, si no responde, de unpkg o cdnjs) al usarlo.
Tampoco Three.js (MIT), que sólo se descarga si se activa el tablero en 3D. Los pesos de Maia-2 (MIT, CSSLab) sí están, en `assets/maia/maia2-rapid.bin` (28 MB), y sólo se descargan si se juega contra el rival humano con Maia-2. Las piezas del 3D (`assets/3d/piezas.bin`) son el juego Staunton «Chess board & pieces» de OpenGameArt (CC0), reducido con `tools/modelos_3d.js`.

---

## Para desarrolladores

`index.html` se genera a partir de `src/` con un script sin dependencias. No hay compilación ni paquetes npm.
Los ficheros generados de la aplicación (`index.html`, `sw.js` y `sf-worker.js`) **no se guardan en el repositorio**:
la integración continua los construye, publica la web en GitHub Pages cuando pasan las pruebas en `main` y adjunta el HTML a cada Release.

```
build.py              Une src/ en index.html y genera sw.js, sf-worker.js y GUIA.md (--site monta la web de GitHub Pages)
VERSION               Número de versión
index.html            La aplicación completa (generada con build.py; no está en el repositorio)
manifest.webmanifest  Datos para instalarla como aplicación
sw.js                 Service worker: uso sin conexión (generado desde src/sw.js; no está en el repositorio)
sf-worker.js          Lanzador de Stockfish (19 o 10) desde el mismo origen (generado desde src/sf-worker.js; no está en el repositorio)
src/template.html     Plantilla con estilos y marcadores {{...}}
src/core.js           Reglas (tablero 0x88), SAN multilingüe, evaluación y motor alfa-beta propio (también corre en un Worker)
src/pgn.js            Árbol de variantes y lector/escritor PGN ([%cal], [%csl], [%eval], NAG)
src/eco.js            Libro ECO en español, finales clásicos y antología de partidas
src/pieces.js         Dibujo de las piezas
src/maia.js           Red neuronal Maia-2 sin bibliotecas (codificación de la posición, capas y producto de matrices con SIMD de WebAssembly; también corre en un Worker)
src/app/              La aplicación, repartida en ficheros que build.py une por orden de nombre (comparten ámbito: el número fija el orden)
  00-base.js            Utilidades, ajustes, notación, sonido, libro ECO y estado
  10-motor.js           Stockfish 19 → Stockfish 10 → motor interno, y evaluaciones guardadas
  20-tablero.js         Dibujo del tablero, interacción (clic, arrastre, flechas), navegación y barras de jugadores
  22-tablero3d.js       Tablero en 3D (opcional) con Three.js: piezas generadas, cámara orbitable y textura con marcas y flechas
  25-jugadas.js         Lista de jugadas y variantes, comentario, gráfico, panel del motor y carga de partidas
  30-analisis.js        Análisis completo, informe, amenaza, «Piensa conmigo», «Habla con tus piezas» y «Aprende de tus errores»
  40-jugar.js           Jugar contra la CPU (niveles, estilos, reloj) y rival humano
  41-maia.js            Rival humano con Maia-2: descarga de la red, copia en el navegador y elección de la jugada
  45-adivina-ciegas.js  «Adivina la jugada», a ciegas y visualización
  50-aperturas.js       Consultas a Lichess y explorador de aperturas
  60-biblioteca.js      Biblioteca (IndexedDB), filtros, .pgn abierto, marcadores, tarjetas y copias de seguridad
  62-sincronizacion.js  Sincronización entre dispositivos con un archivo compartido y mezcla de copias
  65-finales-editor.js  Tablas Syzygy y editor de posición
  70-entrenar.js        Entrenador con repetición espaciada, problemas, examen y comparación con el repertorio
  72-repertorios.js     Mis repertorios: crearlos, entrenarlos y revisarlos
  74-hoy.js             Plan de hoy, racha y calendario
  80-interfaz.js        Pestañas, menú de «Entrenar», modales, botones y atajos
  85-estadisticas.js    Análisis por lotes, estadísticas, ejercicios con tus errores y búsqueda de posiciones
  88-cursos.js          Cursos en PGN
  90-imagen-impresion.js  Tablero en SVG: imagen PNG, impresión y minitablero
  92-ayuda-instalar.js  Ayuda y aplicación instalable
  99-arranque.js        Primeros pasos y arranque
src/help.html         Guía de uso (también se exporta a GUIA.md)
problemas/            Paquetes de problemas descargables (generados con tools/paquetes_lichess.py a partir de la base de Lichess)
cursos/               Cursos en PGN (aperturas, táctica, estrategia, finales y partidas), incluidos en la aplicación al construirla
assets/               Icono (icon.svg y sus PNG, generados con tools/gen_icons.py), captura, piezas 3D y pesos de Maia-2 (assets/maia/)
notas/                Notas de cada versión
tests/                Pruebas del núcleo, de la lógica y de Maia-2 (Node, segundos) y de extremo a extremo (Playwright, minutos)
tools/                Iconos, revisor de los cursos, generadores de las partidas comentadas, los repertorios y los problemas
```

**Principios:** un solo archivo que funciona con doble clic; nada sale del navegador salvo las consultas a Lichess
que el usuario pide; nada se guarda sin que el usuario lo pida; reglas verificadas con *perft* contra valores de referencia.

```bash
python3 build.py                                   # genera index.html, sw.js, sf-worker.js y GUIA.md
tests/run_all.sh rapidas                           # pruebas sin navegador: núcleo y lógica (unos segundos)
python3 -m pip install -r tests/requirements.txt   # la versión de Playwright que usa la integración continua
python3 -m playwright install chromium
tests/run_all.sh                                   # todas las pruebas (también en el navegador)

# Opcional: lo esencial (importar, guardar, recargar, sin conexión y copia manual) en Firefox y WebKit (Safari)
python3 -m playwright install firefox webkit
python3 tests/test_app.py --navegadores firefox,webkit

# Opcional: probar también con el Stockfish 19 real (sin depender de la red durante la prueba)
npm pack stockfish@19.0.1 && mkdir -p /tmp/sf && tar xzf stockfish-19.0.1.tgz -C /tmp/sf
STOCKFISH_DIR=/tmp/sf/package/bin python3 tests/test_app.py

# Opcional: probar también el tablero 3D con Three.js (sin depender de la red)
npm pack three@0.170.0 && mkdir -p /tmp/three && tar xzf three-0.170.0.tgz -C /tmp/three
THREE_DIR=/tmp/three/package/build python3 tests/test_app.py
```

Los cursos son ficheros PGN normales en `cursos/` (una lección por partida, con las etiquetas `Title`, `Round`, `Level`
y, si hace falta, `Orientation "black"` o `Type "ejercicio"`). Al cambiarlos, revísalos y vuelve a construir:

```bash
node tools/revisar_cursos.js                                         # que se lean bien y tengan título y explicación
SF=/tmp/sf/package/bin/stockfish-19-lite-single.js node tools/revisar_cursos.js   # además, ninguna jugada mala sin marcar
SF=/tmp/sf/package/bin/stockfish-19-lite-single.js node tools/revisar_cursos.js cursos-extra/mi_curso.pgn   # un fichero suelto
```

Los repertorios y las partidas comentadas se generan con `node tools/repertorios.js` y `node tools/partidas_comentadas.js`.
Las piezas del tablero 3D (`assets/3d/piezas.bin`) se regeneran con `tools/modelos_3d_exportar.py` y `node tools/modelos_3d.js` (las instrucciones están al principio de este último).
Los pesos de Maia-2 (`assets/maia/maia2-rapid.bin`) se regeneran desde su exportación ONNX con `python3 tools/maia_pesos.py maia2_rapid.onnx` (instrucciones y comprobaciones al principio del script); el núcleo SIMD del producto de matrices está en `tools/maia_gemm.wat`.
El banco de problemas (`cursos/problemas.json`) se genera y se depura con Stockfish:

```bash
SF=/tmp/sf/package/bin/stockfish-19-lite-single.js node tools/generar_problemas.js 300   # partidas de Stockfish contra sí mismo
NIVEL_MIN=6 NIVEL_MAX=14 DIFICULTAD_MIN=1300 SF=/tmp/sf/package/bin/stockfish-19-lite-single.js node tools/generar_problemas.js 200   # sólo los más difíciles
SF=/tmp/sf/package/bin/stockfish-19-lite-single.js node tools/depurar_problemas.js       # revisión más profunda y equilibrio
```

Las pruebas de la lógica (`tests/test_logica.js`) cargan el código real de `src/app/` en Node con un DOM simulado
(`tests/entorno_app.js`): son el sitio para probar lo que no necesita la pantalla (repasos, estadísticas, filtros,
informe, sincronización…). `tests/test_app.py` queda para lo que sí necesita el navegador.

La web se publica sola: cada cambio que llega a `main` y pasa las pruebas se despliega en GitHub Pages
(requiere, una sola vez, *Settings › Pages › Source: GitHub Actions*). Para publicar una versión descargable:
sube `VERSION`, añade `notas/vX.Y.Z.md` y crea una Release `vX.Y.Z` en GitHub; la acción construye
y adjunta `ajedrezbase.html` y su huella SHA-256.
