// ==================== cómo suena el mundo ====================
// (29/12/2026, pedido por él: "darle sonidos a todo en el juego", y que sean realistas.) Todo son grabaciones: mundo/ruidos.js.
// Acá va lo que no tiene dueño: los pasos según lo que se pisa, saltar y caer, las ramas al pasar, los pájaros, los grillos, el viento, las máquinas,
// el celular, la plata, y un ruidito de mano para lo que se usa con la E y no tiene uno propio
{
  // ---------- si uno está adentro de algo, lo de afuera llega tapado ----------
  let adT = 0;
  const mirarAdentro = () => {
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z,
      y = (casa.P.g || 0) + casa.P.y,
      A = MOTOR.adentro;
    let k = 0,
      que = '';
    if (AGUA.ojoAbajo) [k, que] = [0.93, 'agua'];
    else if (/pilotear|acompaña/.test(casa.paso?.name || '')) [k, que] = [0.55, 'auto'];
    else if (C.algo()) {
      if (C.cuarto(x, z, y)) [k, que] = [0.8, 'casa'];
      else for (let h = 2; h < 7 && !k; h += 0.4) if (C.solido(x, y + h, z)) [k, que] = [0.35, 'casa'];
    }
    // de a poco, como al cruzar una puerta
    A.k += (k - A.k) * 0.45;
    if (que || A.k < 0.05) A.que = que;
  };
  // ---------- qué se pisa ----------
  const DURO = { parquet: 'pasoMadera', espiga: 'pasoMadera', deck: 'pasoMadera', alfombrado: 'pasoPiso', tierra: 'pasoTierra', cesped: 'pasoPasto', laja: 'pasoPiedra', hormigon: 'pasoPiedra', ladrillopiso: 'pasoPiedra' };
  function pisada(j) {
    const x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z,
      y = (j.P.g || 0) + j.P.y,
      a = AGUA.aguaEn ? AGUA.aguaEn(x, z, y + 0.6) : null;
    if (enL(x) && MUNDO_P) return 'pasoLuna';
    for (const B of BARCOS.values()) if (Math.hypot(B.x - x, B.z - z) < 6.5 && y > AGUA.nivel + 0.25 && y < AGUA.nivel + 4) return 'pasoMadera';
    // en el agua, las salpicaduras las pone la playa
    if (a !== null && a - y > 0.03) return null;
    for (const N of window.NAVE?.todas?.() || []) if (Math.hypot(N.x - x, N.z - z) < 2.8 && y > N.y + 0.9) return 'pasoChapa';
    if (C.algo()) {
      const f = C.pisoEn?.(x, z, y);
      if (f) return DURO[f] || 'pasoPiso';
      // un techo, una escalera, un muelle
      if (y > AGUA.piso(x, z) + 0.25 && y > 0.1) return 'pasoMadera';
    }
    if (!MUNDO_P && Math.abs(x) < 7) return 'pasoPiedra';
    if (AGUA.nieve?.(x, z)) return 'pasoNieve';
    if (AGUA.costa(x, z) > 2 - AGUA.anchoEn(x, z)) return 'pasoArena';
    if (MUNDO_P) {
      const gx = AGUA.relieve(x + 0.7, z) - AGUA.relieve(x - 0.7, z),
        gz = AGUA.relieve(x, z + 0.7) - AGUA.relieve(x, z - 0.7);
      if (Math.hypot(gx, gz) / 1.4 > 0.8) return 'pasoPiedra';
      if (bosqueEn(x, z) > 0.35) return 'pasoHojas';
    }
    return 'pasoPasto';
  }
  const CAE = { pasoPasto: 'caePasto', pasoHojas: 'caeHojas', pasoTierra: 'caeTierra', pasoArena: 'caeTierra', pasoNieve: 'caePasto', pasoLuna: 'pasoLuna' };
  // cada pie: el que venía por el aire y pasa a ser el de abajo es el que acaba de apoyar
  const PIES = new WeakMap();
  function pasos(dt) {
    for (const j of TODOS()) {
      const q = PIES.get(j) || PIES.set(j, { lado: 0, aire: 0, vy: 0, roll: false, t: 0 }).get(j),
        mio = j === casa,
        p = j.P,
        donde_ = mio ? {} : { x: p.x + j.WR.x, z: p.z + j.WR.z, y: (p.g || 0) + p.y, alcance: 32 };
      q.t += dt;
      if (AGUA.nada(j) || DUERMEN.has(j) || (mio && window.ICARO?.volando) || (!mio && Math.hypot(donde_.x - casa.P.x - casa.WR.x, donde_.z - casa.P.z - casa.WR.z) > 34)) {
        q.aire = q.vy = 0;
        continue;
      }
      const v = Math.hypot(p.vx || 0, p.vz || 0),
        arriba = p.y > 0.04,
        rueda = j.AC.roll > 0;
      // el impulso, y la caída: más fuerte de más alto
      if (arriba) {
        if (!q.aire && (p.vy || 0) > 1.5) MOTOR.ruido('salto', 0.55, donde_);
        q.aire += dt;
        q.vy = Math.min(q.vy, p.vy || 0);
        continue;
      }
      if (q.aire) {
        const f = clamp(-q.vy / 8, 0, 1.4),
          s = q.aire > 0.12 && f > 0.15 && !(j.paso && mio) && pisada(j);
        if (s) (MOTOR.ruido(CAE[s] || 'caeDuro', 0.35 + 0.8 * f, donde_), CAE[s] || MOTOR.ruido(s, 0.6, donde_));
        q.aire = q.vy = 0;
        q.t = 0;
      }
      if (rueda && !q.roll) (MOTOR.ruido('tela', 0.7, donde_), MOTOR.ruido('cuerpo', 0.5, { ...donde_, cuando: 0.18 }), MOTOR.ruido('arrastre', 0.5, { ...donde_, cuando: 0.3 }));
      q.roll = rueda;
      if (rueda || v < 0.35 || (mio && j.paso)) continue;
      const B = j.BN,
        alto = i => B[(11 + i) * 12 + 4] * (i ? -2 : 2) * PXL + B[(11 + i) * 12 + 7],
        d = alto(0) - alto(1),
        lado = d > 0.022 ? 1 : d < -0.022 ? -1 : q.lado;
      if (lado === q.lado) continue;
      const antes = q.lado;
      q.lado = lado;
      if (!antes || q.t < 0.13) continue;
      q.t = 0;
      const s = pisada(j);
      if (!s) continue;
      const f = clamp(v / 7, 0, 1);
      MOTOR.ruido(s, (0.3 + 0.55 * f) * (j.AC.cro ? 0.35 : 1), { ...donde_, ritmo: 0.95 + 0.12 * f, callado: true });
    }
  }
  // ---------- las matas que uno abre al pasar ----------
  let mataT = 0;
  function rozar(dt) {
    if ((mataT -= dt) > 0 || casa.paso || !MUNDO_P || casa.P.y > 0.5) return;
    const v = Math.hypot(casa.P.vx || 0, casa.P.vz || 0);
    if (v < 0.7) return;
    mataT = 0.12;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z;
    for (const q of matasCerca(x, z, 1.1))
      if (Math.hypot(q[1] - x, q[2] - z) < Math.min(0.9, MATAS_R[q[0]] * q[3]) + 0.1) {
        mataT = 0.42 - 0.02 * v;
        return MOTOR.ruido('mata', 0.35 + 0.06 * v, { callado: true });
      }
  }
  // ---------- la naturaleza ----------
  const N_ = Object.fromEntries(['pajaros', 'grillos', 'ranas', 'gaviotas', 'arboles', 'viento'].map(n => [n, MOTOR.bucle(n, { amb: true })]));
  let natT = 0,
    buhoT = 20,
    reloj = 0;
  // racha: sube y baja despacio, nunca igual
  const racha = (t, s) => 0.5 + 0.5 * Math.sin(t * 0.11 + s) * Math.sin(t * 0.047 + s * 2.3);
  function naturaleza(dt) {
    reloj += dt;
    if ((natT += dt) < 0.25) return;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z,
      y = (casa.P.g || 0) + casa.P.y,
      o = { suave: 0.8 },
      luna = MUNDO_P && enL(x),
      // en la luna no hay aire, y arriba de todo tampoco
      aire = luna ? 0 : clamp(1 - (y - 900) / 1500, 0, 1),
      suelo = MUNDO_P ? AGUA.relieve(x, z) : 0,
      cerca = clamp(1 - (y - suelo - 6) / 60, 0, 1) * aire,
      bo = MUNDO_P ? bosqueEn(x, z) : 0,
      nieve = AGUA.nieve?.(x, z) ? 1 : 0,
      costa = AGUA.costa(x, z),
      tierra = clamp((-costa - 25) / 60, 0, 1),
      llueve = window.CLIMA?.lluvia || 0,
      to = window.CLIMA?.tormenta || 0,
      h = HOUR,
      dia = 1 - NIGHT,
      canta = dia * (h < 10 ? 1 : h < 16.5 ? 0.55 : 0.85) * (1 - llueve) * (1 - 0.8 * to) * (1 - nieve);
    N_.pajaros.poner(cerca * tierra * canta * (0.12 + 0.3 * bo) * (0.6 + 0.4 * racha(reloj, 1)), o);
    N_.gaviotas.poner(cerca * dia * (1 - llueve) * clamp(1 - Math.abs(costa + 15) / 90, 0, 1) * 0.3 * clamp(racha(reloj, 4) * 2 - 0.6, 0, 1), o);
    N_.grillos.poner(cerca * tierra * NIGHT * (1 - llueve) * (1 - nieve) * (0.36 - 0.12 * bo), o);
    N_.ranas.poner(cerca * tierra * NIGHT * (1 - nieve) * clamp(1 - suelo / 12, 0, 1) * bo * 0.14 * racha(reloj, 7), o);
    N_.arboles.poner(cerca * bo * (0.16 + 0.3 * to + 0.22 * racha(reloj, 2)), o);
    const alto = clamp((y - 35) / 160, 0, 1);
    N_.viento.poner(aire * (window.ICARO?.volando || casa.paso?.name === 'pilotear' ? 0 : 0.05 + 0.4 * alto + 0.35 * to + 0.12 * nieve) * (0.55 + 0.6 * racha(reloj, 3)) * (1 - 0.5 * bo), { ...o, lp: 900 + 5000 * alto + 3000 * to });
    // un búho, cada tanto, desde algún lado del bosque
    if ((buhoT -= natT) < 0) {
      buhoT = 28 + Math.random() * 70;
      const a = Math.random() * 6.283;
      if (NIGHT > 0.7 && bo > 0.3 && !nieve && llueve < 0.3) MOTOR.ruido('buho', 0.9, { x: x + Math.cos(a) * 32, z: z + Math.sin(a) * 32, alcance: 90, amb: true });
    }
    natT = 0;
  }
  // ---------- las máquinas ----------
  const ZUMBA_H = MOTOR.bucle('heladera'),
    ASPAS = MOTOR.bucle('aspas');
  let maqT = 0;
  function maquinas(dt) {
    if ((maqT += dt) < 0.3) return;
    maqT = 0;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z;
    let H_ = null,
      M_2 = null;
    for (const m of C.muebles()) {
      const d = Math.hypot(m.x - x, m.z - z);
      if (d < 7 && /heladera|freezer/.test(m.mueble) && (!FRIOS[m.mueble] || !progresion() || m.estado === 1) && !(H_ && H_.d < d)) H_ = { d, m };
      if (d < 26 && /^electrical:molino/.test(m.mueble) && !(M_2 && M_2.d < d)) M_2 = { d, m };
    }
    if (H_) ZUMBA_H.poner(0.2, { x: H_.m.x, z: H_.m.z, y: H_.m.y + 0.6, alcance: 7 });
    if (M_2) ASPAS.poner(0.4, { x: M_2.m.x, z: M_2.m.z, alcance: 26, ritmo: 0.7 + 0.5 * (window.CLIMA?.tormenta || 0) });
  }
  // ---------- el celular, los botones y la plata ----------
  addEventListener(
    'click',
    e => {
      const b = e.target?.closest?.('button, [role=button], summary');
      if (b && !b.disabled && !b.closest('#bt')) MOTOR.ruido('boton', 0.4, { callado: true });
    },
    true,
  );
  let menuAntes = false,
    credAntes = null,
    credT = 0;
  function pantallas(dt) {
    const m = !!MOTOR.menuAbierto?.();
    if (m !== menuAntes) ((menuAntes = m), JUGANDO && MOTOR.ruido(m ? 'celular' : 'celularNo', 0.6));
    if ((credT += dt) < 0.15) return;
    credT = 0;
    const c = JUGANDO && progresion() ? CUENTA.cred : null;
    if (c !== null && credAntes !== null && c !== credAntes) MOTOR.ruido(c > credAntes ? 'cobro' : 'compra', c > credAntes ? 0.6 : 0.8);
    credAntes = c;
  }
  // lo que se usa y no dijo nada: por lo menos la mano
  const usar = () => {
    const b = document.getElementById('coUsa');
    const t = performance.now();
    if (b && !b.hidden && JUGANDO) setTimeout(() => MOTOR.sono() < t && MOTOR.ruido('mano', 0.7), 160);
  };
  addEventListener('keydown', e => e.code === 'KeyE' && !e.repeat && usar(), true);
  document.getElementById('busa')?.addEventListener('pointerdown', usar, true);

  MOTOR.cuando(
    'cuadro',
    dt => {
      if (!JUGANDO) return void (credAntes = null);
      if ((adT += dt) > 0.2) ((adT = 0), mirarAdentro());
      pasos(dt);
      rozar(dt);
      naturaleza(dt);
      maquinas(dt);
      pantallas(dt);
    },
    60,
  );
  window.AMBIENTE = { pisada: () => pisada(casa) };
}
