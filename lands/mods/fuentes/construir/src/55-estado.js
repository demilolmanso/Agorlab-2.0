// ==================== 6. el modo construir ====================
const ED = {
  on: false,
  nivel: 0,
  corte: 1, // paredes: 0 enteras, 1 cortadas las que tapan, 2 todas bajas
  herr: 'mano',
  fx: 0, // a dónde mira la cámara
  fz: 0,
  fy: 0,
  dist: 15,
  yaw: 0,
  pitch: -0.8,
  v: null, // cómo se ve ahora, ya suavizado
  oculto: null, // el mueble que se está moviendo
};
const SEL = {
  pared: ['entera', 0],
  piso: ['parquet', 0],
  que: 'dentro', // qué se pinta: 'dentro' o 'fuera' (paredes), 'cielo', 'techo' o 'cosa' (muebles, puertas...). Cada uno recuerda su pintura
  pinturas: { dentro: ['liso', 0], fuera: ['revoque', 0], cielo: ['liso', 0], techo: ['tejas', 0] },
  todo: false, // de a un tramo, o todo el cuarto o el frente
  puerta: ['simple', 0],
  ventana: ['simple1', 0],
  escalera: ['parquet', 0],
  techo: ['aguas2', 0, 'tejas', 0, 0.6, null, 0], // tipo, -, acabado, color, caída y, por abajo, acabado y color
  techoK: null, // el que está elegido
  cosaK: null, // el mueble, la puerta o lo que se está pintando
  marca: 0, // hasta cuándo se marca lo recién elegido
  parte: '', // qué parte se pinta
  verTex: false, // al poner algo: ver las texturas en vez de los modelos
  mezcla: false, // la paleta libre, abierta
  techoAbajo: false,
  mueble: ['sofa', 0],
  cat: 'living',
  giro: 0,
  altura: null, // a cuántos metros del piso va lo colgado. null: donde se apunta
  baja: false, // la escalera, al piso de abajo
  parcela: null,
};
const CORTES = ['Paredes enteras', 'Paredes cortadas', 'Paredes bajas'];
