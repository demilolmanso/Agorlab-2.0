// REMOTOS: el movimiento de los demás. Cada uno manda dónde está y a dónde quiere ir, y acá su cuerpo camina de verdad hasta ahí.
MOTOR.pieza('remotos', ['red', 'andar', 'animar']);

let ts_ = 0;
MOTOR.cuando(
  'paso',
  () => {
    const n = performance.now();
    if (!NET.on || n - ts_ <= 50) return;
    ts_ = n;
    const r = v => Math.round(v * 1000) / 1000;
    enviar([
      's',
      r(P.x + WR.x),
      r(P.y),
      r(P.z + WR.z),
      r(P.vx),
      r(P.vy),
      r(P.vz),
      r(P.yaw),
      r(P.pitch),
      AC.cro ? 1 : 0,
      GESTOS.findIndex(g => g.id === AC.emo) + 1,
      r(Math.max(0, AC.roll)),
      r(AC.rd),
      r(AC.ts),
      r(AC.td),
      P.jn || 0,
    ]);
  },
  50,
);
MOTOR.mensaje('s', (m, de) => {
  const j = entra(de);
  if (!j) return;
  const v = m.slice(1);
  if (v.length !== 15 || !v.every(Number.isFinite)) return;
  j.N = { v, t: performance.now(), e: j.N ? j.N.e : 0, q: j.N ? j.N.q : 0, jn: j.N ? j.N.jn : undefined };
  // al entrar, aparecés al lado del que creó la partida, cada uno en su lugar de la ronda
  if (de === 0 && NET.cerca) {
    NET.cerca = false;
    const a = (NET.yo * Math.PI * 2) / (MAXJ - 1);
    con(JUG[0]);
    P.x = v[0] - WR.x + Math.sin(a) * 2;
    P.z = v[2] - WR.z + Math.cos(a) * 2;
    envolver();
  }
});
MOTOR.cuando('entraJugador', j => {
  j.paso = remoto;
});

// se adelanta con su velocidad y se corrige suave
function remoto(j, dt) {
  const N = j.N;
  if (!N) {
    andar(dt, 0, 0, 0, 0);
    animar(dt);
    return;
  }
  const v = N.v,
    ed = Math.min(0.3, (performance.now() - N.t) / 1000),
    k = 1 - Math.exp(-dt * 12);
  let ex = v[0] + v[3] * ed - P.x - WR.x,
    ez = v[2] + v[5] * ed - P.z - WR.z;
  if (Math.hypot(ex, ez) > 4) {
    P.x += ex;
    P.z += ez;
    ex = ez = 0;
  }
  P.yaw += wrap(v[6] - P.yaw) * k;
  P.pitch = clamp(P.pitch + (v[7] - P.pitch) * k, -1.4, 1.4);
  AC.cro = !!v[8];
  if (v[9] !== N.e) {
    N.e = v[9];
    AC.emo = GESTOS[v[9] - 1] ? GESTOS[v[9] - 1].id : null;
  }
  if (v[10] > 0.5 && !N.q) {
    AC.roll = v[10];
    AC.rd = v[11];
    N.q = 1;
  } else if (v[10] <= 0) N.q = 0;
  if (N.jn === undefined) N.jn = v[14];
  else if (v[14] !== N.jn) {
    N.jn = v[14];
    P.jq = true;
  }
  AC.ts = v[12];
  if (AC.roll > 0) rodando(dt, ex * k * 0.4, ez * k * 0.4);
  if (!(AC.roll > 0)) {
    const q = 1 - Math.exp(-dt * (Math.hypot(ex, ez) > 0.6 ? 7 : 3.5));
    andar(dt, Math.sin(v[13]) * v[12], -Math.cos(v[13]) * v[12], ex * q, ez * q);
  }
  envolver();
  animar(dt);
}
