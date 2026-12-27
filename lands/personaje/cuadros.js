// CUADROS: animación por pasos. Los personajes cambian de pose pocas veces por segundo, como dibujos animados a mano, mientras el mundo, la
// cámara y los controles siguen fluidos. Es aparte de "Cuadros por segundo", que es de todo el juego.
// Da: window.CUADROS = { porSegundo(j), numero(j), sugerir(fn), poner(j, n), subido(j, si) }.
// Se elige en Ajustes. En Automático van fluidos, salvo que un mod pida otra cosa con sugerir().
MOTOR.pieza('cuadros', ['cuerpo', 'vrm-cuerpo', 'sostener', 'jugadores', 'pnj', 'ajustes']);

(() => {
  const OPCIONES = [null, 0, 12, 8, 6]; // null: automático. 0: fluido
  MOTOR.ajuste({
    id: 'cuadrosPJ',
    orden: 43,
    texto: 'Cuadros de los personajes',
    tipo: 'opciones',
    opciones: ['Automático', 'Fluido', '12', '8', '6'],
    original: 0,
  });

  const PEDIDOS = [], // lo que piden los mods: { fn, pieza }
    PROPIOS = new WeakMap(); // el que tiene su propio ritmo, elegido por un mod
  let reloj = 0;
  MOTOR.cuando('cuadro', dt => (reloj += dt), 1);
  const limpio = n => (Number.isFinite(n) && n > 0 ? clamp(n, 1, 60) : 0);
  // cuántas poses por segundo le tocan a uno. 0: fluido. Manda lo que se eligió en Ajustes; después, lo de ese personaje, y después los mods
  const FIJOS = new WeakSet(); // el que va arriba de algo que se mueve suave: a saltos, lo atravesaría
  function porSegundo(j) {
    if (j && FIJOS.has(j)) return 0;
    const n = OPCIONES[AJ.cuadrosPJ];
    if (n !== null) return n;
    if (j && PROPIOS.has(j)) return PROPIOS.get(j);
    for (const p of PEDIDOS) {
      const q = MOTOR.tiene(p.pieza) ? limpio(p.fn(j)) : 0;
      if (q) return q;
    }
    return 0;
  }
  window.CUADROS = {
    porSegundo,
    // qué número de dibujo se está viendo de j (sirve para que un mod cambie algo junto con la pose), o null si va fluido
    numero: j => (QUIETOS.has(j) ? QUIETOS.get(j).n : null),
    // un mod pide un ritmo para cuando está en Automático: fn(j) => cuántos por segundo, o 0 si le da igual
    sugerir: fn => void PEDIDOS.push({ fn, pieza: MOTOR.actual }),
    // siempre fluido mientras va arriba de algo (un vehículo), diga lo que diga Ajustes
    subido: (j, si) => void (si ? FIJOS.add(j) : FIJOS.delete(j)),
    // el ritmo de uno solo. 0: siempre fluido. null: como todos
    poner: (j, n) => void (n === null || n === undefined ? PROPIOS.delete(j) : PROPIOS.set(j, limpio(n))),
  };

  // ---------- quiénes, y dónde ----------
  const QUIETOS = new WeakMap(); // el dibujo que se está viendo de cada uno
  // el que tiene algo en la mano, y uno mismo en primera persona, se mueven normal: si no, tiembla lo que se agarra
  const suelto = j => j.AC.lk > 0.01 || (JUG.includes(j) && j.CAM.fp);
  // Dónde va parado. A los que maneja alguien acá los sigue la cámara, así que se deslizan suave; los demás avanzan de a saltos con cada
  // dibujo y no patinan. Los que van rápido (auto, vuelo) también van suaves. n: cuántos por segundo, solo al cambiar de dibujo
  const lugar = (j, e, n) => {
    const x = j.P.x + j.WR.x,
      y = j.P.y + j.P.g,
      z = j.P.z + j.WR.z;
    if (n) {
      e.salta = !!e.l && !JUG.includes(j) && Math.hypot(x - e.l[0], y - e.l[1], z - e.l[2]) * n < 6;
      e.l = [x, y, z];
    }
    return e.salta ? [e.l[0] - j.WR.x, e.l[1], e.l[2] - j.WR.z] : [j.P.x, y, j.P.z];
  };

  // ---------- el apuro ----------
  // Para que no parezca que el juego responde tarde: con cada orden nueva (arrancar, frenar, saltar, pegar, empezar a girar…) no se espera
  // el turno. Por un instante sale un dibujo apenas hay algo distinto para mostrar, y después sigue al ritmo de siempre
  const APURO = 0.2, // segundos que dura
    ENTRE = 1 / 16; // lo mínimo entre dos dibujos apurados
  // cuánto le movieron los brazos otros mods (un golpe, cubrirse) por encima de la caminata
  let brazos = 0;
  MOTOR.cuando(
    'pose',
    (j, T) => {
      let m = 1;
      for (let k = 12; k < 28; k += 4) {
        let d = 0;
        for (let i = 0; i < 4; i++) d += T[k + i] * j.AC.pose[k + i];
        m = Math.min(m, Math.abs(d));
      }
      brazos = 2 * Math.acos(m);
    },
    99,
  );
  function ordenNueva(j, e) {
    const { P: p, AC: a } = j,
      o = [a.k, a.emo || '', !!a.cro, a.roll > 0, p.jn || 0, p.y > 0].join(),
      va = a.ts > 0.1,
      hacia = va ? wrap(a.td - p.yaw) : 0;
    let si =
      o !== e.o ||
      Math.abs(a.ts - e.ts) > 0.5 ||
      (va && e.va && Math.abs(wrap(hacia - e.hacia)) > 0.5) ||
      Math.abs(brazos - e.br) > 0.3;
    // el giro sigue siendo a saltos: solo se apura el primero, cuando venía quieto
    if (Math.abs(wrap(p.yaw - e.yaw)) > 0.004) {
      if (reloj - e.gira > 0.25) e.yaw0 = e.yaw;
      e.gira = reloj;
    }
    if (e.yaw0 !== null && Math.abs(wrap(p.yaw - e.yaw0)) > 0.2) {
      si = true;
      e.yaw0 = null;
    }
    Object.assign(e, { o, ts: a.ts, va, hacia, yaw: p.yaw });
    if (si) e.br = brazos;
    return si;
  }
  // lo que más se movió una articulación desde el dibujo que se está viendo, en metros
  const seMovio = (B, e, l) => {
    let m = 0;
    for (let q = 0; q < 13; q++)
      m = Math.max(m, Math.hypot(...[0, 1, 2].map(i => B[q * 12 + i * 4 + 3] - l[i] - e.B[q * 12 + i * 4 + 3])));
    return m;
  };

  // ---------- la pose, quieta entre dibujo y dibujo ----------
  MOTOR.reemplazar('huesos', antes => j => {
    brazos = 0;
    antes(j);
    const n = suelto(j) ? 0 : porSegundo(j);
    if (!n || !TODOS().includes(j)) return void QUIETOS.delete(j);
    const B = j.BN,
      ya = [j.P.x, j.P.y + j.P.g, j.P.z],
      cada = 1 / n;
    let e = QUIETOS.get(j),
      toca = !e;
    if (!e) {
      e = { B: new Float32Array(156), n: 0, u: -9, t: reloj, apuro: -9, br: 0, ts: 0, yaw: j.P.yaw, yaw0: null, gira: -9 };
      QUIETOS.set(j, e);
      ordenNueva(j, e);
    } else {
      if (JUG.includes(j) && ordenNueva(j, e)) {
        if (reloj - e.apuro > APURO) e.u = -9; // el primero sale ya, sin esperar nada
        e.apuro = reloj;
      }
      const paso = reloj - e.t;
      if (paso >= cada - 1e-4) {
        toca = true;
        e.t = paso < cada * 2 ? e.t + cada : reloj;
      } else if (reloj - e.apuro < APURO && reloj - e.u >= ENTRE && seMovio(B, e, ya) > 0.035) {
        toca = true;
        e.t = reloj;
      }
    }
    if (toca) {
      lugar(j, e, n);
      e.n++;
      e.u = reloj;
      e.B.set(B);
      for (let i = 0; i < 39; i++) e.B[i * 4 + 3] -= ya[i % 3];
      return;
    }
    const l = lugar(j, e);
    B.set(e.B);
    for (let i = 0; i < 39; i++) B[i * 4 + 3] += l[i % 3];
  });
  MOTOR.reemplazar('posarVRM', antes => (j, C, dt) => {
    const e = QUIETOS.get(j);
    if (!e) return antes(j, C, dt);
    e.dt = (e.dt || 0) + dt;
    if (e.C === C && e.nV === e.n) {
      const l = lugar(j, e);
      for (let i = 0; i < C.X.length; i++) C.X[i] = e.X[i] + l[i % 3];
      return subirHuesos(C);
    }
    antes(j, C, Math.min(e.dt, 0.13));
    e.dt = 0;
    e.C = C;
    e.nV = e.n;
    const l = [j.P.x, j.P.y + j.P.g, j.P.z];
    if (!e.X || e.X.length !== C.X.length) e.X = new Float32Array(C.X.length);
    for (let i = 0; i < C.X.length; i++) e.X[i] = C.X[i] - l[i % 3];
  });
})();
