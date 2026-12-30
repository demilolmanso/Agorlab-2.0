// GUÍA PARA HACER MODS: el texto que copia el botón de la app Mods. Se pega en cualquier chat de IA para que sepa hacer uno.
// Si cambia algo del motor que un mod puede usar, hay que cambiarlo también acá.
MOTOR.pieza('guia-mods', []);

MOTOR.guiaMods = String.raw`GUÍA PARA HACER UN MOD DE LANDS

Lands es un juego 3D para el navegador (WebGL2, sin librerías): una carretera infinita entre pastizales, con personajes estilo Minecraft y partidas en línea de hasta 8. Un mod es UN SOLO archivo de texto con JavaScript, terminado en .landsmod, y puede cambiar cualquier parte del juego. Se agrega desde el celular del juego (tecla H), app Mods. La persona que lo pide quizás no sepa programar: entregale el archivo completo y listo para usar, nunca pedazos.

== FORMA DEL ARCHIVO ==

Los renglones con @ van arriba de todo. @mod es obligatorio: minúsculas, números y guiones, y distinto de los demás mods.

    // @mod conos
    // @nombre Conos
    // @version 1
    // @autor Demián
    // @descripcion Con la tecla B dejás un cono de tránsito.

    MOTOR.pieza('conos', ['jugadores', 'interfaz', 'cosas']);
    // ...código...

Renglones opcionales: "// @necesita otro-mod, otro-mas" (carga primero esos mods; lo que uno quiera prestarles a los demás lo deja en window.ALGO), "// @motor 2" (esta guía es del motor 2), "// @pantalla si" (para MOTOR.pantalla con cosas 3D adelante).

- MOTOR.pieza(nombre, necesita): va primero, con el mismo nombre que @mod. "necesita" son las piezas del motor que usa.
- Es un script común: no usar import, export ni await suelto. No hace falta nada más: el motor ya está cargado y sus nombres se usan directo (MOTOR, P, JUG, aviso...).
- El código corre adentro de una función, así que sus const y function no chocan con nada.
- Las imágenes y sonidos van adentro del archivo como texto (data:image/png;base64,...). El archivo entero puede medir hasta 20 MB. Para sonidos usar mp3 u ogg de baja calidad.
- Se carga al abrir el juego. Al cambiarlo o apagarlo, el juego recarga: no hace falta código para "desinstalar".
- Escribir los textos que ve el jugador en castellano rioplatense, cortos.

== LO QUE HAY EN MOTOR ==

MOTOR.cuando('cuadro', dt => ...)       en cada cuadro. dt: segundos desde el anterior
MOTOR.cuando('paso', dt => ..., 50)     el movimiento, en pasos cortos. El número es el orden: los jugadores se mueven en el 20
MOTOR.cuando('listo', () => ...)        cuando ya cargó todo
Otros eventos: entraJugador(j), saleJugador(j), cambioSkin(j), red() (algo cambió en la partida), ajuste(id, valor), panel(id, abierto)

MOTOR.tecla('KeyB', () => ..., 50)      una tecla. Con un orden menor a 50 corre antes que las del motor, y si devuelve 'alto' no les llega: sirve para usar otra vez una ocupada. Ocupadas: W A S D C R T F V G H J K M O, flechas, números, Espacio, Shift, Escape. La E está reservada para interactuar con cosas: no usarla
K.KeyB                                  true mientras la tecla está apretada
MOTOR.ayuda(130, 'B deja un cono')      renglón en la app Controles
MOTOR.boton({ id, texto, orden: 75, tocar: () => ... })    botón en el inicio del celular del juego. Anda en compu y en teléfono
if (MOTOR.tiene('tactil')) MOTOR.accion({ nombre: 'Pegar', icono: DIBUJO, puede: () => tengoElPalo(), baja: () => pegar(), suelta: () => {} })   en el teléfono, el botón grande hace lo que en la compu hace el clic. lugar: 2 es el clic derecho (apuntar), 3 lo demás; puesta: () => sí o no, si queda apretado. Se ve solo cuando "puede"
//   botonTactil('mibot', DIBUJO, 'Dejar un cono', fn); lugarTactil('mibot', x, y, 46, { nombre: 'Cono' })   uno suelto. x e y cuentan desde la esquina de abajo del lado de mirar (a: 'tr', 'tl', 'bl' o 'bc' para otra). Con lugarTactil, el que juega lo puede acomodar en Ajustes
En un teléfono no hay teclado: todo lo que se hace con una tecla tiene que poder hacerse también con un botón.

MOTOR.ajuste({ id, orden: 100, texto, tipo: 'si', original: true })                       opción en Ajustes; se lee como AJ.id
MOTOR.ajuste({ id, orden, texto, tipo: 'rango', min, max, paso, original, mostrar: v => v + ' m' })
MOTOR.ajuste({ id, orden, texto, tipo: 'opciones', opciones: ['Poco', 'Mucho'], original: 0 })   vale el número de opción

MOTOR.panel('conos', { titulo: 'Conos', orden: 85, icono: DIBUJO })      una app en el celular del juego
MOTOR.seccion('conos', 10, '<p id="cuantos"></p>', () => { $('cuantos').textContent = n; })   lo de adentro. La función lo pone al día
MOTOR.pintar('conos')                   volver a correr esa función
DIBUJO: 11 textos de 11 letras; # pinta y . no.
Los botones de un panel llevan class="b"; el principal, class="b g". Un párrafo va en <p>.
MOTOR.estilo('#cuantos{color:#ffc56b}')  CSS
MOTOR.html('<div id="cartel">...</div>') agrega HTML a la página y lo devuelve

aviso('texto')                          mensajito en pantalla, 3 segundos
$('id')                                 document.getElementById
poner('conos-record', '12') y leer('conos-record')   guardar textos en el navegador (leer da null si no hay)
clamp(v, min, max)

== JUGADORES ==

JUG es la lista. JUG[0] es siempre el de este aparato. De cada jugador j:
  j.P.x, j.P.z + j.WR.x, j.WR.z     lugar. El de verdad es la suma: x = j.P.x + j.WR.x, z = j.P.z + j.WR.z
  j.P.y                              altura de los pies (0 = piso). j.P.vx, vy, vz: velocidad en m/s
  j.P.yaw, j.P.pitch                 hacia dónde mira. Adelante es (Math.sin(yaw), -Math.cos(yaw)) en (x, z)
  j.AC.cro                           agachado
  j.red                              true si es de otro aparato
  quien(j)                           su nombre
Mover a alguien: cambiar j.P.x y j.P.z, y solo si es JUG[0]. A los demás los mueve su propio aparato.
Velocidades, en m/s: VEL.caminar, VEL.correr, VEL.agachado, VEL.rodar; VEL.salto es el alto del salto en metros. Se pueden cambiar.
Para manejar de otra forma: MOTOR.mando((i, o, dt) => { if (i === 0) o.f = 1; }). o.f adelante/atrás (-1 a 1), o.s costado, o.run corre.
Saltar: JUG[0].P.jq = true.
Moverlo de una forma totalmente distinta (volar, manejar): JUG[0].paso = (j, dt) => { ... } reemplaza la caminata mientras esté puesta; undefined la devuelve. Ahí hay que mover P.x, P.y, P.z, poner P.vx, P.vy, P.vz, llamar a envolver() y acercar la cámara con CAM.c. mandos(0, dt) da lo que está apretando.

La pose: MOTOR.cuando('pose', (j, T) => { if (sentados.has(j)) MOTOR.posar(T, POSE, k); }) corre en cada cuadro y con cada personaje, sobre la animación que ya tenía. k va de 0 (nada) a 1 (del todo): subirlo de a poco con dt para que entre suave. POSE son los huesos que se quieran, en grados [x, y, z], medidos en los ejes del cuerpo (no del hueso anterior):
    { cadera, pecho, cabeza, brazoI, antebrazoI, brazoD, antebrazoD, piernaI, pantorrillaI, piernaD, pantorrillaD, pieI, pieD, baja: metros }
  x negativo lleva la punta de abajo hacia adelante (brazo levantado al frente: [-90, 0, 0]). z positivo la lleva hacia la izquierda del personaje (brazo izquierdo abierto: [0, 0, 60]; derecho: [0, 0, -60]). Sentado en el piso: piernas y brazos adelante y baja: 0.62.
  Las poses no viajan solas en línea: mandar un mensaje cuando empieza y otro cuando termina.

Personajes que no son jugadores: const p = MOTOR.personaje({ skin: SKINS[1].u, x, z, nombre: 'Mercader' }). skin es una imagen de skin de Minecraft (data:image/png...). p.ir = { x, z, vel: 1.4 } lo hace caminar, p.alLlegar = () => ..., p.mirar = { x, z }, p.quitar(). Es un jugador más para todo lo de arriba (p.P, p.AC, 'pose'), pero no está en JUG sino en PNJ. En línea los crea cada aparato, y quien creó la partida manda a dónde van.
Volar: ICARO.volando dice si el jugador de este aparato está en el aire, ICARO.sePuede si está permitido, y ICARO.permitir(false) lo apaga para toda la partida (solo si la creó él), por ejemplo para una carrera.
Animación por pasos: los personajes pueden cambiar de pose pocas veces por segundo (6, 8 o 12) mientras el mundo sigue fluido, como dibujos hechos a mano. Lo elige cada uno en Ajustes ("Cuadros de los personajes"). Con "// @motor 3": CUADROS.sugerir(j => 8) pide un ritmo para el que lo tenga en Automático (0: le da igual), CUADROS.poner(p, 6) se lo cambia a uno solo (0: fluido; null: como todos), CUADROS.porSegundo(p) dice cuál tiene (0: fluido) y CUADROS.numero(p) es el número del dibujo que se está viendo, o null: sirve para cambiar algo junto con la pose.
El clima: CLIMA.cielo dice cuál está puesto ('despejado', 'pocas', 'parcial', 'nublado', 'cubierto', 'tormenta' o 'electrica'), CLIMA.tormenta y CLIMA.lluvia van de 0 a 1, CLIMA.elegir('tormenta') lo cambia (en línea solo puede quien creó la partida) y CLIMA.rayo(x, z) tira un rayo ahí.
Personajes VRM: VRM.lista() da los guardados en este navegador ([{ id, n, foto }]), VRM.poner(p, id) se lo pone a un jugador o a un personaje de MOTOR.personaje, y VRM.sacar(p) lo deja con su skin. BN sigue valiendo igual con un VRM puesto.

La cámara: MOTOR.vista(c => { ... }) corre en cada cuadro antes de dibujar. Se suma a lo que ya trae: c.yaw, c.pitch, c.alabeo (inclinarse, + a la derecha), c.fov (grados), c.lejos (metros detrás), c.mover = [x, y, z] (metros), c.fondo (hasta dónde se dibuja, 1500 m). c.j es el jugador de esa vista: preguntar if (c.j !== JUG[0]) return.

== EL MUNDO ==

Unidades en metros. La carretera corre a lo largo de z, sin fin, y va de x = -7 a x = 7. Más allá hay pasto. Todo es plano, a altura 0, menos la playa.
La playa y el mar (con "// @motor 4"): AGUA.costa(x, z) dice a cuántos metros está la orilla (positivo: adentro del mar; de -56 a 0: arena; menos que eso: pasto). AGUA.piso(x, z) es la altura del suelo, que en la arena baja hasta el agua, y AGUA.altura(x, z) la del agua en ese momento, con olas (null si ahí no hay). AGUA.nada(j) dice si alguien nada. AGUA.chapuzon(x, z, fuerza) hace una salpicadura, de 0 a 1. x, z son el lugar de verdad. A un jugador en la arena, j.P.g le da la altura del piso y j.P.y es desde ahí. Con "// @motor 5" un mod puede construir ahí: AGUA.sumar({ en(x, z, y) { ... } }) le dice al agua qué hay puesto. en devuelve null, o { g, s }: g es a qué altura se pisa viniendo con los pies en y (un muelle, el fondo de una pileta) y s, si ahí hay una pileta, a qué altura está su agua. AGUA.allanar([[x0, z0, x1, z1], ...]) empareja la arena a la altura del pasto en esos rectángulos (reemplaza a los de antes), y AGUA.natural(x, z) dice cómo era sin emparejar. AGUA.trepar(j, { x, z, g, px, pz, mano: 1 }) hace subir a tu jugador por (px, pz) hasta quedar parado en (x, z) a la altura g. Con "// @motor 6", en también puede devolver { g, seco: true }: ahí no entra el agua aunque esté abajo del mar (un cuarto cerrado). Para que se vea seco, secos(x, z) da esas cajas, las más cercanas primero: [{ x0, z0, x1, z1, y0, y1, vidrio: 0 a 1 }]. AGUA.trepa(j) dice si alguien sube o baja por una escalerita. Lo demás que se le puede dar a AGUA.sumar está explicado al final de mundo/playa.js.
Para no dibujar lo que tapa una casa: MUNDO.desdeAdentro?.(x, y, z), con el ojo en el mundo, da null (va todo) o { nada, ve(x, z, radio) }. MUNDO.nadaAfuera?.(v), con la vista del pase, es true si en esta mirada no entra nada de afuera.
Otros lugares (con "// @motor 7"): AGUA.mapear({ hay(x, z), costa(x, z), ancho(x, z), vista() }) pone la costa de un mapa propio lejos de la ruta, y MUNDO.sinRuta = true esconde la ruta y su suelo mientras el jugador está ahí (hay que volver a ponerlo en false al salir). Si está el mod Mar del Plata, window.CIUDAD tiene ir(x, z, mirada) y volver(), y para pasar de un lugar del mundo a metros de la ciudad y al revés, aCiudad(x, z) y aMundo(cx, cz). La ciudad está puesta dos veces, cada una girada para que las cuadras de sus barrios queden derechas, así que hay que usar siempre esas dos.
HOUR es la hora (0 a 24) y setHour(h) la cambia. NIGHT va de 0 (día) a 1 (noche).

MOTOR.aplastar(x, z, radio, fuerza) aplasta el pasto en un círculo por unos segundos. x, z como JUG[0].P.x; fuerza de 0 a 1.

Objetos 3D, hechos de cajas de colores. La luz del momento y la sombra en el piso se ponen solas:

    const malla = MOTOR.malla(
      [ // centro x, y, z, ancho, alto, fondo, número de color. y = 0 es el piso
        [0, 0.03, 0, 0.5, 0.06, 0.5, 0],
        [0, 0.25, 0, 0.3, 0.4, 0.3, 0],
        [0, 0.55, 0, 0.16, 0.2, 0.16, 1],
      ],
      [[255, 110, 20], [240, 240, 235]], // colores, hasta 32
    );
    const c = MOTOR.cosa({ malla, x: 3, z: -5, giro: 0, escala: 1, solido: true });

- La malla se arma una sola vez, y se usa en todas las cosas iguales.
- Un color con un cuarto valor en 1, [255, 200, 80, 1], brilla solo.
- Otras formas: MOTOR.modelo({ puntos: [x, y, z, ...], uv: [u, v, ...], imagen: 'data:image/png;base64,...' }) da una malla con triángulos de a 3 puntos (en sentido antihorario mirados de afuera). Sin imagen, color: [r, g, b].
- Después se cambian c.x, c.y, c.z, c.giro (radianes), c.cabeceo y c.vuelco (inclinarla), c.escala, c.visible. c.quitar() la borra.
- solido: true hace que no se pueda atravesar. x, z son el lugar de verdad.
- El estilo del juego es de píxeles y bloques: pocas cajas, colores algo apagados.
- Hasta unas 100 cosas a la vista: hay teléfonos flojos.

Luces: const f = MOTOR.foco({ x, y, z, color: [1, 0.6, 0.3], alcance: 9, fuerza: 1 }); se cambian f.fuerza, f.x..., f.quitar(). Se ven las 4 más cercanas. Se notan de noche.
Partículas: MOTOR.chispas({ x, y, z, cuantas: 12, color: [255, 190, 90], color2: [200, 40, 20], vel: 3, dir: [0, 1, 0], abre: 0.6, vida: 0.8, tam: 0.07, peso: 9, roce: 1, disperso: 0.2, brilla: true }). abre: 0 derecho, 1 para todos lados. peso negativo sube (humo, fuego). brilla: false para polvo o tierra.
Sonidos: const s = MOTOR.sonido('data:audio/mpeg;base64,...', { volumen: 1, repetir: false, velocidad: 1 }); con x, z y alcance: 30 suena desde ese lugar. s.volumen, s.parar(), s.alTerminar = () => .... MOTOR.audio() es el AudioContext, para sintetizar. Ya grabados: MOTOR.ruido('madera', 0.8, { x, z, alcance: 30 }) (sin x, z suena en uno; RUIDOS.nombres() da la lista) y const b = MOTOR.bucle('fuego'); b.poner(volumen, { x, z, alcance, ritmo }), que se llama seguido mientras tenga que sonar.
HTML adentro del mundo: const p = MOTOR.pantalla({ html: '...', x, y: 2, z, giro, ancho: 6, alto: 3.4, px: 960 }), con y en el centro; p.el es el elemento (ahí puede ir un video o un iframe), p.quitar(). Se ve de un solo lado: el giro es hacia dónde mira, como el yaw de un jugador. Con "// @pantalla si", lo 3D que pasa adelante lo tapa bien. No recibe toques.

Saber qué se mira: MOTOR.mirando(4) da la cosa que está en el centro de la vista a menos de 4 m del jugador, como { cosa, x, y, z, lejos }, o null. MOTOR.bajo(px, py, 20), la que está en ese punto de la ventana (para tocar o hacer clic; con el mouse atrapado usar mirando). MOTOR.enPantalla(x, y, z) da { x, y, lejos } en píxeles de la ventana, o null si queda atrás: sirve para poner un cartelito HTML encima de algo.

Que el personaje lleve algo en las manos: MOTOR.objeto('caja', { malla, ancho: 0.4, lugar: [3, 6], manos: 0.5 }) y JUG[0].AC.lleva = 'caja' (null la suelta). Los demás lo ven solos. Ahí las cajas se arman con ancho total 1 y centradas en 0.

== CAMBIAR EL MOTOR DESDE EL MOD ==

Para lo que no tiene una función propia. Si el cambio falla, el motor sigue con lo de antes y la app Mods muestra el error.

MOTOR.reemplazar('camara', antes => (...datos) => { ...; return antes(...datos); })
  cambia cualquier función global del motor, en todos los lugares donde se usa. Útiles: mover(dt, i) (caminar), andar(dt, tx, tz, ex, ez), animar(dt), rodar(), camara() (cambiar de cámara), zoom(k), armarVista(t, vi, ox, oy), aviso(texto, ms), setHour(h), usarSkin(url, j).
MOTOR.reemplazar('ruta', antes => v => { ... })
  también cambia lo que se dibuja, por el nombre del pase: 'personajes', 'ruta', 'pasto', 'suelo', 'cielo', 'rayos', 'mezcla', 'cine', 'chispas'.
MOTOR.pase('mio', 250, v => { ... })    dibujar algo propio con WebGL2 (gl). Entre 200 y 300 es la escena, con profundidad. v.VP es la matriz, v.eye el ojo, v.R, v.U, v.F los ejes. const S = prog(vs, fs) da S.p (programa) y S.u (uniforms); cargarLuz(S.u, v) carga cámara y luz. Las posiciones que se dibujan son x - WR.x, z - WR.z. Dejar BLEND apagado y depthMask(true) al terminar.
MOTOR.shader('cielo', ({ vs, fs }) => ({ fs: fs.replace('...', '...') }))
  cambia el texto de un shader. Nombres: cielo, mapa del cielo, suelo, carretera, pasto, personaje (también las cosas), sombra de nubes, rayos, mezcla, resplandor, desenfoque, cine. En gráficos livianos (casi todos los teléfonos) se usa el que se llama igual más " liviano", salvo mapa del cielo, sombra de nubes y desenfoque: hay que cambiar los dos. Para escribir el replace hace falta ver el shader: pedirle a la persona ese archivo.
MOTOR.curva({ v, R: 2100, libre: 100 })    desde ahí, todo lo que se dibuje con uVP baja con la distancia, como sobre una bola de radio R; MOTOR.curva(null) lo saca. Un shader que no tenga que bajar lleva SIN_CURVA escrito en un comentario.
MOTOR.luz(u => { if (u.uMio) gl.uniform1f(u.uMio, valor); })    carga un uniform propio en los shaders que lo tengan.
liviano() dice si está usando los gráficos livianos (solo en celulares).

== EN LÍNEA ==

Cuando alguien entra a una partida, recibe los mods de quien la creó, así que todos tienen el mismo código. Pero cada aparato lleva su cuenta: lo que uno hace hay que contárselo a los demás.

    enviar(['conos', x, z]);                       // a todos los demás. Jugando solo no hace nada
    MOTOR.mensaje('conos', (m, de) => { ... });    // m es la lista que llegó; de, el número del que la mandó. porId(de) da el jugador

- El primer texto del mensaje es el tipo: usar el nombre del mod, para que no choque (conos, conos-sacar).
- Solo números, textos y listas. Los números, con 2 decimales. Nada en cada cuadro: como mucho 10 por segundo.
- Revisar siempre lo que llega antes de usarlo (Number.isFinite, largo de los textos).
- El que entra tarde no sabe lo que pasó antes. Quien creó la partida se lo cuenta: MOTOR.cuando('bienvenida', mandarle => { for (const c of conos) mandarle(['conos', c.x, c.z]); });
- NET.on: hay partida. NET.host: este aparato la creó. Lo que se decide por azar (dónde aparece algo) lo decide NET.host, o el que juega solo, y se lo manda a los demás.

== PODERES Y PERSONAJES (mods "vida" y "npc") ==

Para que un mod de poderes lastime: if (window.VIDA) VIDA.danar(j, cuanto, { de: quienLoHizo, empuje: [vx, vz], derriba: true }). Llamarlo en todos los aparatos; solo cuenta entre los que tienen el modo survival. Para lo que quema de a poco: cuanto * dt y continuo: true.
Para que los personajes del mod "npc" lo puedan usar: (window.PODERES ||= []).push({ id, nombre, tipo: 'ataque', lejos: [5, 70], llena: 2, usar(j, { nid, color }) {...}, soltar(j) {...}, fase: j => 0, cortar(j) {...} }). fase da 0 (nada), 1 (cargando) o 2 (saliendo). Mientras dura, el personaje apunta con j.P.yaw y j.P.pitch. En línea lo maneja quien creó la partida: mandar nid en el mensaje, y del otro lado NPC.conNumero(nid) da el personaje.

== CUIDADOS ==

- Nunca un bucle que espere (while hasta que pase algo): cuelga el juego. Contar tiempo con dt en 'cuadro'.
- No crear mallas ni listas grandes en cada cuadro.
- Lo que está en esta guía no va a cambiar. Todo lo demás del motor también se puede leer y reemplazar, pero podría cambiar en otra versión: usarlo solo si no hay otra forma.
- No inventar nombres: si algo no está en la guía y hace falta, pedirle a la persona el archivo del motor donde está (carpeta lands/ de su repo).
- Si algo falla, la app Mods muestra el error y el renglón, con un botón para copiarlo.

== EJEMPLO COMPLETO ==

// @mod conos
// @nombre Conos
// @version 1
// @autor Lands
// @descripcion Dejás conos de tránsito donde estás parado, con la tecla B o el botón del celular. Los demás también los ven.

MOTOR.pieza('conos', ['jugadores', 'interfaz', 'cosas']);

const MAXIMO = 60;
const malla = MOTOR.malla(
  [
    [0, 0.03, 0, 0.46, 0.06, 0.46, 0],
    [0, 0.16, 0, 0.3, 0.2, 0.3, 1],
    [0, 0.33, 0, 0.22, 0.14, 0.22, 2],
    [0, 0.47, 0, 0.15, 0.14, 0.15, 1],
    [0, 0.59, 0, 0.08, 0.1, 0.08, 1],
  ],
  [
    [40, 40, 44],
    [235, 95, 25],
    [235, 232, 222],
  ],
);
const conos = [];

function ponerCono(x, z) {
  conos.push(MOTOR.cosa({ malla, x, z, giro: (x + z) % 1.5, solido: true }));
  if (conos.length > MAXIMO) conos.shift().quitar();
  MOTOR.pintar('conos');
}
function sacarTodos() {
  while (conos.length) conos.pop().quitar();
  MOTOR.pintar('conos');
}

// lo que hace este jugador: en su mundo, y avisándoles a los demás
function dejar() {
  const j = JUG[0],
    x = +(j.P.x + j.WR.x + Math.sin(j.P.yaw) * 1.1).toFixed(2),
    z = +(j.P.z + j.WR.z - Math.cos(j.P.yaw) * 1.1).toFixed(2);
  ponerCono(x, z);
  enviar(['conos', x, z]);
}
function limpiarConos() {
  sacarTodos();
  enviar(['conos-sacar']);
}

// lo que hacen los otros
MOTOR.mensaje('conos', m => {
  if (Number.isFinite(m[1]) && Number.isFinite(m[2])) ponerCono(m[1], m[2]);
});
MOTOR.mensaje('conos-sacar', sacarTodos);
// al que entra tarde, el que creó la partida le cuenta los que ya están
MOTOR.cuando('bienvenida', mandarle => {
  for (const c of conos) mandarle(['conos', c.x, c.z]);
});

MOTOR.tecla('KeyB', dejar);
MOTOR.ayuda(130, 'B deja un cono');
MOTOR.boton({ id: 'bCono', texto: 'Dejar un cono', orden: 75, tocar: dejar });

MOTOR.panel('conos', {
  titulo: 'Conos',
  orden: 85,
  icono: [
    '...........',
    '.....#.....',
    '....###....',
    '....###....',
    '...........',
    '...#####...',
    '...#####...',
    '...........',
    '..#######..',
    '###########',
    '...........',
  ],
});
MOTOR.seccion(
  'conos',
  10,
  '<p id="cuantosConos"></p><button id="masCono" class="b g" type="button">Dejar un cono</button><button id="sinConos" class="b" type="button">Sacar todos</button>',
  () => {
    $('cuantosConos').textContent = conos.length ? 'Conos puestos: ' + conos.length : 'Todavía no hay conos.';
    $('sinConos').hidden = !conos.length;
  },
);
$('masCono').addEventListener('click', dejar);
$('sinConos').addEventListener('click', limpiarConos);
`;
