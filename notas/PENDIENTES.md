# Mejoras pendientes

Lista general de lo que queda por hacer, para que cualquier sesión de trabajo la encuentre.
Junta la auditoría externa de la 1.52.0 (sobre la interfaz) con las mejoras que quedaban abiertas.
Al terminar una tarea, márcala con ✅ y la versión, o bórrala.

## A. Correcciones

- ✅ **A1** (1.52.1). Guardado al pasar a otra partida. Si fallaba la escritura, los cambios se perdían. Si la partida se había modificado en otra pestaña, se descartaban sin avisar. Ahora se rescatan (↩ Recuperar), o se pregunta y se guardan como copia.
- ✅ **A2** (1.52.1). Pestañas accesibles: `aria-controls` / `aria-labelledby`, tabulación solo en la activa, y ← → Inicio Fin con el foco en ellas.
- ✅ **A3** (1.55.0). Ampliar la comprobación de lo que dice la IA (`aiCheckClaims`). Hoy solo detecta «pieza de/en casilla» y «mi dama». Faltan «amenaza mate», «gana material», «pieza colgada» y similares, que se pueden comprobar con el motor y las reglas.
  Hecho: amenaza de mate (en una o dos jugadas), jaque, pieza sin defensa o clavada y derechos de enroque. Queda sin comprobar «gana material» o «gana una pieza» a varias jugadas vista: para no acusar sin razón haría falta seguir las líneas del motor.

## B. Distribución y experiencia de uso

- ✅ **B1** (1.53.0). Jugadas y comentario junto al tablero en Estudio, y el cuadro de PGN (importar/exportar) en una sección plegable. En la 1.52.0, la lista de jugadas (`#moves`) empieza en y≈1098 px, también a 1920×1080. Hoy queda debajo del motor, en la columna del tablero.
- ✅ **B2** (1.53.0). Herramientas del motor: dejar visibles Analizar, Flecha, la evaluación y la mejor jugada. Radar, Colores, Nube, Amenaza, Habla con tus piezas y Piensa conmigo van a un desplegable «Herramientas». Renombrar «⚡ Jugar» (por ejemplo, «⚡ Hacer la mejor») para no confundirlo con «Jugar vs CPU».
- ✅ **B3** (1.53.0). Móvil: bienvenida compacta (ocupa 456 px antes del tablero a 390×844) y etiquetas de las pestañas más legibles (`.tab-btn` a `.6rem`).
- ✅ **B4** (1.57.0). Indicar claramente qué estás haciendo: «Analizando una partida», «Problema 3 de 10», «Jugando contra la CPU».
- ✅ **B5** (1.57.0). Ajustes por categorías: Apariencia, Tablero, Motor, IA, Datos y sincronización, Accesibilidad y Avanzado. Tiempo del motor como «Rápido / Equilibrado / Profundo»; los milisegundos, en Avanzado.
- ✅ **B6** (1.73.0). Tablero manejable con teclado y lector de pantalla: con el tabulador se entra en el tablero (una sola casilla en el orden), las flechas mueven el cursor (también con el tablero girado), Intro o Espacio eligen la pieza y el destino, Escape la suelta. Cada casilla dice su pieza y si se puede mover ahí; la pieza elegida y cada jugada (también la del rival) se anuncian en una región `aria-live`. Si se llega con el ratón, las flechas siguen recorriendo la partida.

- **B7**. Lo que está debajo del tablero en el ordenador: el motor, y el recuadro de la partida contra la CPU (con Piensa conmigo, Colores, Radar, Profesor…). Con 900 px de alto o menos hay que bajar para verlo. Opciones: llevar a la columna derecha lo que se está haciendo (partida contra la CPU, motor, profesor), encima de las jugadas, o compactar la navegación. Se deja así de momento (decisión del 20/11/2026).

## C. Funciones nuevas

- ✅ **C1** (1.54.0). **Planes por estructura de peones.** Reconocer la estructura (Carlsbad, peón aislado de dama, Maroczy, cadenas de la Francesa, India de Rey…). Explicar el plan típico de cada bando y enseñar partidas modelo con el índice de posiciones. Sin conexión, y como contexto para el profesor IA.
  Lo que ya hay: `63-indice.js` calcula una firma de la estructura de peones y `30-analisis.js` detecta peones aislados. Falta el catálogo de estructuras con sus planes.
- ✅ **C2** (1.56.0). **Entrenador con memoria entre sesiones.** Recordar qué temas cuestan de una clase a otra, no solo con las partidas analizadas. Proponer una sesión corta diaria desde «📅 Hoy» y repetir los ejercicios fallados al cabo de unos días.
  Lo que ya hay: `77-entrenador-ia.js` usa los temas flojos y los errores, pero no guarda un historial propio. El repaso espaciado de otros ejercicios se puede reutilizar.
- ✅ **C3** (1.55.0). **Comentar tu repertorio.** El profesor IA comenta tus líneas de repertorio jugada a jugada: la idea de cada una y qué hacer si el rival se sale. Stockfish revisa antes las jugadas dudosas y los comentarios se guardan en el PGN del repertorio.
  Lo que ya hay: «🩺 Revisar» (jugadas dudosas) y «💾 Añadir como comentario» (1.52.0).
- ✅ **C4** (1.58.0). **«Vigilancia en una sola consulta»** para modelos locales: la IA responde libremente, Stockfish revisa después las jugadas que recomienda y solo se le pide corregir si alguna es mala. Es la alternativa que no se eligió para acelerar las propuestas. Solo si siguen siendo lentas.
- ✅ **C5** (1.59.0). **Más adelante.** Modo básico/avanzado. Estado de los servicios (qué motor, IA y recursos en línea hay disponibles). Comparar dos posiciones. Espacios de trabajo personalizados.

## D. Calidad y mantenimiento

- **D1**. Revisar los 34 artículos de aperturas de la 1.46.0 y los planes de las 13 estructuras de peones de la 1.54.0 (`src/app/38-estructuras.js`). Los redactó la IA; necesita a un jugador con buen nivel.
- ~~**D2**~~. Ya no aplica: la IA se quitó en la 1.68.0 (G3).
- ✅ **D3** (1.69.0). Pruebas de fallos: CDN caída (503) o que no responde, sin conexión la primera vez y cambio de motor durante un análisis (`prueba_cdn_caida`, `prueba_sin_conexion_primera_vez`, `prueba_cambio_de_motor` y dos casos más en `prueba_stockfish19`). Encontraron y se corrigieron: la CPU no movía si su cálculo se cortaba (la partida se quedaba parada); «Analizar y comentar» dejaba sin evaluar la posición que se estaba calculando y «Analizar más a fondo» no terminaba; los mensajes «Failed to fetch» de la nube, Syzygy y los paquetes. Además, al volver la conexión se reintenta Stockfish 19 solo si no hay nada en marcha.
- ✅ **D4** (1.65.0). Revisar los usos de `innerHTML` donde se pinta texto de PGN o comentarios importados (hay unos 170). Revisados por patrones: todo el texto importado pasa por `esc()`. En lugar de la revisión manual, una prueba (`prueba_inyeccion_pgn`) importa un PGN con código en cabeceras, comentarios, etiquetas y título, lo pasa por la lista de jugadas, la biblioteca, «Abrir .pgn», el buscador de notas y el informe, y comprueba que no se ejecuta ni se inserta nada (se comprobó que falla si se quita un `esc()`).
- **D5**. Bibliotecas grandes: carga bajo demanda y lista virtualizada (hoy la biblioteca se carga entera; límite recomendado de 100 MB).

## E. Auditoría externa de la 1.59.0

Todos los puntos se han comprobado en el código. E1–E5 son fallos; E6–E9, mejoras.

- ✅ **E1** (1.59.1). Triple repetición con captura al paso. `gameStatus` (`20-tablero.js`) compara `posKey`, que excluye la casilla al paso: con `1.e4 Cf6 2.e5 d5 3.Cf3 Cfd7 4.Cg1 Cf6 5.Cf3 Cfd7 6.Cg1 Cf6` declaraba tablas (cuenta 3; según la FIDE son 2, porque en la primera era legal `exd6`). Hace falta una clave propia para repeticiones que incluya el al paso solo si la captura es legal.
- ✅ **E2** (1.59.1). Guardado de colecciones PGN (`saveCollGames`, `60-biblioteca.js`). Si fallaba la escritura anunciaba «N guardadas» igualmente; las partidas se marcaban con ✔ antes de escribirlas; si fallaba una tanda de 250 no decía cuántas habían entrado; y una partida que se detiene en una jugada ilegal se guardaba incompleta sin avisar. Mostrar cuántas se han guardado completas, cuáles tienen errores y cuáles quedan pendientes.
- ✅ **E3** (1.59.1). Precisión en jugadas de apertura (`classifyMove`, `30-analisis.js`). Toda posición del catálogo ECO contaba como pérdida 0 y precisión 100 %, también el Gambito Letón o una transposición a una posición con nombre. Calcular siempre la pérdida y usar el ECO solo como etiqueta.
- ✅ **E4** (1.59.1). Símbolos PGN. Al exportar se perdían `$36`, `$37`, `$40`, `$132`, `$142`, `$146` y cualquier código fuera de la tabla; `$36` y `$37` (iniciativa de cada bando) se leían como el mismo «→», y solo se guardaba un símbolo de jugada y otro de posición por movimiento. Conservar los códigos originales.
- ✅ **E5** (1.59.1). Deshacer «Cortar» (`80-interfaz.js`). Borraba hasta 6 medios movimientos sin confirmar y sin forma de recuperarlos, comentarios incluidos. Aclarar qué se elimina y ofrecer ↩ Deshacer.
- ✅ **E6** (1.60.0). Versiones de una partida. `gameSig` solo mira jugadores, fecha y las 60 primeras jugadas de la línea principal: al importar una colección, otra edición de la misma partida con comentarios o variantes distintas se descarta en silencio. Omitir solo las copias idénticas (PGN normalizado) y guardar o preguntar cuando cambian las notas.
- ✅ **E7** (1.61.0). Origen de la evaluación en el informe: motor, tiempo por posición, si alguna evaluación es de otro motor o de un análisis anterior (hoy se reutilizan si tienen profundidad suficiente) y si entró el motor de respaldo. Botón «Analizar más a fondo esta posición» en cada momento crítico (reutilizar `explainCurrentMove` forzando el recálculo con más tiempo).
- ✅ **E8** (1.62.0). Recorrido guiado: tras importar, confirmación visible («Partida cargada · 32 jugadas») con «Analizar y comentar»; al terminar, «Revisar el primer momento crítico» y después «Practicar». Sugerencias que se pueden ignorar, no un asistente. Hoy el mensaje de importación queda dentro de la sección plegable del PGN.
- ✅ **E9** (1.63.0). Notación descriptiva española (`P4R`, `C3AR`, `PxP`) como modo de entrada aparte: filas contadas desde cada bando, jugada estándar al lado en la planilla y, si una captura es ambigua, elegir en el tablero. Guardar en PGN estándar. Es la más costosa.

## F. Guía por la aplicación (petición del 27/11/2026)

Hay muchas herramientas y no es fácil saber cuál usar en cada caso ni en qué orden.

- ✅ **F1** (1.64.0). **Rutas por objetivo** («🧭 Guíame»): revisar una partida mía, estudiar una apertura, mejorar la táctica, estudiar finales y estudiar una partida de un libro o de un maestro. Tarjeta de pasos con «Llévame» (abre la pestaña y resalta el botón), avance automático cuando se puede comprobar y «Hecho» cuando no (`src/app/33-rutas.js`).
- ✅ **F2** (1.65.0). **Sugerencias según el momento**: extender el recuadro «🧭 siguiente paso» (`31-recorrido.js`), que hoy sólo cubre importar → analizar → revisar → practicar, a otros momentos: al terminar una sesión de problemas o el examen, al acabar una partida contra la CPU, al terminar una lección o un curso y al abrir una partida de la biblioteca.
- ✅ **F3** (1.65.0). Más rutas si hacen falta: preparar una partida contra un rival (Preparar un rival + sorpresas), entrenamiento diario (📅 Hoy + entrenador IA), mejorar el cálculo (a ciegas y visualización).

## G. Explicaciones sin IA y quitar la IA (decisión del 27/11/2026)

La IA local (Ollama) se equivocaba al explicar posiciones (piezas que no atacaban, «ataques contra tu propio rey»), y en el móvil o en un ordenador sin IA esa parte no existe. Se decide sacar más partido a Stockfish y a las reglas, y después quitar la IA.

- ✅ **G1** (1.66.0). **Motivos tácticos sin IA** (`src/app/29-motivos.js`): qué consigue la buena (horquilla, clavada, ataque a la descubierta, captura de una pieza sin defensa, mate, material) y por qué falla la jugada (la pieza queda donde la capturan, deja otra sin defensa, permite una horquilla, una clavada o un ataque a la descubierta). En los comentarios del análisis, «⚖ Tu jugada frente a la del motor», «🧠 Piensa conmigo» y el entrenador (también sus pistas, que dicen el tipo de motivo sin la jugada).
- ✅ **G2** (1.67.0). **Probabilidades** de Stockfish 19 (`UCI_ShowWDL`): «blancas ganan 62 % · tablas 30 % · negras 8 %», y en los errores «tus opciones de ganar bajan del 70 % al 15 %». Con el motor de respaldo, estimadas a partir de la evaluación.
- ✅ **G3** (1.68.0). **Quitar la IA**: el profesor IA, sus ajustes y la parte de IA del entrenador, del informe, de la partida contra la CPU y del repertorio, con la ayuda y las pruebas. Las utilidades del motor que usaban el entrenador y las estructuras pasan a `src/app/34-utilidades.js`. Los ajustes guardados de la IA (con la clave) se borran al abrir.

## H. Rival humano más humano y sincronización en Android (petición del 5/12/2026)

- ✅ **H1** (1.70.0). **Maia-2 para el rival humano** (`src/maia.js`, `src/app/41-maia.js`, `assets/maia/maia2-rapid.bin`): red neuronal (MIT, CSSLab) que da la probabilidad de cada jugada según el Elo. Cálculo propio con SIMD de WebAssembly en un Worker; pesos de 28 MB descargados una vez y guardados en IndexedDB. Validada con 3000 posiciones reales (notas/v1.70.0.md): su favorita coincide con la persona el 53 % de las veces (el rival de antes, el 40 %). Se evitaron Maia (GPL-3.0) y Maia-3 (AGPL-3.0) por la licencia.
- ✅ **H2** (1.70.0). **Sincronización en Android**: textos corregidos (Edge para Android no deja vincular un archivo), «📤 Enviar copia» con el menú Compartir, selectores sin filtro de tipo en Android y vincular un archivo existente cuando el navegador no deja crear uno.
- **H3**. Quedan por probar en dispositivos reales: Chrome para Android con un archivo de Google Drive (escritura y permiso al volver a abrir) y el menú Compartir de Edge para Android. Las pruebas automáticas simulan los dos navegadores.
- **H4**. Ideas para más adelante con Maia-2: avisar en el informe de la partida cuando una jugada tuya es «muy humana pero mala» (la red la daba muy probable y Stockfish la castiga), y elegir el Elo del rival a partir de tus partidas.

## I. Auditoría externa de la 1.70.0 (6/12/2026)

26 hallazgos; se comprobaron contra el código y 18 eran ciertos (6 reproducidos). Los 12 fallos baratos se corrigieron en la 1.70.1 con pruebas (`prueba_auditoria_170`, «Auditoría de la 1.70.0» en `test_reglas.js` y «Bandera caída» en `test_logica.js`). La numeración es la del informe.

- ✅ **I04, I05, I07, I08, I09, I10, I11, I12, I18, I19, I20, I26** (1.70.1). Partidas sin cabeceras separadas por su resultado; relojes que exportaban «0:04:60.0» y `[%emt]` perdido; el análisis completo no volvía a pedir la segunda mejor jugada tras el gráfico rápido; error de JavaScript si el motor no devolvía evaluaciones; `[%eval #0]` leído como victoria negra; «Cargar FEN» y la cabecera FEN aceptaban posiciones imposibles; el editor borraba la captura al paso y los contadores; bandera caída con rey y alfil contra rey y peones (FIDE 6.9); buscar una posición fallaba con «e3» frente a «-»; Maia-2 marcada como guardada aunque no lo estuviera; el service worker enseñaba la página de error en un 503; README desfasado (sincronización en Android, qué necesita conexión).
- ✅ **I02, I03, I16, I24, I15** (1.71.0).
  - I02: la misma partida cambiada en dos dispositivos: gana la modificada más tarde y la otra edición pasa a su historial de 🕘 Versiones («🔀 sustituida al sincronizar»), sin preguntar. El resultado es el mismo lo combine quien lo combine; con fechas idénticas, un criterio fijo.
  - I03: la actividad de cada día se anota por dispositivo (`_d`, con un identificador que no se sincroniza) y se suma; lo anterior a la 1.71 queda aparte («_») sin contarse dos veces.
  - I16: la tercera pista del entrenador dice cómo es la jugada (mate, jaque, captura, horquilla, clavada, descubierta, amenaza de mate, defensa ante lo que amenaza el rival, enroque o jugada tranquila) con `motifMoveHint`.
  - I24: Playwright fijado en `tests/requirements.txt` (1.65.3); trabajo `navegadores` en la CI con lo esencial en Firefox y WebKit (`prueba_navegadores`, `test_app.py --navegadores`). Aquí no se pueden descargar esos navegadores: se comprueba en la CI.
  - I15: botón «━ Línea principal / 〰 Variante actual» bajo el gráfico; la línea se mantiene mientras navegas por ella y «📈 Completar gráfico» evalúa esa variante.
- **I23**. Comprobar la integridad de lo descargado: huella SHA-256 de `assets/maia/maia2-rapid.bin` publicada al construir y comprobada antes de guardarla (hoy sólo se mira la cabecera «MAIA2W»); quizá también los motores.
- ✅ **I17** (1.73.0). Tablero con teclado y lector de pantalla: es **B6**.
- **I21, I22**. Rendimiento con estudios de miles de nodos y colecciones grandes (lectura en un Worker, con progreso y cancelación): es **D5**. Medir antes de cambiar nada.
- **I01**. Migración de la base antigua anotada (`migrateLegacy`): sólo afecta a datos de versiones muy antiguas, ya migrados. Baja prioridad.
- **I13**. Tablas reclamables (3 repeticiones, 50 jugadas) frente a automáticas (5 y 75): en una aplicación de estudio el cierre automático es lo esperable; como mucho, un ajuste «reglas de torneo».
- **I14**. Primera sesión con tres acciones principales y el modo básico: es opinión; ya hay «🧭 Guíame» y el modo básico. Revisar sólo si alguien se pierde.
- **I25**. Reorganizar los módulos de `src/app/`: coste alto y beneficio difuso; no se hace.
- ✅ **I06** (1.71.1). El borrador de la partida no avisaba si no se podía guardar por falta de espacio: ahora avisa una vez con «⬇ Descargar .pgn». (Faltaba en esta lista: la auditoría de la 1.71.0 lo recordó.)
- ✅ **I02 (resto)** (1.71.1). Nivel de problemas con el mismo número de ejercicios en dos dispositivos: desempate fijo (último resuelto, `t`; si no, el más alto).

## J. Auditoría externa de la 1.71.0: el profesor y los comentarios (7/12/2026)

Seis hallazgos sobre el profesor, todos ciertos al comprobarlos contra el código (los textos de captura al paso y séptima, y el desempate del nivel, reproducidos). Los baratos se corrigieron en la 1.71.1 con pruebas (secciones «1.71.1» de `test_logica.js`).

- ✅ **J1–J5** (1.71.1). Explicación de la jugada aceptada (no la del motor); «¿Qué otras jugadas valían?» y «¿Cómo sigue?» con respuesta directa; captura al paso y torre en séptima; el modo profesor revisa también las aperturas con nombre; el error repetido de la partida recibe refutación y pista; «👁 Ver la solución» tras la tercera pista.
- ✅ **J6. «¿Qué ha cambiado?» tras la jugada del rival** (1.72.0, `src/app/32-cambios.js`, tecla Q). El modo guiado, que lo abre solo tras cada jugada de la CPU que exige respuesta, llega en la 1.73.0. En la partida contra la CPU y en el estudio, un botón a petición (no frena la partida) que explica la última jugada de cualquiera de los dos bandos: jaque o amenaza comprobada, pieza que se queda sin defensor, defensa nueva, desarrollo. Con flechas que se quitan al cambiar de posición. Reutiliza `thinkStepText`, `attackedTargets` y `defendedTargets`. Es lo más útil del informe para quien juega contra la CPU.
- ✅ **J7. Probar y comparar en una rama temporal** (1.73.0, `src/app/36-probar.js`). «🧪 Probar» en el estudio y «🧪 Probar continuaciones» en el entrenador, con el ejercicio resuelto: las jugadas de los dos bandos van a una rama temporal; se puede volver y probar otra, pedir la respuesta del motor o «¿Cómo sigue?», y al terminar se borra sin tocar la partida, sus comentarios ni sus variantes (en el estudio, también se puede conservar como variante). Mientras dura no se guarda nada.
- ✅ **J8. Medir si se ha entendido la idea** (1.73.0, `src/app/37-preguntas.js`). Al resolver un ejercicio del entrenador, antes de la explicación, una pregunta que se contesta tocando una casilla (pieza atacada, jaque a la descubierta, casilla del mate, pieza sin defensor, peón capturado al paso, pieza defendida). Pista al primer fallo y la respuesta al segundo; el resultado queda en la memoria de las clases por tipo de idea. También en «¿Qué ha cambiado?» con «🎯 Pregúntame». Las respuestas salen de hechos comprobados en el tablero. Pendiente: que alguien que enseñe ajedrez revise los textos y, si hace falta, añada tipos de pregunta.
- No se hace: guardar en el PGN los intentos fallidos de la partida contra la CPU (ensucia la partida; la memoria del entrenador ya registra los fallos).

## Orden previsto

1. ✅ 1.52.1: A1 y A2.
2. ✅ 1.53.0: B1, B2 y B3.
3. ✅ 1.54.0: C1.
4. ✅ 1.55.0: C3 y A3.
5. ✅ 1.56.0: C2.
6. ✅ 1.57.0: B4 y B5 · ✅ 1.58.0: C4 · ✅ 1.59.0: C5.
7. ✅ 1.59.1: E1, E2, E3, E4 y E5 (correcciones).
8. ✅ 1.60.0: E6.
9. ✅ 1.61.0: E7.
10. ✅ 1.62.0: E8.
11. ✅ 1.63.0: E9.
12. ✅ 1.64.0: F1.
13. ✅ 1.65.0: F2, F3 y D4 (con una prueba).
14. ✅ 1.66.0: G1 · ✅ 1.67.0: G2 · ✅ 1.68.0: G3.
15. ✅ 1.69.0: D3.
16. ✅ 1.70.0: H1 y H2 · ✅ 1.70.1: los 12 fallos de la auditoría (I).
17. ✅ 1.71.0: I02 e I03 (sincronización), I16, I24 e I15.
18. ✅ 1.71.1: J1–J5, I06 y el desempate del nivel (correcciones de la auditoría del profesor).
19. ✅ 1.72.0: J6 («¿Qué ha cambiado?» tras la jugada del rival) y las teclas de ayuda contra la CPU.
20. ✅ 1.73.0: J7 (probar en una rama temporal), J8 (preguntas de tocar la casilla) con B6 / I17 (tablero con teclado) y el modo guiado contra la CPU.
21. Después: B7, D5 (I21, I22), H3 e I23 según haga falta. D1 queda pendiente de que lo revise una persona.
