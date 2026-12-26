# Motor de Demián

Motor de juegos en 3D para el navegador, hecho de piezas. Hoy trae un juego: **Lands**.

## Abrirlo

- **En la compu:** abrir `index.html`. No hay que instalar ni armar nada.
- **En una web** (GitHub Pages, Cloudflare): subir la carpeta tal cual está.
- **En un solo archivo**, para mandarlo o ponerlo en Claude: `node armar.mjs`

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `juego/` | Lo propio de este juego: nombre, velocidades, skins y **la lista de piezas que usa** |
| `motor/` | El núcleo, los gráficos, los mods y el arranque |
| `mundo/` | Hora, nubes, cielo, clima, suelo, carretera, pasto, playa, objetos sueltos y la música |
| `personaje/` | Cuerpo, skins, personajes VRM, Ícaro (volar), caminata, animaciones y la lista de jugadores |
| `controles/` | Cámara, teclado y mouse, táctil, joystick y gestos |
| `pantalla/` | El teléfono del juego, menú y paneles, ajustes, guardarropa, creador de personajes, rayos de luz y efecto de cine |
| `red/` | Partidas en línea, nombres, chat de voz y pantalla dividida |
| `lib/` | Código de otros (la caminata, con su licencia) |
| `mods/` | Lo que es del juego pero está escrito como los mods: Construir, Pesca, Cocina, Electrical, Chat, Waypoints y Progresión. Se cargan siempre (`JUEGO.partes`, en `juego/juego.js`), no aparecen en la app Mods y no se apagan |
| `ejemplo/` | Una pieza y un mod chiquitos para copiar |

## Personajes VRM

Son una skin más, y se pueden sacar enteros de la lista de piezas sin que cambie nada del resto. `personaje/vrm` abre el archivo y lo cocina a un formato propio liviano. `personaje/vrm-cuerpo` le copia los giros de `BN` a sus huesos después de `sombras()` y lo dibuja en lugar del muñeco (reemplaza `verPJ` y `brazosEnMano`). `pantalla/vrm-guardarropa` los guarda en el navegador (IndexedDB `ruta-vrm`) y los suma a Skins. `red/vrm-red` los manda en línea por pedazos (`vrm`, `vrm?`, `vrmd`).

El creador son `personaje/vrm-piezas` (catálogo, `reunir`, `recortar`, `combinar`) y `pantalla/creador`. Las piezas son del proyecto CharacterStudio (M3), del repo `memelotsqui/character-assets`: se bajan de GitHub cuando alguien las usa y no hay ninguna copiada acá.

## Clima

La pieza `mundo/clima`. Mientras no se elige nada, el cielo es el de siempre, píxel por píxel. Siete cielos, de despejado a tormenta eléctrica, y lluvia (`window.CLIMA`). Las gotas las mueve la placa: tres cajas alrededor de la cámara que se repiten. Tapa los colores que deja `setHour`, suma `uNub` (cantidad de nubes) a los shaders del cielo, dibuja un techo de nubes con volumen visto desde abajo, moja la ruta (`MOJADO`: charcos y velo de agua; `ESP`: el espejo, cielo y personajes dibujados dados vuelta a mitad de tamaño) y, si está Ícaro, cambia la forma de sus nubes con volumen. Con "parcialmente nublado" y desde el piso da lo mismo que sin la pieza.

## Cuadros de los personajes

La pieza `personaje/cuadros`: animación por pasos. Los personajes cambian de pose 6, 8 o 12 veces por segundo y el mundo, la cámara y los controles siguen fluidos. No toca las animaciones: guarda el resultado de `huesos` (y el de `posarVRM`) y lo repite hasta el dibujo siguiente, llevado a donde está el personaje. Con cada orden nueva (arrancar, saltar, pegar, girar) el dibujo se adelanta, para que los controles no parezcan lentos. En primera persona y con algo en la mano va fluido. Ajuste `cuadrosPJ`; en Automático va fluido salvo que un mod pida otra cosa (`window.CUADROS`).

## Ícaro

La pieza `personaje/icaro`: volar. Reemplaza `JUG[0].paso` mientras vuela, arma la pose en `AC.pose` y les avisa a los demás con el mensaje `icaro`. Las nubes con volumen son su pase `nubes` (405), que reemplaza a las pintadas al pasar los 420 m. Recorren un punto de cada cuatro por cuadro y completan con el anterior (`nubesJuntar`). Llegar al piso a más de 38 m/s es el aterrizaje de superhéroe (`impacto`): pose, marca, onda (pase 415) y sonido. Pasando los 2000 m, el pase `planeta` (302) reemplaza de a poco al mundo plano, y desde los 3800 no se dibuja nada más del fondo (`enEspacio`, `vacio`, `planeta`).

El vuelo se permite o no con el ajuste `vuelo` ("Se puede volar"). En línea manda el de quien creó la partida, con el mensaje `vuelo`. `window.ICARO` = { volando, sePuede, permitir(sí o no) } para los mods.

## Playa

La pieza `mundo/playa`: el mar al costado de la ruta. Todo sale de `costa(x, z)`, los metros hasta la orilla (positivo adentro del mar): de ahí salen `terreno` (la arena y el fondo), `alturaAgua` (las olas) y sus copias para la placa, `FORMA` y `OLAS`. Las dos tienen que dar lo mismo, porque una mueve a los personajes y la otra dibuja. Para que la costa venga de un mapa alcanza con cambiar `costa` y `plCosta`.

- **Dibujo.** Arena y mar son una rueda de casilleros alrededor de la cámara (pases 231 y 240). El suelo de siempre se corta donde empieza la arena. En la compu, el mar copia lo ya dibujado (`copiar`) para reflejarlo y torcer lo de abajo. Bajo el agua reemplaza el pase `rayos`. También pone los océanos en el planeta de Ícaro.
- **El agua que reacciona.** Una simulación de ondas de 64 m (`SI`) y un mapa de espuma de 512 m (`ES`), que se mueven con el jugador 1 y solo corren si alguien tocó el agua hace poco. Se les pega con `empujar`. Las coronas y paredes de agua son `tela`; las gotas y burbujas, `gotas` y `burbujas`. `chapuzon(x, z, f)` hace todo junto.
- **Pisadas y mojado.** Un mapa de 32 m (`HU`): hundido, mojado y borde. `q.mt` y `q.mh` dicen cuánto y hasta dónde está mojado cada uno.
- **Nadar.** `nadar` reemplaza `JUG[0].paso` mientras no se hace pie; los demás se enteran por `playa-n`. El piso bajo la arena se pone en `P.g`, en el orden 26 de `paso`.
- **Construir en la arena y el agua.** `AGUA.sumar` deja que un mod diga qué se pisa y dónde hay otra agua (piletas: pase 240.5, con el mismo dibujo del mar pero quieto). `AGUA.allanar` empareja la arena en rectángulos (`terreno` y `plTerr`). `trepar` es la salida por una escalerita o un borde.
- **Costas de un mapa (motor 7).** `AGUA.mapear({hay, costa, ancho, vista})` cambia la orilla recta por la que diga un mod: `hay(x, z)` si ahí manda el mapa, `costa(x, z)` metros hasta la orilla (positivo: mar), `ancho(x, z)` cuánta arena hay, `vista()` dónde está cada mapa dentro de la textura de la unidad 10, o `null` si el jugador no está ahí. Desde el motor 8, `vista()` puede traer también `giro: [coseno, seno]`, para un mapa puesto girado. En GLSL lo leen `plMapa`, `plAn` y `plDir`. `MUNDO.sinRuta = true` esconde la ruta y su suelo para que el mod dibuje el suyo. Lo usa el mod Mar del Plata.
- **Cuartos secos abajo del mar.** Un mod los declara con `secos` (cajas) y con `seco: true` en `en`. Los shaders los reciben en `uSl` y `uSm`: `plSeco` dice si un punto está adentro y `plSale` cuánto camina una mirada por adentro antes de salir al agua. Con eso no se dibuja mar, bruma ni tinte adentro. Una sola parte decide la altura de cada jugador: con algo construido cerca, el mod (`manda`); nadando o trepando, la playa (`lleva`).
- **En línea** la acomoda quien creó la partida (mensaje `playa`).

`window.AGUA` es lo que usan los mods.

## La carpeta de mods

**Las partes del juego.** `motor/cargar.js` las baja de `mods/` mientras se cargan las piezas (`JUEGO.trae`) y `motor/mods.js` las pone antes que cualquier mod (`fabrica: true`). A quien las tenía instaladas a mano se le borran solas de su lista. En línea no se mandan: cada uno tiene las suyas, y si la versión no es la misma se avisa. `JUEGO.calar` prepara la imagen para la tele desde el principio, sin tener que abrir dos veces.

**La pantalla de carga.** `#carga`, en `index.html`: el fondo y el título del menú principal, para que nada se vea antes que él. La saca `motor/arranque.js`. Si algo no carga, ofrece probar de nuevo.

La app Mods muestra, de lo que no es parte del juego, lo que hay en `mods/lista.json` (pieza `motor/carpeta`). Activar uno baja también los que necesita. Al abrir el juego, `ponerAlDia` (en `motor/mods`) cambia los que quedaron viejos: solo si el `@version` de la carpeta es mayor. Al cambiar un mod: subirle el `@version` y correr `node mods/listar.mjs`.

## Catálogo de mods

La pieza `motor/catalogo` suma a la app Mods los mods publicados en Firebase (proyecto `lands-f3fb5`, Firestore). Todos los ven y los descargan sin cuenta; subir y borrar puede solo el administrador, que entra con Google desde "Administrar". El permiso lo dan las reglas de `firestore.rules`: si se cambian, hay que publicarlas también en la consola de Firebase. Cada mod es un documento de `mods` con sus datos, y su código va aparte en `partes`, en pedazos de menos de 1 MB. Sin internet, el juego y los mods ya puestos andan igual. Para poder entrar con Google, el dominio de la página tiene que estar en los dominios autorizados de Firebase.

## Hacer otro juego

1. Copiar toda la carpeta.
2. En `juego/juego.js`, cambiar `titulo`, `clave` y `sala`, y poner el nombre también arriba de `index.html`. Los dos últimos tienen que ser distintos en cada juego, para que no se mezclen las cosas guardadas ni las partidas.
3. En la lista `piezas`, sacar las que no van (con `//` adelante) y agregar las nuevas.

Una pieza hecha para un juego sirve en los demás: se copia el archivo y se suma a la lista.

## Agregar una pieza

Es un archivo `.js` nuevo más un renglón en la lista de `juego/juego.js`. No hace falta tocar los otros archivos. El molde está en `ejemplo/pieza-ejemplo.js`.

| Para... | Se usa |
|---|---|
| Presentarse | `MOTOR.pieza('nombre', ['las que necesita'])` |
| Hacer algo en cada cuadro | `MOTOR.cuando('paso', dt => ...)` |
| Dibujar algo | `MOTOR.pase('nombre', orden, v => ...)` |
| Usar una tecla | `MOTOR.tecla('KeyB', fn)` y `MOTOR.ayuda(orden, 'compu', 'celu')` |
| Un botón suelto, en el inicio del teléfono | `MOTOR.boton({ id, texto, orden, tocar })` |
| Un icono en el celular | `botonTactil(id, dibujo, etiqueta, fn)`. Si se usa mientras caminás, `botonAndando(...)` |
| Un ajuste | `MOTOR.ajuste({ id, orden, texto, tipo, original, ... })` y después `AJ.id` |
| Una app en el teléfono | `MOTOR.panel(id, { titulo, icono, orden, tecla })` y adentro `MOTOR.seccion(id, orden, html, pintar)` |
| Sumar algo a una app que ya está | `MOTOR.seccion(id, orden, html, pintar)` |
| Mandar algo a los otros jugadores | `enviar(['tipo', ...])` y `MOTOR.mensaje('tipo', (m, de) => ...)` |
| Otra forma de manejar | `MOTOR.mando((jugador, orden, dt) => ...)` |
| Un mensajito en pantalla | `aviso('texto')` |
| Que el personaje lleve algo en las manos | `MOTOR.objeto('nombre', { malla, ancho, lugar, manos })` y `AC.lleva = 'nombre'` (o `null`) |
| Poner un objeto en el mundo | `MOTOR.cosa({ cajas, colores, x, z, solido })`, en `mundo/cosas.js` |
| Guardar algo en el navegador | `poner('nombre', texto)` y `leer('nombre')` |
| Estilos y HTML propios | `MOTOR.estilo(css)`, `MOTOR.html(html)` |
| Un gesto nuevo | Un renglón al final de `GESTOS`, en `personaje/animaciones.js` |

En el celular, tocar afuera de un panel lo cierra solo, y si no entra en la pantalla se desliza. No hay que hacer nada para eso.

**El teléfono.** Todos los menús viven en `pantalla/telefono.js`. No hace falta tocarlo: cada `MOTOR.panel` aparece solo como app. `icono` son 11 filas de 11 letras, `#` pinta y `.` no. En la compu es un aparato 3D: al abrirlo se pasa a primera persona y el HTML se proyecta sobre su pantalla (`proyectar`). Si se saca la pieza, vuelven la barra de arriba y los paneles sueltos.

Si una pieza falla, la consola dice cuál es. Si falla siempre, se apaga ese pedazo y el juego sigue.

## Datos para quien programa (persona o IA)

**Cómo cargan.** Son scripts comunes, no módulos: comparten las variables globales y el orden de la lista importa. Al cargar, una pieza solo puede usar lo de las anteriores. Dentro de funciones puede usar cualquiera. Lo que dependa de que esté todo cargado va en `MOTOR.cuando('listo', ...)`. Los nombres globales no se pueden repetir entre piezas. Si algo es opcional, se pregunta con `MOTOR.tiene('pieza')`.

**El jugador de turno.** `P` (lugar, velocidad, mirada), `AC` (cuerpo y animación), `CAM`, `BN` (huesos), `WR` (vueltas al mundo) y `LDM` (su sombra) son siempre del jugador que se está calculando. `con(j)` cambia de quién se trata. `JUG` es la lista; `JUG[0]` es el de este aparato. Posición real: `P.x + WR.x`, `P.z + WR.z`. Para dibujar cosas de otro desde el de turno, sumar `dx_(j)` y `dz_(j)`.

**Eventos.** `listo`, `paso(dt)`, `cuadro(dt)`, `medidas(ancho, alto)`, `sombras`, `medir`, `ajuste(id, valor)`, `limpio(escondido)`, `panel(id, abierto)`, `dividida(si)`, `dividir`, `cambioSkin(j)`, `entraJugador(j)`, `saleJugador(j)`, `conectando`, `conexion(peer)`, `conectado`, `bienvenida(mandarle, id)`, `red`, `ficha(elemento, j)` (cada nombre de la lista), `panelMulti(abierto)`.

**Orden de `paso`.** 10 hora, 20 jugadores, 40 huellas del pasto, 50 posición por red, 60 hora por red.

**Orden de los pases.** 100 sombra de nubes, 110 carteles, 120 mapa del cielo (liviano), 150 empieza la escena, 200 personajes, 202 cosas, 204 chispas, 210 ruta, 220 pasto, 230 suelo, 300 cielo, 400 rayos, 410 mezcla, 500 cine, 900 copia final, 950 pantallas (calan la imagen). Un objeto 3D nuevo va entre 200 y 300; 205 es el celular en primera persona. Un efecto de pantalla, entre 410 y 500: lee la unidad `v.imagen` y deja ahí la suya.

**Unidades de textura.** 0 sombra de personajes, 1 huellas, 2 ruido, 3 vacía, 4 sombra de nubes, 5 color de la escena, 6 profundidad, 7 rayos, 8 forma de las nubes, 11 mezcla, 12 y 13 cine, 14 skins. 9, 10 y 15 mapa del cielo en liviano. Libres: de la 16 a la 31.

**Shaders.** Incluir `${GLSL.aire}`, `${GLSL.sombras}`, `${GLSL.nubes}` y `${GLSL.ruido}` para tener la misma luz que todo lo demás, y llamar a `cargarLuz(u, v)` antes de dibujar. El molde más simple es `mundo/carretera.js`.

**Modos de gráficos.** `AJ.gra`: 0 liviano, 1 rápido, 2 normal, 3 detallado. `liviano()` dice si está usando los shaders livianos: solo pasa en celulares. En compu, Liviano usa los normales con menos píxeles. Los celulares flojos (`FLOJO` en `motor/graficos.js`) arrancan en liviano, y `motor/fluidez.js` regula el tamaño del píxel. Una pieza que dibuja puede tener dos versiones: `const PR = segunModo(() => prog(...), () => prog(...))` y al dibujar `const { p, u } = PR()`. En la liviana: `GLSL.sombrasLiv` en vez de `GLSL.sombras`, nada de `discard`, pocas texturas por píxel, y no cambiar de lienzo entre los pases 150 y 300. En liviano no existe la unidad 11: el aire lo suma "cine" en su única pasada (`v.aire`).

**Si se cae la placa.** `motor/graficos.js` escucha la caída y reabre el juego una vez; si se repite, `sinPlaca` (`motor/nucleo.js`) explica cómo volver. Un cambio de gráficos que tira la placa se deshace solo (`gra-antes`).

**Tope de cuadros.** `motor/ahorro.js`: `MOTOR.saltear(ms)` decide qué cuadros no se dibujan. En automático va a 30 con batería y a 60 enchufada; en el celular no pone tope. Se cambia en Ajustes (`AJ.fps`).

**Celulares viejos.** No usar `dvh` en los estilos: `var(--alto)` es el alto real de la pantalla.

**Cosas en las manos.** `personaje/sostener.js` dobla los brazos hasta el objeto (`doblarBrazo`), lo dibuja con la luz y la sombra del personaje y avisa a los demás. La forma se arma con `mallaCajas`: cajas de colores más un dibujo que brilla solo. `brazosEnMano` lo muestra en primera persona. El ejemplo es el celular, al final de `pantalla/telefono.js`.

**Red.** El que crea la partida reparte los mensajes. Todo lo que llega hay que revisarlo antes de usarlo, porque lo manda otro aparato. `permiso` filtra en el que creó la partida; `soloCentro` es para lo que le pide uno al que la creó y no se reparte; `revisar` lo corrige antes de repartirlo; `directo` reparte sin decir de quién vino. Para que alguien que entra tarde reciba un estado, escuchar `bienvenida`. Si cambia el formato de los mensajes, cambiar `sala` en `juego/juego.js`.

**Música.** `mundo/musica.js` usa el reproductor oficial de YouTube, que solo anda desde una página web (https): ni como archivo suelto ni adentro de Claude. El video se ve en la app; con el celular guardado queda solo el sonido. Las reglas de YouTube piden que el video esté a la vista: si algún día el juego se hace público, conviene revisarlo. El que creó la partida manda `['mu', video, segundo, sonando, vivo]` y los demás lo alcanzan si se corren (`alcanzar`). El reproductor (`#mv`) no se puede cambiar de lugar en el HTML, porque se recarga: se lo mueve con estilos.

**Mods.** `motor/mods.js`. Un mod es una pieza en un archivo `.landsmod`: el mismo código, con unos renglones `// @mod`, `// @nombre`... arriba. Se agrega desde la app Mods, soltándolo en la ventana o pegando el código, y queda guardado en ese navegador. Se cargan después de todas las piezas y antes del evento `listo`, cada uno adentro de una función. Si uno falla al cargar, se desenchufa y se anota el error; si cuelga el juego, la próxima vez arranca sin mods. En línea, el que creó la partida ofrece los suyos y el que entra decide: si acepta, los baja, recarga y vuelve a entrar. El ejemplo es `ejemplo/conos.landsmod`. La guía para hacerlos (la que copia el botón de la app) es `motor/guia-mods.js`: **si cambia algo que un mod puede usar, hay que cambiarla también**.

**Pasar un mod al motor.** Guardarlo como `.js` en la carpeta que corresponda, sacarle los renglones `// @`, ponerle arriba el comentario de qué hace, y sumarlo a `piezas` en `juego/juego.js`. Como ya no va adentro de una función, revisar que sus nombres no choquen con los de otras piezas (si chocan, `quitar.js` lo muestra). Quien todavía tenga el mod puesto no se rompe: el juego ve que ya es del motor y lo saltea. Si sirve para otros mods, contarlo en la guía.

**Cámara desde afuera.** `MOTOR.vista(c => ...)`, en `controles/camara.js`: cualquier pieza puede sumarle giro, inclinación, ángulo, distancia o corrimiento. **Pasto:** `MOTOR.aplastar(x, z, radio, fuerza)`.

**Qué puede hacer un mod.** La idea es que casi nunca haga falta tocar el motor por un mod. Tiene todo lo de las piezas y además: `MOTOR.reemplazar(función o pase, antes => nueva)`, `MOTOR.shader(nombre, ({vs, fs}) => ...)`, `MOTOR.vista`, el evento `pose` con `MOTOR.posar`, `MOTOR.personaje` (`personaje/pnj.js`), `MOTOR.modelo`, `MOTOR.foco`, `MOTOR.chispas`, `MOTOR.sonido`, `MOTOR.pantalla`, `MOTOR.mirando`, y `// @necesita` para apoyarse en otros mods. Si un mod necesita algo que no se puede hacer así, se agrega **el enchufe general, no el caso puntual**, y se sube `MOTOR.version`. Lo que está en la guía de mods no se cambia ni se saca: hay mods que dependen de eso.

**Shaders.** `prog(vs, fs, nombre)` compila recién al usarse, ya con los cambios de los mods; si un cambio no compila, queda el original. Las marcas `/*FOCO ...*/` son donde `mundo/focos.js` mete las luces sueltas, solo si alguien pone una.

**Dónde se guardan los mods.** El código, en la base del navegador (IndexedDB, `ruta-mods`); la lista y si están prendidos, en `localStorage`. Si hay mods, el arranque los espera (`MOTOR.esperas`).

**Mods.** Cada uno es un archivo suelto que se agrega desde la app Mods del juego. Clima, Ícaro, los personajes VRM y la playa empezaron así y hoy son piezas del motor.

**Cosas en el mundo.** `mundo/cosas.js`: `MOTOR.cosa({ cajas, colores, x, z, solido })` pone un objeto de cajas de colores, con luz, sombra y choque.

**Pruebas.** `node pruebas/quitar.js` (necesita Playwright) saca de a una cada pieza opcional, en compu y en celular liviano, y comprueba que el juego siga andando.

## Créditos

- Caminata: three-procedural-locomotion, de Pablo Mesquida (MIT), con partes de three.js (MIT).
- Animaciones de rodar y gestos: Universal Animation Library, de Quaternius (CC0).
- Conexión entre jugadores: PeerJS (MIT). QR: qrcode-generator (MIT). Se bajan de internet al usarlos.
