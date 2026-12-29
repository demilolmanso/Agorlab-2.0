// EL JUEGO: su nombre, sus números y qué piezas usa. Para hacer otro juego, se copia la carpeta y se cambia esto.
const JUEGO = {
  titulo: 'Lands',
  clave: 'ruta', // con qué nombre guarda cosas en el navegador: uno distinto por juego
  sala: 'ruta-agorlab-v2-', // prefijo de las partidas en línea: uno distinto por juego
  maxJugadores: 8,
  inicio: { x: 2.5, z: 0 }, // dónde aparecés
  hora: 17.2,
  sonidos: 3, // se sube al rehacer lands/sonidos: así nadie se queda con los viejos guardados
  velocidad: { caminar: 1.45, correr: 7.6 },

  // Lo que es del juego pero está escrito como los mods, cada uno en mods/<nombre>.landsmod: se carga siempre, no aparece en la app Mods
  // y no se puede apagar. Para sacar uno, se le pone // adelante.
  partes: ['construir', 'pesca', 'cocina', 'electrical', 'chat', 'waypoints', 'progresion'],
  calar: true, // alguna de esas partes muestra videos en el mundo (la tele): la imagen se prepara para eso desde el principio

  // Las piezas, en orden. Para sacar una, se le pone // adelante. Las marcadas con * no se pueden sacar.
  piezas: [
    'motor/nucleo', // *
    'motor/graficos', // *
    'pantalla/interfaz', // *
    'motor/medidor',
    'motor/ahorro',
    'pantalla/ajustes',

    'mundo/hora', // *
    'mundo/nubes', // *
    'mundo/cielo',

    'lib/locomocion', // *
    'personaje/animaciones', // *
    'personaje/cuerpo', // *
    'personaje/jugadores', // *
    'juego/skins', // *
    'personaje/piel', // *
    'personaje/andar', // *
    'personaje/animar', // *
    'personaje/sostener',
    'personaje/vrm',
    'personaje/vrm-cuerpo',
    'personaje/pnj',

    'controles/camara', // *
    'controles/teclado',
    'controles/tactil',
    'controles/joystick',
    'controles/gestos',
    'controles/acomodar',

    'mundo/suelo',
    'mundo/carretera',
    'mundo/pasto',
    'mundo/cosas',
    'mundo/focos',
    'mundo/chispas',
    'mundo/sonido',
    'mundo/ruidos',

    'red/multijugador',
    'red/nombres',
    'red/dividida',
    'red/red',
    'red/remotos',
    'red/voz',
    'mundo/musica',
    'pantalla/pantallas',
    'pantalla/guardarropa',
    'pantalla/vrm-guardarropa',
    'personaje/vrm-piezas',
    'pantalla/creador',
    'red/vrm-red',
    'pantalla/telefono',

    'pantalla/rayos',
    'pantalla/cine',
    'mundo/clima',
    'personaje/icaro',
    'personaje/cuadros',
    'mundo/playa',
    'pantalla/psx', // la imagen del juego: después de todo lo que dibuja el mundo

    'motor/guia-mods',
    'motor/mods',
    'motor/carpeta',
    'motor/catalogo',

    'motor/arranque', // * siempre última
  ],
};
document.title = JUEGO.titulo;
