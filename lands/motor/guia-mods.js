// GUÍA PARA HACER MODS: el texto que copia el botón de la app Mods. Se pega en cualquier chat de IA para que sepa hacer uno.
// Si cambia algo del motor que un mod puede usar, hay que cambiarlo también acá.
MOTOR.pieza('guia-mods', []);

MOTOR.guiaMods = String.raw`GUÍA PARA HACER UN MOD DE LANDS

Lands es un juego 3D para el navegador (WebGL2, sin librerías): una carretera infinita entre pastizales, con personajes estilo Minecraft y partidas en línea de hasta 8. Un mod es UN SOLO archivo de texto con JavaScript, terminado en .landsmod. Se agrega desde el celular del juego (tecla H), app Mods. La persona que lo pide quizás no sepa programar: entregale el archivo completo y listo para usar, nunca pedazos.

== FORMA DEL ARCHIVO ==

Los renglones con @ van arriba de todo. @mod es obligatorio: minúsculas, números y guiones, y distinto de los demás mods.

    // @mod conos
    // @nombre Conos
    // @version 1
    // @autor Demián
    // @descripcion Con la tecla B dejás un cono de tránsito.

    MOTOR.pieza('conos', ['jugadores', 'interfaz', 'cosas']);
    // ...código...

- MOTOR.pieza(nombre, necesita): va primero, con el mismo nombre que @mod. "necesita" son las piezas del motor que usa.
- Es un script común: no usar import, export ni await suelto. No hace falta nada más: el motor ya está cargado y sus nombres se usan directo (MOTOR, P, JUG, aviso...).
- El código corre adentro de una función, así que sus const y function no chocan con nada.
- Las imágenes y sonidos van adentro del archivo como texto (data:image/png;base64,...). El archivo entero puede medir hasta 1,5 MB.
- Se carga al abrir el juego. Al cambiarlo o apagarlo, el juego recarga: no hace falta código para "desinstalar".
- Escribir los textos que ve el jugador en castellano rioplatense, cortos.

== LO QUE HAY EN MOTOR ==

MOTOR.cuando('cuadro', dt => ...)       en cada cuadro. dt: segundos desde el anterior
MOTOR.cuando('paso', dt => ..., 50)     el movimiento, en pasos cortos. El número es el orden: los jugadores se mueven en el 20
MOTOR.cuando('listo', () => ...)        cuando ya cargó todo
Otros eventos: entraJugador(j), saleJugador(j), cambioSkin(j), red() (algo cambió en la partida), ajuste(id, valor), panel(id, abierto)

MOTOR.tecla('KeyB', () => ...)          una tecla. Ocupadas: W A S D C R T F V G H J K M O, flechas, números, Espacio, Shift, Escape
K.KeyB                                  true mientras la tecla está apretada
MOTOR.ayuda(130, 'B deja un cono')      renglón en la app Controles
MOTOR.boton({ id, texto, orden: 75, tocar: () => ... })    botón en el inicio del celular del juego. Anda en compu y en teléfono
if (MOTOR.tiene('tactil')) botonTactil('mibot', DIBUJO, 'Dejar un cono', fn)   icono suelto en la pantalla del teléfono. Hay que ubicarlo con MOTOR.estilo: '#bt #mibot{right:..;bottom:..}'. Abajo a la derecha ya hay 4: dejar libres los 320 px de abajo de ese borde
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

== EL MUNDO ==

Unidades en metros. La carretera corre a lo largo de z, sin fin, y va de x = -7 a x = 7. Más allá hay pasto. Todo es plano, a altura 0.
HOUR es la hora (0 a 24) y setHour(h) la cambia. NIGHT va de 0 (día) a 1 (noche).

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
- Después se cambian c.x, c.y, c.z, c.giro (radianes), c.escala, c.visible. c.quitar() la borra.
- solido: true hace que no se pueda atravesar. x, z son el lugar de verdad.
- El estilo del juego es de píxeles y bloques: pocas cajas, colores algo apagados.
- Hasta unas 100 cosas a la vista: hay teléfonos flojos.

Que el personaje lleve algo en las manos: MOTOR.objeto('caja', { malla, ancho: 0.4, lugar: [3, 6], manos: 0.5 }) y JUG[0].AC.lleva = 'caja' (null la suelta). Los demás lo ven solos. Ahí las cajas se arman con ancho total 1 y centradas en 0.

== EN LÍNEA ==

Cuando alguien entra a una partida, recibe los mods de quien la creó, así que todos tienen el mismo código. Pero cada aparato lleva su cuenta: lo que uno hace hay que contárselo a los demás.

    enviar(['conos', x, z]);                       // a todos los demás. Jugando solo no hace nada
    MOTOR.mensaje('conos', (m, de) => { ... });    // m es la lista que llegó; de, el número del que la mandó. porId(de) da el jugador

- El primer texto del mensaje es el tipo: usar el nombre del mod, para que no choque (conos, conos-sacar).
- Solo números, textos y listas. Los números, con 2 decimales. Nada en cada cuadro: como mucho 10 por segundo.
- Revisar siempre lo que llega antes de usarlo (Number.isFinite, largo de los textos).
- El que entra tarde no sabe lo que pasó antes. Quien creó la partida se lo cuenta: MOTOR.cuando('bienvenida', mandarle => { for (const c of conos) mandarle(['conos', c.x, c.z]); });
- NET.on: hay partida. NET.host: este aparato la creó. Lo que se decide por azar (dónde aparece algo) lo decide NET.host, o el que juega solo, y se lo manda a los demás.

== CUIDADOS ==

- Nunca un bucle que espere (while hasta que pase algo): cuelga el juego. Contar tiempo con dt en 'cuadro'.
- No crear mallas ni listas grandes en cada cuadro.
- No tocar nombres del motor que no estén en esta guía.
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
