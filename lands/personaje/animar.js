// ANIMAR: mezcla la caminata en vivo con las animaciones grabadas, y apunta la cabeza y el pecho a donde mira la cámara.
MOTOR.pieza('animar', ['jugadores', 'animaciones', 'andar']);

function play(k, dur, t0) {
  if (AC.k === k) return;
  AC.ff.set(AC.ft);
  const L = { walk: 1, jog: 1, sprint: 1, sneak: 1 },
    ph = L[AC.k] && L[k] ? AC.t / ANM[AC.k][2] : 0;
  AC.from.set(AC.pose);
  AC.bl = 0;
  AC.bd = dur || 0.18;
  AC.k = k;
  AC.t = t0 || ph * ANM[k][2];
}
function respirar() {
  const m = ANM.idle,
    o = AC.L.o,
    fr = ((AC.qt % m[2]) / m[2]) * (m[1] - 1),
    i0 = fr | 0,
    u = fr - i0,
    a = (m[0] + i0) * 47,
    b = (m[0] + Math.min(m[1] - 1, i0 + 1)) * 47;
  for (const q of [1, 3, 4, 5, 6]) {
    const k = q * 4,
      c = m[0] * 47 + k,
      z = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) z[i] = AND[a + k + i] * (1 - u) + AND[b + k + i] * u;
    const d = qmul(z, [-AND[c], -AND[c + 1], -AND[c + 2], AND[c + 3]]),
      g = (d[3] < 0 ? -1 : 1) * AC.iw * 2.2,
      e = [d[0] * g, d[1] * g, d[2] * g, 1],
      r = qmul(e, [o[k], o[k + 1], o[k + 2], o[k + 3]]),
      L = 1 / Math.hypot(...r);
    for (let i = 0; i < 4; i++) o[k + i] = r[i] * L;
  }
}
function animar(dt) {
  const v = Math.hypot(P.vx, P.vz),
    air = P.y > 0 || P.vy > 0;
  if ((v > 0.6 || AC.ts > 0.1) && AC.emo) AC.emo = null;
  if (air) AC.emo = null;
  if (AC.roll > 0) play('roll', 0.1);
  else play(AC.emo || 'loco', AC.k === 'roll' ? 0.22 : 0.3);
  const m = ANM[AC.k],
    loco = m[4] > 0 && AC.k !== 'roll';
  let r = loco ? clamp(v / m[4], 0.35, 2.1) : AC.k === 'roll' ? 1.5 : AC.k === 'jump' ? 1.25 : 1;
  AC.t += dt * r;
  if (m[3]) AC.t = ((AC.t % m[2]) + m[2]) % m[2];
  else if (AC.t >= m[2]) {
    AC.t = m[2];
    if (AC.emo === AC.k) AC.emo = null;
  }
  const fr = (AC.t / m[2]) * (m[1] - 1),
    i0 = Math.min(m[1] - 1, fr | 0),
    i1 = Math.min(m[1] - 1, i0 + 1),
    u = fr - i0,
    o0 = (m[0] + i0) * 47,
    o1 = (m[0] + i1) * 47,
    T = AC.pose;
  if (AC.L) {
    AC.iw +=
      ((v < 0.1 && !air && !AC.turn && !AC.cro && AC.k === 'loco' ? 0.75 : 0) - AC.iw) * (1 - Math.exp(-dt * (v < 0.1 ? 3 : 9)));
    AC.qt += dt;
    if (AC.iw > 0.004) respirar();
  }
  AC.bl = Math.min(1, AC.bl + dt / AC.bd);
  const w = AC.bl * AC.bl * (3 - 2 * AC.bl),
    LO = AC.k === 'loco' ? AC.L.o : null;
  for (let q = 0; q < 11; q++) {
    const k = q * 4;
    let a = [0, 0, 0, 0],
      dd = 0;
    for (let i = 0; i < 4; i++) {
      a[i] = LO ? LO[k + i] : AND[o0 + k + i] * (1 - u) + AND[o1 + k + i] * u;
      dd += a[i] * AC.from[k + i];
    }
    const sg = dd < 0 ? -1 : 1;
    let L = 0;
    for (let i = 0; i < 4; i++) {
      a[i] = AC.from[k + i] * sg * (1 - w) + a[i] * w;
      L += a[i] * a[i];
    }
    L = 1 / Math.sqrt(L || 1);
    for (let i = 0; i < 4; i++) T[k + i] = a[i] * L;
  }
  for (let i = 44; i < 47; i++) T[i] = AC.from[i] * (1 - w) + (LO ? LO[i + 8] : AND[o0 + i] * (1 - u) + AND[o1 + i] * u) * w;
  for (let q = 0; q < 2; q++) {
    let d = 0,
      L = 0;
    const z = [0, 0, 0, 0],
      k = q * 4;
    for (let i = 0; i < 4; i++) {
      z[i] = LO ? LO[44 + k + i] : T[32 + q * 8 + i];
      d += z[i] * AC.ff[k + i];
    }
    const g = d < 0 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      z[i] = AC.ff[k + i] * g * (1 - w) + z[i] * w;
      L += z[i] * z[i];
    }
    L = 1 / Math.sqrt(L || 1);
    for (let i = 0; i < 4; i++) AC.ft[k + i] = z[i] * L;
  }
  const aim = P.yaw;
  if (AC.roll > 0) AC.by = wrap(AC.by + wrap(AC.rd - AC.by) * (1 - Math.exp(-dt * 11)));
  else if (AC.L) AC.by = wrap(Math.PI - AC.L.body.state.heading - AC.L.body.state.facingOffset);
  // cuello: hasta 70° sobre el pecho; pecho: hasta 45° sobre la cadera
  const gesto = AC.emo && AC.emo !== 'arms',
    ok = AC.k !== 'roll' && !gesto,
    rw = wrap(aim - AC.by),
    rel = clamp(Math.abs(rw) > 2.5 && Math.abs(AC.hy) > 0.6 ? Math.abs(rw) * Math.sign(AC.hy) : rw, -2, 2),
    k1 = 1 - Math.exp(-dt * 18),
    k2 = 1 - Math.exp(-dt * 10);
  const ch = ok ? clamp(rel * 0.42, -0.8, 0.8) : 0;
  // si tiene algo en las manos, lo mira
  const mk = AC.lk;
  AC.hy += ((ok ? rel : 0) * (1 - mk) - AC.hy) * k1;
  AC.cy += (ch - AC.cy) * k2;
  AC.hp += ((ok ? clamp(P.pitch, -1, 1) : gesto ? 0.2 : 0) * (1 - mk) - 0.55 * mk - AC.hp) * k1;
  AC.cp += ((ok ? clamp(P.pitch * 0.18, -0.18, 0.2) : 0) - AC.cp) * k2;
  AC.hr += ((ok ? 0.22 : 1) * (1 - mk * 0.8) - AC.hr) * k2;
}
