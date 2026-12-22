// ANDAR: caminar, correr, saltar, agacharse y rodar. El cuerpo decide dónde pisa y de ahí sale el avance
// (three-procedural-locomotion, de Pablo Mesquida, en lib/locomocion.js).
// Da: VEL (velocidades), andar, mover, rodar, y MOTOR.mando para sumar formas de manejar.
MOTOR.pieza('andar', ['jugadores', 'animaciones']);

const VEL = Object.assign({ caminar: 1.45, correr: 7.6, agachado: 1.2, rodar: 5.2, salto: 0.95 }, JUEGO.velocidad); // m/s; el salto, metros de alto
// el cuerpo camina de verdad: decide dónde pisa cada pie y de ahí sale el avance
// tx,tz: hacia dónde quiere ir (m/s). ex,ez: corrección de lugar (solo el jugador remoto)
const LOCFG = {
  walkSpeed: VEL.caminar / 0.82,
  runStartSpeed: 2.6,
  runTransition: 0.9,
  jogSpeed: 4.6,
  runSpeed: VEL.correr / 0.82,
  stepLength: 1,
  stepFrequency: 1.8,
  minStepFrequency: 1.55,
  jogStepLength: 2.2,
  jogStepFrequency: 2.35,
  runStepLength: 3.8,
  runStepFrequency: 2.75,
  runDutyFactor: 0.135,
  runBounce: 0.085,
  runCrouch: 0.045,
  runLean: 22,
  maxLean: 10,
  maxTurnLean: 11,
  runArmSwing: 56,
  jogArmSwing: 34,
  runStepHeight: 0.4,
  jogDutyFactor: 0.19,
  acceleration: 8,
  deceleration: 12,
  speedEasing: 0.18,
  turnSpeed: 420,
  turnAcceleration: 2600,
  maxLateralAcceleration: 26,
  turnSlowdown: 0.35,
  maxTurnPerStep: 75,
  crouchMaxSpeed: VEL.agachado / 0.82,
  crouchRate: 4,
  elbowBend: 13,
  elbowSwingBend: 9,
  idleElbowBend: 7,
  idleArmAbduction: 12,
  idleArmForward: 0,
  armAbduction: 12,
  armSwing: 18,
  runArmInward: 17,
  runArmAbduction: 11,
  runElbowBend: 84,
  stepWidth: 0.53,
  pelvisRotation: 1.8,
  pelvisObliquity: 1,
  pelvisTiltSwing: 1,
  shoulderTilt: 0.15,
  lateralShift: 0.14,
  headTurnLead: 0,
  chestTurnLead: 0.2,
  gravity: 16,
  jumpSpeed: 5,
};
function andar(dt, tx, tz, ex, ez) {
  const c =
      AC.L ||
      (AC.L = Object.assign(LOCO.crearCuerpo(LOCFG, 1 + ((Math.random() * 1e6) | 0)), { o: new Float32Array(55), nace: true })),
    h = c.human,
    b = c.body,
    st = b.state,
    w2 = Math.hypot(tx, tz);
  if (c.nace) {
    c.nace = false;
    c.poner(Math.PI - P.yaw);
  }
  if (AC.fin) {
    AC.fin = false;
    c.poner(Math.PI - AC.rd, w2 > 0.5 ? Math.min(5, w2) : 1.4);
  }
  const cam = Math.PI - P.yaw,
    v = h.speed;
  h.targetCrouch = AC.cro ? 1 : 0;
  b.turnRateScale = 1;
  let want = w2;
  if (w2 > 0.05) {
    const ir = Math.PI - Math.atan2(tx, -tz),
      rel = wrap(cam - ir),
      ar = Math.abs(rel);
    // despacio, el cuerpo queda a medio camino entre la cámara y el andar; corriendo mira hacia donde va
    AC.rev = w2 < 3 && (AC.rev ? ar > 1.75 : ar > 2);
    const sg = rel < 0 ? -1 : 1,
      of = w2 > 3 ? 0 : AC.rev ? sg * Math.PI + (rel - sg * Math.PI) * 0.5 : rel * 0.5;
    const d = wrap(ir - st.heading),
      mira = st.heading + st.facingOffset;
    if (!st.airborne) {
      if (v < 0.55 && Math.abs(d) > 0.3) c.body.turnTravel(d);
      else if (Math.abs(d) > 1.9 && Math.abs(wrap(ir + of - mira)) < 1.5) want = 0;
      if (want) h.targetHeading = ir;
      b.facingWanted = st.facingOffset + (want ? wrap(of - st.facingOffset) : wrap(ir + of - mira));
    } else {
      if (v < 0.4 && Math.abs(d) > 0.3) b.turnTravel(d);
      if (Math.abs(wrap(ir - st.heading)) < 1.2) st.speed += (w2 * h.speedScale - st.speed) * (1 - Math.exp(-dt * 2.2));
    }
    AC.turn = false;
  } else {
    AC.rev = false;
    if (v < 0.25 && !st.airborne) {
      if (st.facingOffset) {
        b.turnTravel(st.facingOffset);
        b.facingWanted = 0;
      }
      const r = wrap(cam - st.heading),
        a = Math.abs(r);
      if (AC.emo) AC.turn = false;
      else if (a > 1.15) AC.turn = true;
      else if (a < 0.06) AC.turn = false;
      if (AC.turn) {
        b.turnRateScale = 0.62;
        h.targetHeading = cam;
      } else h.targetHeading = st.heading;
    }
  }
  h.targetSpeed = want;
  if (P.jq && !st.airborne && AC.roll <= 0) {
    if (h.jump({ height: VEL.salto })) {
      P.jn = (P.jn || 0) + 1;
      AC.emo = null;
    }
    AC.cro = false;
  }
  P.jq = false;
  const x0 = h.position.x,
    y0 = h.position.y,
    z0 = h.position.z;
  if (ex || ez)
    if (st.airborne) {
      P.x += ex;
      P.z += ez;
    } else b.drift.set(ex, 0, ez);
  h.update(dt);
  c.leer(c.o, dt);
  // ninguna pieza gira más rápido de lo que un cuerpo puede: si una rodilla se da vuelta de golpe, lo hace en unos cuadros
  if (c.a) {
    const o = c.o,
      A = c.a;
    for (let q = 0; q < 13; q++) {
      const k = q * 4;
      let d = o[k] * A[k] + o[k + 1] * A[k + 1] + o[k + 2] * A[k + 2] + o[k + 3] * A[k + 3];
      const g = d < 0 ? -1 : 1,
        an = 2 * Math.acos(Math.min(1, d * g)),
        mx = (q > 10 ? 60 : 26) * dt + 0.02;
      if (an > mx) {
        const w = mx / an;
        let L = 0;
        for (let i = 0; i < 4; i++) {
          o[k + i] = A[k + i] * (1 - w) + o[k + i] * g * w;
          L += o[k + i] * o[k + i];
        }
        L = 1 / Math.sqrt(L);
        for (let i = 0; i < 4; i++) o[k + i] *= L;
      }
    }
    A.set(o);
  } else c.a = c.o.slice();
  if (!(AC.roll > 0)) {
    const p = h.position;
    P.x += p.x - x0;
    P.z += p.z - z0;
    P.y = st.airborne ? Math.max(p.y, 0.001) : 0;
    P.vy = st.airborne ? (p.y - y0) / Math.max(dt, 1e-3) : 0;
    P.vx = h.velocity.x;
    P.vz = h.velocity.z;
  }
}
function rodar() {
  if (P.y <= 0 && AC.roll <= 0) {
    AC.roll = 0.95;
    AC.rd = Math.hypot(P.vx, P.vz) > 0.4 ? Math.atan2(P.vx, -P.vz) : AC.by;
    AC.emo = null;
  }
}

// órdenes del jugador i: f adelante/atrás, s costados, run corre, vel velocidad exacta (0 = la normal)
function mandos(i, dt) {
  const o = { f: 0, s: 0, run: false, vel: 0 },
    l = MOTOR.mandos;
  for (let k = 0; k < l.length; k++) MOTOR._correr(l, k, [i, o, dt]);
  return o;
}
function mover(dt, quien) {
  let { f, s, run, vel } = mandos(quien, dt);
  const l = Math.hypot(f, s);
  if (l > 1) {
    f /= l;
    s /= l;
  }
  const sp = AC.cro ? (vel ? Math.min(VEL.agachado, vel) : VEL.agachado) : run ? VEL.correr : vel || VEL.caminar;
  const fx = Math.sin(P.yaw),
    fz = -Math.cos(P.yaw),
    tx = (fx * f - fz * s) * sp,
    tz = (fz * f + fx * s) * sp;
  AC.ts = Math.hypot(tx, tz);
  AC.td = Math.atan2(tx, -tz);
  if (AC.roll > 0) rodando(dt, 0, 0);
  if (!(AC.roll > 0)) andar(dt, tx, tz, 0, 0);
  envolver();
  P.g += (0 - P.g) * Math.min(1, dt * 14);
  AC.eb += (AC.ey - AC.eb) * (1 - Math.exp(-dt * 5));
  animar(dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * (1 - Math.exp(-dt * 9));
}
// un paso de la rodada; ex, ez: corrección de lugar para los que están en línea
function rodando(dt, ex, ez) {
  AC.roll -= dt;
  P.vx = Math.sin(AC.rd) * VEL.rodar;
  P.vz = -Math.cos(AC.rd) * VEL.rodar;
  if (AC.roll > 0) {
    P.x += P.vx * dt + ex;
    P.z += P.vz * dt + ez;
  } else AC.fin = true;
  P.jq = false;
  P.y = P.vy = 0;
}
