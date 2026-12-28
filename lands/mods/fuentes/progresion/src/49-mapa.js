
// ==================== el mapa, en el celular ====================
// El planeta entero, visto de arriba: el norte siempre arriba. Se arrastra, se acerca, y tocando se marca un waypoint.
// En progresión lo que nadie recorrió está tapado por la niebla. Lo visto se guarda por casilleros de 80 m, los mismos con los que se pintó
const MAPA = { lon: 0, lat: 0, mpp: 6, sigue: true, toca: null, sucio: true, visto: null, cambio: false },
  LADO_PX = 3, // cada puntito del dibujo, en pantalla
  VE_M = 5; // cuántos casilleros a la redonda se descubren caminando
MOTOR.panel('mapa', {
  titulo: 'Mapa',
  orden: 2,
  icono: ['....###....', '...#####...', '..##...##..', '..##...##..', '..##...##..', '...#####...', '....###....', '.#...#...#.', '##.......##', '###########', '...........'],
  alAbrir() {
    MAPA.sigue = MAPA.sucio = true;
    MAPA.toca = null;
  },
});
MOTOR.estilo(
  '#mpC{position:relative;flex:1;min-height:150px;margin:0 -16px;touch-action:none;cursor:grab;overflow:hidden;background:#10202e}#mpC:active{cursor:grabbing}#mpC canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#mpC .z{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}#mpC .z button{width:38px;height:38px;padding:0;font:700 20px/1 system-ui,sans-serif}#mpB{display:flex;align-items:center;gap:8px;min-height:38px;margin-bottom:-6px}#mpB p{flex:1;min-width:0}#mpB i{flex:none;width:14px;height:14px;background:var(--c);transform:rotate(45deg) scale(.8)}#mpB .b{flex:none;padding:0 12px;min-height:36px}',
);
MOTOR.seccion(
  'mapa',
  10,
  '<div id="mpC"><canvas></canvas><div class="z"><button class="b" type="button" aria-label="Acercar">+</button><button class="b" type="button" aria-label="Alejar">−</button><button class="b" type="button" aria-label="Volver a donde estoy">◎</button></div></div><div id="mpB"></div>',
  () => (MAPA.sucio = true),
);
const mpC = $('mpC'),
  mpK = mpC.firstChild,
  mpG = mpK.getContext('2d'),
  mpT = document.createElement('canvas'), // el terreno, chiquito
  mpTG = mpT.getContext('2d'),
  mpB = $('mpB'),
  modulo = (v, n) => ((v % n) + n) % n;

// ---------- lo que ya se vio ----------
const conNiebla = () => progresion();
function vistoDe() {
  if (MAPA.visto) return MAPA.visto;
  let m = null;
  // en lo de otro no se usa lo de uno
  if (!visita() && !PRESTADO)
    try {
      const t = guardadoDe('mapa');
      if (t) m = estirar(t);
    } catch (_) {}
  MAPA.visto = m || new Uint8Array(PL.AN * PL.AL);
  // una partida de antes del mapa: lo que rodea las bases, los waypoints y los barcos ya se conoce
  if (!m) for (const p of [...(window.WAYPOINTS?.lista() || []), ...BARCOS.values()]) if (!enL(p.x)) descubrir(...aPlaneta(p.x, p.z), VE_M);
  return MAPA.visto;
}
function descubrir(lon, lat, r) {
  const i = Math.floor(modulo(lon, PL.VUELTA) / PL.C),
    k = Math.floor((lat + PL.POLO) / PL.C),
    V = MAPA.visto;
  for (let b = -r; b <= r; b++)
    for (let a = -r; a <= r; a++) {
      if (a * a + b * b > (r + 0.4) ** 2 || k + b < 0 || k + b >= PL.AL) continue;
      const q = (k + b) * PL.AN + modulo(i + a, PL.AN);
      if (!V[q]) V[q] = MAPA.cambio = MAPA.sucio = 1;
    }
}
let jugandoT = 0,
  vistoEn = '',
  vistoT = 0,
  guardaT = 0,
  eraVisita = null;
MOTOR.cuando('cuadro', dt => {
  // recién abierto, uno todavía no está en su lugar
  jugandoT = MUNDO_P && $('prIni')?.hidden !== false ? jugandoT + dt : 0;
  if (jugandoT < 3 || (vistoT -= dt) > 0) return;
  vistoT = 0.5;
  if (eraVisita !== visita()) {
    eraVisita = visita();
    MAPA.visto = null;
    vistoEn = '';
  }
  if (enLuna()) return;
  const [lon, lat] = aPlaneta(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z),
    i = Math.floor(modulo(lon, PL.VUELTA) / PL.C),
    k = Math.floor((lat + PL.POLO) / PL.C),
    // de más arriba se ve más lejos
    r = VE_M + Math.min(30, Math.floor(Math.max(0, casa.P.y - 40) / 60)),
    en = i + '|' + k + '|' + r;
  if (en !== vistoEn) {
    vistoEn = en;
    vistoDe();
    descubrir(lon, lat, r);
  }
  if ((guardaT -= 0.5) <= 0 && MAPA.cambio && !visita() && !PRESTADO) {
    guardaT = 10;
    MAPA.cambio = false;
    poner('mapa', apretar(vistoDe()));
  }
});
// cuánto se ve un lugar, de 0 a 1, suave entre casilleros
function seVio(V, lon, lat) {
  const u = lon / PL.C - 0.5,
    v = (lat + PL.POLO) / PL.C - 0.5,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k,
    x0 = modulo(i, PL.AN),
    x1 = modulo(i + 1, PL.AN),
    y0 = clamp(k, 0, PL.AL - 1) * PL.AN,
    y1 = clamp(k + 1, 0, PL.AL - 1) * PL.AN;
  return (V[y0 + x0] * (1 - a) + V[y0 + x1] * a) * (1 - b) + (V[y1 + x0] * (1 - a) + V[y1 + x1] * a) * b;
}

// ---------- dibujarlo ----------
// del planeta a la pantalla, por el lado más corto
const aPantalla = (lon, lat) => {
    let d = lon - MAPA.lon;
    d -= Math.round(d / PL.VUELTA) * PL.VUELTA;
    return [mpK.width / 2 + (d / MAPA.mpp) * MAPA.e, mpK.height / 2 + ((lat - MAPA.lat) / MAPA.mpp) * MAPA.e];
  },
  // de un lugar del dibujo (en puntos de la página) al mundo. null afuera del planeta
  alMundoM = (px, py) => {
    const lat = MAPA.lat + (py - mpC.clientHeight / 2) * MAPA.mpp;
    if (Math.abs(lat) > PL.POLO) return null;
    let d = MAPA.lon + (px - mpC.clientWidth / 2) * MAPA.mpp - MUNDO_P.d.lon;
    d -= Math.round(d / PL.VUELTA) * PL.VUELTA;
    const [a, b] = deCorrida(d, lat - MUNDO_P.d.lat);
    return [a + ANCLA[0], b + ANCLA[1]];
  };
function pintarTerreno() {
  const w = Math.max(8, Math.ceil(mpC.clientWidth / LADO_PX)),
    h = Math.max(8, Math.ceil(mpC.clientHeight / LADO_PX)),
    paso = MAPA.mpp * LADO_PX,
    { pl } = MUNDO_P,
    V = conNiebla() ? vistoDe() : null,
    fino = paso < 120;
  if (mpT.width !== w || mpT.height !== h) [mpT.width, mpT.height] = [w, h];
  const im = mpTG.createImageData(w, h),
    p = new Uint32Array(im.data.buffer);
  for (let y = 0, i = 0; y < h; y++) {
    const lat = MAPA.lat + (y + 0.5 - h / 2) * paso;
    for (let x = 0; x < w; x++, i++) {
      if (Math.abs(lat) > PL.POLO) {
        p[i] = 0xff16100b;
        continue;
      }
      const lon = modulo(MAPA.lon + (x + 0.5 - w / 2) * paso, PL.VUELTA);
      let r, g, b;
      const ve = V ? seVio(V, lon, lat) : 1,
        n = manta(MANTAS[0], lon + 700, lat) * 0.6 + manta(MANTAS[1], lon, lat) * 0.4;
      if (ve < 0.5 + n * 0.18) {
        // la niebla: nubes grises, más claras en el borde
        const k = Math.round((0.5 + 0.5 * n + ve * 0.9) * 5) / 5;
        [r, g, b] = [58 + 34 * k, 72 + 38 * k, 90 + 42 * k];
      } else {
        const d = pl.en(lon, lat, fino);
        if (d < -paso * 0.5 - 40) {
          const k = n > 0.22 ? 1 : n > 0.02 ? 0.5 : 0;
          [r, g, b] = [86 + 62 * k, 132 + 20 * k, 58 + 28 * k];
        } else if (d < -paso * 0.35) [r, g, b] = [226, 204, 150];
        else if (d < paso * 0.35) [r, g, b] = [246, 240, 218];
        else if (d < 60 + paso * 0.6) [r, g, b] = [96, 190, 190];
        else if (d < 220 + n * 60) [r, g, b] = [58, 150, 172];
        else if (d < 700 + n * 260) [r, g, b] = [40, 116, 154];
        else [r, g, b] = [30, 90, 134];
      }
      p[i] = 0xff000000 | (b << 16) | (g << 8) | r;
    }
  }
  mpTG.putImageData(im, 0, 0);
}
let pisosM = [],
  pisosMT = 0;
// lo construido en la planta baja, de cerca
function mirarPisos() {
  if (performance.now() < pisosMT) return;
  pisosMT = performance.now() + 4000;
  pisosM = [];
  for (const [k] of C.obras ? C.obras() : JSON.parse(C.exportar())) {
    if (k[0] !== 's') continue;
    const q = k.split('|');
    if (+q[1] === 0 && !enL(+q[2])) pisosM.push([+q[2] + 0.5, +q[3] + 0.5]);
  }
}
function pintarMapa() {
  const e = (MAPA.e = Math.min(2, window.devicePixelRatio || 1)),
    w = Math.round(mpC.clientWidth * e),
    h = Math.round(mpC.clientHeight * e),
    g = mpG;
  if (!w || !h) return;
  if (mpK.width !== w || mpK.height !== h) [mpK.width, mpK.height] = [w, h];
  g.imageSmoothingEnabled = false;
  g.drawImage(mpT, 0, 0, mpT.width * LADO_PX * e, mpT.height * LADO_PX * e);
  const pon = (x, z, f) => {
      if (enL(x)) return; // el mapa es el del planeta
      const [lon, lat] = aPlaneta(x, z),
        [a, b] = aPantalla(lon, lat);
      if (a < -40 || b < -40 || a > w + 40 || b > h + 40) return;
      g.save();
      g.translate(a, b);
      g.scale(e, e);
      f();
      g.restore();
    },
    borde = (color, f) => {
      g.beginPath();
      f();
      g.closePath();
      g.lineJoin = 'round';
      g.lineWidth = 3;
      g.strokeStyle = '#0e1622';
      g.stroke();
      g.fillStyle = color;
      g.fill();
    },
    puestos = [],
    // sin encimarse: el primero que llega se queda con el lugar
    rotulo = (t, y) => {
      const m = g.getTransform(),
        l = t.length * 3.6 + 5;
      if (puestos.some(q => Math.abs(q[0] - m.e / e) < q[2] + l && Math.abs(q[1] - m.f / e - y) < 14)) return;
      puestos.push([m.e / e, m.f / e + y, l]);
      g.font = '700 12px system-ui,sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 3.5;
      g.strokeStyle = '#0e1622d0';
      g.strokeText(t, 0, y);
      g.fillStyle = '#fff';
      g.fillText(t, 0, y);
    };
  if (MAPA.mpp < 5) {
    mirarPisos();
    const l = Math.max(1.5, 1 / MAPA.mpp) * e;
    g.fillStyle = '#7a5a40';
    for (const [x, z] of pisosM) {
      const [a, b] = aPantalla(...aPlaneta(x, z));
      if (a > -l && b > -l && a < w + l && b < h + l) g.fillRect(a - l / 2, b - l / 2, l + 0.6, l + 0.6);
    }
  }
  // los barcos
  for (const B of BARCOS.values())
    pon(B.x, B.z, () => {
      g.rotate(rumboM(B.giro));
      borde('#f3f6f6', () => (g.moveTo(0, -9), g.quadraticCurveTo(6, -3, 5, 7), g.lineTo(-5, 7), g.quadraticCurveTo(-6, -3, 0, -9)));
    });
  // los waypoints, y las bases con su casita
  for (const p of (window.WAYPOINTS?.lista() || []).sort((a, b) => (b.id === MAPA.toca?.id) - (a.id === MAPA.toca?.id) || b.b - a.b))
    pon(p.x, p.z, () => {
      g.globalAlpha = p.v ? 1 : 0.5;
      if (p.b) borde(p.c, () => (g.moveTo(0, -9), g.lineTo(9, -1), g.lineTo(6, -1), g.lineTo(6, 7), g.lineTo(-6, 7), g.lineTo(-6, -1), g.lineTo(-9, -1)));
      else borde(p.c, () => (g.moveTo(0, -7), g.lineTo(7, 0), g.lineTo(0, 7), g.lineTo(-7, 0)));
      rotulo(p.n, 21);
    });
  // el que se está por marcar
  if (MAPA.toca && !MAPA.toca.id)
    pon(MAPA.toca.x, MAPA.toca.z, () => {
      g.strokeStyle = '#0e1622';
      g.lineWidth = 5;
      const cruz = () => {
        g.beginPath();
        for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) (g.moveTo(a * 4, b * 4), g.lineTo(a * 11, b * 11));
        g.stroke();
      };
      cruz();
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      cruz();
    });
  // los que juegan. Uno va último, arriba de todo
  for (const j of JUG.slice().reverse())
    pon(j.P.x + j.WR.x, j.P.z + j.WR.z, () => {
      const yo = j === casa;
      g.save();
      g.rotate(rumboM(Math.PI - (yo ? j.P.yaw : j.AC.by)));
      borde(yo ? '#ffc56b' : '#7fe0ff', () => (g.moveTo(0, -11), g.lineTo(8, 9), g.lineTo(0, 4.5), g.lineTo(-8, 9)));
      g.restore();
      if (!yo && j.nom) rotulo(j.nom, 24);
    });
}
// para dónde apunta en la pantalla algo que en el mundo mira para (sin a, cos a): 0 es para arriba
function rumboM(a) {
  const [c, s] = RUMBOS[MUNDO_P.d.k],
    x = Math.sin(a),
    z = Math.cos(a);
  return Math.atan2(x * c - z * s, -(x * s + z * c));
}
const distM = d => (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(d < 10000 ? 1 : 0).replace('.', ',') + ' km');
function pintarBarraM() {
  const q = MAPA.toca,
    boton = (t, f, cl = 'b') => {
      const b = nodo('button', '', t);
      b.type = 'button';
      b.className = cl;
      b.addEventListener('click', () => (b.blur(), f()));
      return b;
    };
  mpB.textContent = '';
  if (!q) {
    let t = 'Arrastrá para mirar y tocá un lugar para marcarlo.';
    if (conNiebla()) {
      const V = vistoDe();
      let n = 0;
      for (let i = 0; i < V.length; i++) n += V[i];
      const pc = (n / V.length) * 100;
      t += ' Recorriste el ' + (pc < 10 ? pc.toFixed(1).replace('.', ',') : Math.round(pc)) + ' % del planeta.';
    }
    return void mpB.append(nodo('p', '', t));
  }
  const lejos = distM(Math.hypot(q.x - casa.P.x - casa.WR.x, q.z - casa.P.z - casa.WR.z)),
    p = q.id && window.WAYPOINTS.lista().find(p => p.id === q.id);
  if (q.id && !p) return ((MAPA.toca = null), pintarBarraM());
  if (!p) {
    mpB.append(
      nodo('p', '', 'A ' + lejos),
      boton(
        'Marcar acá',
        () => {
          const w = window.WAYPOINTS.marcar(q.x, Math.max(AGUA.nivel, AGUA.piso(q.x, q.z)), q.z);
          MAPA.toca = w ? { id: w.id, x: w.x, z: w.z } : null;
          pintarBarraM();
          MAPA.sucio = true;
        },
        'b g',
      ),
    );
    return;
  }
  const i = nodo('i');
  i.style.setProperty('--c', p.c);
  mpB.append(
    i,
    nodo('p', '', p.n + ' · ' + lejos),
    boton('Color', () => {
      const l = window.WAYPOINTS.COLORES;
      window.WAYPOINTS.cambiar(p.id, { c: l[(l.indexOf(p.c) + 1) % l.length] });
      pintarBarraM();
    }),
    boton(p.v ? 'Esconder' : 'Mostrar', () => (window.WAYPOINTS.cambiar(p.id, { v: !p.v }), pintarBarraM())),
  );
  if (!p.b) mpB.append(boton('Borrar', () => (window.WAYPOINTS.sacar(p.id), (MAPA.toca = null), pintarBarraM())));
}
let mapaT = 0,
  terrenoDe = '';
MOTOR.cuando('cuadro', dt => {
  if (!MUNDO_P || !PANELES.mapa.abierto) return;
  // desde la luna, lo que queda justo abajo
  if (MAPA.sigue) [MAPA.lon, MAPA.lat] = enLuna() ? [BOLA.lon, BOLA.lat] : aPlaneta(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z);
  const fijo = v => Math.round(v / (MAPA.mpp * 0.5)),
    como = [fijo(MAPA.lon), fijo(MAPA.lat), MAPA.mpp.toFixed(3), mpC.clientWidth, mpC.clientHeight].join();
  if (MAPA.sucio) pintarBarraM();
  if (como !== terrenoDe || MAPA.sucio) {
    terrenoDe = como;
    MAPA.sucio = false;
    pintarTerreno();
    mapaT = 0;
  }
  if ((mapaT -= dt) > 0) return;
  mapaT = 0.12;
  pintarMapa();
});

// ---------- moverlo ----------
const DEDOS = new Map(); // dedo -> [x, y]
let dedoIni = null, // { x, y, movio }
  pellizco = 0;
const lugarM = e => {
  const c = mpC.getBoundingClientRect();
  // el celular puede estar agrandado o achicado en la pantalla
  return [((e.clientX - c.left) * mpC.clientWidth) / (c.width || 1), ((e.clientY - c.top) * mpC.clientHeight) / (c.height || 1)];
};
// acercar dejando quieto el lugar que se señala
function acercarM(k, px = mpC.clientWidth / 2, py = mpC.clientHeight / 2) {
  const antes = MAPA.mpp,
    [dx, dy] = [px - mpC.clientWidth / 2, py - mpC.clientHeight / 2];
  MAPA.mpp = clamp(antes * k, 0.6, PL.VUELTA / Math.max(120, mpC.clientWidth));
  if (MAPA.sigue) return;
  MAPA.lon = modulo(MAPA.lon + dx * (antes - MAPA.mpp), PL.VUELTA);
  MAPA.lat = clamp(MAPA.lat + dy * (antes - MAPA.mpp), -PL.POLO, PL.POLO);
}
mpC.addEventListener('pointerdown', e => {
  if (e.target.closest('button') || !MUNDO_P) return;
  e.preventDefault();
  mpC.setPointerCapture?.(e.pointerId);
  DEDOS.set(e.pointerId, lugarM(e));
  if (DEDOS.size === 1) dedoIni = { p: lugarM(e), movio: false };
  else if (dedoIni) dedoIni.movio = true;
  pellizco = 0;
});
mpC.addEventListener('pointermove', e => {
  const antes = DEDOS.get(e.pointerId);
  if (!antes || !dedoIni) return;
  const p = lugarM(e);
  if (!dedoIni.movio && Math.hypot(p[0] - dedoIni.p[0], p[1] - dedoIni.p[1]) < 7) return;
  dedoIni.movio = true;
  DEDOS.set(e.pointerId, p);
  if (DEDOS.size > 1) {
    const [a, b] = [...DEDOS.values()],
      l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pellizco) acercarM(pellizco / Math.max(8, l), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    pellizco = l;
    return;
  }
  MAPA.sigue = false;
  MAPA.lon = modulo(MAPA.lon - (p[0] - antes[0]) * MAPA.mpp, PL.VUELTA);
  MAPA.lat = clamp(MAPA.lat - (p[1] - antes[1]) * MAPA.mpp, -PL.POLO, PL.POLO);
});
const sueltaM = e => {
  if (!DEDOS.delete(e.pointerId)) return;
  pellizco = 0;
  if (DEDOS.size || !dedoIni) return;
  const { p, movio } = dedoIni;
  dedoIni = null;
  if (movio || e.type === 'pointercancel') return;
  // un toque: el waypoint más cerca del dedo, o un lugar nuevo
  let cual = null,
    mejor = 18;
  for (const w of window.WAYPOINTS?.lista() || []) {
    const [a, b] = aPantalla(...aPlaneta(w.x, w.z)),
      l = Math.hypot(a / MAPA.e - p[0], b / MAPA.e - p[1]);
    if (l < mejor) [cual, mejor] = [w, l];
  }
  const q = alMundoM(...p);
  MAPA.toca = cual ? { id: cual.id, x: cual.x, z: cual.z } : q && window.WAYPOINTS ? { x: q[0], z: q[1] } : null;
  pintarBarraM();
  mapaT = 0;
};
mpC.addEventListener('pointerup', sueltaM);
mpC.addEventListener('pointercancel', sueltaM);
mpC.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    e.stopPropagation();
    acercarM(Math.exp(clamp(e.deltaY, -120, 120) * 0.0022), ...lugarM(e));
  },
  { passive: false },
);
{
  const [mas, menos, yo] = mpC.querySelectorAll('.z button');
  mas.addEventListener('click', () => (mas.blur(), acercarM(0.6)));
  menos.addEventListener('click', () => (menos.blur(), acercarM(1 / 0.6)));
  yo.addEventListener('click', () => (yo.blur(), (MAPA.sigue = true)));
}
MOTOR.tecla('KeyM', e => {
  if ((e && e.repeat) || !MUNDO_P) return;
  PANELES.mapa.abierto ? MOTOR.menu(true) : PANELES.mapa.abrir();
});
MOTOR.ayuda(133, 'M abre el mapa');
