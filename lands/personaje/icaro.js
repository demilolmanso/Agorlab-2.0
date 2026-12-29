// ÍCARO: volar. Doble Espacio para despegar y para soltarte; se va hacia donde se mira, hasta arriba de las nubes y al espacio.
// También es todo lo que cambia del mundo al subir: la bruma, las nubes con volumen, el planeta y la reentrada.
// Desde el piso no agrega nada. Se puede apagar en Ajustes ("Se puede volar") y en línea lo decide quien creó la partida.
MOTOR.pieza('icaro', ['jugadores', 'interfaz', 'ajustes', 'andar', 'animar', 'camara', 'red', 'nubes', 'cielo', 'rayos']);

(() => {
  const ALTURA = 40, // desde acá para arriba se cae como paracaidista
    LENTO = 13, // m/s
    RAPIDO = 75,
    ALTO = 150, // a fondo, bien arriba: ahí la distancia es otra
    BASE = 800, // las nubes van de acá...
    TOPE = 1032, // ...hasta acá
    TECHO = 14000, // arriba de los 1900 ya es el espacio: todo va cada vez más rápido
    ORBITA = 1900,
    APENAS = 0.75; // a qué altura roza el piso cuando va rápido

  MOTOR.ajuste({
    id: 'vuelo',
    orden: 100,
    texto: 'Se puede volar',
    tipo: 'si',
    original: true,
  });
  MOTOR.ajuste({
    id: 'icaroCam',
    orden: 101,
    texto: 'Ícaro: cuánto se mueve la cámara',
    tipo: 'rango',
    min: 0,
    max: 1.5,
    paso: 0.1,
    original: 1,
    mostrar: v => Math.round(v * 100) + '%',
  });
  MOTOR.ajuste({
    id: 'icaroVol',
    orden: 102,
    texto: 'Ícaro: volumen del viento',
    tipo: 'rango',
    min: 0,
    max: 1,
    paso: 0.05,
    original: 0.5,
    mostrar: v => Math.round(v * 100) + '%',
  });

  const suave = (dt, k) => 1 - Math.exp(-dt * k);
  // lo que cada uno lleva mientras vuela
  const nuevo = () => ({
    t: Math.random() * 9,
    cae: false,
    tira: false,
    alto: false,
    abre: 0,
    pica: 0,
    turbo: 0,
    frente: 0,
    lado: 0,
    giro: 0,
    yaw0: null,
    sube: 0,
  });
  let yo = null; // null: en el piso
  const casa = JUG[0];

  // ---------- el cuerpo ----------
  // giros en los ejes del cuerpo. x: a la izquierda, y: arriba, z: adelante. gx(+) echa la punta de abajo hacia atrás
  const gx = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
    gz = a => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
  function pose(E, dt) {
    const v = [P.vx, P.vy, P.vz],
      h = Math.hypot(v[0], v[2]),
      sp = Math.hypot(h, v[1]),
      fx = Math.sin(AC.by),
      fz = -Math.cos(AC.by),
      ad = v[0] * fx + v[2] * fz,
      co = -v[0] * fz + v[2] * fx,
      rap = clamp((sp - LENTO) / (RAPIDO - LENTO), 0, 1),
      s = Math.sin(E.t * 1.7),
      s2 = Math.sin(E.t * 1.1 + 1);
    // el cuerpo se alinea con el vuelo: 0 es parado, un cuarto de vuelta es acostado hacia adelante, y media, cabeza abajo (en picada).
    // Despacio apenas se inclina; a fondo o bajando, del todo
    const adel = Math.max(0, ad),
      rumboV = Math.PI / 2 - Math.atan2(v[1], Math.max(adel, 0.01)),
      baja = clamp(-v[1] / Math.max(sp, 0.01), 0, 1);
    let quiere = 0,
      cuanto = 4;
    // caer abierto o de cabeza es solo desde bien arriba; cerca del piso, cae parado, como un salto
    E.pica += ((E.cae && E.alto && E.tira ? 1 : 0) - E.pica) * suave(dt, 3.2);
    E.abre += ((E.cae && E.alto ? 1 : 0) - E.abre) * suave(dt, 5);
    if (E.cae) {
      // panza abajo como un paracaidista; si acelera, de cabeza. Se endereza justo antes de llegar
      quiere = 0.1 + (1.42 + 1.3 * E.pica + 0.05 * s) * E.abre * paso01(3, 5 + Math.max(0, -v[1]) * 0.3, P.y);
      cuanto = 4;
    } else if (ad < -1 && Math.abs(v[1]) < -ad) quiere = Math.max(-0.3, ad / 30);
    else if (sp > 0.5) {
      const w = 0.27 * Math.min(1, sp / LENTO) + 0.43 * rap;
      quiere =
        rumboV *
        (w + (0.97 - w) * Math.min(1, baja * 1.4) * paso01(4, 11, sp) * Math.max(paso01(5, 16, P.y), paso01(20, 40, sp)));
      cuanto = 4 + baja * 2;
    }
    E.frente += (quiere - E.frente) * suave(dt, cuanto);
    E.lado += (clamp(co / LENTO, -1, 1) * 0.3 + E.giro * 0.32 * (0.4 + rap) - E.lado) * suave(dt, 4);
    const incl = qmul(gz(E.lado), gx(E.frente)),
      f = E.cae ? E.pica : rap,
      ab = E.cae ? (1 - E.pica) * E.abre : 0, // cuánto se abre de brazos y piernas
      no = E.cae ? 1 - E.abre : 0, // cuánto cae normal
      fl = 1 - f,
      q2 = (z, x, zA, xA, zN, xN) => qmul(gz(z + (zA - z) * ab + (zN - z) * no), gx(x + (xA - x) * ab + (xN - x) * no));
    // flotando, que se va estirando con la velocidad; y al caer, abierto en cruz: codos y rodillas doblados por el viento
    const L = [
      gx(-0.05 * fl), // cadera
      gx((-0.06 + 0.03 * s) * fl + 0.12 * ab), // pecho
      [0, 0, 0, 1], // cabeza
      q2(0.42 * fl + 0.13 + 0.07 * s, 0.22 + 0.45 * f, 1.42 + 0.06 * s, 0.22, 0.62 + 0.08 * s, -0.12), // brazo izquierdo
      q2(0.2 * fl + 0.08 + 0.05 * s, -0.28 * fl + 0.36 * f, 2.3 + 0.08 * s2, 0.42, 0.95 + 0.1 * s2, -0.6),
      q2(-(0.42 * fl + 0.13 - 0.07 * s2), 0.2 + 0.45 * f, -1.42 + 0.06 * s2, 0.22, -0.62 + 0.08 * s2, 0.1), // brazo derecho
      q2(-(0.2 * fl + 0.08 - 0.05 * s2), -0.3 * fl + 0.36 * f, -2.3 + 0.08 * s, 0.42, -0.95 + 0.1 * s, -0.4),
      q2(0.06 * fl + 0.015, -0.42 * fl + 0.05 * s2 + 0.02 * f, 0.55 + 0.04 * s2, 0.12, 0.07, -0.5), // pierna izquierda, la rodilla más alta
      q2(0.03 * fl, 0.5 * fl + 0.06 * s2 + 0.1 * f, 0.5, 0.85 + 0.08 * s, 0.03, 0.5),
      q2(-0.06 * fl - 0.015, 0.1 * fl - 0.05 * s + 0.08 * f, -0.55 + 0.04 * s, 0.12, -0.07, 0.05), // pierna derecha
      q2(-0.04 * fl, 0.42 * fl - 0.05 * s + 0.2 * f, -0.5, 0.85 + 0.08 * s2, -0.03, 0.6),
    ];
    const k = suave(dt, E.cae ? 7 : 6),
      T = AC.pose,
      mezcla = (A, i, q) => {
        const g = A[i] * q[0] + A[i + 1] * q[1] + A[i + 2] * q[2] + A[i + 3] * q[3] < 0 ? -1 : 1;
        let l = 0;
        for (let n = 0; n < 4; n++) {
          A[i + n] = A[i + n] * (1 - k) + q[n] * g * k;
          l += A[i + n] ** 2;
        }
        l = 1 / Math.sqrt(l || 1);
        for (let n = 0; n < 4; n++) A[i + n] *= l;
      };
    L.forEach((q, i) => mezcla(T, i * 4, qmul(incl, q)));
    const pie = a => qmul(incl, gx(a)); // las puntas hacia abajo
    mezcla(AC.ft, 0, pie(0.95));
    mezcla(AC.ft, 4, pie(0.9));
    const c = qrot(incl, 0, -0.55, 0); // se inclina desde el pecho, no desde los pies
    [c[0], 1.23 + c[1] + (0.05 * s2 + 0.03) * fl, c[2]].forEach((q, i) => (T[44 + i] += (q - T[44 + i]) * k));
    // la cabeza mira a donde va la cámara
    AC.hy += (clamp(wrap(P.yaw - AC.by), -1.2, 1.2) * (1 - AC.lk) - AC.hy) * suave(dt, 12);
    // y no se tuerce de más: si el cuerpo baja, la cara baja con él
    AC.hp += (Math.min(clamp(P.pitch, -1.4, 1), 1.05 - E.frente) * (1 - AC.lk) - 0.55 * AC.lk - AC.hp) * suave(dt, 12);
    AC.cy += -AC.cy * suave(dt, 8);
    AC.cp += -AC.cp * suave(dt, 8);
    AC.hr += -AC.hr * suave(dt, 8);
    AC.iw = AC.qb = 0;
    AC.k = 'vuelo';
    AC.emo = null;
    AC.cro = AC.turn = AC.rev = false;
    AC.ts = 0;
    AC.eb += (AC.ey - AC.eb) * suave(dt, 5);
    E.t += dt * (1 + f);
  }
  // gira el cuerpo hacia donde mira, y mide cuán rápido dobla
  function rumbo(E, dt) {
    if (E.yaw0 === null) E.yaw0 = P.yaw;
    const w = wrap(P.yaw - E.yaw0) / Math.max(dt, 1e-3);
    E.yaw0 = P.yaw;
    E.giro += (clamp(w, -3, 3) - E.giro) * suave(dt, 3.5);
    AC.by = wrap(AC.by + wrap(P.yaw - AC.by) * suave(dt, 5));
  }

  // ---------- volar ----------
  function volar(j, dt) {
    const E = yo,
      o = mandos(0, dt),
      l = Math.max(1, Math.hypot(o.f, o.s)),
      f = o.f / l,
      s = o.s / l,
      cp = Math.cos(P.pitch),
      sy = Math.sin(P.yaw),
      cy = Math.cos(P.yaw),
      fondo = o.run || o.vel >= VEL.correr;
    P.jq = false;
    P.g += -P.g * Math.min(1, dt * 14);
    if (E.cae) {
      // soltado: abierto cae más lento y se corrige apenas; con Shift, o yendo adelante mirando abajo, se tira de cabeza
      E.tira = E.alto && (fondo || f * paso01(0.1, 0.7, -P.pitch) > 0.4);
      const p = E.pica,
        a = 6 + 16 * p,
        alto = Math.max(0, P.y - ORBITA),
        tope = (clamp(P.y / 7, 48, 110) + alto * 0.16) * (1 + 0.6 * p);
      P.vx += (sy * f + cy * s) * a * dt - P.vx * 0.25 * dt;
      P.vz += (-cy * f + sy * s) * a * dt - P.vz * 0.25 * dt;
      // lejos de todo no hay nada que tire (MUNDO.gravedad): se queda flotando, y el envión se va perdiendo
      const g = MUNDO.gravedad?.() ?? 1;
      P.vy -= (17 + 22 * p + alto * 0.03) * g * dt;
      if (g < 1) {
        const q = Math.exp(-dt * 0.45 * (1 - g));
        P.vx *= q;
        P.vy *= q;
        P.vz *= q;
      }
      if (P.vy < -tope) P.vy += (-tope - P.vy) * suave(dt, 2.2);
      contarEstado();
    } else {
      const sube = (K.Space ? 1 : 0) - (K.KeyC ? 1 : 0),
        d = [sy * cp * f + cy * s, Math.sin(P.pitch) * f, -cy * cp * f + sy * s],
        va = Math.hypot(...d) > 0.05 || sube;
      // a fondo no llega de golpe: el envión se va juntando
      E.turbo += ((fondo && va ? 1 : 0) - E.turbo) * suave(dt, fondo ? 1.1 : 2.2);
      const paso = o.vel && !fondo ? clamp(o.vel / (VEL.caminar + 2.1), 0, 1) : 1,
        lejos = MUNDO.lejos?.() ?? Math.max(0, P.y - ORBITA),
        v =
          LENTO * paso * (1 + lejos * 0.0008) +
          (RAPIDO + (ALTO - RAPIDO) * paso01(120, 700, P.y) + lejos * 0.14 - LENTO) * E.turbo,
        k = suave(dt, va ? 2.1 : 1.35);
      P.vx += (d[0] * v - P.vx) * k;
      P.vz += (d[2] * v - P.vz) * k;
      P.vy += (d[1] * v + sube * (6 + 26 * E.turbo) * (1 + lejos * 0.002) + E.sube - P.vy) * k;
      E.sube *= 1 - suave(dt, 2.5);
      // cerca del techo, afloja. Si el mundo tiene a dónde ir (MUNDO.lejos), no hay techo
      if (MUNDO.lejos?.() == null) P.vy = Math.min(P.vy, Math.max(0, (TECHO - P.y) * 0.8));
    }
    // arriba de todo lo mueve el espacio, si lo hay: ir derecho es alejarse de una bola
    if (!MUNDO.volarLejos?.(dt)) {
      P.x += P.vx * dt;
      P.z += P.vz * dt;
      P.y += P.vy * dt;
    }
    const h = Math.hypot(P.vx, P.vz);
    if (!E.cae && h > LENTO * 0.9 && P.y < APENAS && P.vy > -h * 0.9) {
      // rozando: se apoya en el aire y sigue
      P.y += (APENAS - P.y) * suave(dt, 14);
      P.vy = Math.max(P.vy, 0);
    }
    if (P.y <= 0.001) {
      P.y = 0;
      aterrizar(-P.vy);
    }
    envolver();
    if (yo) {
      rumbo(E, dt);
      pose(E, dt);
      P.y = Math.max(P.y, 0.002);
    }
    CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suave(dt, 9);
  }
  // a los demás se les avisa cómo viene: 1 volando, 2 cayendo abierto, 3 cayendo de cabeza
  let estado = 0;
  const miEstado = () => (yo ? (yo.cae ? (yo.tira ? 3 : 2) : 1) : 0);
  function contarEstado() {
    if (miEstado() === estado) return;
    estado = miEstado();
    enviar(['icaro', estado]);
  }
  // se puede volar o no: cada uno lo elige en Ajustes, y en línea manda lo que puso quien creó la partida
  let vueloSala = true;
  const invitado = () => NET.on && !NET.host,
    sePuede = () => (invitado() ? vueloSala : !!AJ.vuelo);
  function despegar() {
    if (AC.roll > 0 || !sePuede()) return;
    const enAire = !!yo;
    if (!yo) {
      yo = nuevo();
      AC.ff.set(AC.ft);
      if (P.y < 0.3) {
        viento(2.6, 1);
        golpe = Math.max(golpe, 0.35);
      }
    }
    if (heroes.has(casa)) heroes.get(casa).sale ??= heroes.get(casa).t;
    yo.cae = false;
    yo.sube = enAire ? 3 : 7;
    P.y = Math.max(P.y, 0.05);
    casa.paso = volar;
    contarEstado();
    prenderViento();
    contar();
  }
  function soltarse() {
    if (!yo) return;
    yo.cae = true;
    yo.alto = P.y > ALTURA;
    yo.tira = false;
    contarEstado();
  }
  function aterrizar(fuerza) {
    const h = Math.hypot(P.vx, P.vz);
    yo = null;
    casa.paso = undefined;
    P.y = P.vy = 0;
    if (fuerza > EPICO) {
      const f = clamp((fuerza - 30) / 80, 0.15, 1);
      casa.paso = plantado;
      P.vx *= 0.45;
      P.vz *= 0.45;
      AC.fin = false;
      if (S) S.g.gain.setTargetAtTime(0, S.C.currentTime, 0.03);
      impacto(casa, f);
      enviar(['icaro', 4, Math.round(f * 100)]);
      estado = 4;
      return;
    }
    // el cuerpo vuelve a caminar desde esta pose
    AC.rd = h > 1 ? Math.atan2(P.vx, -P.vz) : P.yaw;
    AC.fin = true;
    AC.hr = 0.22;
    golpe = Math.max(golpe, clamp(fuerza / 22, 0.1, 1.3));
    viento(1.4 + Math.min(3.4, fuerza * 0.16), 1);
    if (h > 5 || fuerza > 14) {
      if (h < 0.5) {
        P.vx = Math.sin(P.yaw);
        P.vz = -Math.cos(P.yaw);
      }
      rodar();
    }
    contarEstado();
  }
  const alternar = callado => {
    if (!sePuede()) {
      if (callado !== true)
        aviso(invitado() ? 'Quien creó la partida apagó el vuelo' : 'El vuelo está apagado: se prende en Ajustes');
      return;
    }
    con(JUG[0]);
    !yo || yo.cae ? despegar() : soltarse();
  };

  // doble Espacio, doble toque o doble botón del joystick
  let antes = 0;
  function toque() {
    const t = performance.now();
    if (t - antes < 330) {
      antes = 0;
      alternar(true); // un doble salto no tiene por qué avisar nada
    } else antes = t;
  }
  MOTOR.tecla('Space', toque);
  MOTOR.cuando('paso', () => casa.P.jq && !K.Space && toque(), 15);
  MOTOR.tecla('KeyX', () => alternar());

  let contado = false;
  function contar() {
    if (contado) return;
    contado = true;
    aviso(
      MOBILE
        ? 'Vas hacia donde mirás. Palanca al borde: a fondo. Dos toques al botón de saltar: soltarte. Cayendo, al borde: de cabeza'
        : 'Vas hacia donde mirás. Shift a fondo, Espacio sube, C baja. Doble Espacio: soltarte. Cayendo, Shift: de cabeza',
      7000,
    );
  }

  // ---------- los demás ----------
  function volarOtro(j, dt) {
    const E = (j.icaro ||= nuevo()),
      N = j.N;
    if (!N) return;
    const v = N.v,
      ed = Math.min(0.3, (performance.now() - N.t) / 1000),
      e = [v[0] + v[3] * ed - P.x - WR.x, v[1] + v[4] * ed - P.y, v[2] + v[5] * ed - P.z - WR.z],
      lejos = Math.hypot(...e) > 25 + Math.hypot(P.vx, P.vy, P.vz) * 0.4,
      k = lejos ? 1 : suave(dt, 9),
      a = suave(dt, 10);
    P.vx += (v[3] - P.vx) * a;
    P.vy += (v[4] - P.vy) * a;
    P.vz += (v[5] - P.vz) * a;
    P.x += e[0] * k;
    P.y = Math.max(0.002, P.y + e[1] * k);
    P.z += e[2] * k;
    P.yaw += wrap(v[6] - P.yaw) * suave(dt, 12);
    P.pitch = clamp(P.pitch + (v[7] - P.pitch) * suave(dt, 12), -1.4, 1.4);
    P.jq = false;
    envolver();
    rumbo(E, dt);
    pose(E, dt);
  }
  MOTOR.mensaje('icaro', (m, de) => {
    const j = entra(de);
    if (!j) return;
    if (m[1] === 1 || m[1] === 2 || m[1] === 3) {
      if (j.paso !== volarOtro) {
        j.pasoPiso = j.paso;
        j.paso = volarOtro;
      }
      const E = (j.icaro ||= nuevo());
      if (m[1] > 1 && !E.cae) E.alto = j.P.y > ALTURA;
      E.cae = m[1] > 1;
      E.tira = m[1] === 3;
    } else if ((m[1] === 0 || m[1] === 4) && j.paso === volarOtro) {
      j.paso = j.pasoPiso;
      j.icaro = null;
      j.P.y = j.P.vy = 0;
      j.AC.rd = j.P.yaw;
      j.AC.fin = true;
      j.AC.hr = 0.22;
      if (m[1] === 4) impacto(j, clamp(+m[2] / 100 || 0, 0.15, 1));
    }
  });
  // para que lo usen los personajes del mod "npc": los mueve hacia j.N.v, como a los jugadores de otro aparato
  (window.PODERES ||= []).push({
    id: 'icaro',
    nombre: 'Volar',
    tipo: 'vuelo',
    paso: volarOtro,
    bajar: j => (j.icaro = null),
  });
  MOTOR.cuando('conectado', () => yo && enviar(['icaro', miEstado()]));
  MOTOR.cuando('bienvenida', (mandarle, id) => {
    if (yo) mandarle(['icaro', miEstado()]);
    for (const j of JUG)
      if (j.red && j.id !== id && j.paso === volarOtro)
        mandarle(['@', j.id, ['icaro', j.icaro?.cae ? (j.icaro.tira ? 3 : 2) : 1]]);
  });

  // ---------- el pasto, con el viento de abajo ----------
  const viento = (radio, fuerza) => MOTOR.aplastar(casa.P.x, casa.P.z, radio, fuerza);
  MOTOR.cuando(
    'paso',
    () => {
      for (const j of JUG) {
        const q = j.P;
        if (!(j === casa ? yo : j.paso === volarOtro) || q.y > 7) continue;
        const sp = Math.hypot(q.vx, q.vz),
          k = 1 - q.y / 7;
        MOTOR.aplastar(
          q.x + dx_(j),
          q.z + dz_(j),
          1.1 + q.y * 0.35 + (sp / RAPIDO) * 1.4,
          k * (0.45 + 0.55 * Math.min(1, sp / 40)),
        );
      }
    },
    41,
  );

  // ---------- la altura: lo que cambia del mundo al subir ----------
  const paso01 = (a, b, x) => {
      const k = clamp((x - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    },
    numero = v => v.toFixed(1);
  // si un texto que se quiere cambiar no está, avisa en vez de no hacer nada
  const cambiar = (t, ...pares) => {
    for (const [de, a] of pares) {
      if (!t.includes(de)) throw new Error('No encontré qué cambiar: ' + de.slice(0, 40));
      t = t.split(de).join(a);
    }
    return t;
  };
  // uAl: altura del ojo. uMz: cuánto reemplazan las nubes con volumen a las pintadas en el cielo
  const mezclaNubes = y => paso01(420, 640, y);
  MOTOR.luz(u => {
    if (u.uAl) gl.uniform1f(u.uAl, Math.max(0, OJO - 10));
    if (u.uVol) gl.uniform1f(u.uVol, u.uNube && nubesLejos(OJO) >= 1 ? 0 : mezclaNubes(OJO));
    if (u.uGk) gl.uniform1f(u.uGk, agrandar(OJO));
    if (u.uLim) gl.uniform1f(u.uLim, paso01(25, 380, OJO));
  });
  // en el espacio el sol sigue dando aunque abajo ya sea de noche, mientras no lo tape el planeta
  const SIN_SOMBRA = new Float32Array(64);
  for (let i = 0; i < 4; i++) SIN_SOMBRA.set([5, 5, 5, 1], i * 16 + 12);
  MOTOR.luz(u => {
    if (!u.uPp) return;
    const k = vacio(OJO);
    if (k <= 0) return;
    const { a } = planeta(OJO),
      baja = -Math.sqrt(2 * a + a * a) / (1 + a), // hasta dónde se ve por debajo del horizonte
      sol = paso01(baja - 0.02, baja + 0.12, SUN[1]) * k;
    if (LD !== SUN && sol > 0.02) {
      gl.uniform3fv(u.uSun, SUN);
      gl.uniformMatrix4fv(u.uLD, false, SIN_SOMBRA);
    }
    gl.uniform3f(u.uSunC, ...SUNC.map((c, i) => c + ([1.05, 1.0, 0.92][i] - c) * sol));
    gl.uniform3f(u.uAmb, ...AMB.map((c, i) => c + ([0.2, 0.23, 0.3][i] - c) * k));
  });
  let OJO = 0;
  MOTOR.pase('', 101, v => (OJO = v.eye[1]));
  const agrandar = y => 1 + Math.max(0, y - 60) / 260;

  // mirando derecho para abajo, el color de la bruma ya no depende de para qué lado mires
  const ABAJO = [
    'float a=dot(d.xz/max(length(d.xz),1e-4),uSH);',
    'float a=dot(d.xz/max(length(d.xz),1e-4),uSH)*mix(1.,smoothstep(0.,.95,length(d.xz)/max(length(d),1e-4)),smoothstep(8.,60.,uEye.y));',
  ];
  // el suelo llega más lejos cuanto más alto, y la bruma con él
  // en liviano el suelo se terminaba a 1200 m de la carretera, aunque uno se fuera más lejos
  const LARGO = '(1200.*uGk+max(0.,abs(uC.x)-60.))';
  for (const n of ['suelo', 'suelo liviano', 'carretera', 'carretera liviano'])
    MOTOR.shader(n, ({ vs, fs }) => ({
      vs: n.startsWith('suelo')
        ? cambiar(vs, ['uniform vec2 uC;', 'uniform vec2 uC;uniform float uGk;'], ['1200.', n === 'suelo' ? '1200.*uGk' : LARGO])
        : vs,
      fs: cambiar(
        fs,
        ['void main(){', 'uniform highp float uGk;void main(){'],
        ABAJO,
        ['smoothstep(480.,1130.,', 'smoothstep(480.*uGk,1130.*uGk,'],
        ...(n === 'suelo'
          ? [['base*=chAo(vW);', 'base*=chAo(vW)*mix(1.,.72+.56*vn(bp*.0071+3.),smoothstep(40.,300.,uEye.y));']]
          : []),
        ...(n === 'suelo liviano'
          ? [['mediump float gr=.5', 'gc*=mix(1.,.72+.56*vn(bp*.0071+3.),smoothstep(40.,300.,uEye.y));mediump float gr=.5']]
          : []),
      ),
    }));
  MOTOR.reemplazar('ruta', antes => v => {
    if (v.eye[1] < 200) return antes(v);
    const { p, u } = PR(),
      n = Math.min(1600, Math.ceil((240 * agrandar(v.eye[1])) / 2) * 2);
    gl.useProgram(p);
    cargarLuz(u, v);
    gl.uniform1i(u.uNz, 2);
    gl.uniform1f(u.uZ, (Math.floor(v.eye[2] / SEG) + n / 2) * SEG);
    gl.bindVertexArray(RVAO);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, ROAD.length / 9, n);
  });
  // donde alguien cayó con todo, el pasto no está, y vuelve a crecer de a poco
  const CLARO =
      'uniform vec4 uMk[4];float claro(vec2 p){float k=1.;for(int i=0;i<4;i++){vec4 m=uMk[i];if(m.w<=0.)break;k*=mix(1.,smoothstep(m.z*.5,m.z,length(p-m.xy)+(sin(p.x*7.)+sin(p.y*6.3))*.14),m.w);}return k;}',
    U_MK = new Float32Array(16);
  MOTOR.luz(u => {
    if (!u.uMk) return;
    U_MK.fill(0);
    MARCAS.slice(-4).forEach((m, i) =>
      U_MK.set([m.x - WR.x, m.z - WR.z, (1.5 + 1.7 * m.f) * Math.min(1, 0.4 + m.t * 6), 1 - paso01(9, 16, m.t)], i * 4),
    );
    gl.uniform4fv(u.uMk, U_MK);
  });
  // el pasto se va achicando al subir: de lejos era una mancha clara
  MOTOR.shader('pasto', ({ vs }) => ({
    vs: cambiar(
      vs,
      [/void main\(\) ?\{/.exec(vs)[0], CLARO + 'void main(){'],
      ['h *= fl; vF = fe * fl;', 'h *= fl * (1. - smoothstep(22., 58., uEyeP.y)) * claro(bp); vF = fe * fl;'],
    ),
  }));
  MOTOR.shader('pasto liviano', ({ vs }) => ({
    vs: cambiar(
      vs,
      ['void main(){', CLARO + 'void main(){'],
      ['*(.18+.82*eg)*fl;', '*(.18+.82*eg)*fl*(1.-smoothstep(16.,45.,uEyeL.y))*claro(bp);'],
    ),
  }));
  MOTOR.reemplazar('pasto', antes => v => v.eye[1] - (MUNDO.alto?.(v.eye[0], v.eye[2]) || 0) < 58 && antes(v));

  // arriba de las nubes da el sol de lleno
  for (const n of ['personaje', 'personaje liviano'])
    MOTOR.shader(n, ({ fs }) => ({
      fs: cambiar(
        fs,
        ['.r),d=dot(n,uSun)', '.r),d=dot(n,uSun)'],
        [' vec3 a=uAmb*', ' cl=mix(cl,1.,smoothstep(880.,1040.,vW.y));vec3 a=uAmb*'],
      ),
    }));

  // las nubes pintadas: se acercan al subir y le dejan el lugar a las de verdad
  MOTOR.shader('cielo', ({ fs }) => ({
    fs: cambiar(
      fs,
      ['void main(){', 'uniform float uAl,uVol,uLim;void main(){'],
      // cuando ya no se ven, ni se calculan
      ['if(d.y>.012){float fd', 'if(d.y>.012&&uVol+uLim<1.999){float fd'],
      ['b*7000.', 'b*(7000.-uAl)'],
      ['b*2400.', 'b*(2400.-uAl)'],
      ['ft*800./5400.', 'ft*max(800.-uAl,60.)/5400.'],
      ['vec2 m=b*H+E;', 'if(H-uAl<8.)continue;vec2 m=b*(H-uAl)+E;'],
      ['min(A*1.03,1.)*fd', 'min(A*1.03,1.)*fd*(1.-uVol)'],
      // las de más arriba se van borrando de a poco al subir: entre las nubes de verdad ya no hay otras
      ['ci*.55*fd', 'ci*.55*fd*(1.-uLim)'],
      ['me*.6*fd', 'me*.6*fd*(1.-uLim)'],
    ),
  }));
  MOTOR.shader('mapa del cielo', ({ fs }) => ({
    fs: cambiar(
      fs,
      ['void main(){', 'uniform float uAl;void main(){'],
      ['b*7000.', 'b*(7000.-uAl)'],
      ['b*2400.', 'b*(2400.-uAl)'],
      ['vec2 m=b*H+E;', 'if(H-uAl<8.)continue;vec2 m=b*(H-uAl)+E;'],
    ),
  }));
  let altMapa = 0;
  MOTOR.reemplazar('mapa del cielo', antes => v => {
    // este no pide la luz común: la altura se le pasa acá
    if (liviano() && P_MAPA) {
      gl.useProgram(P_MAPA.p);
      // el mapa se dibuja de a franjas: la altura cambia recién cuando empieza uno nuevo, así no se ven las uniones
      if (!CIE.m || !CIE.b) altMapa = Math.max(0, v.eye[1] - 10);
      gl.uniform1f(P_MAPA.u.uAl, altMapa);
    }
    antes(v);
  });
  MOTOR.shader('cielo liviano', ({ fs }) => ({
    fs: cambiar(
      fs,
      ['void main(){', 'uniform float uVol,uLim;void main(){'],
      ['m.g*fd);', 'm.g*fd*(1.-uVol));'],
      ['m.a*.55*fd', 'm.a*.55*fd*(1.-uLim)'],
      ['m.b*.6*fd', 'm.b*.6*fd*(1.-uLim)'],
    ),
  }));

  // la bruma y los rayos están abajo de las nubes. Desde arriba se empieza a contar recién ahí
  const solArriba = 'smoothstep(420.,640.,uEye.y)'; // de ahí para arriba, al sol lo tapan las nubes con volumen
  for (const n of ['rayos', 'rayos liviano'])
    MOTOR.shader(n, ({ fs }) => ({
      fs: cambiar(
        fs,
        [
          'if(d.y>.001)L=min(L,(800.-uEye.y)/d.y);L=min(L,2600.);if(uEye.y>8.&&d.y<-.001)L=min(L,uEye.y/-d.y);',
          'float ini=0.;if(uEye.y<799.){if(d.y>.001)L=min(L,(800.-uEye.y)/d.y);L=min(L,2600.);if(uEye.y>8.&&d.y<-.001)L=min(L,uEye.y/-d.y);}else if(d.y<-.001){ini=(uEye.y-800.)/-d.y;L=clamp(min(L,uEye.y/-d.y)-ini,0.,2600.);}else L=0.;',
        ],
        ['w=uEye+d*t', 'w=uEye+d*(t+ini)'],
        ...(n === 'rayos'
          ? [[';S+=(vec3(1.,.93,.74)', `;v=mix(v,1.,${solArriba});S+=(vec3(1.,.93,.74)`]]
          : [[';S+=uVF*(.30', `;v=mix(v,1.,${solArriba});S+=uVF*(.30`]]),
      ),
    }));
  const SOL_LIV = 'smoothstep(.25,.85,textureLod(uCS,(uEye.xz-uSunK.xz*uEye.y-uCM.xy)*uCM.z+.5,0.).r)',
    CON_NUBES = 'if(uVol>.004){vec4 nb=texture(uNube,vU);c=c*(1.-nb.a)+nb.rgb;}';
  MOTOR.shader('mezcla', ({ fs }) => ({
    fs: cambiar(
      fs,
      ['void main(){', 'uniform sampler2D uNube;uniform float uVol;void main(){'],
      ['o=vec4(c,1.);}', CON_NUBES + 'o=vec4(c,1.);}'],
    ),
  }));
  MOTOR.shader('mezcla liviano', ({ fs }) => ({
    fs: cambiar(
      fs,
      [
        'void main(){o=vec4(conAire(textureLod(uC,vU,0.).rgb,vU),1.);}',
        'uniform sampler2D uNube;uniform float uVol;void main(){vec3 c=conAire(textureLod(uC,vU,0.).rgb,vU);' +
          CON_NUBES +
          'o=vec4(c,1.);}',
      ],
      [SOL_LIV, `mix(${SOL_LIV},1.,${solArriba})`],
    ),
  }));
  MOTOR.shader('cine liviano', ({ fs }) =>
    fs.includes('c=conAire(c,vU);')
      ? {
          fs: cambiar(
            fs,
            ['void main(){', 'uniform sampler2D uNube;uniform float uVol;void main(){'],
            ['c=conAire(c,vU);', 'c=conAire(c,vU);' + CON_NUBES],
            [SOL_LIV, `mix(${SOL_LIV},1.,${solArriba})`],
          ),
        }
      : {},
  );

  // ---------- las nubes, con volumen ----------
  // la misma forma que las del cielo, pero recorridas de verdad: se pueden atravesar y mirar de arriba.
  // Van en un lienzo propio (unidad 16), con la nitidez de la escena, y se juntan con ella al final.
  // Para que no pesen, en cada cuadro se recorre uno de cada cuatro puntos; los otros tres salen del cuadro anterior,
  // corridos según cuánto se movió la cámara (nubesJuntar). Quieto o moviéndose, se ve entero
  const nubesFS = simple => `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uD,uNb;uniform vec3 uR,uU,uF,uEye,uSun,uFogC,uClC,uClD,uLz;uniform vec2 uTan,uNF,uE0,uLt;uniform vec4 uMo;uniform float uPx,uNight,uAr;uniform highp float uCuN;uniform ivec2 uOf,uTa;layout(location=0) out vec4 o;layout(location=1) out vec4 oT;
const float B0=${numero(BASE)},ES=${numero(TOPE - BASE)};
${cambiar(GLSL.aire, ABAJO)}float cBase(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,0.)).r*.34+uMo.w;}
float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}
// copetes que también cambian con la altura: si no, las nubes parecen estiradas de arriba a abajo
float cop(vec2 m,float y,float l){float k=floor(y),f=y-k;f=f*f*(3.-2.*f);return mix(textureLod(uNb,m+k*vec2(.37,.171),l).g,textureLod(uNb,m+(k+1.)*vec2(.37,.171),l).g,f);}
float n0,pf0;
// cuánta nube hay en un punto: positivo, adentro; negativo, más o menos cuánto falta
float nube(vec3 w,float lr,float fino){float l=clamp(lr,0.,4.5);vec2 m=w.xz+uE0;float t=(w.y-B0)/ES;n0=cBase(m,l);
 float th=.60+.17*t*t+.05*pow(max(1.-t,0.),8.)+uAr*.27*t*t;if(n0<th-.02)return n0-th;
 pf0=cPuff(m+mix(vec2(260.,-190.),vec2(60.,-45.),uAr)*t,l);float x=n0-th-(1.-pf0)*(.13+.13*t);
 x-=(.60-cop(mat2(.7,.71,-.71,.7)*m/620.,w.y/95.,max(lr+3.1,2.4)))*(.04+.22*uAr*(.4+.6*t));
 if(fino>0.)x-=fino*(.55-cop(m/210.,w.y/34.,max(lr+4.6,2.2)))*.05;return x;}
// distancia a la nube, y cuánta hay pegada a la cámara (para lo que está cerca, como el personaje)
vec4 lejania(float t,float c){float v=sqrt(clamp(t/14000.,0.,1.))*255.;return vec4(floor(v)/255.,fract(v),c,1.);}
void main(){vec2 pz=floor(gl_FragCoord.xy)*2.+vec2(uOf)+.5,q=pz/vec2(uTa)*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;if(abs(d.y)<1e-4)d.y=1e-4;o=vec4(0.);oT=lejania(14000.,0.);
 float ta=(B0-uEye.y)/d.y,tb=(B0+ES-uEye.y)/d.y,t0=max(min(ta,tb),0.),t1=max(ta,tb);float ar=smoothstep(B0+ES*.6,B0+ES,uEye.y);
 // sobre un planeta redondo, la capa de nubes baja con la distancia igual que el suelo: altura(t) = ojo + d.y t + qc t²
 highp float qc=uCuN*dot(d.xz,d.xz),plana=1.;if(uCuN>0.){plana=0.;highp float ca=uEye.y-B0,cb=ca-ES,sa=d.y*d.y-4.*qc*ca,sb=d.y*d.y-4.*qc*cb;
  if(sb<0.||(cb>0.&&d.y>0.))return;highp float va=sqrt(max(sa,0.)),vb=sqrt(sb),arriba=d.y>0.?-2.*cb/(d.y+vb):(vb-d.y)/(2.*qc);
  if(cb>0.){t0=2.*cb/(vb-d.y);t1=sa>0.?2.*ca/(va-d.y):arriba;}else if(ca>0.){t0=0.;t1=d.y<0.&&sa>0.?2.*ca/(va-d.y):arriba;}else{t0=d.y>0.?-2.*ca/(d.y+va):(va-d.y)/(2.*qc);t1=arriba;}}
 if(t1<=t0){float v=ar*(1.-smoothstep(.010,.055,d.y))*step(0.,d.y)*plana;o=vec4(hz(d)*v,v);return;} // la línea del horizonte, siempre limpia
 // muy lejos ya es todo del color del horizonte, y en los huecos entre nubes lejanas también hay aire
 float lejos=smoothstep(3200.,8000.,t0)*ar*mix(.6,1.,plana),hueco=smoothstep(1900.,5200.,t1)*ar*plana;t1=min(t1,t0+13000.);
 float j=fract(52.9829189*fract(dot(pz,vec2(.06711056,.00583715)))),A=0.,Tm=0.,t=t0+j*(3.+t0*.004),tv=t0,so=0.,sg=pow(max(dot(d,uSun),0.),8.)*(1.-uNight);vec3 C=vec3(0.),hr=hz(d);
 for(int i=0;i<${simple ? 34 : 76};i++){if(t>t1)break;vec3 w=uEye+d*t;w.y+=qc*t*t;float l=log2(max(t,1.)*uPx/10.5),fi=1.-smoothstep(300.,1200.,t),x=nube(w,l,fi);
  // afuera, el paso es tan largo como falta para la próxima; adentro, corto
  if(x<=0.){tv=t;t+=max(${simple ? '8.+t*.045' : '4.+t*.022'},-x*${simple ? '210.' : '150.'});continue;}
  // recién entró: busca el borde justo, así no se ven escalones
  if(tv>=0.&&t-tv>5.){float lo=tv,hi=t;for(int b=0;b<${simple ? 2 : 3};b++){float me=(lo+hi)*.5;if(nube(uEye+d*me+vec3(0.,qc*me*me,0.),l,fi)>0.)hi=me;else lo=me;}t=hi;w=uEye+d*t;w.y+=qc*t*t;x=max(nube(w,l,fi),.01);}tv=-1.;
  float dt=min(${simple ? '11.+t*.03' : '6.5+t*.016'}*(1.+A*1.6),t1-t+1.),h=(w.y-B0)/ES,na=n0,a=(1.-exp(-(x*.42+.007)*dt))*(1.-A);vec2 m=w.xz+uE0;l=clamp(l,0.,4.5);
  float su=uAr>.99?.06:clamp((na-cBase(m+uLt*420.,l))*3.2+(pf0-cPuff(m+uLt*110.,l))*.75,-.5,.6),li=.44+.50*h+su*.75-clamp(na-.66,0.,.4)*.9*(1.-h);
  if(uAr>.01){ // sombra propia: cuánta nube hay entre este punto y la luz. Lo que ya casi no se ve, usa la última
   if(A<.55){vec3 z1=w+uLz*30.;so=z1.y<B0+ES?max(nube(z1,l,${simple ? '0.' : 'fi*.6'}),0.)*5.2:0.;${simple ? '' : 'vec3 z2=w+uLz*95.;if(z2.y<B0+ES)so+=max(nube(z2,l+.7,0.),0.)*3.;'}}
   li=mix(li,(.12+.98*exp(-so*2.6))*(.72+.38*h)+su*.26,uAr);}
  vec3 k=mix(uClD,uClC*1.04+sg*.12,clamp(li,0.,1.12));k=mix(k,hr,1.-exp(-pow(t/5600.,1.6)));C+=k*a;A+=a;Tm+=a*t;if(A>.965)break;t+=dt;}
 float ce=0.;if(t0<=0.){float x=nube(uEye+d*4.,-2.,1.);if(x>0.)ce=1.-exp(-(x*.42+.007)*12.);}oT=lejania(A>.02?Tm/A:min(t0+300.,t1),ce);
 C+=hr*(1.-A)*hueco;A+=(1.-A)*hueco;float li2=d.y>0.?ar*plana*(1.-smoothstep(.010,.055,d.y)):0.;C+=hr*max(max(lejos,li2)-A,0.);A=max(A,max(lejos,li2)*.999);if(A<.004)return;
 float v=min(A*1.036,1.)*mix(1.,exp(-t0/1900.),1.-smoothstep(B0-20.,B0+30.,uEye.y)); // desde abajo, las del horizonte se pierden en el aire
 vec3 c=mix(C/A,hr,lejos),hh=max(c-.82,0.);c=min(c,.82)+.18*(1.-exp(-hh/.18));o=vec4(c*v,v);}`;
  const nubesJuntar = prog(
      VQ,
      `#version 300 es
precision highp float;precision highp int;in vec2 vU;uniform sampler2D uN0,uN1,uH,uD;uniform vec3 uR,uU,uF,uEye;uniform vec2 uTan,uNF,uMv;uniform mat4 uPV;uniform ivec2 uOf,uTa;uniform float uHay,uVol;
layout(location=0) out vec4 o;layout(location=1) out vec4 oF;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(uN0,0)-1,b=min(p/2,m);vec4 T=texelFetch(uN1,b,0);float t=(T.r*255.+T.g)/255.;t*=t*14000.;
 vec2 q=(vec2(p)+.5)/vec2(uTa)*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;
 bool ya=p-b*2==uOf;vec4 e=texelFetch(uN0,b,0);if(ya)o=e;
 else o=textureLod(uN0,((vec2(p)-vec2(uOf))*.5+.5)/vec2(m+1),0.);
  if(uHay>.5){vec3 w=uEye+d*t;w.xz+=uMv;vec4 c=uPV*vec4(w,1.);vec2 k=c.xy/c.w*.5+.5;
   if(c.w>0.&&k.x>0.&&k.y>0.&&k.x<1.&&k.y<1.){vec4 lo=vec4(1.),hi=vec4(0.);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec4 n=texelFetch(uN0,clamp(b+ivec2(x,y),ivec2(0),m),0);lo=min(lo,n);hi=max(hi,n);}
    vec4 a=clamp(textureLod(uH,k,0.),lo,hi);o=ya?mix(a,e,.5):a;}}
 // lo que está más cerca que la nube la tapa
 float z=textureLod(uD,vU,0.).r,L=z>=1.?1e8:uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl;
 oF=o*uVol;if(L<1500.&&L<t)oF=o/max(o.a,.004)*min(o.a,T.b*min(L/12.,1.))*uVol;}`,
      'icaro nubes juntar',
    ),
    NUBES = segunModo(
      () => prog(VQ, nubesFS(false), 'icaro nubes'),
      () => prog(VQ, nubesFS(true), 'icaro nubes'),
    );
  // nitidez: la misma que la escena, y menos en los modos rápidos. Si el aparato no da abasto, baja sola
  const VISTAS = []; // una por pantalla, por si está dividida
  let nitidez = 1,
    lento = 0;
  MOTOR.cuando('cuadro', dt => {
    if (OJO < 440) return void (lento = 0);
    lento = dt > 0.036 ? lento + dt : Math.max(0, lento - dt * 2);
    if (lento > 2 && nitidez > 0.45) {
      nitidez *= 0.78;
      lento = 0;
    }
  });
  const lienzoNubes = i => {
    const e = (MOBILE ? 0.8 : 1) * nitidez,
      w = Math.max(4, Math.ceil(bw * e)),
      h = Math.max(4, Math.ceil(bh * e)),
      n = VISTAS[i];
    if (n && n.w === w && n.h === h) return n;
    if (n) for (const k of [n.fin, n.lej, n.poco, ...n.hist]) borrarLienzo(k);
    const nuevo = (u, w, h, filtro) => target(u, w, h, gl.RGBA8, gl.RGBA, filtro),
      // dos dibujos en una sola pasada
      dos = (a, b) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.t, 0);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      },
      w2 = Math.ceil(w / 2),
      h2 = Math.ceil(h / 2),
      N = {
        w,
        h,
        fin: nuevo(16, w, h, gl.LINEAR),
        poco: nuevo(20, w2, h2, gl.LINEAR),
        lej: nuevo(21, w2, h2, gl.NEAREST),
        hist: [nuevo(18, w, h, gl.LINEAR), nuevo(19, w, h, gl.LINEAR)],
        turno: 0,
        cuadro: -9,
        VP: new Float32Array(16),
        E: [0, 0],
      };
    dos(N.poco, N.lej);
    dos(N.hist[0], N.fin);
    dos(N.hist[1], N.fin);
    return (VISTAS[i] = N);
  };
  let cuadroN = 0;
  MOTOR.cuando('cuadro', () => cuadroN++);
  MOTOR.luz(u => u.uNube && gl.uniform1i(u.uNube, 16));
  MOTOR.pase('nubes', 405, v => {
    if (mezclaNubes(v.eye[1]) < 0.004 || nubesLejos(v.eye[1]) >= 1) return;
    const N = lienzoNubes(v.vi || 0),
      { p, u } = NUBES(),
      k = N.turno++ % 4,
      of = [k === 1 || k === 2 ? 1 : 0, k % 2],
      E = [WR.x + CT * 3.6, WR.z + CT * 1.4],
      unir = (n, l) => {
        gl.activeTexture(gl.TEXTURE0 + n);
        gl.bindTexture(gl.TEXTURE_2D, l.t);
      };
    gl.bindFramebuffer(gl.FRAMEBUFFER, N.poco.f);
    gl.viewport(0, 0, N.poco.w, N.poco.h);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.useProgram(p);
    gl.uniform2i(u.uOf, ...of);
    gl.uniform2i(u.uTa, N.w, N.h);
    luz(u);
    vientos(u);
    gl.uniform3fv(u.uR, v.R);
    gl.uniform3fv(u.uU, v.U);
    gl.uniform3fv(u.uF, v.F);
    gl.uniform3fv(u.uEye, v.eye);
    gl.uniform3fv(u.uSun, SUN);
    gl.uniform3fv(u.uFogC, HOR);
    gl.uniform3fv(u.uClC, CLC);
    gl.uniform3fv(
      u.uClD,
      CLC.map((c, i) => c * [0.6, 0.645, 0.7][i] * 0.72 + HORB[i] * 0.24),
    );
    gl.uniform2f(u.uTan, v.ty * v.asp, v.ty);
    gl.uniform2f(u.uE0, ...E);
    gl.uniform1f(u.uPx, (2 * v.ty) / N.h);
    gl.uniform1f(u.uCuN, MUNDO.bola?.()?.curvaNubes || 0);
    gl.uniform1f(u.uNight, NIGHT);
    // de dónde viene la luz: nunca tan rasante que la sombra no termine más
    gl.uniform3fv(u.uLz, norm([LD[0], Math.max(LD[1], 0.28), LD[2]]));
    gl.uniform1f(u.uAr, paso01(BASE - 60, BASE + 60, v.eye[1]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // junta estos puntos con los del cuadro anterior
    const a = N.hist[N.turno % 2],
      b = N.hist[(N.turno + 1) % 2],
      { p: pj, u: uj } = nubesJuntar;
    unir(20, N.poco);
    unir(21, N.lej);
    unir(19, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
    gl.viewport(0, 0, N.w, N.h);
    gl.useProgram(pj);
    gl.uniform1i(uj.uN0, 20);
    gl.uniform1i(uj.uN1, 21);
    gl.uniform1i(uj.uH, 19);
    gl.uniform1i(uj.uD, 6);
    gl.uniform3fv(uj.uR, v.R);
    gl.uniform3fv(uj.uU, v.U);
    gl.uniform3fv(uj.uF, v.F);
    gl.uniform3fv(uj.uEye, v.eye);
    gl.uniform2f(uj.uTan, v.ty * v.asp, v.ty);
    gl.uniform2f(uj.uNF, v.n, v.f);
    gl.uniform2f(uj.uMv, E[0] - N.E[0], E[1] - N.E[1]);
    gl.uniformMatrix4fv(uj.uPV, false, N.VP);
    gl.uniform2i(uj.uOf, ...of);
    gl.uniform2i(uj.uTa, N.w, N.h);
    gl.uniform1f(uj.uHay, cuadroN - N.cuadro < 3 ? 1 : 0);
    gl.uniform1f(uj.uVol, mezclaNubes(v.eye[1]) * (1 - (MUNDO.bola?.() ? nubesLejos(v.eye[1]) : paso01(2450, 3800, v.eye[1]))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    unir(16, N.fin);
    N.VP.set(v.VP);
    N.E = E;
    N.cuadro = cuadroN;
  });

  // ---------- el espacio ----------
  // Pasando los 2000 m el suelo plano le deja el lugar a un planeta de verdad: se va curvando a medida que subís,
  // el cielo se pone negro y salen las estrellas. Es todo un solo dibujo de fondo; lo de cerca se ve como siempre.
  // La carretera se ve al subir y se pierde de vista antes de llegar al espacio.
  // cuánto reemplaza el planeta al mundo plano. MUNDO.bola().sube: [desde, hasta], si ese planeta lo hace en otro tramo
  const enEspacio = y => {
      const [a, b] = MUNDO.bola?.()?.sube || [2000, 3800];
      return paso01(a, b, y);
    },
    // cuánto es ya el cielo del planeta, y no el de siempre con sus nubes pintadas. MUNDO.bola().cielo: [desde, hasta]
    cieloLejos = y => {
      const [a, b] = MUNDO.bola?.()?.cielo || MUNDO.bola?.()?.sube || [2000, 3800];
      return paso01(a, b, y);
    },
    // cuánto se fue la bruma que hay entre uno y el suelo. MUNDO.bola().bruma: [desde, hasta]. La del planeta la dibuja el planeta
    sinBruma = y => {
      const [a, b] = MUNDO.bola?.()?.bruma || [1950, 2600];
      return paso01(a, b, y);
    },
    // cuánto se fueron las nubes con volumen. MUNDO.bola().nubes: [desde, hasta]
    nubesLejos = y => {
      const [a, b] = MUNDO.bola?.()?.nubes || [2000, 3800];
      return paso01(a, b, y);
    },
    // de 0 (aire) a 1 (espacio). MUNDO.bola().vacio: [desde, hasta], si ese planeta lo hace en otro tramo
    vacio = y => {
      const [a, b] = MUNDO.bola?.()?.vacio || [2600, 11000];
      return paso01(a, b, y);
    },
    planeta = y => {
      const q = MUNDO.bola?.();
      if (q) return q;
      const s = clamp((y - 1900) / (TECHO - 1900), 0, 1),
        a = Math.exp(Math.log(0.0006) * (1 - s) + Math.log(1.45) * s); // altura, en radios del planeta
      return { a, R: (1900 * 46 ** s) / a };
    };
  // lo que ya no se ve no se dibuja
  for (const n of ['suelo', 'ruta', 'cielo', 'sombra de nubes', 'mapa del cielo'])
    MOTOR.reemplazar(n, antes => v => cieloLejos(v.eye[1]) < 1 && antes(v));
  const NEUTRO = prog(
    VQ,
    '#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(0.,0.,0.,1.);}',
    'icaro sin aire',
  );
  MOTOR.reemplazar('rayos', antes => v => {
    const k = sinBruma(v.eye[1]);
    if (k < 1) antes(v);
    if (k <= 0) return;
    // en el espacio no hay aire que se ilumine
    gl.bindFramebuffer(gl.FRAMEBUFFER, VO.f);
    gl.viewport(0, 0, VO.w, VO.h);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.useProgram(NEUTRO.p);
    gl.enable(gl.BLEND);
    gl.blendColor(0, 0, 0, k);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
  });
  const planetaFS = simple => `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uNb;uniform vec3 uR,uU,uF,uSun,uFogC,uTop,uAmb,uSunC,uClC;uniform vec2 uTan,uPos,uNu;uniform vec4 uA,uMo;uniform float uK,uRu,uT,uNv;uniform highp sampler2D uZf;uniform highp vec4 uZn;uniform float uKc;out vec4 o;
${GLSL.aire}const float N=${numero(512)};float fo;
float tx(vec2 m,float p,int c){vec4 v=textureLod(uNb,m/p,max(log2(fo*N/p),0.));return c==0?v.r:v.g;}
uniform mat3 uGi;${VIA_LACTEA}
// el sol y la luna: bolas con lugar. xyz: el centro visto desde el ojo, en radios de esa bola. w: su radio, en radios del planeta
uniform highp vec4 uSo,uLu;uniform highp mat3 uLm;
highp float bola(highp vec3 d,highp vec3 c){highp float b=dot(d,c);highp vec3 l=c-d*b;highp float q=1.-dot(l,l);return b>0.&&q>0.?b-sqrt(q):-1.;}
vec3 azar3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// la luna: mares oscuros y pozos de todos los tamaños. Los chicos aparecen al acercarse
vec3 suelLuna(highp vec3 d,highp float t){highp vec3 n0=d*t-uLu.xyz,m=uLm*n0;vec3 s=uLm*normalize(uSo.xyz),n=normalize(m);float px=t*uA.w,re=0.,ma=smoothstep(.40,.62,textureLod(uNb,m.xy*.21+m.z*.13+.3,2.).r*.7+textureLod(uNb,m.yz*.55+m.x*.2,2.).r*.3);
 for(int o=0;o<${simple ? 4 : 6};o++){float e=2.6*pow(2.45,float(o)),w=1.-smoothstep(.12,.45,px*e);if(w<=0.)break;highp vec3 p=m*e+float(o)*7.3,c=floor(p-.5);
  for(int i=0;i<8;i++){highp vec3 k=c+vec3(i&1,(i>>1)&1,(i>>2)&1);vec3 z=azar3(k+17.);highp vec3 v=p-(k+.25+z*.5);float ra=.16+.30*z.x*z.x,l=length(v)/ra;if(l>1.5)continue;
   float f=l<.9?smoothstep(.25,.85,l):-smoothstep(1.5,1.,l)*smoothstep(.9,1.,l);n-=v/ra/max(l,.1)*f*.95*w*(z.y*.7+.3);re+=(l<.9?-.16-.10*(1.-l):.16*smoothstep(1.5,1.,l))*w*z.y;}}
 re+=(textureLod(uNb,m.xy*9.+m.z*5.,max(log2(px*4600.),0.)).g-.5)*.34+(textureLod(uNb,m.yz*61.+m.x*37.,max(log2(px*31000.),0.)).g-.5)*.26;
 n=normalize(n);float g=max(dot(normalize(m),s),0.),l=pow(max(dot(n,s),0.),.75)*smoothstep(-.02,.10,g);vec3 c=mix(vec3(.74,.73,.70),vec3(.38,.39,.43),ma)*(1.+re);return c*(l*1.06+vec3(.012,.015,.026)+vec3(.02,.03,.05)*max(-dot(normalize(n0),vec3(0.,1.,0.)),0.));}
// el sol: de lejos encandila, de cerca se le ven los granos
float ruido3(highp vec3 p){highp vec3 i=floor(p);vec3 f=p-i;f=f*f*(3.-2.*f);
#define Z(a,b,c) azar3(i+vec3(a,b,c)).x
 return mix(mix(mix(Z(0,0,0),Z(1,0,0),f.x),mix(Z(0,1,0),Z(1,1,0),f.x),f.y),mix(mix(Z(0,0,1),Z(1,0,1),f.x),mix(Z(0,1,1),Z(1,1,1),f.x),f.y),f.z);}
vec3 suelSol(highp vec3 d,highp float t){highp vec3 n=d*t-uSo.xyz,m=uLm*n;float px=t*uA.w,w=ruido3(m*2.3+uT*.02),gr=0.,s=0.;for(int o=0;o<5;o++){float e=5.*pow(2.3,float(o)),k=pow(.72,float(o))*(1.-smoothstep(.25,.8,px*e));if(k<=0.)break;gr+=k*(1.-abs(ruido3(m*e+w*3.+uT*.03*float(o+1))*2.-1.));s+=k;}
 gr=s>0.?gr/s:.62;float bo=max(-dot(n,d),0.),fr=smoothstep(.30,.78,gr)*(.75+.5*w);return mix(vec3(2.2,2.1,1.9),mix(vec3(.95,.30,.04),mix(vec3(1.25,.72,.20),vec3(1.7,1.45,.95),smoothstep(.55,1.,fr)),smoothstep(0.,.6,fr))*(.45+.85*bo),smoothstep(24.,4.,length(uSo.xyz)));}
void main(){vec2 q=vU*2.-1.;vec3 d=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;highp float zf=texelFetch(uZf,ivec2(gl_FragCoord.xy),0).r,lf=zf>=1.?1e9:uZn.x*uZn.y/(uZn.y-zf*(uZn.y-uZn.x))*length(d),jz=1.+uA.x,tapa=uK*smoothstep(uZn.z,uZn.w,lf);if(tapa<=0.){o=vec4(0.);return;}d=normalize(d);
 // arriba del horizonte, el cielo entra aparte (uKc)
 if(zf>=1.&&(d.y>=0.||jz*jz*dot(d.xz,d.xz)>=1.)){
  // salvo el borde mismo, donde asomaba una línea del mar
  tapa=d.y<0.&&jz*jz*dot(d.xz,d.xz)<1.+uA.w*7.*sqrt(jz*jz-1.)?uK:uKc;if(tapa<=0.){o=vec4(0.);return;}}
 // las montañas pasan a ser las del mapa más lejos que lo llano: a medias se veían dos encimadas
 else if(zf<1.&&uZn.z<2000.){highp vec3 pz=d*lf;pz.y+=jz*uA.y;tapa=uK*smoothstep(uZn.z+800.*smoothstep(15.,60.,length(pz)-uA.y),uZn.w,lf);if(tapa<=0.){o=vec4(0.);return;}}float a=uA.x,R=uA.y,e=uA.z,c=2.*a+a*a,b=-d.y*(1.+a),lj=(1.+a)*length(d.xz),D=1.-lj*lj,dip=asin(sqrt(c)/(1.+a));
 vec3 hr=hz(d),k,azul=vec3(.30,.54,1.);float es=smoothstep(0.,.62,e);
 if(D<=0.||b<=0.){ // cielo: el mismo de siempre al principio, y se va apagando desde arriba
  float el=max(asin(clamp(d.y,-1.,1.))+dip,0.);k=mix(hr,uTop,max(pow(sin(min(el,1.5707)),.45)-.06,0.));
  float hT=b>0.?lj-1.:a+d.y*.6;hT+=el*.30*exp(-a*7.);vec3 nT=normalize(vec3(0.,1.+a,0.)+d*max(b,0.));float nl=dot(nT,uSun),di=smoothstep(-.22,.18,nl);
  vec3 at=mix(vec3(1.,.42,.14),mix(azul,vec3(.62,.80,1.),exp(-hT/.010)),smoothstep(-.10,.24,nl));float g=exp(-hT/.030);
  vec3 z=lactea(d*uGi)*(1.-g*di*.9);highp float lS=length(uSo.xyz),tS=bola(d,uSo.xyz);float sa=max(acos(clamp(dot(d,uSo.xyz/lS),-1.,1.))-asin(min(1./lS,1.)),0.);
  z+=vec3(1.,.96,.88)*(exp(-sa/.035)*.55+exp(-sa*sa/.03)*.16);
  if(tS>0.)z=suelSol(d,tS);
  highp float tL=bola(d,uLu.xyz);if(tL>0.&&(tS<0.||tL*uLu.w<tS*uSo.w))z=suelLuna(d,tL);
  z+=at*g*di*(.95+.5*pow(max(dot(d,uSun),0.),6.))+vec3(.05,.10,.24)*g*.5;
  k=mix(k*exp(-es*el*9.)*(1.-es*.6*smoothstep(0.,.16,el)),z,smoothstep(0.,1.,es*(.45+.55*smoothstep(0.,.12,el))+es*es*es*.55));
 }else{float t=c/(b+sqrt(D)),ct=sqrt(D);vec3 n=vec3(d.x*t,1.+a+d.y*t,d.z*t);float ln=length(n.xz),s=R*atan(ln,n.y);vec2 ra=n.xz/max(ln,1e-6)*s,m=uPos+ra,mc=m+uNu;fo=t*R*uA.w/max(ct,.03)*.6;
  float nl=dot(n,uSun),di=smoothstep(-.08,.34,nl),lu=max(-nl,0.);vec3 ti=mix(vec3(1.,.46,.20),vec3(1.,.98,.94),smoothstep(0.,.30,nl))*di,no=vec3(.028,.042,.085)+vec3(.085,.115,.20)*lu;
  // praderas, doradas y bosques
  vec2 w=(vec2(tx(m,430000.,0),tx(m+91000.,510000.,0))-.5)*30000.;float g1=tx(mat2(.8,.6,-.6,.8)*(m+w),340000.,0)*.56+tx(m+w*.4,83000.,0)*.28+tx(m,19000.,1)*.16,g2=tx(mat2(.6,-.8,.8,.6)*(m-w),410000.,0)*.62+tx(m,57000.,1)*.38;
  vec3 gc=mix(vec3(.25,.41,.13),vec3(.62,.55,.27),smoothstep(.44,.66,g1));gc=mix(gc,vec3(.09,.21,.10),smoothstep(.50,.66,g2)*.85);gc=mix(gc,vec3(.40,.52,.22),smoothstep(.30,.12,abs(g1-.40)*4.)*.35);
  // nubes: cerca, las mismas que se ven volando; de lejos, remolinos que cubren regiones enteras
  vec2 sl=normalize(uSun.xz+1e-4),mz=mc+sl*170.;mat2 A1=mat2(.8,.6,-.6,.8),A2=mat2(.35,.94,-.94,.35);
  float ba=tx(A2*(mc+uMo.xy),23000.,0)*.34+uMo.w,f1=tx(A1*mc,5400.,0)*.80+ba,ras=smoothstep(.02,.14,ct),c1=mix(.38,smoothstep(.62,.80,f1),ras),z1=tx(A1*mz,5400.,0)*.80+ba;
  // de lejos: sistemas grandes, con brazos, y claros enteros en el medio
  vec2 v=mc+w*.4;${simple ? '' : 'v+=(vec2(tx(v,150000.,0),tx(v.yx+9000.,170000.,0))-.5)*7000.;'}vec2 so=sl*R*.022;
#define F2(p) (tx(p,390000.,0)*.50+tx((p)*vec2(1.,1.5),120000.,0)*.30+tx(p,31000.,1)*.20)
  float f2=F2(v),c2=smoothstep(.44,.73,f2),z2=F2(v+so);
  float x=smoothstep(.04,.34,e),nu=mix(c1,c2,x),li=mix(clamp(.94+(f1-z1)*1.6*ras,.70,1.12),clamp(.93+(f2-z2)*1.7,.70,1.10),x),som=1.-mix(mix(.38,smoothstep(.62,.80,z1),ras)*.45,smoothstep(.44,.73,z2)*.45,x);
  vec3 sue=mix(gc*(uAmb+uSunC*.62*som),gc*(ti*1.12*som+no),smoothstep(0.,.35,e)),bl=mix(uClC*li,vec3(.92,.94,.97)*li*(ti+no*2.2),smoothstep(0.,.35,e));
  // la carretera, un hilo que se pierde con la altura
  float dx=abs(m.x-uRu),fr=t*R*uA.w/max(ct,.32)*.6,an=max(7.,fr*.75),rl=1.-smoothstep(an*.7,an*1.25,dx);
  sue=mix(sue,vec3(.66,.64,.60)*(ti+no*2.),rl*.85*(1.-smoothstep(.0,.16,e)));
  k=mix(sue,bl,nu*.95*uNv);
  // el aire: poco mirando derecho, mucho hacia el borde
  float ai=1.-exp(-mix(.55,.15,smoothstep(0.,.32,e))/max(ct,.035));vec3 az=mix(vec3(.95,.45,.20),mix(vec3(.34,.56,.98),vec3(.66,.83,1.),ai*ai),smoothstep(-.02,.30,nl))*smoothstep(-.16,.26,nl)+vec3(.012,.026,.07);
  k=mix(k,mix(hr,az,smoothstep(0.,.45,e)),ai);
  highp float tL=bola(d,uLu.xyz);if(tL>0.&&tL*uLu.w<t)k=mix(k,suelLuna(d,tL),smoothstep(0.,.5,e));
  highp float tS=bola(d,uSo.xyz);if(tS>0.&&tS*uSo.w<t)k=suelSol(d,tS);}
 o=vec4(k,tapa);}`;
  const PLANETA = segunModo(
      () => prog(VQ, planetaFS(false), 'icaro planeta'),
      () => prog(VQ, planetaFS(true), 'icaro planeta'),
    ),
    RUTA0 = { x: 0, va: false };
  MOTOR.pase('planeta', 302, v => {
    const y = v.eye[1],
      k = enEspacio(y);
    // la carretera que se ve desde arriba es la que estaba cerca al subir
    if (!v.vi) {
      if (k <= 0) RUTA0.va = false;
      else if (!RUTA0.va) [RUTA0.va, RUTA0.x] = [true, WR.x];
    }
    if (k <= 0) return;
    const { p, u } = PLANETA(),
      { a, R } = planeta(y);
    gl.useProgram(p);
    luz(u);
    vientos(u);
    gl.uniform3fv(u.uR, v.R);
    gl.uniform3fv(u.uU, v.U);
    gl.uniform3fv(u.uF, v.F);
    // dónde está cada cosa: si nadie lo dice, el sol y la luna siguen lejísimos, uno enfrente del otro
    const as = MUNDO.cuerpos?.();
    gl.uniform3fv(u.uSun, as ? as.sol : SUN);
    gl.uniform4fv(u.uSo, as ? as.uSol : [...SUN.map(v => v * 38), 1e3]);
    gl.uniform4fv(u.uLu, as ? as.uLuna : [...SUN.map(v => v * -29), 1e2]);
    gl.uniformMatrix3fv(u.uLm, false, as ? as.giroLuna : [1, 0, 0, 0, 1, 0, 0, 0, 1]);
    gl.uniform1f(u.uT, v.t % 1000);
    gl.uniform3fv(u.uFogC, HOR);
    gl.uniform3fv(u.uTop, TOP);
    gl.uniform3fv(u.uAmb, AMB);
    gl.uniform3fv(u.uSunC, SUNC);
    gl.uniform3fv(u.uClC, CLC);
    gl.uniform2f(u.uTan, v.ty * v.asp, v.ty);
    gl.uniform4f(u.uA, a, R, vacio(y), (2 * v.ty) / bh);
    gl.uniform2f(u.uPos, v.eye[0] + WR.x, v.eye[2] + WR.z);
    gl.uniform2f(u.uNu, CT * 3.6, CT * 1.4);
    gl.uniform1f(u.uRu, RUTA0.x);
    gl.uniform1f(u.uK, k);
    gl.uniform1f(u.uKc, cieloLejos(y));
    gl.uniform1f(u.uNv, v.vi !== undefined ? nubesLejos(y) : 1); // las pintadas en el planeta aparecen cuando se van las que tienen volumen
    // tapa lo que está lejos (el suelo), de a poco entre MUNDO.bola().cerca = [desde, hasta], y nada de lo que esté cerca. Para leer a cuánto
    // está cada punto hay que soltar un momento la profundidad del lienzo
    gl.uniform1i(u.uZf, 6);
    gl.uniform4f(u.uZn, v.n, v.f, ...(MUNDO.bola?.()?.cerca || [1200, 1201]));
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, SC.d, 0);
    gl.enable(gl.DEPTH_TEST);
  });

  // las estrellas: miles de puntos sueltos, parejos en todo el cielo y más juntos en la Vía Láctea
  const ESTRELLAS = prog(
      `#version 300 es
precision highp float;/*SIN_CURVA*/layout(location=0) in vec4 aE;layout(location=1) in vec4 aC;uniform mat4 uVP;uniform mat3 uGi;uniform vec3 uE,uSun,uMl;uniform vec2 uAs;uniform float uA,uZ,uK,uPx,uTi,uT;out vec4 vC;
void main(){vec3 d=aE.xyz;d=uGi*d;vec4 p=uVP*vec4(uE+d*900.,1.);float c=2.*uA+uA*uA,b=-d.y*(1.+uA),el=asin(d.y)+asin(sqrt(c)/(1.+uA)),s=dot(d,uSun);
 bool no=(b>0.&&b*b>c)||p.w<0.||s>uAs.x||dot(d,uMl)>uAs.y;gl_Position=no?vec4(2.,2.,2.,1.):vec4(p.xy,p.w*uZ,p.w);
 gl_PointSize=max(1.,aE.w*uPx);// desde el suelo titilan, más cuanto más bajas, y cerca del horizonte se las come el aire
 float ti=1.-uTi*(.12+.3*exp(-el*3.))*(.5+.5*sin(uTi*uT*(2.+aC.a*3.)+aE.x*911.+aE.z*613.));
 vC=vec4(aC.rgb*aC.a*uK*ti*smoothstep(.0,.14/(1.+uA*2.)+.4*uTi,el)*(1.-.75*smoothstep(.93,.999,s)),aE.w*uPx);}`,
      `#version 300 es
precision mediump float;in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vC.rgb*(vC.a<1.6?1.:exp(-r*r*3.2)*(1.-smoothstep(.8,1.,r))*1.25),0.);}`,
      'icaro estrellas',
    ),
    N_EST = MOBILE ? 3000 : 9000,
    EST_V = gl.createVertexArray();
  {
    // siempre las mismas, para que los dos vean el mismo cielo
    let q = 7;
    const az = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646,
      D = new Float32Array(N_EST * 8),
      VL = [0.4204, 0.5505, -0.7212];
    for (let i = 0; i < 20; i++) az();
    for (let i = 0; i < N_EST; i++) {
      let d;
      do {
        const y = az() * 2 - 1,
          a = az() * 2 * Math.PI,
          w = Math.sqrt(1 - y * y);
        d = [Math.cos(a) * w, y, Math.sin(a) * w];
      } while (az() > 0.42 + 0.58 * Math.exp(-(dot(d, VL) ** 2) * 14));
      // pocas brillantes y muchas apenas visibles
      const m = az() ** 6,
        t = az();
      D.set([...d, 1.15 + 3 * m, 1, 0.8 + 0.18 * t, 0.6 + 0.4 * t, 0.26 + 0.6 * az() ** 2 + 0.7 * m], i * 8);
      if (t > 0.5) D.set([1.2 - 0.45 * t, 1.05 - 0.2 * t, 1], i * 8 + 4);
    }
    gl.bindVertexArray(EST_V);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
    }
    gl.bindVertexArray(null);
  }
  MOTOR.pase('', 303, v => {
    // desde el suelo también se ven, de noche: no hay ciudades que las tapen. Más suaves que en el espacio, porque hay aire en el medio
    const arriba = paso01(0.05, 0.6, vacio(v.eye[1])),
      k = Math.max(arriba, NIGHT * NIGHT * 0.72);
    if (k <= 0) return;
    const { p, u } = ESTRELLAS;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    luz(u);
    gl.uniform1f(u.uTi, 1 - arriba);
    gl.uniform1f(u.uT, v.t % 1000);
    gl.uniform3fv(u.uE, v.eye);
    // ni adelante del sol, ni de la luna
    const as = MUNDO.cuerpos?.(),
      tapa = q => Math.sqrt(Math.max(0, 1 - 1 / Math.max(1.0001, q[0] ** 2 + q[1] ** 2 + q[2] ** 2)));
    gl.uniform3fv(u.uSun, as ? as.haciaSol : SUN);
    gl.uniform3fv(u.uMl, as ? as.haciaLuna : MOON);
    gl.uniform2f(u.uAs, as ? tapa(as.uSol) : 0.999, as ? tapa(as.uLuna) : 0.9992);
    gl.uniform1f(u.uA, planeta(v.eye[1]).a);
    gl.uniform1f(u.uZ, (v.f + v.n) / (v.f - v.n) - (2 * v.f * v.n) / ((v.f - v.n) * 1100));
    gl.uniform1f(u.uK, k);
    gl.uniform1f(u.uPx, Math.max(Math.min(0.8, bh / 300), bh / 420)); // en Liviano los puntos son grandes: más chicas
    gl.bindVertexArray(EST_V);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    // la transparencia que deja el cielo dice cuánto lo tapan las nubes
    gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, N_EST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  });

  // ---------- la reentrada: bajando a toda velocidad, el aire se prende fuego ----------
  const quema = q =>
    q.y < 1300 || q.vy > -60 || MUNDO.sinAire?.()
      ? 0
      : paso01(260, 620, Math.hypot(q.vx, q.vy, q.vz)) * paso01(1900, 2900, q.y) * paso01(10500, 7000, q.y);
  const FUEGO = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uO,uX,uY;uniform float uL;out vec2 vP;
void main(){vP=vec2(aP.x*1.9,aP.y>0.?aP.y*1.7:aP.y*(1.9+uL));gl_Position=uVP*vec4(uO+uX*vP.x+uY*vP.y,1.);}`,
    `#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uNb;uniform float uL,uT,uQ;out vec4 o;
void main(){float at=max(-vP.y,0.),es=1.+uL*.55,r=length(vec2(vP.x*1.45,vP.y>0.?vP.y*1.1:vP.y/es)),an=atan(vP.x,vP.y/es);
 float n=mix(textureLod(uNb,vec2(an*.31,r*.10-uT*.55),1.5).g,textureLod(uNb,vec2(vP.x*.10,vP.y*.045+uT*.75),1.5).g,min(uL,1.)),f=smoothstep(.30,.75,n);
 float arco=exp(-pow((r-1.)/(r<1.?.30:.13),2.))*(.42+.55*f),cola=smoothstep(.95,1.2,r)*exp(-(r-1.)*(3.-1.3*f))*f*.9,k=(arco+cola)*uQ*smoothstep(1.9+uL,.8+uL*.35,at)*smoothstep(1.85,1.35,r);
 k=floor(k*9.+.5)/9.;vec3 c=mix(vec3(.75,.12,.03),mix(vec3(1.,.46,.10),vec3(1.,.93,.70),smoothstep(.62,1.25,k)),smoothstep(.08,.6,k));o=vec4(c*k,k*.35);}`,
    'icaro fuego',
  );
  MOTOR.pase('', 306, v => {
    for (const j of JUG) {
      const q = j.P,
        k = (j === casa ? yo : j.paso === volarOtro) ? quema(q) : 0;
      if (k < 0.01 || (j.P === P && CAM.c < 0.75)) continue;
      const sp = Math.hypot(q.vx, q.vy, q.vz),
        d = [q.vx / sp, q.vy / sp, q.vz / sp],
        x = dot(d, v.R),
        y = dot(d, v.U),
        l = Math.hypot(x, y) || 1,
        // hacia dónde va, en la pantalla
        Y = v.R.map((r, i) => (r * x + v.U[i] * y) / l),
        X = v.R.map((r, i) => (r * y - v.U[i] * x) / l),
        { p, u } = FUEGO;
      gl.useProgram(p);
      gl.uniformMatrix4fv(u.uVP, false, v.VP);
      gl.uniform3f(u.uO, q.x + dx_(j) + d[0] * 0.25, q.y + 1.05 + d[1] * 0.25, q.z + dz_(j) + d[2] * 0.25);
      gl.uniform3fv(u.uX, X);
      gl.uniform3fv(u.uY, Y);
      gl.uniform1f(u.uL, l * 4);
      gl.uniform1f(u.uT, v.t % 100);
      gl.uniform1f(u.uQ, k);
      gl.uniform1i(u.uNb, 8);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(MARCA_V);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  });

  // ---------- el impacto: aterrizaje de superhéroe ----------
  // Llegando muy rápido no rueda: clava rodilla y puño, el piso se marca y sale una onda de aire
  const EPICO = 38, // m/s de caída para que pase
    AGUANTA = 0.85, // segundos clavado
    heroes = new Map(), // jugador -> { t, f, sale }
    ondas = [],
    MARCAS = [];
  const POSE_HEROE = {
    cadera: [58, 6, 0],
    pecho: [80, 14, 0],
    cabeza: [0, 0, 0],
    brazoD: [-8, 0, -7], // el puño contra el piso
    antebrazoD: [4, 0, 2],
    brazoI: [64, 0, 74], // el otro, abierto y hacia atrás
    antebrazoI: [84, 0, 52],
    piernaI: [-84, 0, 20], // pie apoyado adelante
    pantorrillaI: [6, 0, 5],
    piernaD: [24, 0, -10], // rodilla en el piso
    pantorrillaD: [97, 0, -4],
    pieI: [0, 0, 0],
    pieD: [55, 0, 0],
  };
  MOTOR.cuando('pose', (j, T) => {
    const h = heroes.get(j);
    if (!h) return;
    const k = h.sale === null ? Math.min(1, h.t / 0.05) : 1 - paso01(0, 0.55, h.t - h.sale),
      y = 0.43 - 0.07 * Math.exp(-h.t * 9) * Math.cos(h.t * 16) + 0.012 * Math.sin(h.t * 5);
    if (k <= 0) return;
    MOTOR.posar(T, POSE_HEROE, k);
    T[44] += (0 - T[44]) * k;
    T[45] += (y - T[45]) * k;
    T[46] += (0 - T[46]) * k;
  });
  MOTOR.cuando('cuadro', dt => {
    for (const [j, h] of heroes) {
      h.t += dt;
      if (h.sale === null && h.t > AGUANTA) h.sale = h.t;
      if (h.sale !== null && h.t - h.sale > 0.6) heroes.delete(j);
    }
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i],
        antes = o.t;
      o.t += dt;
      // el pasto se acuesta a medida que pasa la onda
      if (antes < 0.6) MOTOR.aplastar(o.x - WR0().x, o.z - WR0().z, 1 + radioOnda(o) * 0.62, 1);
      if (o.t > 2.4) ondas.splice(i, 1);
    }
    for (const m of MARCAS) m.t += dt;
    while (MARCAS.length && (MARCAS[0].t > 16 || MARCAS.length > 6)) MARCAS.shift();
  });
  MOTOR.cuando('saleJugador', j => heroes.delete(j));
  const WR0 = () => casa.WR,
    radioOnda = o => (9 + 15 * o.f) * (1 - Math.exp(-o.t * 3.6));

  // f: de 0 a 1, cuán fuerte cayó
  function impacto(j, f) {
    heroes.set(j, { t: 0, f, sale: null });
    const x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z,
      calle = Math.abs(j.P.x) < 7,
      lejos = Math.hypot(x - casa.P.x - WR0().x, z - casa.P.z - WR0().z),
      polvo = calle ? [150, 143, 132] : [158, 138, 104],
      tierra = calle ? [70, 68, 66] : [84, 62, 42],
      n = liviano() ? 0.45 : 1,
      tira = o => MOTOR.chispas({ x, z, y: 0.12, brilla: false, ...o, cuantas: Math.ceil(o.cuantas * n * (0.5 + 0.5 * f)) });
    ondas.push({ x, z, t: 0, f });
    MARCAS.push({ x, z, t: 0, f, n: Math.random() * 50, calle });
    // pedazos de piso para arriba, y polvo que sale corriendo pegado al suelo
    tira({
      cuantas: 34,
      color: tierra,
      vel: 9 + 5 * f,
      dir: [0, 1, 0],
      abre: 0.42,
      vida: 1.1,
      tam: 0.06,
      peso: 19,
      roce: 0.3,
      disperso: 0.7,
    });
    tira({
      cuantas: 14,
      color: tierra,
      vel: 6,
      dir: [0, 1, 0],
      abre: 0.5,
      vida: 1.2,
      tam: 0.1,
      peso: 17,
      roce: 0.3,
      disperso: 0.5,
    });
    if (!calle)
      tira({
        cuantas: 60,
        color: [92, 122, 52],
        color2: [138, 150, 80],
        vel: 9,
        abre: 0.55,
        vida: 1.8,
        tam: 0.06,
        peso: 4,
        roce: 1.7,
        disperso: 1.4,
      });
    for (let i = 0, m = Math.ceil(34 * n); i < m; i++) {
      const a = ((i + Math.random()) / m) * 6.2832;
      MOTOR.chispas({
        x: x + Math.sin(a) * 0.7,
        z: z + Math.cos(a) * 0.7,
        y: 0.12,
        cuantas: 3,
        color: polvo,
        vel: 13 + 9 * f,
        dir: [Math.sin(a), 0.12, Math.cos(a)],
        abre: 0.1,
        vida: 0.9,
        tam: 0.09,
        peso: 0.4,
        roce: 3.4,
        disperso: 0.3,
        brilla: false,
      });
    }
    golpe = Math.max(golpe, (1.15 + 0.6 * f) * clamp(1 - lejos / 45, 0, 1));
    if (j === casa) cam.fov = Math.min(cam.fov, 4) - 14 - 8 * f;
    estruendo(f * clamp(1 - lejos / 160, 0, 1) ** 1.5 + 0.35 * clamp(1 - lejos / 90, 0, 1) ** 2);
  }
  // clavado en el piso: patina si venía en diagonal, y la cámara baja a mirarlo
  function plantado(j, dt) {
    const h = heroes.get(casa),
      o = mandos(0, dt),
      v = Math.hypot(P.vx, P.vz),
      k = Math.exp(-dt * 4.5);
    P.vx *= k;
    P.vz *= k;
    P.x += P.vx * dt;
    P.z += P.vz * dt;
    P.y = P.vy = 0;
    P.g += -P.g * Math.min(1, dt * 14);
    P.jq = false;
    if (v > 4)
      MOTOR.chispas({
        x: P.x + WR.x,
        z: P.z + WR.z,
        y: 0.08,
        cuantas: 2,
        color: Math.abs(P.x) < 7 ? [150, 143, 132] : [120, 98, 66],
        dir: [-P.vx, v * 0.35, -P.vz],
        vel: 2.5,
        abre: 0.35,
        vida: 0.7,
        tam: 0.07,
        peso: 2,
        roce: 2,
        disperso: 0.5,
        brilla: false,
      });
    envolver();
    if (h && h.t < 0.6 && P.pitch < -0.24) P.pitch += (-0.24 - P.pitch) * suave(dt, 7);
    // primero mira el piso; después levanta la cara
    const cara = h ? paso01(0.3, 0.75, h.t) : 1;
    AC.hy += -AC.hy * suave(dt, 10);
    AC.hp += (-0.95 + 0.95 * cara - AC.hp) * suave(dt, 14);
    AC.hr = 0;
    AC.cy = AC.cp = AC.iw = AC.qb = 0;
    AC.k = 'heroe';
    AC.eb += (AC.ey - AC.eb) * suave(dt, 14);
    CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suave(dt, 9);
    // se levanta solo, o antes si ya querés caminar
    if (!h || h.sale !== null || (h.t > 0.5 && v < 3 && Math.hypot(o.f, o.s) > 0.2)) {
      if (h && h.sale === null) h.sale = h.t;
      casa.paso = undefined;
      P.vx = P.vz = 0;
      AC.rd = P.yaw;
      AC.fin = true;
      AC.hr = 0.22;
      contarEstado();
    }
  }
  // un golpe grave, el estallido de aire y piedritas cayendo
  function estruendo(f) {
    const vol = Math.min(1, f) * AJ.icaroVol;
    if (vol < 0.02) return;
    try {
      const C = MOTOR.audio(),
        t = C.currentTime + 0.005,
        sale = C.createDynamicsCompressor(),
        env = (g, ...p) => {
          g.gain.setValueAtTime(0.0001, t);
          for (const [s, v] of p) g.gain.exponentialRampToValueAtTime(Math.max(v * vol, 0.0001), t + s);
        };
      sale.connect(C.destination);
      for (const [a, b, d, v] of [
        [120, 30, 0.75, 1],
        [58, 24, 1.5, 0.6],
      ]) {
        const o = C.createOscillator(),
          g = C.createGain();
        o.frequency.setValueAtTime(a, t);
        o.frequency.exponentialRampToValueAtTime(b, t + d * 0.6);
        env(g, [0.008, v], [d, 0.0001]);
        o.connect(g).connect(sale);
        o.start(t);
        o.stop(t + d + 0.05);
      }
      const n = C.sampleRate * 2,
        b = C.createBuffer(1, n, C.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      for (const [tipo, a, z, dur, ...p] of [
        ['lowpass', 2600, 90, 0.9, [0.006, 0.9], [0.12, 0.35], [0.9, 0.0001]],
        ['bandpass', 300, 1500, 1.1, [0.1, 0.02], [0.24, 0.3], [1.1, 0.0001]],
        ['highpass', 2500, 5000, 1.5, [0.25, 0.015], [0.5, 0.03], [1.5, 0.0001]],
      ]) {
        const s = C.createBufferSource(),
          q = C.createBiquadFilter(),
          g = C.createGain();
        s.buffer = b;
        q.type = tipo;
        q.frequency.setValueAtTime(a, t);
        q.frequency.exponentialRampToValueAtTime(z, t + dur * 0.7);
        env(g, ...p);
        s.connect(q).connect(g).connect(sale);
        s.start(t);
        s.stop(t + dur + 0.05);
      }
      setTimeout(() => sale.disconnect(), 2500);
    } catch (_) {}
  }
  // la marca en el piso: hundido y rajaduras, en píxeles grandes. Oscurece lo que haya, así toma la luz sola
  const MARCA = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uM;out vec2 vP;void main(){vP=aP*uM.w;gl_Position=uVP*vec4(uM.x+vP.x,.022,uM.z+vP.y,1.);}`,
      `#version 300 es
precision highp float;in vec2 vP;uniform vec4 uK;out vec4 o;
float h(float n){return fract(sin(n*91.345+uK.x)*47453.5453);}
void main(){vec2 p=(floor(vP*16.)+.5)/16.;float r=length(p),a=atan(p.y,p.x),g=0.,S=uK.y;
 for(int i=0;i<11;i++){float f=float(i),b=(f+h(f)*.8)*.5712-3.1416,l=S*(.45+.55*h(f+20.)),w=b+(h(f*7.+floor(r*3.))-.5)*.30/(.5+r)+(h(f+floor(r*1.4)+50.)-.5)*.35,q=abs(mod(a-w+3.1416,6.2832)-3.1416)*r;
  g=max(g,step(q,.075*(1.-r/l)+.012)*step(r,l)*step(.18,r));}
 for(int i=0;i<3;i++){float f=float(i),k=floor((a+3.1416)*1.75+f*.4),R=S*(.17+.17*f)+(h(k+f*13.)-.5)*.35;g=max(g,step(abs(r-R),.034)*step(.42,h(k*3.+f)));}
 float hoyo=(1.-smoothstep(S*.12,S*.62,r+(h(floor(p.x*4.)*3.1+floor(p.y*4.)*7.7)-.5)*.25))*uK.w;
 o=vec4(vec3(1.)-(vec3(.78,.80,.82)*g+mix(vec3(.40),vec3(.22,.44,.50),step(.8,uK.w))*hoyo*(1.-g))*uK.z,1.);}`,
      'icaro marca',
    ),
    MARCA_V = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2);
  MOTOR.pase('', 235, v => {
    if (!MARCAS.length) return;
    const { p, u } = MARCA;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(-2, -4);
    gl.bindVertexArray(MARCA_V);
    for (const m of MARCAS) {
      const s = 2.6 + 2.6 * m.f;
      gl.uniform4f(u.uM, m.x - WR.x, 0, m.z - WR.z, s);
      // se abre de golpe y se va borrando
      gl.uniform4f(u.uK, m.n, s * Math.min(1, 0.3 + m.t * 9), 1 - paso01(10, 16, m.t), m.calle ? 0.6 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(0, 0);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  });
  // la onda: una burbuja de aire que dobla lo que se ve detrás, y polvo corriendo por el piso
  const ONDA = prog(
    VQ,
    `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD;uniform vec3 uR,uU,uF,uEye,uO,uPo;uniform vec2 uTan,uNF;uniform vec4 uQ;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec2 q=vU*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;
 float z=textureLod(uD,vU,0.).r,L=z>=1.?1e5:uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl,R=uQ.x,k=uQ.y;vec3 oc=uO-uEye;
 vec2 de=vec2(0.);float luz=0.;
 float tc=dot(oc,d);vec3 m=d*tc-oc;float b=length(m),e=length(oc),w=.5+R*.10; // el borde de la burbuja
 if(tc>0.&&e>R*.8){float g=exp(-pow((b-R+w*.5)/w,2.))*step(0.,uEye.y+d.y*tc);de+=vec2(dot(m,uR),dot(m,uU))/max(b,.01)*g*.055;luz+=g*.10;}
 float cr=exp(-pow((e-R)/3.,2.));de-=q*cr*.045*dot(q,q); // cuando te pasa por encima
 vec3 p=uEye+d*L,s=p-uO;float D=length(s.xz),ra=.7+R*.05,ani=exp(-pow((D-R)/ra,2.))*exp(-max(p.y,0.)*.9)*step(L,9e4); // por el piso
 de+=vec2(dot(vec3(s.x,0.,s.z),uR),dot(vec3(s.x,0.,s.z),uF)*.6)/max(D,.1)*ani*.03;
 vec2 bo=min((1.-abs(q))*6.,1.);de*=k*mix(1.,bo.x*bo.y,step(0.,dot(de,q)));vec3 c=textureLod(uC,clamp(vU+de*vec2(uTan.y/uTan.x,1.),.001,.999),0.).rgb;c+=c*luz*k*2.;
 // polvo: bajo, en anillo, y una nube en el centro que queda un momento
 float t0=max(-uEye.y/min(d.y,-1e-4),0.),tt=min(L,t0),t1=max((2.2-uEye.y)/(abs(d.y)<1e-4?-1e-4:d.y),0.);if(uEye.y<2.2)t1=0.;float P=0.;
 float fin=min(L,uEye.y>2.2?max(t0,t1):60.);
 for(int i=0;i<9;i++){float t=mix(t1,min(fin,t1+40.),(float(i)+h(gl_FragCoord.xy+uQ.z*61.))/9.);if(t>=L||(d.y>=0.&&uEye.y>2.2))break;vec3 a=uEye+d*t-uO;float l=length(a.xz),n=vn(a.xz*1.1+vec2(uQ.w*9.,a.y*2.-uQ.z*1.5));
  float bajo=exp(-max(a.y,0.)*1.15);P+=bajo*(exp(-pow((l-R*.86)/(1.+R*.10),2.))*uQ.y*1.5*smoothstep(.2,.8,n)+exp(-l*l/(2.+uQ.z*6.))*max(0.,1.-uQ.z/2.2)*1.6*smoothstep(.15,.8,n));}
 P=1.-exp(-P*.55);o=vec4(mix(c,uPo,P*.9),1.);}`,
    'icaro onda',
  );
  let ON = null;
  MOTOR.pase('', 415, v => {
    if (!ondas.length) return;
    let o = null,
      m = 1e9;
    for (const q of ondas) {
      const e = Math.hypot(q.x - WR.x - v.eye[0], v.eye[1], q.z - WR.z - v.eye[2]) + q.t * 20;
      if (e < m) [o, m] = [q, e];
    }
    if (m > 260) return;
    if (!ON || ON.w !== bw || ON.h !== bh) {
      borrarLienzo(ON);
      ON = target(17, bw, bh, gl.RGBA8, gl.RGBA, gl.LINEAR);
    }
    gl.activeTexture(gl.TEXTURE17);
    gl.bindTexture(gl.TEXTURE_2D, ON.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ON.f);
    gl.viewport(0, 0, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(VAO_PANTALLA);
    const { p, u } = ONDA;
    gl.useProgram(p);
    gl.uniform1i(u.uC, v.imagen);
    gl.uniform1i(u.uD, 6);
    gl.uniform3fv(u.uR, v.R);
    gl.uniform3fv(u.uU, v.U);
    gl.uniform3fv(u.uF, v.F);
    gl.uniform3fv(u.uEye, v.eye);
    gl.uniform3f(u.uO, o.x - WR.x, 0, o.z - WR.z);
    gl.uniform2f(u.uTan, v.ty * v.asp, v.ty);
    gl.uniform2f(u.uNF, v.n, v.f);
    gl.uniform4f(u.uQ, radioOnda(o), (0.55 + 0.45 * o.f) * (1 - paso01(0.25, 1.1, o.t)), o.t, o.f + (o.x % 7));
    gl.uniform3fv(
      u.uPo,
      AMB.map((a, i) => Math.min(0.95, (a + SUNC[i] * 0.55) * [0.74, 0.66, 0.53][i])),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    v.imagen = 17;
  });

  // ---------- la cámara ----------
  // lv: velocidad que la cámara ya alcanzó. Lo que le falta es cuánto se queda atrás
  const cam = { lv: [0, 0, 0], fov: 0, al: 0, lejos: 0, mov: [0, 0, 0], tx: 0, ty: 0, t: 0 };
  let golpe = 0;
  const ruido = (t, n) => Math.sin(t * 31.7 + n * 5) * 0.5 + Math.sin(t * 53.3 + n * 11) * 0.3 + Math.sin(t * 17.1 + n * 3) * 0.4;
  MOTOR.cuando('cuadro', dt => {
    const q = casa.P,
      v = yo ? [q.vx, q.vy, q.vz] : [0, 0, 0],
      sp = Math.hypot(...v),
      r = clamp((sp - 8) / (RAPIDO - 8), 0, 1),
      A = AJ.icaroCam;
    cam.t += dt;
    golpe = Math.max(0, golpe - dt * 1.9);
    const k = suave(dt, yo ? 2.4 : 5);
    cam.lv = cam.lv.map((a, i) => a + (v[i] - a) * k);
    const m = cam.lv.map((a, i) => (a - v[i]) * 0.075),
      l = Math.hypot(...m),
      tope = 2.6 - 1.9 * paso01(1900, 3000, q.y);
    if (l > tope) for (let i = 0; i < 3; i++) m[i] *= tope / l;
    cam.mov = cam.mov.map((a, i) => a + (m[i] - a) * suave(dt, 12));
    cam.fov += (r ** 0.8 * 25 + (yo ? yo.turbo * (1 - r) * 9 : 0) - cam.fov) * suave(dt, 3.5);
    cam.lejos += (r * 0.5 - cam.lejos) * suave(dt, 2.5);
    // se inclina al doblar y al ir de costado
    const co = v[0] * Math.cos(q.yaw) + v[2] * Math.sin(q.yaw);
    cam.al += ((yo && !yo.cae ? clamp(yo.giro * (0.07 + r * 0.2) + (co / LENTO) * 0.05, -0.5, 0.5) : 0) - cam.al) * suave(dt, 4);
    // tiembla: muy poco y recién a mucha velocidad, más si va rozando. Los golpes, fuerte y corto
    const cerca = yo && q.y < 8 ? 1 - q.y / 8 : 0,
      te =
        Math.max(0, r - 0.55) * 0.011 * (1 + cerca * 1.3) * (1 - vacio(q.y)) +
        (yo ? quema(q) * 0.011 : 0) +
        golpe * golpe * 0.045;
    cam.tx = ruido(cam.t, 1) * te * A;
    cam.ty = ruido(cam.t, 2) * te * A;
    sonar(sp, r, cerca);
  });
  MOTOR.vista(c => {
    if (c.j !== casa) return;
    const A = AJ.icaroCam,
      dentro = clamp(c.lejos, 0, 1); // en primera persona casi no se atrasa
    c.fondo = enEspacio(c.j.P.y - 20) >= 1 ? 6000 : 1500 * agrandar(c.j.P.y) + c.j.P.y * 2;
    c.fov += cam.fov * A;
    c.alabeo += cam.al * A;
    c.yaw += cam.tx;
    c.pitch = clamp(c.pitch + cam.ty, -1.5, 1.5);
    c.lejos += cam.lejos * A * dentro;
    if (Math.abs(cam.mov[0]) + Math.abs(cam.mov[1]) + Math.abs(cam.mov[2]) > 1e-4)
      c.mover = cam.mov.map((v, i) => (c.mover ? c.mover[i] : 0) + v * A * (0.12 + 0.88 * dentro));
  });

  // ---------- rayitas de aire ----------
  const AIRE = prog(
    `#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uE,uV;uniform float uK;out float vA;
float h(float n){return fract(sin(n*91.345+7.1)*47453.5453);}
void main(){float i=float(gl_InstanceID);vec3 B=vec3(32.,24.,32.),p=mod(vec3(h(i),h(i+.31),h(i+.67))*B-uE,B)-B*.5;
 float d=length(p),s=float(gl_VertexID&1);vec3 w=uE+p-uV*s*(.018+.02*h(i+.9));
 vA=uK*smoothstep(1.5,4.,d)*smoothstep(15.,8.,d)*(1.-s)*(.4+.6*h(i+.5));gl_Position=w.y<.05?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`,
    `#version 300 es
precision highp float;in float vA;uniform vec3 uC;out vec4 o;void main(){o=vec4(uC,vA);}`,
  );
  const AV = gl.createVertexArray();
  MOTOR.pase('', 305, v => {
    const q = JUG[0].P,
      sp = Math.hypot(q.vx, q.vy, q.vz);
    if (!yo || v.vi || sp < 26 || vacio(q.y) > 0.98) return;
    const fu = quema(q);
    const { p, u } = AIRE;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform3fv(u.uE, v.eye);
    gl.uniform3f(u.uV, ...[q.vx, q.vy, q.vz].map(c => c * Math.min(1, 170 / sp)));
    gl.uniform1f(u.uK, clamp((sp - 26) / 40, 0, 1) * 0.8 * (1 - vacio(q.y)));
    gl.uniform3f(u.uC, ...HOR.map((c, i) => Math.min(1, c * 0.6 + 0.4 * (1 - NIGHT * 0.7)) * (1 - fu) + [1, 0.62, 0.25][i] * fu));
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    gl.bindVertexArray(AV);
    gl.drawArraysInstanced(gl.LINES, 0, 2, 130);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  });

  // ---------- el sonido del viento ----------
  let S = null;
  function prenderViento() {
    try {
      if (!S) {
        const C = new (window.AudioContext || window.webkitAudioContext)(),
          n = C.sampleRate * 3,
          b = C.createBuffer(1, n, C.sampleRate),
          d = b.getChannelData(0);
        let a = 0;
        for (let i = 0; i < n; i++) {
          a = a * 0.96 + (Math.random() * 2 - 1) * 0.04;
          d[i] = a * 6;
        }
        // que no se note dónde empieza de nuevo
        for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[n - 4000 + i] * (1 - i / 4000);
        const s = C.createBufferSource(),
          f = C.createBiquadFilter(),
          g = C.createGain();
        s.buffer = b;
        s.loop = true;
        s.loopEnd = (n - 4000) / C.sampleRate;
        f.type = 'bandpass';
        f.Q.value = 0.5;
        g.gain.value = 0;
        s.connect(f).connect(g).connect(C.destination);
        s.start();
        S = { C, f, g };
      }
      if (S.C.state === 'suspended') S.C.resume();
    } catch (_) {
      S = null;
    }
  }
  function sonar(sp, r, cerca) {
    if (!S || S.C.state !== 'running') return;
    const t = S.C.currentTime,
      raf = 0.85 + 0.15 * Math.sin(cam.t * 2.3) * Math.sin(cam.t * 1.1),
      v = yo
        ? (0.05 + Math.min(1, sp / RAPIDO) ** 1.4 * 0.8 + cerca * r * 0.25) * raf * (1 - vacio(casa.P.y)) +
          quema(casa.P) * 0.5 * raf
        : 0; // en el espacio, silencio
    S.g.gain.setTargetAtTime(v * AJ.icaroVol, t, 0.12);
    S.f.frequency.setTargetAtTime(180 + r * 900 + cerca * r * 500 - quema(casa.P) * 650, t, 0.15);
    if (!yo && S.g.gain.value < 0.001) S.C.suspend();
  }

  // ---------- botones ----------
  const siSePuede = t => () => (sePuede() ? t : '');
  MOTOR.ayuda(41, siSePuede('Doble Espacio (o X): volar y soltarte'), siSePuede('Dos toques al botón de saltar: volar y soltarte'));
  MOTOR.ayuda(
    42,
    siSePuede('Volando: Shift a fondo, Espacio sube, C baja'),
    siSePuede('Volando: vas hacia donde mirás, palanca al borde a fondo'),
  );
  const bVolar = MOTOR.boton({ id: 'bIcaro', texto: 'Volar', orden: 76, tocar: () => alternar() });
  let bAla = null;
  if (MOTOR.tiene('tactil')) {
    MOTOR.estilo(
      '#bt #bala{bottom:calc(32px + 144px*var(--tam,1) + env(safe-area-inset-bottom));right:calc(6px + env(safe-area-inset-right))}body.zurdo #bt #bala{right:auto;left:calc(6px + env(safe-area-inset-left))}body.ajustando #bala{visibility:hidden}',
    );
    bAla = botonAndando(
      'bala',
      [
        '...........',
        '.......####',
        '....#######',
        '..#######..',
        '.######....',
        '.#########.',
        '.######....',
        '.#######...',
        '.####......',
        '.##........',
        '...........',
      ],
      'Volar',
      () => alternar(),
    );
  }
  let como = null;
  MOTOR.cuando('cuadro', () => {
    const v = !!yo && !yo.cae;
    if (v === como) return;
    como = v;
    bVolar.textContent = v ? 'Soltarte' : 'Volar';
    if (bAla) bAla.setAttribute('aria-pressed', String(v));
  });

  // ---------- permitir o no el vuelo ----------
  function revisarVuelo() {
    const v = sePuede();
    bVolar.hidden = !v;
    if (bAla) bAla.hidden = !v;
    // al que estaba en el aire no se lo corta: se suelta y cae como siempre
    if (!v && yo && !yo.cae) {
      con(JUG[0]);
      soltarse();
      aviso(invitado() ? 'Quien creó la partida apagó el vuelo: ¡a caer!' : 'Vuelo apagado: ¡a caer!');
    }
    for (const p of ['aj', 'p2', 'cot']) if (PANELES[p] && PANELES[p].abierto) MOTOR.pintar(p);
  }
  MOTOR.cuando('ajuste', id => {
    if (id !== 'vuelo') return;
    if (NET.on && NET.host) enviar(['vuelo', AJ.vuelo ? 1 : 0]);
    revisarVuelo();
  });
  MOTOR.mensaje('vuelo', (m, de) => {
    if (de !== 0 || NET.host || vueloSala === !!m[1]) return;
    vueloSala = !!m[1];
    if (vueloSala) aviso('Quien creó la partida prendió el vuelo');
    revisarVuelo();
  });
  MOTOR.cuando('bienvenida', mandarle => mandarle(['vuelo', AJ.vuelo ? 1 : 0]));
  MOTOR.cuando('red', () => {
    if (!NET.on) vueloSala = true;
    revisarVuelo();
  });
  MOTOR.cuando(
    'listo',
    () => {
      // en Ajustes: a los invitados se les muestra cómo está, sin poder cambiarlo
      const e = $('a_vuelo');
      if (e)
        MOTOR.seccion('aj', 11, '<p id="vuq" hidden>El vuelo lo decide quien creó la partida.</p>', () => {
          e.disabled = invitado();
          e.checked = sePuede();
          $('vuq').hidden = !invitado();
        });
      // y mientras hay una partida, también a mano en Multijugador
      if (PANELES.p2) {
        const s = MOTOR.seccion(
          'p2',
          61,
          '<label class="ck" id="vup"><span>Se puede volar</span><input type="checkbox" id="vur"></label>',
          () => {
            $('vup').hidden = !NET.on && !NET.cod;
            $('vur').disabled = invitado();
            $('vur').checked = sePuede();
          },
        );
        s.querySelector('input').addEventListener('change', x => {
          x.target.blur();
          MOTOR.cambiar('vuelo', x.target.checked);
        });
      }
      revisarVuelo();
    },
    92,
  );

  // para los mods: ICARO.volando, ICARO.sePuede y ICARO.permitir(sí o no), por ejemplo para una carrera
  window.ICARO = {
    get volando() {
      return !!yo;
    },
    get sePuede() {
      return sePuede();
    },
    permitir: v => !invitado() && MOTOR.cambiar('vuelo', !!v),
  };
})();
