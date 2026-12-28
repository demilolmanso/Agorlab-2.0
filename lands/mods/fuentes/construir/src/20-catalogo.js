// ==================== 2. el catálogo: de qué se puede construir ====================
// Otros mods suman lo suyo con window.CONSTRUIR (está explicado al final de este archivo). Lo que trae este mod usa lo mismo.
const PAREDES = new Map(),
  ACABADOS = { pared: new Map(), piso: new Map(), techo: new Map() },
  ABERTURAS = new Map(),
  TECHOS = new Map(),
  MUEBLES = new Map(),
  CATEGORIAS = ['living', 'comedor', 'cocina', 'dormitorio', 'baño', 'luces', 'deco', 'jardín'];
let catalogoV = 0;
// lo de otro mod lleva su nombre adelante: "ciber:neon". Así dos packs no se pisan
const conNombre = id => (MOTOR.actual && MOTOR.actual !== 'construir' ? MOTOR.actual + ':' : '') + id;
const rgb = c => {
  const n = parseInt((c || '#ffffff').slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

// ---------- texturas: una pila de hojas de 64 x 64, 1 metro cada una ----------
const LADO = 64,
  U_TX = 18;
let hojas = [], // el dibujo de cada una
  TXA = null,
  txMax = 0;
function subirHojas() {
  if (hojas.length > txMax || !TXA) {
    if (TXA) gl.deleteTexture(TXA);
    txMax = Math.max(64, Math.ceil(hojas.length / 32) * 32);
    TXA = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + U_TX);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, TXA);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 7, gl.RGBA8, LADO, LADO, txMax);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    hojas.forEach(h => (h.lista = false));
  }
  gl.activeTexture(gl.TEXTURE0 + U_TX);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, TXA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  let n = 0;
  hojas.forEach((h, i) => {
    if (h.lista) return;
    h.lista = true;
    n++;
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LADO, LADO, 1, gl.RGBA, gl.UNSIGNED_BYTE, conAltura(h));
    if (i < 96) MATERIAL.set(h.mat, i * 4);
  });
  if (n) gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
}
// cómo es cada material: [aspereza (0 espejo, 1 mate), metal, relieve, desgaste]
const MATERIAL = new Float32Array(96 * 4);
// el alto de cada punto va en el alfa: las juntas quedan hundidas y agarran sombra
function conAltura(h) {
  const d = h.c.getContext('2d').getImageData(0, 0, LADO, LADO).data;
  let a = 255,
    b = 0;
  const l = new Float32Array(LADO * LADO);
  for (let i = 0; i < l.length; i++) {
    l[i] = h.altura ? h.altura(i % LADO, (i / LADO) | 0) * 255 : (d[i * 4] + d[i * 4 + 1] * 2 + d[i * 4 + 2]) / 4;
    a = Math.min(a, l[i]);
    b = Math.max(b, l[i]);
  }
  const k = h.altura ? 1 : 255 / Math.max(b - a, 6);
  if (h.altura) a = 0;
  for (let i = 0; i < l.length; i++) d[i * 4 + 3] = clamp((l[i] - a) * k, 0, 255);
  return new Uint8Array(d.buffer);
}
function hoja({ dibujar, imagen, puntos, mat, altura }) {
  const c = document.createElement('canvas');
  c.width = c.height = LADO;
  const g = c.getContext('2d'),
    h = { c, lista: false, mat: mat || [0.75, 0, 0.35, 0.6], altura };
  g.fillStyle = '#fff';
  g.fillRect(0, 0, LADO, LADO);
  if (puntos) {
    const im = g.createImageData(LADO, LADO);
    for (let y = 0; y < LADO; y++)
      for (let x = 0; x < LADO; x++) {
        const v = puntos(x, y),
          q = Array.isArray(v) ? v : [v, v, v];
        for (let i = 0; i < 3; i++) im.data[(y * LADO + x) * 4 + i] = clamp(q[i], 0, 1) * 255;
        im.data[(y * LADO + x) * 4 + 3] = 255;
      }
    g.putImageData(im, 0, 0);
  } else if (dibujar) dibujar(g, LADO);
  else if (imagen)
    abrirIm(imagen).then(
      i => {
        g.drawImage(i, 0, 0, LADO, LADO);
        h.lista = false;
        catalogoV++;
      },
      () => console.error('No pude abrir la imagen de un acabado'),
    );
  hojas.push(h);
  return hojas.length - 1;
}
// azar parejo: el mismo punto da siempre lo mismo
const azar = (x, y, s = 0) => {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const suave = (x, y, c, s = 0) => {
  // ruido de manchas de c píxeles, que se repite cada 64
  const n = LADO / c,
    X = x / c,
    Y = y / c,
    i = Math.floor(X),
    j = Math.floor(Y),
    a = X - i,
    b = Y - j,
    f = q => q * q * (3 - 2 * q),
    p = (u, v) => azar(((u % n) + n) % n, ((v % n) + n) % n, s);
  return (p(i, j) * (1 - f(a)) + p(i + 1, j) * f(a)) * (1 - f(b)) + (p(i, j + 1) * (1 - f(a)) + p(i + 1, j + 1) * f(a)) * f(b);
};
const PUNTOS = {
  liso: (x, y) => 0.965 + azar(x, y) * 0.02,
  revoque: (x, y) => 0.88 + suave(x, y, 8) * 0.08 + azar(x, y) * 0.05,
  ladrillo: (x, y) => {
    const f = y >> 3,
      X = (x + (f % 2) * 8) & 63;
    if ((y & 7) === 0 || (X & 15) === 0) return [0.93, 0.95, 0.98];
    const t = 0.66 + azar(X >> 4, f, 3) * 0.3;
    return t * (0.93 + azar(x, y) * 0.1) * ((y & 7) === 7 ? 0.86 : 1);
  },
  tablas: (x, y) => ((y & 15) === 15 ? 0.6 : (y & 15) === 14 ? 0.82 : 0.9 + azar(0, y >> 4, 5) * 0.06 + suave(x >> 2, y, 4, 2) * 0.05),
  listones: (x, y) => ((x & 7) === 0 ? 0.52 : 0.84 + azar(x >> 3, 1, 5) * 0.12 + suave(x, y >> 2, 4, 2) * 0.06),
  piedra: (x, y) => {
    let a = 9,
      b = 9,
      q = 0;
    for (let i = -1; i < 5; i++)
      for (let j = -1; j < 7; j++) {
        const u = ((i % 4) + 4) % 4,
          v = ((j % 6) + 6) % 6,
          d = Math.hypot((x / 16 - i - azar(u, v, 1)) * 0.8, (y / 10.667 - j - azar(u, v, 2)) * 0.8);
        if (d < a) [b, a, q] = [a, d, azar(u, v, 7)];
        else if (d < b) b = d;
      }
    return b - a < 0.09 ? 0.5 : (0.7 + q * 0.28) * (0.95 + azar(x, y) * 0.07);
  },
  azulejo: (x, y) => ((x & 15) === 0 || (y & 15) === 0 ? 0.72 : (x & 15) === 1 || (y & 15) === 15 ? 1 : 0.93 + azar(x >> 4, y >> 4) * 0.04),
  rayas: x => ((x >> 3) & 1 ? 1 : 0.86),
  flores: (x, y) => {
    const X = (x + ((y >> 4) & 1) * 8) & 15,
      Y = y & 15,
      d = Math.abs(X - 8) + Math.abs(Y - 8);
    return d < 2 ? [1, 0.8, 0.62] : d < 4 && (X === 8 || Y === 8 || d === 3) ? [0.8, 0.62, 0.62] : X === 8 && Y > 11 ? [0.7, 0.82, 0.66] : 0.97;
  },
  rombos: (x, y) => ((((x + y) >> 3) + ((x - y + 128) >> 3)) & 1 ? 0.99 : 0.88),
  hormigon: (x, y) =>
    ((x === 8 || x === 56) && (y === 12 || y === 52) ? 0.45 : 0.74 + suave(x, y, 16) * 0.16 + azar(x, y) * 0.06) * (y === 0 || x === 0 ? 0.8 : 1),
  chapa: x => 0.72 + 0.28 * (0.5 + 0.5 * Math.sin((x / 64) * Math.PI * 16)),
  boiserie: (x, y) => {
    const X = x & 31,
      a = X === 4 || X === 27 || y === 6 || y === 57,
      b = X > 4 && X < 27 && y > 6 && y < 57;
    return a ? 0.7 : b ? 0.93 : X === 0 ? 0.8 : 0.985;
  },
  parquet: (x, y) => {
    const f = y >> 3,
      X = (x + f * 23) & 63;
    return (y & 7) === 0 || (X & 31) === 0 ? 0.55 : 0.74 + azar(X >> 5, f, 4) * 0.2 + suave(x >> 2, y, 2, 6) * 0.06;
  },
  espiga: (x, y) => {
    const m = (x >> 4) & 1,
      Y = (y + (m ? x & 15 : 15 - (x & 15))) & 63;
    return (Y & 7) === 0 || (x & 15) === 0 ? 0.58 : 0.76 + azar(Y >> 3, x >> 4, 9) * 0.2;
  },
  damero: (x, y) => ((x & 31) === 0 || (y & 31) === 0 ? 0.55 : ((x >> 5) + (y >> 5)) & 1 ? 0.97 : 0.2),
  ceramica: (x, y) => ((x & 31) === 0 || (y & 31) === 0 ? 0.66 : 0.88 + azar(x >> 5, y >> 5) * 0.07 + suave(x, y, 8) * 0.05),
  marmol: (x, y) => {
    if (x === 0 || y === 0) return 0.75;
    const v = Math.abs(suave(x, y, 32, 3) + suave(x, y, 16, 4) * 0.5 + suave(x, y, 8, 5) * 0.25 - 0.87);
    return 0.99 - Math.max(0, 0.07 - v) * 4.2;
  },
  alfombra: (x, y) => 0.8 + azar(x, y) * 0.2,
  laja: (x, y) => PUNTOS.piedra(x, y) * 0.96 + 0.03,
  deck: (x, y) => ((y & 7) === 0 ? 0.3 : 0.76 + azar(0, y >> 3, 8) * 0.2 + suave(x >> 2, y, 2, 3) * 0.06),
  venecita: (x, y) => ((x & 7) === 0 || (y & 7) === 0 ? 0.92 : 0.6 + azar(x >> 3, y >> 3, 5) * 0.4),
  tierra: (x, y) => {
    // tierra con piedritas
    const c = azar(x >> 2, y >> 2, 11) > 0.93 ? 0.16 : 0;
    return 0.66 + suave(x, y, 16, 7) * 0.16 + suave(x, y, 4, 8) * 0.12 + azar(x, y) * 0.07 + c;
  },
  cesped: (x, y) => 0.62 + azar(x, y) * 0.3 + suave(x, y, 8) * 0.12,
  tejas: (x, y) => {
    const Y = y & 15,
      c = Math.abs(((x & 7) - 3.5) / 3.5);
    return (1 - c * c * 0.42) * (0.72 + (Y / 15) * 0.26) * (Y === 0 ? 0.55 : 1) * (0.9 + azar(x >> 3, y >> 4, 2) * 0.14);
  },
  tejuelas: (x, y) => {
    const f = y >> 3,
      X = (x + (f & 1) * 5 + f * 3) & 63;
    return (y & 7) === 7 ? 0.5 : (X & 7) === 0 ? 0.6 : 0.72 + azar(X >> 3, f, 6) * 0.24;
  },
  paja: (x, y) => 0.62 + azar(x, y >> 3) * 0.3 + ((y & 15) === 15 ? -0.2 : 0),
};
const MATES = {
  liso: [0.62, 0, 0, 0.25],
  revoque: [0.94, 0, 0.3, 0.55],
  ladrillo: [0.86, 0, 0.75, 1],
  tablas: [0.55, 0, 0.6, 0.7],
  listones: [0.5, 0, 0.7, 0.7],
  piedra: [0.82, 0, 0.8, 1],
  azulejo: [0.14, 0, 0.45, 0.25],
  boiserie: [0.48, 0, 0.5, 0.3],
  rayas: [0.85, 0, 0, 0.3],
  flores: [0.85, 0, 0, 0.3],
  rombos: [0.8, 0, 0, 0.3],
  hormigon: [0.72, 0, 0.28, 1],
  chapa: [0.36, 0.75, 1.1, 0.8],
  parquet: [0.34, 0, 0.3, 0.5],
  espiga: [0.32, 0, 0.3, 0.5],
  deck: [0.62, 0, 0.6, 1],
  ceramica: [0.2, 0, 0.4, 0.4],
  damero: [0.13, 0, 0.35, 0.25],
  marmol: [0.09, 0, 0.2, 0.25],
  alfombra: [1, 0, 0.45, 0.6],
  laja: [0.7, 0, 0.7, 1],
  venecita: [0.12, 0, 0.45, 0.2],
  tierra: [1, 0, 0.8, 1],
  cesped: [1, 0, 0.9, 0.8],
  tejas: [0.7, 0, 1.1, 1],
  tejuelas: [0.78, 0, 0.8, 1],
  paja: [1, 0, 0.9, 1],
};
// donde lo claro no es lo alto (juntas blancas, dibujos pintados) la altura se dice aparte
const junta = (n, corre = 0) => (x, y) => ((x + ((y / n) & 1) * corre) % (n === 8 && corre ? 16 : n) === 0 || y % n === 0 ? 0 : 1);
const ALTURAS = {
  ladrillo: (x, y) => (junta(8, 8)(x, y) ? 0.72 + azar(((x + ((y >> 3) & 1) * 8) & 63) >> 4, y >> 3, 3) * 0.2 + azar(x, y) * 0.08 : 0),
  venecita: junta(8),
  damero: junta(32),
  ceramica: junta(32),
  marmol: junta(64),
  azulejo: junta(16),
};
const acabado = (para, id, nombre, puntos, ...colores) => sumarAcabado({ para, id, nombre, puntos: PUNTOS[puntos], colores, mat: MATES[puntos], altura: ALTURAS[puntos] });
function sumarAcabado(o) {
  o.mat ||= [o.aspereza ?? 0.75, o.metal ?? 0, o.relieve ?? 0.35, o.desgaste ?? 0.6];
  const id = conNombre(o.id),
    capa = hoja(o),
    colores = (o.colores?.length ? o.colores : ['#ffffff']).map(c => c.toLowerCase());
  for (const p of [].concat(o.para || 'pared')) ACABADOS[p].set(id, { id, nombre: o.nombre || o.id, capa, colores, dibujo: o.puntos || id, brillo: o.brillo ? 1 : 0, luz: o.luz ? 1 : 0 });
  catalogoV++;
  sucio = true;
  return id;
}
acabado('pared', 'liso', 'Pintura', 'liso', '#f4efe4', '#ffffff', '#e8d6b8', '#d9b8a0', '#c98f6b', '#b9c7b0', '#8fa89a', '#a9bccb', '#6f8aa3', '#d8b7bb', '#7d6a86', '#4a4e57', '#e2b94f', '#a8483d');
acabado('pared', 'revoque', 'Revoque', 'revoque', '#f1ece0', '#e6d3b0', '#d8a878', '#c97f5e', '#b7c3b2', '#9fb4c4', '#d4b0ac', '#8c8f94', '#e9c46a', '#5c6672');
acabado('pared', 'ladrillo', 'Ladrillo a la vista', 'ladrillo', '#b5583c', '#c9835c', '#8c4534', '#d9cfc0', '#6b6460', '#efe9de');
acabado('pared', 'tablas', 'Tablas de madera', 'tablas', '#f2efe8', '#a9bccb', '#8a6a4a', '#7f9a7a', '#d9c58c', '#4a5a6a', '#a34a3a');
acabado('pared', 'listones', 'Listones', 'listones', '#a8744a', '#7a5236', '#d2ae82', '#4c3a30', '#eae4d8');
acabado('pared', 'piedra', 'Piedra', 'piedra', '#b4aea2', '#c9b89a', '#8a8d90', '#6f655c');
acabado('pared', 'azulejo', 'Azulejos', 'azulejo', '#f5f7f6', '#a8cdd0', '#7fa88e', '#e2c9a0', '#3f5f78', '#d79a92');
acabado('pared', 'boiserie', 'Molduras', 'boiserie', '#f3f0e9', '#a7b5a8', '#8fa0b2', '#5b4a40', '#d8c3b2');
acabado('pared', 'rayas', 'Papel a rayas', 'rayas', '#e9dcc4', '#b9cbd6', '#d9b3ae', '#a9b89a', '#8c7a9a');
acabado('pared', 'flores', 'Papel con flores', 'flores', '#f3e9d6', '#d7e0d2', '#e6d2d4', '#cfd9e4');
acabado('pared', 'rombos', 'Papel con rombos', 'rombos', '#e6dcc8', '#9fb0a4', '#c49a86', '#66788c');
acabado(['pared', 'piso'], 'hormigon', 'Hormigón', 'hormigon', '#c4c2bc', '#9c9d9e', '#77787a', '#d8cfbf');
acabado(['pared', 'techo'], 'chapa', 'Chapa', 'chapa', '#c2c8cc', '#8b3a30', '#4f6b58', '#4b6078', '#3c3e42', '#e4e0d4');
acabado('piso', 'parquet', 'Parquet', 'parquet', '#b98352', '#8f5c36', '#d9b184', '#5e4030', '#b7a48e', '#7a7168');
acabado('piso', 'espiga', 'Parquet espiga', 'espiga', '#b07a4a', '#d2a878', '#6d4a34', '#a39484');
acabado('piso', 'deck', 'Deck', 'deck', '#a9764c', '#7c5a40', '#8f8a82', '#c9a478');
acabado('piso', 'ceramica', 'Cerámica', 'ceramica', '#d9cdb8', '#e9e6df', '#b46a4a', '#8f9a9c', '#5a5c60');
acabado('piso', 'damero', 'Damero', 'damero', '#f3f0ea', '#e6c9a0', '#a9c4cc', '#d9a39a');
acabado('piso', 'marmol', 'Mármol', 'marmol', '#f3f1ec', '#d8c6ae', '#9db0a6', '#5a5c62');
acabado('piso', 'alfombrado', 'Alfombrado', 'alfombra', '#b7a68e', '#8c3f3a', '#5a6a80', '#7f8f74', '#d9d2c4', '#4a4650');
acabado('piso', 'cristal', 'Vidrio', 'liso', '#cfe9ee', '#9fc7d4', '#e8d9b0', '#d8b7bb');
acabado('piso', 'laja', 'Piedra laja', 'laja', '#a8a296', '#c2ac8a', '#85898c');
acabado('piso', 'ladrillopiso', 'Ladrillo', 'ladrillo', '#a9573e', '#c18a66', '#8c8880');
acabado(['piso', 'pared'], 'venecita', 'Venecitas', 'venecita', '#6fb3c4', '#e6e4dc', '#7fae8c', '#3f6a94', '#c98a7a');
acabado('piso', 'tierra', 'Tierra', 'tierra', '#7a5a40', '#5e4634', '#9a7a56', '#8a8378');
acabado('piso', 'cesped', 'Césped', 'cesped', '#6f8a3e', '#8a9a4e', '#4f7040');
acabado('techo', 'tejas', 'Tejas', 'tejas', '#b4573a', '#8f4030', '#c98458', '#5c5a5c', '#3f4a58');
acabado('techo', 'tejuelas', 'Tejuelas', 'tejuelas', '#5e6066', '#7d5a44', '#8c8f8c', '#4a5a4e', '#8a3f38');
acabado('techo', 'paja', 'Paja', 'paja', '#c2a35e', '#a08450');
acabado('techo', 'membrana', 'Losa', 'hormigon', '#b9b6ae', '#8b8c8c', '#d9d4c8');
const CAPA_MADERA = hoja({ puntos: (x, y) => 0.86 + suave(x, y >> 3, 4, 2) * 0.16, mat: [0.5, 0, 0.14, 0.4] }),
  CAPA_TELA = hoja({ puntos: (x, y) => 0.88 + ((x ^ y) & 1) * 0.06 + azar(x, y) * 0.08, mat: [0.96, 0, 0.3, 0.3] });
// cualquier textura sirve para cualquier cosa: "para" es solo cuáles van primero en la lista
const PARAS = ['pared', 'piso', 'techo'];
const acab = (para, id) => {
  for (const p of [para, ...PARAS]) {
    const a = ACABADOS[p].get(id);
    if (a) return a;
  }
  return ACABADOS[para].values().next().value;
};
function todasLasTexturas(para) {
  const l = [],
    visto = new Set();
  for (const p of [para, ...PARAS])
    for (const a of ACABADOS[p].values()) {
      if (visto.has(a.dibujo)) continue;
      visto.add(a.dibujo);
      l.push(a);
    }
  return l;
}

// ---------- pintar por partes: el marco, la hoja, las patas, el vidrio, la luz... ----------
const colorDe = v => (Array.isArray(v) ? v[0] : v) || 0,
  _ropa = new WeakMap();
// { '': [color, textura], parte: [color, textura] } o null si es de un solo color
function ropaDe(v) {
  if (!Array.isArray(v)) return null;
  let q = _ropa.get(v);
  if (!q) {
    q = { '': [v[0], v[1]] };
    for (let i = 2; i < v.length; i += 3) q[v[i]] = [v[i + 1], v[i + 2]];
    _ropa.set(v, q);
  }
  return q;
}
const parteDe = (v, k) => ropaDe(v)?.[k] || (k ? [0, ''] : [colorDe(v), '']);
function vestir(v, k, color, tela) {
  const q = { ...(ropaDe(v) || { '': [v || 0, ''] }), [k]: [color || 0, tela || ''] },
    l = [...q['']];
  for (const p of Object.keys(q).sort()) if (p && (q[p][0] || q[p][1])) l.push(p, ...q[p]);
  return l.length === 2 && !l[1] ? l[0] || 0 : l;
}
// lo que cambia el modelo en sí (el color principal no: ese va aparte en cada copia)
const firmaDe = v => (Array.isArray(v) && (v[1] || v.length > 2) ? '~' + v.slice(1).join() : '');
const aHex = c => '#' + c.map(q => Math.round(clamp(q, 0, 255)).toString(16).padStart(2, '0')).join('');
const COLOR_VIDRIO = '#96b9c8';
// qué partes tiene algo: [{ k, nombre, color (el de fábrica), lisa (sin textura) }]
const _partes = new WeakMap();
function partesDe(def) {
  if (_partes.has(def)) return _partes.get(def);
  const l = [],
    va = (k, nombre, color, lisa) => l.some(q => q.k === k) || l.push({ k, nombre, color, lisa }),
    caja =
      (principal, clave) =>
      (a, b, c, d, e, f, col, brilla) => {
        if (col === 'vidrio') va('vidrio', 'Vidrio', COLOR_VIDRIO, true);
        else if (brilla) va(col[0] === 'c' ? clave : col, 'Luz', col[0] === 'c' ? def.colores[0] : col, true);
        else if (col[0] === 'c') va(clave, principal, def.colores[0]);
        else va(col, def.clase ? 'Manija' : '', col);
      };
  if (def.clase) {
    if (def.dibujar) def.dibujar(caja(def.hojas.length ? 'Marco' : 'Color', ''));
    for (const h of def.hojas) h.dibujar(caja('Hoja', 'hoja'));
  } else if (def.dibujar) def.dibujar(caja('Color', ''));
  else {
    if (def.pal) {
      for (const [c, , m] of def.pal) {
        if (m & 1) continue;
        if (m & 2) va('vidrio', 'Vidrio', COLOR_VIDRIO, true);
        else if (c === '#') va('', 'Principal', def.colores[0]);
        else va(c, '', c);
      }
      const e = def.pal.find(q => q[2] & 1 && def.prende !== 'tele');
      if (e) va('luz', 'Luz', e[0], true);
    }
    for (const [, , , , , , col, brilla] of def.partes || []) caja('Principal', '')(0, 0, 0, 0, 0, 0, col, brilla);
    for (const col of new Set(def.modelo ? def.modelo.colores || ['c'] : [])) caja('Principal', '')(0, 0, 0, 0, 0, 0, col);
    if (def.luz !== undefined || def.prende) va('luz', 'Luz', def.colorLuz || aHex((COLOR_LUZ[def.prende] || TIBIA).map(q => q * 255)), true);
  }
  l.sort((a, b) => (a.k ? 1 : 0) - (b.k ? 1 : 0));
  let i = 2;
  for (const q of l) q.nombre ||= 'Parte ' + i++;
  _partes.set(def, l);
  return l;
}

// ---------- paredes: la entera y las bajas ----------
// cierra: hace cuartos. dibujar(B): con cajas B(u0, u1, y0, y1, w0, w1, color, brilla), en metros. u va a lo largo (0 a 1) y w a lo ancho
const sumarPared = o => {
  const id = conNombre(o.id);
  PAREDES.set(id, { alto: H, grosor: GRUESO, cierra: !!(o.alto === undefined || o.cierra), colores: ['#f3efe6'], ...o, id });
  catalogoV++;
  return id;
};
sumarPared({ id: 'entera', nombre: 'Pared' });
sumarPared({ id: 'media', nombre: 'Media pared', alto: 1 });
sumarPared({
  id: 'cristal',
  nombre: 'Pared de vidrio',
  cierra: true,
  colores: ['#3c4650', '#f3efe6', '#b7bcc0', '#8a5a3a'],
  dibujar: B => {
    B(0, 1, 0.1, 2.9, -0.02, 0.02, 'vidrio');
    B(0, 1, 0, 0.1, -0.06, 0.06, 'c');
    B(0, 1, 2.66, 3, -0.06, 0.06, 'c');
    B(-0.035, 0.035, 0, 3, -0.05, 0.05, 'c');
    B(0.965, 1.035, 0, 3, -0.05, 0.05, 'c');
  },
  // con un techo inclinado encima, el vidrio sigue hasta el techo: sin la viga de arriba (ver techo, en 30-malla.js)
  sube: B => {
    B(0, 1, 0.1, 3, -0.02, 0.02, 'vidrio', 'abierto');
    B(0, 1, 0, 0.1, -0.06, 0.06, 'c');
    B(-0.035, 0.035, 0, 3, -0.05, 0.05, 'c');
    B(0.965, 1.035, 0, 3, -0.05, 0.05, 'c');
  },
});
sumarPared({
  id: 'baranda',
  nombre: 'Baranda',
  alto: 1,
  colores: ['#f3efe6', '#2f3236', '#8a5a3a', '#b7bcc0'],
  dibujar: B => {
    B(0, 1, 0.92, 0.98, -0.035, 0.035, 'c');
    B(0, 1, 0.08, 0.12, -0.02, 0.02, 'c');
    for (let i = 0; i < 8; i++) B(i / 8 + 0.045, i / 8 + 0.075, 0.12, 0.92, -0.015, 0.015, 'c');
    B(-0.03, 0.03, 0, 1.02, -0.03, 0.03, 'c');
    B(0.97, 1.03, 0, 1.02, -0.03, 0.03, 'c');
  },
});
sumarPared({
  id: 'vidrio',
  nombre: 'Baranda de vidrio',
  alto: 1,
  colores: ['#b7bcc0', '#2f3236', '#f3efe6'],
  dibujar: B => {
    B(0.02, 0.98, 0.06, 0.95, -0.01, 0.01, 'vidrio');
    B(0, 1, 0.95, 0.99, -0.03, 0.03, 'c');
    B(0, 1, 0, 0.06, -0.03, 0.03, 'c');
  },
});
sumarPared({
  id: 'cerca',
  nombre: 'Cerca de madera',
  alto: 1.1,
  colores: ['#f3efe6', '#9a6a44', '#5e4636', '#7f9a7a'],
  dibujar: B => {
    B(0, 1, 0.3, 0.38, -0.05, -0.02, 'c');
    B(0, 1, 0.78, 0.86, -0.05, -0.02, 'c');
    for (let i = 0; i < 5; i++) B(i / 5 + 0.04, i / 5 + 0.16, 0.05, 1.02 + (i % 2) * 0.05, -0.02, 0.01, 'c');
    B(-0.05, 0.05, 0, 1.12, -0.07, 0.03, 'c');
    B(0.95, 1.05, 0, 1.12, -0.07, 0.03, 'c');
  },
});
sumarPared({
  id: 'reja',
  nombre: 'Reja',
  alto: 1.8,
  colores: ['#24272b', '#5c6468', '#3f5a48', '#f3efe6'],
  dibujar: B => {
    B(0, 1, 0.15, 0.19, -0.015, 0.015, 'c');
    B(0, 1, 1.5, 1.54, -0.015, 0.015, 'c');
    for (let i = 0; i < 9; i++) B(i / 9 + 0.045, i / 9 + 0.067, 0.04, 1.72, -0.011, 0.011, 'c');
    B(-0.03, 0.03, 0, 1.82, -0.03, 0.03, 'c');
    B(0.97, 1.03, 0, 1.82, -0.03, 0.03, 'c');
  },
});

// ---------- puertas y ventanas ----------
// ancho: metros de pared que ocupa (1 a 4). hueco: [desde, hasta, abajo, arriba]. dibujar(B): lo que no se mueve.
// hojas: lo que se abre solo cuando alguien se acerca: { eje, dibujar(B) } gira desde "eje"; { eje, desliza: metros } corre; { eje, sube, pliega: [dónde empieza, cuánto mide, cuánto recorre] } se acuesta abajo del techo
const sumarAbertura = clase => o => {
  const id = conNombre(o.id);
  ABERTURAS.set(id, { ancho: 1, pasa: clase === 'puerta', colores: ['#f3efe6', '#7a4d30', '#2f3236'], hojas: [], ...o, id, clase });
  catalogoV++;
  sucio = true;
  return id;
};
const sumarPuerta = sumarAbertura('puerta'),
  sumarVentana = sumarAbertura('ventana');
const FONDO = GRUESO / 2 + 0.02; // el marco sobresale un poco de la pared
const marco = (B, a, b, y0, y1, g = 0.05, abajo = true) => {
  B(a, a + g, y0, y1, -FONDO, FONDO, 'c');
  B(b - g, b, y0, y1, -FONDO, FONDO, 'c');
  B(a, b, y1 - g, y1, -FONDO, FONDO, 'c');
  if (abajo) B(a - 0.03, b + 0.03, y0 - 0.02, y0 + g * 0.8, -FONDO - 0.04, FONDO + 0.04, 'c');
};
const hojaLlena = (largo, alto, vidrio) => B => {
  if (vidrio) {
    B(-0.02, 0.1, 0, alto + 0.03, -0.02, 0.02, 'c');
    B(largo - 0.1, largo + 0.02, 0, alto + 0.03, -0.02, 0.02, 'c');
    B(0.1, largo - 0.1, 0, 0.28, -0.02, 0.02, 'c');
    B(0.1, largo - 0.1, alto - 0.1, alto + 0.03, -0.02, 0.02, 'c');
    B(0.1, largo - 0.1, 0.28, alto - 0.1, -0.008, 0.008, 'vidrio');
  } else {
    // se mete un poquito en el marco, y una hoja sobre la otra: así no quedan rendijas
    B(-0.02, largo + 0.02, 0, alto + 0.03, -0.02, 0.02, 'c');
    for (const [a, b] of [
      [0.12, 0.9],
      [1.08, alto - 0.12],
    ])
      B(0.12, largo - 0.12, a, b, -0.028, 0.028, 'c');
  }
  const m = Math.max(0.06, largo - 0.11);
  B(m, m + 0.05, 0.98, 1.02, -0.06, 0.06, '#c9b27a');
};
sumarPuerta({
  id: 'simple',
  nombre: 'Puerta',
  hueco: [0.06, 0.94, 0, 2.1],
  dibujar: B => marco(B, 0.06, 0.94, 0, 2.1, 0.05, false),
  hojas: [{ eje: 0.115, dibujar: hojaLlena(0.77, 2.04) }],
  colores: ['#7a4d30', '#f3efe6', '#2f3236', '#a8483d', '#4b6b58', '#3f5a78'],
});
// ocupa dos metros de pared y va en el medio: para los frentes de ancho par, como el de una casa que es todo techo
sumarPuerta({
  id: 'centrada',
  nombre: 'Puerta centrada',
  ancho: 2,
  hueco: [0.56, 1.44, 0, 2.1],
  dibujar: B => marco(B, 0.56, 1.44, 0, 2.1, 0.05, false),
  hojas: [{ eje: 0.615, dibujar: hojaLlena(0.77, 2.04) }],
  colores: ['#7a4d30', '#f3efe6', '#2f3236', '#a8483d', '#4b6b58', '#3f5a78'],
});
sumarPuerta({
  id: 'vidriada',
  nombre: 'Puerta con vidrio',
  hueco: [0.06, 0.94, 0, 2.1],
  dibujar: B => marco(B, 0.06, 0.94, 0, 2.1, 0.05, false),
  hojas: [{ eje: 0.115, dibujar: hojaLlena(0.77, 2.04, true) }],
});
sumarPuerta({
  id: 'doble',
  nombre: 'Puerta doble',
  ancho: 2,
  hueco: [0.2, 1.8, 0, 2.25],
  dibujar: B => marco(B, 0.2, 1.8, 0, 2.25, 0.05, false),
  hojas: [
    { eje: 0.255, dibujar: hojaLlena(0.74, 2.19) },
    { eje: 1.745, reves: true, dibujar: hojaLlena(0.74, 2.19) },
  ],
  colores: ['#7a4d30', '#f3efe6', '#2f3236', '#a8483d', '#4b6b58'],
});
sumarPuerta({
  id: 'balcon',
  nombre: 'Puerta balcón',
  ancho: 2,
  hueco: [0.08, 1.92, 0, 2.3],
  dibujar: B => marco(B, 0.08, 1.92, 0, 2.3, 0.05, false),
  hojas: [
    { eje: 0.135, dibujar: hojaLlena(0.86, 2.24, true) },
    { eje: 1.865, reves: true, dibujar: hojaLlena(0.86, 2.24, true) },
  ],
});
sumarPuerta({
  id: 'corrediza',
  nombre: 'Puerta corrediza',
  ancho: 2,
  hueco: [0.04, 1.96, 0, 2.3],
  colores: ['#2f3236', '#f3efe6', '#b7bcc0'],
  dibujar: B => {
    marco(B, 0.04, 1.96, 0, 2.3, 0.05, false);
    B(1.0, 1.05, 0, 2.25, 0.01, 0.05, 'c');
    B(1.05, 1.91, 0, 0.08, 0.01, 0.05, 'c');
    B(1.05, 1.91, 0.08, 2.25, 0.025, 0.035, 'vidrio');
  },
  hojas: [
    {
      eje: 0.09,
      desliza: 0.86,
      dibujar: B => {
        B(-0.02, 0.05, 0, 2.27, -0.04, 0.01, 'c');
        B(0.88, 0.95, 0, 2.27, -0.04, 0.01, 'c');
        B(0.05, 0.88, 0, 0.08, -0.04, 0.01, 'c');
        B(0.05, 0.88, 0.08, 2.27, -0.025, -0.015, 'vidrio');
      },
    },
  ],
});
sumarPuerta({
  id: 'arco',
  nombre: 'Abertura',
  hueco: [0.04, 0.96, 0, 2.35],
  dibujar: B => marco(B, 0.04, 0.96, 0, 2.35, 0.04, false),
});
sumarPuerta({
  id: 'arcodoble',
  nombre: 'Abertura grande',
  ancho: 2,
  hueco: [0.04, 1.96, 0, 2.45],
  dibujar: B => marco(B, 0.04, 1.96, 0, 2.45, 0.04, false),
});
sumarPuerta({
  id: 'garage',
  nombre: 'Portón',
  ancho: 3,
  hueco: [0.1, 2.9, 0, 2.4],
  colores: ['#e4e0d4', '#8b8f94', '#7a4d30', '#2f3236'],
  dibujar: B => marco(B, 0.1, 2.9, 0, 2.4, 0.06, false),
  // cinco paños que suben por un riel y quedan acostados abajo del techo, como los de verdad
  hojas: [0, 1, 2, 3, 4].map(i => ({
    eje: 0.16,
    sube: 2.1,
    pliega: [i * 0.472, 0.472, 2.4],
    dibujar: B => {
      B(-0.02, 2.7, i * 0.472, (i + 1) * 0.472, -0.02, 0.01, 'c');
      B(0, 2.68, 0.012 + i * 0.472, 0.46 + i * 0.472, -0.03, 0.02, 'c');
    },
  })),
});
const ventana = (id, nombre, ancho, a, b, y0, y1, verticales, horizontales, mas) =>
  sumarVentana({
    id,
    nombre,
    ancho,
    hueco: [a, b, y0, y1],
    dibujar: B => {
      marco(B, a, b, y0, y1);
      B(a + 0.05, b - 0.05, y0 + 0.04, y1 - 0.05, -0.006, 0.006, 'vidrio');
      for (let i = 1; i < verticales; i++) {
        const u = a + ((b - a) * i) / verticales;
        B(u - 0.018, u + 0.018, y0, y1, -0.03, 0.03, 'c');
      }
      for (let i = 1; i < horizontales; i++) {
        const y = y0 + ((y1 - y0) * i) / horizontales;
        B(a, b, y - 0.018, y + 0.018, -0.03, 0.03, 'c');
      }
      if (mas) mas(B);
    },
  });
ventana('simple1', 'Ventana', 1, 0.12, 0.88, 0.9, 2.2, 2, 2);
ventana('lisa', 'Ventana lisa', 1, 0.08, 0.92, 0.9, 2.2, 1, 1);
ventana('doble2', 'Ventana ancha', 2, 0.15, 1.85, 0.9, 2.2, 4, 2);
ventana('corrida', 'Ventana corrediza', 2, 0.1, 1.9, 0.9, 2.2, 2, 1);
ventana('ventanal', 'Ventanal', 2, 0.06, 1.94, 0.12, 2.5, 2, 1);
ventana('ventanal1', 'Ventanal angosto', 1, 0.06, 0.94, 0.12, 2.5, 1, 1);
ventana('grande3', 'Ventanal grande', 3, 0.06, 2.94, 0.12, 2.5, 3, 1);
ventana('alta', 'Banderola', 1, 0.12, 0.88, 1.75, 2.3, 1, 1);
ventana('altalarga', 'Banderola larga', 2, 0.1, 1.9, 1.8, 2.3, 3, 1);
ventana('postigos', 'Ventana con postigos', 2, 0.55, 1.45, 0.9, 2.2, 2, 3, B => {
  for (const u of [0.1, 1.45]) {
    B(u, u + 0.43, 0.88, 2.22, FONDO - 0.005, FONDO + 0.03, 'c');
    for (let i = 0; i < 9; i++) B(u + 0.05, u + 0.38, 0.96 + i * 0.135, 1.05 + i * 0.135, FONDO + 0.02, FONDO + 0.045, 'c');
  }
});

// ---------- techos ----------
// forma(a, b, p): a y b, el ancho y el largo ya con el alero; p, la pendiente. Devuelve { caras: [[[x, y, z], ...], ...], alto(x, z) }, con el 0 en una esquina
const ALERO = 0.4;
const sumarTecho = o => {
  const id = conNombre(o.id);
  TECHOS.set(id, { ...o, id });
  catalogoV++;
  return id;
};
sumarTecho({
  id: 'aguas2',
  nombre: 'A dos aguas',
  hastiales: true,
  forma: (a, b, p) => {
    const h = (b / 2) * p;
    return {
      caras: [
        [[0, 0, 0], [a, 0, 0], [a, h, b / 2], [0, h, b / 2]],
        [[a, 0, b], [0, 0, b], [0, h, b / 2], [a, h, b / 2]],
      ],
      alto: (x, z) => Math.min(z, b - z) * p,
    };
  },
});
sumarTecho({
  id: 'aguas4',
  nombre: 'A cuatro aguas',
  forma: (a, b, p) => {
    const m = Math.min(a, b) / 2,
      h = m * p,
      r = a >= b ? [[m, h, b / 2], [a - m, h, b / 2]] : [[a / 2, h, m], [a / 2, h, b - m]];
    return {
      caras:
        a >= b
          ? [
              [[0, 0, 0], [a, 0, 0], r[1], r[0]],
              [[a, 0, b], [0, 0, b], r[0], r[1]],
              [[0, 0, b], [0, 0, 0], r[0]],
              [[a, 0, 0], [a, 0, b], r[1]],
            ]
          : [
              [[0, 0, 0], [a, 0, 0], r[0]],
              [[a, 0, b], [0, 0, b], r[1]],
              [[0, 0, b], [0, 0, 0], r[0], r[1]],
              [[a, 0, 0], [a, 0, b], r[1], r[0]],
            ],
      alto: (x, z) => Math.min(x, a - x, z, b - z) * p,
    };
  },
});
sumarTecho({
  id: 'agua1',
  nombre: 'A un agua',
  hastiales: true,
  forma: (a, b, p) => ({
    caras: [[[0, 0, 0], [a, 0, 0], [a, b * p * 0.6, b], [0, b * p * 0.6, b]]],
    alto: (x, z) => z * p * 0.6,
  }),
});
sumarTecho({
  id: 'mansarda',
  nombre: 'Mansarda',
  forma: (a, b, p) => {
    const m = Math.min(1.1, Math.min(a, b) / 3),
      h = 1.2 + p;
    const q = [[m, h, m], [a - m, h, m], [a - m, h, b - m], [m, h, b - m]];
    return {
      caras: [
        [[0, 0, 0], [a, 0, 0], q[1], q[0]],
        [[a, 0, 0], [a, 0, b], q[2], q[1]],
        [[a, 0, b], [0, 0, b], q[3], q[2]],
        [[0, 0, b], [0, 0, 0], q[0], q[3]],
        q,
      ],
      alto: (x, z) => Math.min(1, Math.min(x, a - x, z, b - z) / m) * h,
    };
  },
});
sumarTecho({
  id: 'terraza',
  nombre: 'Terraza con borde',
  plano: true,
  forma: (a, b) => ({ caras: [], alto: () => 0 }),
});

// ---------- muebles ----------
const TINTES = ['#f3efe6', '#2b2b2e', '#8b5a3a', '#4a5568', '#6b8e5a', '#b23a3a', '#c9a227', '#7ea3c4', '#d8a0a8', '#8a7aa8'];
const TRONCO = { arbol: 0.16, arbolgrande: 0.2, pino: 0.16, sombrilla: 0.08, palmera: 0.2, farol: 0.12, girasol: 0, bebedero: 0.2 };
let GEO = null; // los triángulos de los muebles, ya descomprimidos
/*MUEBLES_JSON*/
// las luces de techo chicas también se pueden poner en una pared, acostadas
function sumarDef(d) {
  const c = d.caja;
  if (d.en === 't' && d.luz !== undefined && c && c[3] > H - LOSA - 0.05 && c[3] - c[2] < 0.35 && c[1] - c[0] < 0.7 && c[5] - c[4] < 0.7)
    d.pared = { ...d, en: 'w', cielo: d, molde: d.id + '@pared', alto: 0, luz: 0, caja: [c[0], c[1], c[4], c[5], Math.max(0, H - LOSA - c[3]), H - LOSA - c[2]] };
  // y paradas en el fondo de una pileta, alumbrando para arriba
  if (d.pared) d.fondo = { ...d, en: 'p', cielo: undefined, delReves: d, molde: d.id + '@fondo', alto: 0, luz: 0.16, pared: undefined, caja: [c[0], c[1], Math.max(0, H - LOSA - c[3]), H - LOSA - c[2], -c[5], -c[4]] };
  MUEBLES.set(d.id, d);
}
for (const m of HORNEADOS) {
  const colores = m.color ? [...new Set([m.color, ...(m.col || []), ...TINTES])].slice(0, 12) : [];
  sumarDef({ ...m, id: m.id, nombre: m.n, categoria: m.cat, colores, horneado: true });
}
{
  let v = 0;
  for (const m of HORNEADOS) {
    MUEBLES.get(m.id).desde = v;
    v += m.v * 10 + m.i * 2;
  }
  const bytes = Uint8Array.from(atob(MUEBLES_BIN), c => c.charCodeAt(0));
  MOTOR.esperas.push(
    new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer().then(b => {
      GEO = b;
      sucio = true;
    }),
  );
}
// partes: cajas [x, y, z, ancho, alto, fondo, color, brilla], con y = 0 en el piso y el frente hacia + z. Color 'c': el que elige el jugador
// modelo: { puntos, colores } o una lista de triángulos sueltos: puntos [x, y, z, ...] y un color por triángulo
const sumarMueble = o => {
  const id = conNombre(o.id),
    m = { en: 'p', categoria: 'deco', colores: [], ...o, id };
  if (!m.nombre) m.nombre = o.id;
  if (!CATEGORIAS.includes(m.categoria)) CATEGORIAS.push(m.categoria);
  const c = [9, -9, 9, -9, 9, -9],
    ver = (x, y, z) => [x, y, z].forEach((q, i) => ((c[i * 2] = Math.min(c[i * 2], q)), (c[i * 2 + 1] = Math.max(c[i * 2 + 1], q))));
  for (const [x, y, z, w, h, d] of m.partes || []) {
    ver(x - w / 2, y - h / 2, z - d / 2);
    ver(x + w / 2, y + h / 2, z + d / 2);
  }
  const p = m.modelo?.puntos || [];
  for (let i = 0; i < p.length; i += 3) ver(p[i], p[i + 1], p[i + 2]);
  m.caja ||= c;
  m.colores = m.colores.map(q => q.toLowerCase());
  sumarDef(m);
  catalogoV++;
  sucio = true;
  return id;
};
// los árboles, de cubos de hojas: quedan mejor al lado del pasto que los del catálogo
const arbol = (id, nombre, tronco, radio, capas, n, colores) => {
  const partes = [[0, tronco / 2, 0, 0.26, tronco, 0.26, '#6b4a34']];
  for (const [a, y] of [
    [0.6, 0.72],
    [2.7, 0.82],
    [4.6, 0.77],
  ])
    partes.push([Math.cos(a) * 0.35, tronco * y + 0.25, Math.sin(a) * 0.35, 0.13, tronco * 0.4, 0.13, '#5e4130']);
  for (let i = 0; i < n; i++) {
    // repartidos parejo en una bola achatada
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      d = 0.62 + azar(i, 1, 9) * 0.3,
      l = (0.62 + azar(i, 2, 9) * 0.5) * radio * 0.5;
    partes.push([Math.cos(a) * r * radio * d, tronco + capas + y * capas * d, Math.sin(a) * r * radio * d, l, l * 0.8, l, 'c' + (0.74 + (y + 1) * 0.17 + azar(i, 3, 9) * 0.2).toFixed(2)]);
  }
  partes.push([0, tronco + capas, 0, radio * 1.1, capas * 1.2, radio * 1.1, 'c0.75']);
  sumarMueble({ id, nombre, categoria: 'jardín', partes, colores });
};
MUEBLES.delete('arbol');
// ---------- las pantallas ----------
// un vidrio 16 a 9 con su borde fino. y: el centro. El vidrio es lo que se cambia por el video (57-tele)
const vidrio = (y, z, ancho, borde = 0.012, fondo = 0.035) => [
  [0, y, z - fondo / 2 - 0.004, ancho + borde * 2, (ancho * 9) / 16 + borde * 2, fondo, '#15171b'],
  [0, y, z - 0.003, ancho, (ancho * 9) / 16, 0.006, '#0b0d12', 'pantalla'],
];
const tele = (id, nombre, en, y, z, ancho, partes, o = {}) =>
  sumarMueble({ id, nombre, categoria: 'living', en, prende: 'tele', partes: [...partes, ...vidrio(y, z, ancho, o.borde, o.fondo)], pantalla: { x: 0, y, z: z + 0.002, ancho }, ...o });
MUEBLES.delete('tele');
tele('tele', 'Tele con mueble', 'p', 0.86, -0.02, 1.24, [
  [0, 0.03, 0, 1.42, 0.06, 0.32, '#1d1b1a'],
  [0, 0.24, 0, 1.5, 0.36, 0.4, 'c'],
  [0, 0.435, 0, 1.52, 0.03, 0.42, 'c1.25'],
  ...[-0.5, 0, 0.5].map(x => [x, 0.24, 0.203, 0.47, 0.31, 0.012, 'c1.12']),
  ...[-0.5, 0, 0.5].map(x => [x, 0.375, 0.213, 0.14, 0.012, 0.012, '#c9b48a']),
  [0, 0.458, -0.04, 0.5, 0.016, 0.2, '#15171b'],
  [0, 0.49, -0.06, 0.09, 0.06, 0.03, '#15171b'],
], { colores: ['#5b4636', '#2c3e50', '#8a6a4a', '#d9d4c8', '#2e2c2b'], caja: [-0.76, 0.76, 0, 1.23, -0.21, 0.22] });
tele('telepared', 'Tele de pared', 'w', 1.35, 0.075, 1.24, [[0, 1.35, 0.02, 0.4, 0.3, 0.04, '#2a2c30']]);
tele('telegrande', 'Tele gigante de pared', 'w', 1.45, 0.075, 2.2, [[0, 1.45, 0.02, 0.7, 0.45, 0.04, '#2a2c30']], { borde: 0.01 });
tele('monitor', 'Monitor', 's', 0.29, 0.0, 0.6, [
  [0, 0.008, -0.05, 0.24, 0.016, 0.18, '#22252a'],
  [0, 0.12, -0.075, 0.05, 0.22, 0.03, '#22252a'],
], { categoria: 'dormitorio', borde: 0.008, fondo: 0.03 });
// una lona como la del cine: blanca apagada, con su caño arriba y el peso abajo
sumarMueble({ id: 'lona', nombre: 'Pantalla de cine', categoria: 'living', en: 'w', prende: 'tele', pantalla: { x: 0, y: 1.5, z: 0.083, ancho: 3.7 }, partes: [
  [0, 2.66, 0.06, 4, 0.1, 0.1, '#e8e6e1'],
  [0, 1.52, 0.07, 3.86, 2.24, 0.006, '#101114'],
  [0, 1.5, 0.077, 3.7, 2.08125, 0.006, '#e9e8e4'],
  [0, 0.39, 0.07, 3.9, 0.035, 0.035, '#c9c7c2'],
] });
// arriba de las hornallas entra una sartén
MUEBLES.get('cocina').sup = 0.914;
MUEBLES.get('compu').pantalla = { x: 0.05, y: 0.425, z: 0.078, ancho: 0.4 };
arbol('arbol', 'Árbol', 1.9, 1.5, 1.15, 64, ['#4f6d34', '#6f7f3a', '#3f5a30', '#b98a3a', '#a85a34']);
arbol('arbolgrande', 'Árbol grande', 2.7, 2.5, 1.8, 100, ['#486531', '#687a38', '#3a532c', '#b98a3a']);
// usos: lo que se puede hacer con un mueble al tocarlo. { texto(estado) o 'texto', hacer({ clave, valor, estado, cambiar, jugador }) }
const USOS = new Map();
const sumarUso = (id, uso) => USOS.set(id, [...(USOS.get(id) || []), uso]);
