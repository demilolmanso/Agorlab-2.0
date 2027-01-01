// ==================== la vida ====================
// (1/1/2027, pedida por Demián con los gusanos.) "Me parece bien que podamos ver la vida": un reloj en la muñeca izquierda con cinco rayas, y una
// barrita fina que aparece cuando te pegan y después se va. Se recupera sola. "Al morir siempre aparecerías en el último lugar donde dormiste una
// siesta o una noche, perdiendo todo el progreso hasta ese punto."
// Es de todo el juego: el que quiera lastimar llama a VIDA.pegar. Por ahora, solo los gusanos
{
  const TOPE = 5,
    ESPERA = 9, // segundos sin que te peguen hasta que empieza a volver
    CADA = 7, // y cada cuánto vuelve una raya
    DE = new Map(); // la de los demás
  let v = TOPE,
    inv = 0,
    calma = 0,
    empuje = 0,
    dir = [0, 0],
    fuerza = 0,
    muerto = 0,
    tiembla = 0,
    rojo = 0,
    verT = 0,
    mira = 0,
    miraK = 0,
    late = 0;
  const BARRA = MOTOR.html('<div id="vida" role="meter" aria-label="Vida" aria-valuemin="0" aria-valuemax="5"><i></i></div>'),
    ROJO = MOTOR.html('<div id="vidaR" aria-hidden="true"></div>');
  MOTOR.estilo(`#vida{position:fixed;left:50%;bottom:calc(58px + env(safe-area-inset-bottom));width:150px;height:5px;margin-left:-75px;border-radius:3px;background:#0008;box-shadow:0 0 0 1px #0006;overflow:hidden;opacity:0;transition:opacity .35s;pointer-events:none;z-index:3}#vida.ve{opacity:1}#vida i{display:block;height:100%;background:#f3efe6;transform-origin:0 50%;transition:transform .2s}#vida.poca i{background:#ff5f4a}
#vidaR{position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at center,#0000 45%,#a3160cb0 115%)}`);
  const pintar = () => {
    BARRA.firstChild.style.transform = `scaleX(${v / TOPE})`;
    BARRA.setAttribute('aria-valuenow', v);
    BARRA.classList.toggle('poca', v <= 2);
  };
  const contar = () => NET.on && enviar(['progresion-vida', v]);
  // dx, dz: para dónde te tira. Da true si te dio: rodando no te agarran
  function pegar(n, dx = 0, dz = 0, fuerte = false, quien = '') {
    if (muerto || inv > 0 || casa.AC.roll > 0 || !JUGANDO || (window.NAVE?.conmigo?.() ?? null)) return false;
    v = Math.max(0, v - n);
    inv = 1.3;
    calma = 0;
    verT = 4;
    rojo = 1;
    tiembla = Math.max(tiembla, 0.9);
    const l = Math.hypot(dx, dz) || 1;
    dir = [dx / l, dz / l];
    empuje = fuerte ? 0.34 : 0.24;
    MOTOR.ruido('cuerpo', 1.5, { ritmo: 0.75 });
    MOTOR.ruido('hueso', 0.7, { ritmo: 0.8 });
    MOTOR.ruido('tela', 1, { ritmo: 0.7 });
    if (navigator.vibrate) try { navigator.vibrate([40, 30, 90]); } catch (_) {}
    pintar();
    contar();
    if (!v) morir(quien);
    return true;
  }
  function morir(quien) {
    muerto = 1;
    empuje = 0;
    oscuro(1);
    aviso(quien || 'Te desmayaste', 3500);
    setTimeout(despertarse, 2600);
  }
  // vuelve a donde durmió por última vez, con todo como estaba en ese momento: es lo guardado, así que se abre de nuevo
  function despertarse() {
    const deViaje = window.UNIVERSO?.ver().foto && visita();
    if (ACTUAL?.modo === 'progresion' && !PRESTADO && (!NET.on || deViaje)) {
      try {
        sessionStorage.setItem(PRE + 'partida-entra', '1'); // 40-inicio: entra derecho, sin pasar por el menú
        sessionStorage.setItem(PRE + 'sigue', ACTUAL.id);
      } catch (_) {}
      trabado = true;
      // el código del mundo que se visitaba: si queda, al abrir se vuelve a entrar ahí
      history.replaceState(null, '', location.pathname + location.search);
      return location.reload();
    }
    // en lo de otro, o con gente en lo de uno: lo que hicieron los demás no se borra
    v = TOPE;
    muerto = 0;
    inv = 3;
    rojo = 0;
    pintar();
    contar();
    const m = progresion() ? camaDe(DIA.cama) : camaBase();
    if (!progresion() && !visita() && volverLibre());
    else if (m) pararEn(m);
    else if (!visita()) Object.assign(P, { x: ANCLA[0] + 6 - WR.x, z: ANCLA[1] - WR.z, y: 0, vx: 0, vy: 0, vz: 0 });
    oscuro(0);
  }
  // recién abierta después de morir: sigue sola
  MOTOR.cuando(
    'listo',
    () => {
      let id = null;
      try {
        id = sessionStorage.getItem(PRE + 'sigue');
        sessionStorage.removeItem(PRE + 'sigue');
      } catch (_) {}
      if (id && id === ACTUAL?.id) setTimeout(() => aviso('Despertaste donde dormiste por última vez', 4500), 1200);
    },
    140,
  );
  MOTOR.mensaje('progresion-vida', (m, de) => {
    const j = porId(de);
    if (j && Number.isInteger(m[1])) DE.set(j, clamp(m[1], 0, TOPE));
  });
  MOTOR.cuando('bienvenida', mandarle => v < TOPE && mandarle(['progresion-vida', v]));
  MOTOR.cuando('saleJugador', j => DE.delete(j));
  MOTOR.cuando(
    'paso',
    dt => {
      if (muerto) {
        P.vx = P.vz = 0;
        return;
      }
      if (empuje <= 0) return;
      empuje -= dt;
      // contra una pared o una roca, se queda
      const x = P.x + dir[0] * 11 * dt,
        z = P.z + dir[1] * 11 * dt,
        y = P.y + (P.g || 0);
      if (!C.solido(x + WR.x, y + 0.6, z + WR.z)) [P.x, P.z] = [x, z];
    },
    24.5,
  );
  // ---------- el reloj ----------
  const caraR = (n, titila) =>
      malla('relojV' + n + (titila ? 't' : ''), () => {
        const l = [],
          caja = (c, t, col, brilla) => {
            const b = cajaB(c, t, Math.min(...t) * 0.2, col);
            for (let i = 0; i < b.colores.length; i++) l.push([[0, 1, 2].map(k => b.puntos.slice(i * 9 + k * 3, i * 9 + k * 3 + 3)), brilla ? col.slice(0, 7) + '80' : b.colores[i]]);
          };
        // mira para arriba (y). La correa rodea la muñeca
        caja([0, 0, 0], [0.074, 0.02, 0.058], '#3b3f45');
        caja([0, 0.011, 0], [0.062, 0.004, 0.046], '#0d1216');
        for (const s of [-1, 1]) caja([0, -0.032, s * 0.036], [0.036, 0.07, 0.01], '#5a4332');
        caja([0, -0.066, 0], [0.036, 0.01, 0.07], '#4c3829');
        for (let i = 0; i < TOPE; i++) caja([-0.0232 + i * 0.0116, 0.0135, 0], [0.0082, 0.003, 0.034], i < n ? (n <= 2 ? '#ff5f4a' : n < TOPE ? '#ffc24d' : '#7be38c') : '#222a2f', i < n && !titila);
        return mallaCaras(l);
      }),
    RELOJES_V = new Map(),
    relojDe = j => {
      let c = RELOJES_V.get(j);
      if (!c) RELOJES_V.set(j, (c = MOTOR.cosa({ malla: caraR(TOPE), sombra: false })));
      return c;
    },
    poner_ = (c, p, ex, ey, ez, s) => Object.assign(c, { x: p[0], y: p[1], z: p[2], escala: s, visible: true, giro: Math.atan2(ez[0], ez[2]), cabeceo: -Math.asin(clamp(ez[1], -1, 1)), vuelco: Math.atan2(ex[1], ey[1]) });
  // en el brazo, para todos. Mirándolo, el brazo sube adelante de la cara
  const MUÑECA = new Map();
  const antes_ = agarrar;
  agarrar = (Q, J) => {
    antes_(Q, J);
    const j = JUG.find(j => j.P === P);
    if (!j) return;
    if (j === casa && miraK > 0.01) {
      const X = [-Math.cos(AC.by), 0, -Math.sin(AC.by)],
        Z = [Math.sin(AC.by), 0, -Math.cos(AC.by)],
        W = J[3].map((q, i) => q - X[i] * 0.22 + [0, -0.06, 0][i] + Z[i] * 0.36),
        [a, b] = doblarBrazo(J[3], W, [X[0] * 0.6, -0.7, X[2] * 0.6], X),
        mez = (p, q) => {
          const g = p.reduce((s, v, i) => s + v * q[i], 0) < 0 ? -1 : 1,
            r = p.map((v, i) => v * (1 - miraK) + q[i] * g * miraK),
            l = Math.hypot(...r);
          return r.map(v => v / l);
        };
      ((Q[3] = mez(Q[3], a)), (Q[4] = mez(Q[4], b)));
    }
    const co = J[3].map((q, i) => q + qrot(Q[3], 0, -4 * PXL, 0)[i]),
      f = norm(qrot(Q[4], 0, -1, 0)),
      w = co.map((q, i) => q + f[i] * 4.6 * PXL),
      // la tapa, para afuera del brazo
      up0 = qrot(Q[4], 1, 0, 0),
      z = norm(cruz(f, up0)),
      up = cruz(z, f);
    MUÑECA.set(j, { p: w.map((q, i) => q + up[i] * 2.05 * PXL + [WR.x, 0, WR.z][i]), ex: f, ey: up, ez: cruz(f, up), t: performance.now() });
  };
  MOTOR.tecla('KeyN', e => (MOTOR.menuAbierto?.() || C.ocupado ? undefined : void (mira = e?.repeat ? mira : 1.8)));
  MOTOR.ayuda(136, 'N: mirar el reloj de la muñeca, que dice cuánta vida tenés');
  if (MOTOR.tiene('tactil') && MOTOR.accion) MOTOR.accion({ lugar: 4, orden: 60, nombre: 'Reloj', icono: ['...#####...', '...#####...', '..#######..', '.##.....##.', '.#...#...#.', '.#...###.#.', '.#.......#.', '.##.....##.', '..#######..', '...#####...', '...#####...'], puede: () => v < TOPE && !casa.paso, baja: () => (mira = 2.2) });
  MOTOR.cuando(
    'cuadro',
    dt => {
      inv = Math.max(0, inv - dt);
      // con poca vida, el corazón
      if (v <= 2 && !muerto && JUGANDO && (late -= dt) <= 0) {
        late = v <= 1 ? 0.75 : 1.05;
        MOTOR.ruido('sordo', 0.8, { ritmo: 0.5, callado: 1 });
        setTimeout(() => MOTOR.ruido('sordo', 0.55, { ritmo: 0.45, callado: 1 }), 190);
      }
      rojo = Math.max(muerto ? 1 : v <= 1 ? 0.35 + 0.12 * Math.sin(performance.now() / 260) : 0, rojo - dt * 1.3);
      tiembla = Math.max(0, tiembla - dt * 1.7);
      verT -= dt;
      mira = Math.max(0, mira - dt);
      miraK += ((mira > 0 && !casa.paso ? 1 : 0) - miraK) * (1 - Math.exp(-dt * 11));
      if (miraK < 0.005) miraK = 0;
      if (!muerto && v < TOPE && (calma += dt) > ESPERA) {
        calma -= CADA;
        v++;
        pintar();
        contar();
      }
      BARRA.classList.toggle('ve', verT > 0 || !!muerto);
      const o = rojo.toFixed(2);
      if (ROJO.style.opacity !== o) ROJO.style.opacity = o;
      for (const [j, c] of RELOJES_V) if (!JUG.includes(j)) (c.quitar(), RELOJES_V.delete(j), MUÑECA.delete(j));
      const e = MOTOR.ojo;
      for (const j of JUG) {
        const m = MUÑECA.get(j),
          n = j === casa ? v : (DE.get(j) ?? TOPE),
          cara = j === casa && CAM.fp && CAM.c < 0.3;
        if (!m && !cara) continue;
        const c = relojDe(j);
        c.malla = caraR(n, n <= 1 && performance.now() % 700 < 260);
        if (cara && e) {
          // en primera persona, delante de los ojos mientras se lo mira
          c.visible = miraK > 0.02;
          if (!c.visible) continue;
          const k = miraK,
            en = (r, u, f) => [0, 1, 2].map(i => e.eye[i] + [WR.x, 0, WR.z][i] + e.R[i] * r + e.U[i] * u + e.F[i] * f),
            ey = norm([0, 1, 2].map(i => -e.F[i] * 0.86 + e.U[i] * 0.5)),
            ex = Array.from(e.R),
            ez = cruz(ex, ey);
          poner_(c, en(-0.045, -0.385 + 0.25 * k, 0.36), ex, ey, ez, 1);
        } else if (m && performance.now() - m.t < 400) poner_(c, m.p, m.ex, m.ey, m.ez, 1.5);
        else c.visible = false;
      }
    },
    62.5,
  );
  // en primera persona, el brazo izquierdo cruzado adelante, con el reloj en la muñeca
  MOTOR.pase('', 205.1, v => {
    if (v.vi || miraK < 0.02 || !(CAM.fp && CAM.c < 0.3) || casa.paso) return;
    con(casa);
    const en = (a, b, c) => [0, 1, 2].map(i => v.eye[i] + v.R[i] * a + v.U[i] * b + v.F[i] * c),
      baja = -0.25 * (1 - miraK),
      M = new Float32Array(156);
    M.set([1, 0, 0, 0, 0, 1, 0, -50, 0, 0, 1, 0]);
    brazosEnMano(v, { malla: malla('relojNada', () => mallaCaras([])) }, M, [en(0.5, -2, 0), en(0.23, -0.15 + baja, 0.45)], [en(0.6, -2, 0), en(-0.45, -0.36 + baja, 0.36)], [[0, -50, 0], [0, -50, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  });
  MOTOR.vista(c => {
    if (c.j !== casa || tiembla <= 0) return;
    const t = performance.now() / 1000,
      k = tiembla * tiembla;
    c.alabeo += 0.035 * k * Math.sin(t * 47);
    c.pitch += 0.022 * k * Math.sin(t * 39 + 1);
  });
  window.VIDA = {
    get v() { return v; },
    tope: TOPE,
    pegar,
    temblar: k => (tiembla = Math.max(tiembla, k)),
    get muerto() { return !!muerto; },
    mirar: () => (mira = 3),
  };
  pintar();
}
