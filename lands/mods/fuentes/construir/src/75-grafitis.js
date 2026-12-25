// ==================== 7b. la herramienta de grafitis ====================
const DIS = {
  tipo: 'disenos', // 'disenos', 'murales', 'texto' o 'mios'
  id: 'corazon',
  a: '#e5484d',
  b: '#1b1b1f',
  borde: false, // qué color se está eligiendo
  texto: 'Lands',
  estilo: 'bomba',
  img: null, // { s, w }
  w: 1, // ancho en metros
  giro: 0,
  acabado: 0,
};
// lo que dibujaste o subiste, para volver a usarlo
let MIOS = [];
try {
  MIOS = JSON.parse(leer('construir-dibujos') || '[]').filter(q => q && dibujoVale(q.s) && q.w > 0.1 && q.w < 10).slice(0, 12);
} catch (_) {}
function guardarMio(s, w) {
  MIOS = [{ s, w: +w.toFixed(3) }, ...MIOS.filter(q => q.s !== s)].slice(0, 12);
  if (!poner('construir-dibujos', JSON.stringify(MIOS))) aviso('Se puede usar, pero no entró para guardarlo');
  DIS.tipo = 'mios';
  DIS.img = MIOS[0];
  DIS.w = +(w >= 1 ? 1.5 : 1.5 * w).toFixed(2);
  ED.idM = null;
  pintarBarra();
}
// el dibujo elegido y cuántas veces más ancho que alto es
function dibujoElegido() {
  if (DIS.tipo === 'mios') return DIS.img && [DIS.img.s, DIS.img.w];
  if (DIS.tipo === 'texto') {
    const t = DIS.texto.trim().slice(0, 40);
    return t ? [`t:${DIS.estilo}:${DIS.a}:${DIS.b}:${t}`, anchoTexto(t)] : null;
  }
  const d = DISENOS.get(DIS.id);
  return d && [`s:${d.id}:${DIS.a}:${DIS.b}`, d.w];
}
TOOLS.dibujo = {
  nombre: 'Grafitis y diseños',
  pista: () =>
    ED.idM && DATOS.has('d|' + ED.idM)
      ? 'Tocá dónde dejarlo · R lo gira · Supr lo borra · Esc lo suelta'
      : 'Tocá una pared para pintarlo · R lo gira · + y - cambian el tamaño · tocá uno ya puesto para moverlo · con Ctrl, lo borrás',
  mirar: p => {
    const mueve = ED.idM && DATOS.has('d|' + ED.idM),
      q = mueve ? null : dibujoEn(p);
    if (q && p.ctrl) return { borra: [[q.k, null]] };
    if (p.ctrl) return null;
    const b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel) || bordeEn(p),
      e = dibujoElegido();
    if (!b) return null;
    if (PAREDES.get(b.v[0])?.dibujar) return { mal: 'Va en una pared entera' };
    if (!e) return { mal: DIS.tipo === 'texto' ? 'Escribí algo primero' : 'Elegí, dibujá o subí una imagen primero' };
    const alto = DIS.w / e[1],
      y = b.t === p.t ? 1.5 : p.o[1] + p.d[1] * b.t - ED.nivel * H,
      paso = p.alt ? 0.01 : 0.05,
      red = v => Math.round(v / paso) * paso,
      v = [ED.nivel, b.x, b.z, b.d, b.lado, +clamp(red(b.u), 0, 1).toFixed(3), +red(y).toFixed(3), +DIS.w.toFixed(3), +alto.toFixed(3), DIS.giro, DIS.acabado, e[0]];
    return { ops: [['d|' + (ED.idM ||= nuevoId()), v]], sobre: q, dibujo: true, alto: v[6], tam: [v[7], v[8]] };
  },
  clic: (p, q) => {
    if (!q) return;
    // uno que ya está: se levanta para cambiarlo o llevarlo a otro lado
    if (q.sobre && !p.alt) return tomarDibujo(q.sobre);
    if (q.ops && q.ops[0][1][11].startsWith('data:') && !DATOS.has(q.ops[0][0])) {
      let pesa = 0;
      for (const [k, v] of DATOS) if (k[0] === 'd') pesa += v[11].length;
      if (pesa > 1.8e6) return aviso('Ya hay demasiadas imágenes pintadas: borrá alguna');
    }
    ponerlo(q);
    pintarBarra();
  },
};
function tomarDibujo(q) {
  if (!puede([q.k, null], YO, admin())) return aviso(porQue([q.k, null]));
  const v = q.v,
    s = v[11].split(':');
  if (s[0] === 's') [DIS.tipo, DIS.id, DIS.a, DIS.b] = [(DISENOS.get(s[1])?.w || 1) > 1 ? 'murales' : 'disenos', s[1], s[2], s[3]];
  else if (s[0] === 't') [DIS.tipo, DIS.estilo, DIS.a, DIS.b, DIS.texto] = ['texto', s[1], s[2], s[3], s.slice(4).join(':')];
  else [DIS.tipo, DIS.img] = ['mios', { s: v[11], w: v[7] / v[8] }];
  [DIS.w, DIS.giro, DIS.acabado] = [v[7], v[9], v[10]];
  ED.idM = q.k.slice(2);
  pintarBarra();
}
// con uno levantado, lo que se cambia en la barra se le aplica
function cambioDibujo(vivo) {
  const k = ED.idM && 'd|' + ED.idM,
    v = k && DATOS.get(k),
    e = dibujoElegido();
  if (v && e) {
    const o = [[k, [...v.slice(0, 7), +DIS.w.toFixed(3), +(DIS.w / e[1]).toFixed(3), DIS.giro, DIS.acabado, e[0]]]];
    if (vivo) enVivo(o);
    else hacer(o);
  }
  if (!vivo) pintarBarra();
}
const FOTOS_D = new Map();
function fotoDibujo(i, s, w) {
  i.style.backgroundColor = '#8d8a84';
  const k = s + w,
    ya = FOTOS_D.get(k);
  if (ya) return void (i.style.backgroundImage = `url(${ya})`);
  const c = document.createElement('canvas'),
    L = 112;
  c.width = c.height = L;
  pintarDibujo(s, c.getContext('2d'), L, () => {
    const f = document.createElement('canvas');
    f.width = 112;
    f.height = Math.round(112 / Math.max(1, w));
    f.getContext('2d').drawImage(c, 0, 0, f.width, f.height);
    const u = f.toDataURL();
    if (FOTOS_D.size > 160) FOTOS_D.clear();
    FOTOS_D.set(k, u);
    i.style.backgroundImage = `url(${u})`;
  });
}
const COLORES_D = ['#e5484d', '#f76b15', '#ffd23f', '#46a758', '#12a594', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff', '#1b1b1f', '#8d8d8d', '#7a4a2b'];
OPCIONES.dibujo = () => {
  const l = [],
    va = f => () => (f(), cambioDibujo()),
    e = dibujoElegido(),
    mueve = ED.idM && DATOS.has('d|' + ED.idM),
    f = chips('', [
      ...[
        ['disenos', 'Diseños'],
        ['murales', 'Murales'],
        ['texto', 'Texto'],
        ['mios', 'Tuyos'],
      ].map(([t, n]) => [
        n,
        DIS.tipo === t,
        va(() => {
          DIS.tipo = t;
          if (t === 'murales' && (DISENOS.get(DIS.id)?.w || 1) === 1) [DIS.id, DIS.w] = ['montanas', Math.max(DIS.w, 4)];
          if (t === 'disenos' && (DISENOS.get(DIS.id)?.w || 1) > 1) [DIS.id, DIS.w] = ['corazon', Math.min(DIS.w, 1)];
          if (t === 'texto') DIS.w = Math.max(DIS.w, 2);
          if (t === 'mios') DIS.img ||= MIOS[0] || null;
        }),
      ]),
    ]);
  f.append(el('span', 't', ' '));
  f.append(
    ...chips('', [
      ['Recién pintado', DIS.acabado === 0, va(() => (DIS.acabado = 0))],
      ['Gastado', DIS.acabado === 1, va(() => (DIS.acabado = 1))],
      ['Brilla', DIS.acabado === 2, va(() => (DIS.acabado = 2))],
    ]).children,
  );
  l.push(f);
  // tamaño y giro
  const t = chips('Tamaño', []),
    dice = el('span', 't', '');
  const ver = () => (dice.textContent = e ? `${DIS.w.toFixed(2)} × ${(DIS.w / e[1]).toFixed(2)} m`.replaceAll('.', ',') : '');
  const barra = (min, max, step, val, nombre, fn) => {
    const r = el('input');
    Object.assign(r, { type: 'range', min, max, step, value: val });
    r.setAttribute('aria-label', nombre);
    r.style.width = '130px';
    r.addEventListener('input', () => (fn(+r.value), ver(), cambioDibujo(true)));
    r.addEventListener('change', () => cambioDibujo());
    return r;
  };
  // de a poco cuando es chico y de a mucho cuando es grande
  t.append(barra(0, 100, 1, Math.round((Math.log(DIS.w / 0.15) / Math.log(60)) * 100), 'Tamaño', v => (DIS.w = Math.round(0.15 * 60 ** (v / 100) * 100) / 100)), dice, el('span', 't', 'Giro'), barra(-12, 12, 1, DIS.giro > 12 ? DIS.giro - 24 : DIS.giro, 'Giro', v => (DIS.giro = (v + 24) % 24)));
  if (mueve)
    t.append(
      ...chips('', [
        ['Borrar', null, () => borrarDibujo()],
        ['Listo', null, () => ((ED.idM = null), pintarBarra())],
      ]).children,
    );
  ver();
  l.push(t);
  if (DIS.tipo !== 'mios') {
    if (DIS.tipo === 'texto') {
      const x = chips('Dice', []),
        n = el('input', 'b');
      Object.assign(n, { type: 'text', maxLength: 40, value: DIS.texto });
      n.setAttribute('aria-label', 'Texto del grafiti');
      n.style.width = '220px';
      n.addEventListener('input', () => ((DIS.texto = n.value), ver(), cambioDibujo(true)));
      n.addEventListener('change', () => cambioDibujo());
      x.append(n, ...chips('', Object.entries(LETRAS).map(([k, q]) => [q.nombre, DIS.estilo === k, va(() => (DIS.estilo = k))])).children);
      l.push(x);
    }
    const c = colores(COLORES_D, DIS.borde ? DIS.b : DIS.a, (q, vivo) => ((DIS[DIS.borde ? 'b' : 'a'] = q), cambioDibujo(vivo)));
    c.prepend(
      ...chips('', [
        ['Color', !DIS.borde, () => ((DIS.borde = false), pintarBarra())],
        [DIS.tipo === 'murales' ? 'Segundo color' : 'Borde', DIS.borde, () => ((DIS.borde = true), pintarBarra())],
      ]).children,
    );
    l.push(c);
    if (DIS.tipo !== 'texto') {
      const g = el('div', 'obF');
      g.dataset.fila = 'dis-' + DIS.tipo;
      for (const d of DISENOS.values()) if (d.w > 1 === (DIS.tipo === 'murales')) g.append(opcion(d.nombre, d.id === DIS.id, va(() => (DIS.id = d.id)), i => fotoDibujo(i, `s:${d.id}:${DIS.a}:${DIS.b}`, d.w)));
      l.push(g);
    }
  } else {
    const g = el('div', 'obF');
    g.dataset.fila = 'dis-mios';
    g.append(el('button', 'b', 'Dibujar uno', () => abrirLienzo()), el('button', 'b', 'Subir una imagen', () => ARCHIVO_D.click()));
    for (const q of MIOS) g.append(opcion('Tuyo', DIS.img?.s === q.s, va(() => (DIS.img = q)), i => fotoDibujo(i, q.s, q.w)));
    l.push(g);
  }
  return l;
};
function borrarDibujo() {
  finVivo();
  const k = 'd|' + ED.idM;
  ED.idM = null;
  if (DATOS.has(k) && hacer([[k, null]])) sonar('saca');
  pintarBarra();
}
const girarDibujo = n => {
  DIS.giro = (DIS.giro + n + 24) % 24;
  cambioDibujo();
};
const agrandarDibujo = k => {
  DIS.w = clamp(Math.round(DIS.w * k * 100) / 100, 0.15, 9);
  cambioDibujo();
};
// ---------- una imagen propia: se achica hasta que entre en un mensaje ----------
const ARCHIVO_D = document.createElement('input');
ARCHIVO_D.type = 'file';
ARCHIVO_D.accept = 'image/*';
function achicar(img, w, h) {
  for (const L of [384, 320, 256, 192, 144, 96]) {
    const c = document.createElement('canvas'),
      k = L / Math.max(w, h);
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.82, 0.65, 0.5]) {
      let s = c.toDataURL('image/webp', q);
      if (!s.startsWith('data:image/webp')) s = c.toDataURL('image/png'); // los navegadores que no saben hacer webp
      if (s.length <= DIB_MAX && dibujoVale(s)) return s;
    }
  }
  return null;
}
ARCHIVO_D.addEventListener('change', async () => {
  const a = ARCHIVO_D.files[0];
  ARCHIVO_D.value = '';
  if (!a) return;
  const u = URL.createObjectURL(a),
    i = new Image();
  try {
    i.src = u;
    await i.decode();
    const w = i.naturalWidth || 256,
      h = i.naturalHeight || 256,
      r = clamp(w / h, 0.15, 8),
      s = achicar(i, w, h);
    if (s) guardarMio(s, r);
    else aviso('Esa imagen no se pudo achicar lo suficiente');
  } catch (_) {
    aviso('Ese archivo no es una imagen que se pueda abrir');
  } finally {
    URL.revokeObjectURL(u);
  }
});
// ---------- dibujar a mano ----------
MOTOR.estilo(`#coLi{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:#05090fc0;font:500 13px/1.3 system-ui,sans-serif;color:#fff}#coLi[hidden]{display:none}
#coLi>div{background:#0b0f16;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;max-width:calc(100vw - 20px);max-height:calc(100dvh - 20px);overflow:auto;box-sizing:border-box}
#coLi canvas{display:block;width:min(560px,calc(100vw - 48px),calc((100dvh - 210px)*var(--r)));aspect-ratio:var(--r);border-radius:8px;cursor:crosshair;touch-action:none;background:#9a968e repeating-linear-gradient(0deg,#0000 0 31px,#0002 31px 33px)}
#coLi .obF{flex-wrap:wrap;overflow:visible}#coLi input[type=color]{flex:none;width:40px;height:32px;padding:0;border:0;border-radius:8px;background:none}`);
const LI = MOTOR.html('<div id="coLi" hidden role="dialog" aria-label="Dibujar un grafiti"><div><canvas></canvas></div></div>'),
  LC = LI.querySelector('canvas'),
  LG = LC.getContext('2d', { willReadFrequently: true });
const LS = { que: 'aerosol', color: '#e5484d', tam: 26, r: 1, antes: [], caja: null, ult: null };
function marcaLienzo(x, y, dx = 0, dy = 0) {
  const r = LS.tam;
  LG.globalCompositeOperation = LS.que === 'borrador' ? 'destination-out' : 'source-over';
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.18)));
  for (let i = 0; i < n; i++) {
    const X = x - dx * (1 - (i + 1) / n),
      Y = y - dy * (1 - (i + 1) / n);
    if (LS.que === 'aerosol') {
      const g = LG.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, LS.color + '66');
      g.addColorStop(0.55, LS.color + '30');
      g.addColorStop(1, LS.color + '00');
      LG.fillStyle = g;
      LG.fillRect(X - r, Y - r, r * 2, r * 2);
    } else {
      LG.fillStyle = LS.color;
      LG.beginPath();
      if (LS.que === 'marcador') LG.ellipse(X, Y, r * 0.55, r * 0.22, -0.7, 0, 7);
      else LG.arc(X, Y, LS.que === 'fino' ? Math.max(1.5, r * 0.14) : r * 0.7, 0, 7);
      LG.fill();
    }
  }
}
const puntoLienzo = e => {
  const q = LC.getBoundingClientRect();
  return [((e.clientX - q.left) / q.width) * LC.width, ((e.clientY - q.top) / q.height) * LC.height];
};
LC.addEventListener('pointerdown', e => {
  e.preventDefault();
  try {
    LC.setPointerCapture(e.pointerId);
  } catch (_) {}
  LS.antes.push(LG.getImageData(0, 0, LC.width, LC.height));
  if (LS.antes.length > 15) LS.antes.shift();
  LS.ult = puntoLienzo(e);
  marcaLienzo(...LS.ult);
});
LC.addEventListener('pointermove', e => {
  if (!LS.ult) return;
  const l = e.getCoalescedEvents?.() || [];
  for (const q of l.length ? l : [e]) {
    const p = puntoLienzo(q);
    marcaLienzo(...p, p[0] - LS.ult[0], p[1] - LS.ult[1]);
    LS.ult = p;
  }
});
for (const t of ['pointerup', 'pointercancel']) LC.addEventListener(t, () => (LS.ult = null));
function tamLienzo(r) {
  LS.r = r;
  LS.antes = [];
  LC.width = r >= 1 ? 640 : Math.round(640 * r);
  LC.height = Math.round(LC.width / r);
  LI.style.setProperty('--r', r);
}
function abrirLienzo() {
  tamLienzo(LS.r);
  LI.hidden = false;
  barraLienzo();
}
const cerrarLienzo = () => (LI.hidden = true);
function terminarLienzo() {
  // se queda con la parte dibujada, así el tamaño que se elige es el de lo que se ve
  const { width: w, height: h } = LC,
    D = LG.getImageData(0, 0, w, h).data;
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (D[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return aviso('Todavía no dibujaste nada');
  x0 = Math.max(0, x0 - 6);
  y0 = Math.max(0, y0 - 6);
  x1 = Math.min(w, x1 + 8);
  y1 = Math.min(h, y1 + 8);
  let a = x1 - x0,
    b = y1 - y0;
  // ni finito ni larguísimo
  if (a / b > 8) (y0 -= (a / 8 - b) / 2), (b = a / 8);
  if (b / a > 6) (x0 -= (b / 6 - a) / 2), (a = b / 6);
  const c = document.createElement('canvas');
  c.width = a;
  c.height = b;
  c.getContext('2d').drawImage(LC, -x0, -y0);
  const s = achicar(c, c.width, c.height);
  if (!s) return aviso('No se pudo guardar el dibujo');
  cerrarLienzo();
  guardarMio(s, a / b);
}
function barraLienzo() {
  const caja = LI.firstElementChild,
    pone = (k, v) => () => ((LS[k] = v), barraLienzo()),
    a = chips('', [
      ['Aerosol', LS.que === 'aerosol', pone('que', 'aerosol')],
      ['Rodillo', LS.que === 'rodillo', pone('que', 'rodillo')],
      ['Marcador', LS.que === 'marcador', pone('que', 'marcador')],
      ['Fino', LS.que === 'fino', pone('que', 'fino')],
      ['Borrador', LS.que === 'borrador', pone('que', 'borrador')],
    ]),
    r = el('input'),
    c = el('input'),
    b = el('div', 'obF');
  Object.assign(r, { type: 'range', min: 6, max: 90, value: LS.tam });
  r.setAttribute('aria-label', 'Grosor');
  r.addEventListener('input', () => (LS.tam = +r.value));
  a.append(el('span', 't', 'Grosor'), r);
  Object.assign(c, { type: 'color', value: LS.color });
  c.setAttribute('aria-label', 'Color a gusto');
  c.addEventListener('change', () => ((LS.color = c.value), barraLienzo()));
  b.append(c);
  for (const q of COLORES_D) {
    const p = el('button', 'obP', '', pone('color', q));
    p.style.background = q;
    p.setAttribute('aria-label', 'Color ' + q);
    p.setAttribute('aria-pressed', String(q === LS.color));
    b.append(p);
  }
  const f = chips('', [
    ['Cuadrado', LS.r === 1, () => (tamLienzo(1), barraLienzo())],
    ['Ancho', LS.r === 2, () => (tamLienzo(2), barraLienzo())],
    ['Alto', LS.r === 0.6, () => (tamLienzo(0.6), barraLienzo())],
    ['Deshacer', null, () => LS.antes.length && LG.putImageData(LS.antes.pop(), 0, 0)],
    ['Empezar de nuevo', null, () => tamLienzo(LS.r)],
    ['Cancelar', null, cerrarLienzo],
  ]);
  const listo = el('button', 'b g', 'Listo, a la pared', terminarLienzo);
  f.prepend(listo);
  caja.replaceChildren(LC, a, b, f);
}
addEventListener(
  'keydown',
  e => {
    if (LI.hidden) return;
    e.stopImmediatePropagation();
    if (e.code === 'Escape') cerrarLienzo();
    else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
      e.preventDefault();
      if (LS.antes.length) LG.putImageData(LS.antes.pop(), 0, 0);
    }
  },
  true,
);
