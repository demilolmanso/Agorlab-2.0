// JUGADORES: la lista de los que están (JUG) y a cuál le toca. JUG[0] es siempre el de este aparato.
// Casi todo el código habla de "el jugador de turno": P (lugar y velocidad), AC (cuerpo y animación), CAM (cámara),
// BN (huesos), WR (vueltas al mundo), LDM (sombra). con(j) cambia de quién se trata.
MOTOR.pieza('jugadores', ['cuerpo', 'interfaz']);

let P = {
  jq: false,
  bob: 0,
  pj: PJ3,
  sk: false,
  tx: gl.createTexture(),
  x: JUEGO.inicio?.x ?? 0,
  y: 0,
  z: JUEGO.inicio?.z ?? 0,
  g: 0,
  vx: 0,
  vz: 0,
  vy: 0,
  yaw: 0,
  pitch: -0.12,
};
let WR = { x: 0, z: 0 };
let AC = {
    k: 'idle',
    t: 0,
    pose: new Float32Array(47),
    from: new Float32Array(47),
    bl: 1,
    bd: 0.18,
    by: 0,
    hy: 0,
    hp: 0,
    emo: null,
    roll: 0,
    lleva: null, // qué tiene en las manos, y cuánto falta para que lo tenga del todo
    lk: 0,
    land: 0,
    cro: false,
    rd: 0,
    rev: false,
    turn: false,
    cy: 0,
    cp: 0,
    hr: 0.22,
    iw: 0,
    qb: 0,
    qt: 0,
    ft: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1]),
    ff: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1]),
    L: null,
    of: 0,
    ey: 0,
    eb: 0,
    ts: 0,
    td: 0,
    jn: 0,
  },
  BN = new Float32Array(156),
  CAM = { d: 3.4, c: 3.4, fp: false, fr: false },
  LDM = new Float32Array(16);
AC.pose.set(AND.subarray(0, 47));
AC.from.set(AC.pose);
const JUG = [{ P, AC, BN, CAM, WR, LDM, url: null, id: 0, nom: '' }];
// PNJ: personajes que no son jugadores (MOTOR.personaje, en pnj.js). TODOS: los dos juntos
const PNJ = [],
  TODOS = () => (PNJ.length ? JUG.concat(PNJ) : JUG);
let DIV = false; // pantalla dividida
const con = j => {
  ({ P, AC, BN, CAM, WR, LDM } = j);
};
// cuánto correr las cosas de j para verlas desde el jugador de turno
const dx_ = j => j.WR.x - WR.x,
  dz_ = j => j.WR.z - WR.z;
// suelto: no entra en la lista
function nuevoJug(red, suelto) {
  const a = JUG[0],
    s = a.P.x > 0 ? -2.2 : 2.2,
    p = Object.assign({}, a.P, {
      x: a.P.x + s,
      y: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      jq: false,
      bob: 0,
      pj: PJ3,
      sk: false,
      tx: gl.createTexture(),
    });
  const j = {
    P: p,
    AC: Object.assign({}, a.AC, {
      k: 'idle',
      t: 0,
      pose: AND.slice(0, 47),
      from: AND.slice(0, 47),
      emo: null,
      roll: 0,
      lleva: null,
      lk: 0,
      objM: null,
      firme: null,
      cro: false,
      by: p.yaw,
      ft: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1]),
      ff: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1]),
      L: null,
      ts: 0,
      jn: 0,
    }),
    BN: new Float32Array(156),
    CAM: { d: 3.4, c: 3.4, fp: false, fr: false },
    WR: { x: a.WR.x, z: a.WR.z },
    LDM: new Float32Array(16),
    url: null,
    red: !!red,
    N: null,
    id: 1,
    nom: '',
    buf: null,
  };
  if (!suelto) JUG.push(j);
  return j;
}
function sacarJug(j) {
  for (const q of j ? [j] : JUG.slice(1)) {
    const k = JUG.indexOf(q);
    if (k > 0) {
      gl.deleteTexture(q.P.tx);
      JUG.splice(k, 1);
      MOTOR.avisar('saleJugador', q);
    }
  }
  if (!j) DIV = false;
  con(JUG[0]);
}
const quien = j => j.nom || 'Jugador ' + (j.id + 1),
  porId = id => JUG.find(j => j.red && j.id === id);

// el mundo se repite cada 4096 m: envolver la posición no se nota y evita perder precisión
function envolver() {
  const wx = P.x,
    wz = P.z;
  P.x = ((((P.x + 2048) % 4096) + 4096) % 4096) - 2048;
  P.z = ((P.z % 4096) + 4096) % 4096;
  WR.x += wx - P.x;
  WR.z += wz - P.z;
}
MOTOR.cuando(
  'paso',
  dt => {
    JUG.forEach((j, i) => {
      con(j);
      j.paso ? j.paso(j, dt) : mover(dt, i);
    });
    con(JUG[0]);
  },
  20,
);

// ---------- ir con otro: tecla G, y de nuevo para el siguiente ----------
let irA = 0;
function junto(o) {
  P.x = o.P.x + o.WR.x - WR.x + (o.P.x > 0 ? -1.4 : 1.4);
  P.z = o.P.z + o.WR.z - WR.z;
  P.y = 0;
  P.vx = P.vz = P.vy = 0;
  envolver();
}
function juntarse() {
  if (JUG.length < 2) return;
  irA = (irA % (JUG.length - 1)) + 1;
  const o = JUG[irA];
  junto(o);
  if (JUG.length > 2) aviso('Con ' + quien(o) + ' · G otra vez para ir con el siguiente');
}
MOTOR.tecla('KeyG', juntarse);
MOTOR.ayuda(120, 'G ir con otro jugador');
const bG = MOTOR.boton({
  id: 'hg',
  texto: 'Ir con otro',
  orden: 70,
  oculto: true,
  tocar: () => {
    con(JUG[0]);
    juntarse();
  },
});
MOTOR.cuando('cuadro', () => {
  const n = !(MOBILE && JUG.length > 1 && !DIV);
  if (bG.hidden !== n) bG.hidden = n;
});
