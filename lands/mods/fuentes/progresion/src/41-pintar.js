
// ==================== pintar el planeta ====================
// Se pinta directo sobre la bola, con el dedo o el mouse: tierra o agua. Después se toca la costa donde se quiere empezar
const V3 = (lon, lat) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
// azar parejo en todo el planeta, sin costuras
const azar3 = semilla => {
  const h = (x, y, z) => {
      let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + semilla) | 0;
      n = Math.imul(n ^ (n >>> 13), 1103515245);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    },
    s = t => t * t * (3 - 2 * t);
  return (x, y, z) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z),
      a = s(x - i),
      b = s(y - j),
      c = s(z - k),
      l = (p, q, t) => p + (q - p) * t;
    return l(
      l(l(h(i, j, k), h(i + 1, j, k), a), l(h(i, j + 1, k), h(i + 1, j + 1, k), a), b),
      l(l(h(i, j, k + 1), h(i + 1, j, k + 1), a), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), a), b),
      c,
    );
  };
};
const RUIDO_P = azar3(5);
function planetaAlAzar() {
  const { AN, AL } = PL,
    r = azar3((Math.random() * 1e9) | 0),
    v = new Float32Array(AN * AL),
    f = 1.3 + Math.random() * 1.5; // de pocos continentes grandes a muchas islas
  for (let y = 0; y < AL; y++)
    for (let x = 0; x < AN; x++) {
      const p = V3(((x + 0.5) / AN) * 2 * Math.PI, ((y + 0.5) / AL - 0.5) * Math.PI);
      let s = 0,
        a = 0.5,
        k = f;
      for (let o = 0; o < 5; o++, a *= 0.52, k *= 2.1) s += a * r(p[0] * k + 9, p[1] * k + 9, p[2] * k + 9);
      v[y * AN + x] = s - Math.max(0, Math.abs((y + 0.5) / AL - 0.5) * 2 - 0.72) * 1.4;
    }
  // cuánta tierra: entre un quinto y casi la mitad
  const orden = Float32Array.from({ length: 4096 }, (_, i) => v[(i * 7919) % v.length]).sort(),
    corte = orden[Math.floor(4096 * (0.55 + Math.random() * 0.27))],
    m = new Uint8Array(AN * AL);
  for (let i = 0; i < m.length; i++) m[i] = v[i] > corte ? 1 : 0;
  return sinPolos(m);
}
function sinPolos(m) {
  const n = Math.ceil((PL.AL * (1 - TOPE_LAT)) / 2);
  m.fill(0, 0, n * PL.AN);
  m.fill(0, (PL.AL - n) * PL.AN);
  return m;
}
const PINTOR = {
  m: null, // lo pintado
  col: new Uint32Array(PL.AN * PL.AL), // y de qué color se ve cada casillero
  lon: 0,
  lat: 0, // qué punto queda adelante, en vueltas de la bola (radianes)
  que: 1, // 1 tierra, 0 agua, 2 girar
  tam: 1,
  antes: [],
  lugar: null, // dónde se empieza
  pl: null,
  // los colores: pasto con manchas, arena en la orilla, y el mar más oscuro cuanto más hondo
  colorear() {
    const { AN, AL } = PL,
      S = distancias(PINTOR.m),
      c = PINTOR.col;
    for (let y = 0, i = 0; y < AL; y++)
      for (let x = 0; x < AN; x++, i++) {
        const d = S[i],
          n = MANCHA[i];
        let r, g, b;
        if (d < -1.1) {
          const k = n > 0.56 ? 1 : n > 0.44 ? 0.5 : 0;
          r = 74 + 58 * k;
          g = 118 + 22 * k;
          b = 46 + 26 * k;
          if (n < 0.33) ((r = 48), (g = 92), (b = 42));
        } else if (d < 0) [r, g, b] = [214, 192, 138];
        else if (d < 2) [r, g, b] = [72, 156, 168];
        else if (d < 6 + n * 5) [r, g, b] = [40, 112, 146];
        else if (d < 20 + n * 14) [r, g, b] = [26, 80, 122];
        else [r, g, b] = [18, 60, 102];
        c[i] = 0xff000000 | (b << 16) | (g << 8) | r;
      }
  },
  // dibuja la bola en un lienzo de n x n puntos
  bola(k, n, r = n * 0.47) {
    const g = k.getContext('2d'),
      im = g.createImageData(n, n),
      p = new Uint32Array(im.data.buffer),
      { AN, AL } = PL,
      [U, E, S] = PINTOR.ejes(),
      c = n / 2;
    for (let y = 0, i = 0; y < n; y++)
      for (let x = 0; x < n; x++, i++) {
        const a = (x + 0.5 - c) / r,
          b = (y + 0.5 - c) / r,
          q = a * a + b * b;
        if (q > 1) {
          // el aire: un borde celeste finito
          const h = (Math.sqrt(q) - 1) * 26;
          if (h < 1) p[i] = (((1 - h) * 120) << 24) | 0xffc88c;
          continue;
        }
        const z = Math.sqrt(1 - q),
          vx = U[0] * z + E[0] * a + S[0] * b,
          vy = U[1] * z + E[1] * a + S[1] * b,
          vz = U[2] * z + E[2] * a + S[2] * b,
          lo = Math.atan2(vz, vx) / (2 * Math.PI) + 1,
          la = Math.asin(vy > 1 ? 1 : vy < -1 ? -1 : vy) / Math.PI + 0.5,
          w = PINTOR.col[Math.min(AL - 1, (la * AL) | 0) * AN + (((lo * AN) | 0) % AN)],
          // el sol viene de arriba a la izquierda; en escalones, como todo lo pixelado
          l = Math.round(clamp(0.34 + 0.82 * (z * 0.78 - a * 0.42 - b * 0.42), 0.16, 1.08) * 9 + ((x ^ y) & 1) * 0.5) / 9,
          t = (1 - z) ** 3 * 0.55;
        p[i] =
          0xff000000 |
          (Math.min(255, ((w >> 16) & 255) * l * (1 - t) + 235 * t * l) << 16) |
          (Math.min(255, ((w >> 8) & 255) * l * (1 - t) + 190 * t * l) << 8) |
          Math.min(255, (w & 255) * l * (1 - t) + 130 * t * l);
      }
    g.putImageData(im, 0, 0);
  },
  ejes() {
    const { lon, lat } = PINTOR;
    return [V3(lon, lat), [-Math.sin(lon), 0, Math.cos(lon)], [-Math.sin(lat) * Math.cos(lon), Math.cos(lat), -Math.sin(lat) * Math.sin(lon)]];
  },
  // qué punto de la bola está debajo del dedo. a, b: de -1 a 1 desde el centro
  tocado(a, b) {
    const q = a * a + b * b;
    if (q > 1) return null;
    const z = Math.sqrt(1 - q),
      [U, E, S] = PINTOR.ejes();
    return [0, 1, 2].map(i => U[i] * z + E[i] * a + S[i] * b);
  },
  pintar(p) {
    const { AN, AL } = PL,
      R = [0.045, 0.1, 0.21][PINTOR.tam],
      lat = Math.asin(clamp(p[1], -1, 1)),
      y0 = Math.max(0, Math.floor(((lat - R * 1.3) / Math.PI + 0.5) * AL)),
      y1 = Math.min(AL - 1, Math.ceil(((lat + R * 1.3) / Math.PI + 0.5) * AL)),
      f = 0.55 / R;
    let algo = false;
    for (let y = y0; y <= y1; y++)
      for (let x = 0; x < AN; x++) {
        const i = y * AN + x;
        if (PINTOR.m[i] === PINTOR.que) continue;
        const v = V3(((x + 0.5) / AN) * 2 * Math.PI, ((y + 0.5) / AL - 0.5) * Math.PI),
          d = v[0] * p[0] + v[1] * p[1] + v[2] * p[2];
        if (d < Math.cos(R * 1.3)) continue;
        // el borde del pincel no es redondo: sale costa, y no un círculo
        const r = 0.6 * RUIDO_P(v[0] * f * 3 + 50, v[1] * f * 3 + 50, v[2] * f * 3 + 50) + 0.4 * RUIDO_P(v[0] * f * 8 + 50, v[1] * f * 8 + 50, v[2] * f * 8 + 50);
        if (Math.acos(Math.min(1, d)) > R * (0.62 + 0.72 * r)) continue;
        PINTOR.m[i] = PINTOR.que;
        algo = true;
      }
    if (algo) sinPolos(PINTOR.m);
    return algo;
  },
  hayTierra: () => {
    let n = 0;
    for (const v of PINTOR.m) n += v;
    return n > 60;
  },
  mirarA(lon, lat) {
    PINTOR.lon = (lon / PL.VUELTA) * 2 * Math.PI;
    PINTOR.lat = clamp((lat / PL.POLO) * (Math.PI / 2), -1.45, 1.45);
  },
};
const MANCHA = new Float32Array(PL.AN * PL.AL);
for (let y = 0, i = 0; y < PL.AL; y++)
  for (let x = 0; x < PL.AN; x++, i++) {
    const v = V3(((x + 0.5) / PL.AN) * 2 * Math.PI, ((y + 0.5) / PL.AL - 0.5) * Math.PI);
    MANCHA[i] = 0.65 * RUIDO_P(v[0] * 5 + 20, v[1] * 5 + 20, v[2] * 5 + 20) + 0.35 * RUIDO_P(v[0] * 14 + 20, v[1] * 14 + 20, v[2] * 14 + 20);
  }
// el fondo de la pantalla de inicio: el planeta de la partida en el espacio. Se dibuja una sola vez
const FONDO_INI = nodo('canvas', 'prFo');
FONDO_INI.width = 480;
FONDO_INI.height = 270;
INI.prepend(FONDO_INI);
let fondoHecho = false;
function fondoInicio() {
  if (fondoHecho) return;
  fondoHecho = true;
  const g = FONDO_INI.getContext('2d'),
    k = nodo('canvas'),
    { m, lon, lat } = PINTOR;
  g.fillStyle = '#070a12';
  g.fillRect(0, 0, 480, 270);
  for (let i = 0; i < 260; i++) {
    const h = RUIDO_P(i * 7.3, 3.1, 8.7),
      v = Math.random();
    g.fillStyle = `rgba(${200 + 55 * h},${215 + 30 * h},255,${0.15 + 0.75 * v ** 3})`;
    g.fillRect((Math.random() * 480) | 0, (Math.random() * 270) | 0, 1, 1);
  }
  PINTOR.m = MUNDO_P ? MUNDO_P.pl.m : planetaAlAzar();
  if (MUNDO_P) PINTOR.mirarA(MUNDO_P.d.lon, MUNDO_P.d.lat);
  PINTOR.colorear();
  k.width = k.height = 230;
  PINTOR.bola(k, 230);
  g.drawImage(k, 236, 20);
  Object.assign(PINTOR, { m, lon, lat });
}
MOTOR.estilo(`#prIni{background:#070a12}#prIni .prFo{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:78% 50%;image-rendering:pixelated;pointer-events:none}#prIni .prC{position:relative}#prIni:has(.prPl) .prFo{display:none}
@media (max-aspect-ratio:1/1){#prIni .prFo{opacity:.45}}#prIni .prMini{float:left;width:44px;height:44px;margin:-2px 12px -2px -4px;image-rendering:pixelated}
#prIni .prC.prPl{width:min(1120px,100%);display:grid;grid-template-columns:min(74vh,54vw) minmax(230px,330px);gap:14px 34px;align-items:center;margin:auto;padding-right:max(28px,env(safe-area-inset-right))}
#prIni .prPl canvas{width:100%;aspect-ratio:1;image-rendering:pixelated;touch-action:none;cursor:crosshair;display:block}#prIni .prPl .prD{display:flex;flex-direction:column;gap:12px}
#prIni .prPl .prF button{flex:1 1 72px;padding:11px 8px}#prIni .prPl button[aria-pressed=true]{background:#ffc56b;color:#17130b}
@media (max-height:460px){#prIni .prC.prPl{padding-top:10px;padding-bottom:10px;grid-template-columns:min(92vh,46vw) minmax(220px,1fr);gap:20px}#prIni .prPl .prD{gap:7px}#prIni .prPl button{min-height:40px;padding:7px 6px;font-size:15px}#prIni .prPl h2{font-size:19px;margin:0}#prIni .prPl p{font-size:14px;line-height:1.3}}
@media (max-aspect-ratio:1/1){#prIni .prC.prPl{grid-template-columns:1fr;justify-items:center;gap:8px;padding:20px}#prIni .prPl canvas{width:min(88vw,52vh)}#prIni .prPl .prCo{width:min(88vw,52vh)}#prIni .prPl .prD{width:100%}}`);
// la bola en la pantalla. alTocar(punto, primera): el dedo está en ese punto; alSoltar()
function lienzoBola(alTocar, alSoltar, girarSolo) {
  const N = 260,
    k = nodo('canvas'),
    co = nodo('div', 'prCo'),
    dedos = new Map();
  k.width = k.height = N;
  k.setAttribute('aria-label', 'El planeta');
  co.append(k);
  let pide = 0,
    ult = null,
    girando = false;
  const dibujar = () => {
    pide ||= requestAnimationFrame(() => {
      pide = 0;
      PINTOR.bola(k, N);
      const l = PINTOR.lugar;
      if (!girarSolo || !l) return;
      // la carpa donde se empieza
      const v = V3((l.lon / PL.VUELTA) * 2 * Math.PI, (l.lat / PL.POLO) * (Math.PI / 2)),
        [U, E, S] = PINTOR.ejes(),
        en = e => v[0] * e[0] + v[1] * e[1] + v[2] * e[2];
      if (en(U) < 0.05) return;
      const x = Math.round(N / 2 + en(E) * N * 0.47),
        y = Math.round(N / 2 + en(S) * N * 0.47),
        g = k.getContext('2d'),
        F = ['.....#.....', '....#o#....', '...#ooo#...', '..#ooxoo#..', '.#oooxooo#.', '#oooxxxooo#', '###########'];
      F.forEach((f, j) =>
        [...f].forEach((c, i) => {
          if (c === '.') return;
          g.fillStyle = c === '#' ? '#1b140c' : c === 'x' ? '#5a2c12' : '#ff9a3c';
          g.fillRect(x - 5 + i, y - 6 + j, 1, 1);
        }),
      );
    });
  };
  const donde = e => {
    const r = k.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width - 0.5) / 0.47, ((e.clientY - r.top) / r.height - 0.5) / 0.47];
  };
  k.addEventListener('contextmenu', e => e.preventDefault());
  k.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      k.setPointerCapture(e.pointerId);
    } catch (_) {}
    dedos.set(e.pointerId, donde(e));
    const p = PINTOR.tocado(...donde(e));
    // con el botón derecho, dos dedos o desde afuera de la bola, siempre se gira
    girando = dedos.size > 1 || e.button > 0 || !p || (!girarSolo && PINTOR.que === 2);
    ult = donde(e);
    if (dedos.size > 1) alSoltar(true);
    else if (!girando && !girarSolo) alTocar(p, true);
  });
  let movio = 0;
  k.addEventListener('pointerdown', () => (movio = 0));
  k.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return;
    const a = donde(e),
      v = dedos.get(e.pointerId);
    dedos.set(e.pointerId, a);
    movio += Math.hypot(a[0] - v[0], a[1] - v[1]);
    if (girando || girarSolo) {
      if (girarSolo && movio < 0.04) return;
      PINTOR.lon -= (a[0] - v[0]) / dedos.size / Math.max(0.35, Math.cos(PINTOR.lat));
      PINTOR.lat = clamp(PINTOR.lat - (a[1] - v[1]) / dedos.size, -1.45, 1.45);
      return dibujar();
    }
    // si el dedo fue rápido, se rellena el camino
    const n = Math.min(12, Math.ceil(Math.hypot(a[0] - ult[0], a[1] - ult[1]) / 0.06));
    for (let i = 1; i <= n; i++) {
      const p = PINTOR.tocado(ult[0] + ((a[0] - ult[0]) * i) / n, ult[1] + ((a[1] - ult[1]) * i) / n);
      if (p) alTocar(p, false);
    }
    ult = a;
  });
  const fin = e => {
    if (!dedos.delete(e.pointerId)) return;
    if (girarSolo && movio < 0.04 && e.type === 'pointerup') {
      const p = PINTOR.tocado(...donde(e));
      if (p) alTocar(p, true);
    } else if (!girando) alSoltar(false);
  };
  k.addEventListener('pointerup', fin);
  k.addEventListener('pointercancel', fin);
  dibujar();
  return { co, dibujar };
}
const elegir = (ops, cual, al) => {
  const f = nodo('div', 'prF'),
    b = ops.map(([v, t]) =>
      nodo('button', '', t, () => {
        al(v);
        b.forEach((q, i) => q.setAttribute('aria-pressed', String(ops[i][0] === v)));
      }),
    );
  b.forEach((q, i) => q.setAttribute('aria-pressed', String(ops[i][0] === cual)));
  f.append(...b);
  return f;
};
VISTAS.pintar = () => {
  if (!PINTOR.m) {
    PINTOR.m = planetaAlAzar();
    PINTOR.lon = PINTOR.lat = 0;
  }
  PINTOR.colorear();
  if (PINTOR.que === 2) PINTOR.que = 1;
  const guardar = () => {
      PINTOR.antes.push(PINTOR.m.slice());
      if (PINTOR.antes.length > 20) PINTOR.antes.shift();
      des.disabled = false;
    },
    cambio = () => {
      PINTOR.colorear();
      seguir.disabled = !PINTOR.hayTierra();
      seguir.style.opacity = seguir.disabled ? 0.45 : 1;
      B.dibujar();
    };
  let tocado = false;
  const B = lienzoBola(
    (p, primera) => {
      if (primera) {
        guardar();
        tocado = false;
      }
      if (PINTOR.pintar(p)) {
        tocado = true;
        cambio();
      }
    },
    cancela => {
      // un segundo dedo: era para girar, no para pintar
      if (cancela && tocado && PINTOR.antes.length) {
        PINTOR.m = PINTOR.antes.pop();
        cambio();
      } else if (!tocado) PINTOR.antes.pop();
      tocado = false;
      des.disabled = !PINTOR.antes.length;
    },
  );
  const des = nodo('button', '', 'Deshacer', () => {
      if (PINTOR.antes.length) PINTOR.m = PINTOR.antes.pop();
      des.disabled = !PINTOR.antes.length;
      cambio();
    }),
    seguir = nodo('button', 'prG', 'Listo', () => INICIO.ir('lugar')),
    d = nodo('div', 'prD'),
    f1 = nodo('div', 'prF'),
    f2 = nodo('div', 'prF');
  des.disabled = !PINTOR.antes.length;
  f1.append(
    des,
    nodo('button', '', 'Al azar', () => {
      guardar();
      PINTOR.m = planetaAlAzar();
      cambio();
    }),
    nodo('button', '', 'Todo agua', () => {
      guardar();
      PINTOR.m = new Uint8Array(PL.AN * PL.AL);
      cambio();
    }),
  );
  f2.append(
    nodo('button', '', 'Volver', () => INICIO.ir('nueva')),
    seguir,
  );
  d.append(
    nodo('h2', '', 'Pintá tu planeta'),
    nodo('p', '', MOBILE ? 'Pintá con un dedo y giralo con dos.' : 'Pintá con el mouse. Con el botón derecho lo girás.'),
    elegir(
      [
        [1, 'Tierra'],
        [0, 'Agua'],
        [2, 'Girar'],
      ],
      PINTOR.que,
      v => (PINTOR.que = v),
    ),
    elegir(
      [
        [0, 'Fino'],
        [1, 'Medio'],
        [2, 'Grueso'],
      ],
      PINTOR.tam,
      v => (PINTOR.tam = v),
    ),
    f1,
    f2,
  );
  return [B.co, d];
};
VISTAS.lugar = () => {
  PINTOR.pl = hacerPlaneta(PINTOR.m);
  const centro = () => [((((PINTOR.lon / (2 * Math.PI)) % 1) + 1) % 1) * PL.VUELTA, (PINTOR.lat / (Math.PI / 2)) * PL.POLO];
  PINTOR.lugar = buscarCosta(PINTOR.pl, ...centro());
  if (PINTOR.lugar) PINTOR.mirarA(PINTOR.lugar.lon, PINTOR.lugar.lat);
  const B = lienzoBola(
      p => {
        const l = buscarCosta(PINTOR.pl, (((Math.atan2(p[2], p[0]) / (2 * Math.PI)) % 1) + 1) * PL.VUELTA, (Math.asin(clamp(p[1], -1, 1)) / (Math.PI / 2)) * PL.POLO);
        if (l) PINTOR.lugar = l;
        B.dibujar();
      },
      () => {},
      true,
    ),
    d = nodo('div', 'prD'),
    f = nodo('div', 'prF');
  f.append(
    nodo('button', '', 'Volver', () => INICIO.ir('pintar')),
    nodo('button', 'prG', 'Empezar acá', () =>
      INICIO.hacer('Armando el planeta…', async () => {
        const l = PINTOR.lugar,
          k = nodo('canvas');
        PINTOR.mirarA(l.lon, l.lat);
        k.width = k.height = 44;
        PINTOR.bola(k, 44);
        await crearPartida(INICIO.nombre || (INICIO.modo === 'libre' ? 'Mundo libre' : 'Mi planeta'), INICIO.modo, { t: apretar(PINTOR.m), ...l }, k.toDataURL('image/png'));
      }),
    ),
  );
  d.append(nodo('h2', '', '¿Dónde querés empezar?'), nodo('p', '', 'Tocá una costa y ahí te espera la carpa. Arrastrá para girar el planeta.'), f);
  if (INICIO.modo === 'libre') d.children[1].textContent = 'Tocá una costa y arrancás ahí. Arrastrá para girar el planeta.';
  return [B.co, d];
};
