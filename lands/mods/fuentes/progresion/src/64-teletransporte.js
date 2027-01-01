// ==================== los teletransportadores ====================
// (1/1/2027, pedido de Demián después de volar dos veces hasta Domus Vermium: "falta la teletransportación entre cosas", "es un viaje larguísimo".)
// Se compran en la Tienda y se ponen donde uno quiera: en la base, en la luna, en Domus. Parado arriba de uno se elige a cuál ir. Van todos los de
// este mundo, los haya puesto quien los haya puesto; a lo de otro jugador se sigue yendo volando.
{
  const ID = 'progresion:telepuerto',
    R = 1.05,
    CELESTE = '#57c8f2',
    // un prisma de n lados, entre dos alturas
    prisma = (n, r0, r1, y0, y1, costado, tapa) => {
      const puntos = [],
        colores = [],
        p = (r, y, i) => [Math.cos((i / n) * 6.2831853) * r, y, Math.sin((i / n) * 6.2831853) * r];
      for (let i = 0; i < n; i++) {
        puntos.push(...p(r0, y0, i), ...p(r1, y1, i), ...p(r1, y1, i + 1), ...p(r0, y0, i), ...p(r1, y1, i + 1), ...p(r0, y0, i + 1), 0, y1, 0, ...p(r1, y1, i + 1), ...p(r1, y1, i));
        colores.push(costado, costado, tapa);
      }
      return { puntos, colores };
    },
    // blanco y celeste, como lo demás del Gremio
    BASE = pegar(
      prisma(16, R, R - 0.03, 0, 0.1, '#c9d0d4', '#eef1f0'),
      prisma(16, 0.86, 0.84, 0.1, 0.125, '#3a4249', '#2b333a'),
      prisma(16, 0.5, 0.48, 0.125, 0.135, CELESTE, '#1b2a35'),
      ...[0, 1, 2].flatMap(i => {
        const a = i * 2.0943951 + 0.5236,
          x = Math.cos(a) * 0.93,
          z = Math.sin(a) * 0.93;
        return [cajaB([x, 0.3, z], [0.15, 0.44, 0.15], 0.03, '#eef1f0'), cajaB([x, 0.56, z], [0.11, 0.09, 0.11], 0.025, CELESTE)];
      }),
    );
  mueble({ id: 'telepuerto', nombre: 'Teletransportador', pasa: true, modelo: BASE, pelado: 1.3, caja: [-R, R, 0, 0.14, -R, R] });
  PRECIOS[ID] = 4000;
  QUE_HACE[ID] = 'Parate arriba y elegí a cuál de los otros ir: llegás en el momento, aunque esté en otro planeta. Hacen falta al menos dos. También carga el revólver, y los gusanos no se le acercan. ';
  const todos = () => C.muebles().filter(m => m.mueble === ID),
    cerca = (x, z, r) => todos().some(m => Math.hypot(m.x - x, m.z - z) < r);
  let lista = [],
    listaT = 9,
    viajando = false;
  // cómo se llama cada uno: por lo que tiene cerca, y si no, por el planeta
  const nombreT = m => {
      const c = CUERPOS[cuX(m.x)].n,
        w = (window.WAYPOINTS?.lista() || []).map(p => [Math.hypot(p.x - m.x, p.z - m.z), p]).filter(q => q[0] < 120).sort((a, b) => a[0] - b[0])[0];
      if (w) return w[1].n + ', ' + c;
      const l = todos().filter(q => cuX(q.x) === cuX(m.x)).sort((a, b) => (a.clave < b.clave ? -1 : 1));
      return c + (l.length > 1 ? ' ' + (l.findIndex(q => q.clave === m.clave) + 1) : '');
    },
    abajo = () => {
      if (casa.paso || (casa.P.y || 0) > 0.5) return null;
      const x = casa.P.x + casa.WR.x,
        z = casa.P.z + casa.WR.z;
      return lista.find(m => Math.hypot(m.x - x, m.z - z) < 1.1 && Math.abs(m.y - (casa.P.g || 0)) < 1.2) || null;
    };
  const LUZ_T = MOTOR.html('<div id="telepL" aria-hidden="true"></div>');
  MOTOR.estilo('#telepL{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,#fff 0%,#c9f1ff 45%,#57c8f2 100%);transition:opacity .28s}#telepD{display:flex;flex-direction:column;gap:8px}#telepD button{display:flex;justify-content:space-between;align-items:center;gap:14px;min-height:52px;padding:0 16px;text-align:left;font-size:16px}#telepD button span{opacity:.75;font-size:14px}');
  MOTOR.panel('telep', { titulo: 'Teletransportador', orden: 95, icono: ['...........', '....###....', '...#...#...', '...#...#...', '....###....', '.....#.....', '...#####...', '.....#.....', '..#######..', '.#########.', '...........'] });
  // no es una app del celular: se abre solo parado arriba de uno
  EN_CEL.push('telep');
  SE_VE.telep = () => !!PANELES.telep.abierto;
  MOTOR.seccion('telep', 10, '<div id="telepD"></div>', () => {
    const D = $('telepD'),
      aca_ = abajo();
    D.replaceChildren();
    if (!aca_) return void D.append(nodo('p', '', 'Parate arriba de un teletransportador.'));
    const l = todos().filter(m => m.clave !== aca_.clave).map(m => [lejosM({ x: m.x, z: m.z }), m]).sort((a, b) => a[0] - b[0]);
    if (!l.length) return void D.append(nodo('p', '', 'Este es el único. Poné otro en el lugar al que quieras volver, y se encuentran solos.'));
    D.append(nodo('p', '', '¿A cuál vas?'));
    for (const [d, m] of l) {
      const b = nodo('button', 'b', '', () => ir(m.clave));
      b.type = 'button';
      b.append(nodo('b', '', nombreT(m)), nodo('span', '', distM(d)));
      D.append(b);
    }
  });
  function ir(k) {
    const m = todos().find(q => q.clave === k);
    if (!m || viajando || !abajo()) return;
    viajando = true;
    MOTOR.menu(true);
    PANELES.telep.cerrar();
    LUZ_T.style.opacity = 1;
    MOTOR.ruido('chispa', 1.4, { ritmo: 0.5 });
    MOTOR.ruido('trueno', 0.5, { ritmo: 1.5 });
    enviar(['progresion-telep', num(casa.P.x + casa.WR.x), num(casa.P.z + casa.WR.z), num(m.x), num(m.z)]);
    setTimeout(() => {
      // de cualquier lado a cualquier lado: el origen se corre de a múltiplos, como al volar
      Object.assign(casa.WR, { x: Math.round(m.x / 4096) * 4096, z: Math.round(m.z / 4096) * 4096 });
      Object.assign(casa.P, { x: m.x - casa.WR.x, z: m.z - casa.WR.z, y: 0, vx: 0, vy: 0, vz: 0 });
      C.apoyar(Math.max(m.y, AGUA.piso(m.x, m.z)));
      casa.AC.fin = true;
      listaT = 9;
      setHour(HOUR);
    }, 330);
    // el lugar nuevo se dibuja atrás de la luz
    setTimeout(() => {
      LUZ_T.style.opacity = 0;
      viajando = false;
      MOTOR.ruido('chispa', 1.2, { ritmo: 0.7 });
      destello(m.x, m.z);
    }, 1100);
  }
  const destello = (x, z) => {
    const y = AGUA.piso(x, z) + 0.2;
    MOTOR.chispas({ x, y, z, cuantas: 46, disperso: 0.7, color: [150, 226, 255], color2: [60, 150, 255], vel: 3.4, dir: [0, 1, 0], abre: 0.25, vida: 0.9, tam: 0.05, peso: -1 });
  };
  MOTOR.mensaje('progresion-telep', m => {
    if (!m.slice(1, 5).every(Number.isFinite)) return;
    for (const [x, z] of [[m[1], m[2]], [m[3], m[4]]]) {
      const d = Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z);
      if (d < 80) (destello(x, z), MOTOR.ruido('chispa', 1.2, { ritmo: 0.6, x, z, alcance: 50 }));
    }
  });
  C.blancos.push(() => {
    const m = !C.ocupado && !viajando && abajo();
    return m ? { t: 1.9, margen: 0.3, texto: 'Teletransportarse', nombre: '', hacer: () => PANELES.telep.abrir() } : null;
  });
  // los aros de luz que suben, cuando hay a dónde ir
  const aro = () => malla('telepAro', () => {
      const l = [],
        p = (r, y, i) => [Math.cos((i / 20) * 6.2831853) * r, y, Math.sin((i / 20) * 6.2831853) * r];
      for (let i = 0; i < 20; i++) for (const q of [[p(0.72, 0, i), p(0.78, 0, i), p(0.78, 0, i + 1)], [p(0.72, 0, i), p(0.78, 0, i + 1), p(0.72, 0, i + 1)]]) (l.push([q, CELESTE + '80']), l.push([[q[0], q[2], q[1]], CELESTE + '80']));
      return mallaCaras(l);
    }),
    AROS = [];
  let T_ = 0;
  MOTOR.cuando('cuadro', dt => {
    T_ += dt;
    if ((listaT += dt) > 0.5) {
      listaT = 0;
      lista = todos();
    }
    if (PANELES.telep.abierto && !abajo()) PANELES.telep.cerrar();
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z,
      ver = lista.length > 1 ? lista.filter(m => Math.hypot(m.x - x, m.z - z) < 60).slice(0, 4) : [];
    for (let i = 0; i < Math.max(AROS.length, ver.length * 3); i++) {
      const c = (AROS[i] ||= MOTOR.cosa({ malla: aro(), sombra: false })),
        m = ver[Math.floor(i / 3)];
      c.visible = !!m;
      if (!m) continue;
      const k = (T_ * 0.35 + (i % 3) / 3) % 1;
      Object.assign(c, { x: m.x, y: m.y + 0.16 + 1.5 * k, z: m.z, escala: Math.max(0.02, 1.1 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.08))) });
    }
  });
  window.TELEP = { todos, cerca, ir, nombre: nombreT };
}
