// ==================== 4b. diseños y grafitis ====================
// d|id   algo pintado en una pared. [nivel, x, z, d, cara, dónde a lo largo, altura del centro, ancho, alto, giro (0 a 23), acabado, dibujo]
// dibujo: 's:nombre:color:color' uno de los que vienen, 't:estilo:color:color:texto', o una imagen chica 'data:image/...'
const DIB_MAX = 14000, // lo que entra en un mensaje de la partida
  U_TD = 19,
  LADO_HD = MOBILE ? 256 : 512;
const DISENOS = new Map(); // nombre -> { id, nombre, w: cuántas veces más ancho que alto, dibujar(g, color, borde) } en un lienzo de 100 x 100
const trazo = (d, extra) => (g, a, b) => {
  const p = new Path2D(d);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = b;
  g.lineWidth = 7;
  g.stroke(p);
  g.fillStyle = a;
  g.fill(p);
  if (extra) extra(g, a, b);
};
const disco = (g, x, y, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const linea = (g, d, c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(d));
};
const punta = (n, r, R, cx = 50, cy = 52) => 'M' + Array.from({ length: n * 2 }, (_, i) => [cx + Math.sin((i * Math.PI) / n) * (i & 1 ? r : R), cy - Math.cos((i * Math.PI) / n) * (i & 1 ? r : R)].map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
// lo que chorrea la pintura
const chorro = (g, c, l) => {
  g.fillStyle = c;
  for (const [x, y, h, w] of l) {
    g.fillRect(x - w / 2, y, w, h);
    disco(g, x, y + h, w * 0.72, c);
  }
};
const aclarar = (c, k) => aHex(rgb(c).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
for (const [id, nombre, dibujar, w = 1] of [
  ['corazon', 'Corazón', trazo('M50 90C20 64 9 47 9 30 9 16 19 9 30 9 40 9 47 15 50 23 53 15 60 9 70 9 81 9 91 16 91 30 91 47 80 64 50 90Z', g => linea(g, 'M22 32C22 26 26 22 31 21', '#ffffffb0', 5))],
  ['estrella', 'Estrella', trazo(punta(5, 18, 44))],
  ['rayo', 'Rayo', trazo('M60 6L20 56H45L36 94 82 40H55Z')],
  ['corona', 'Corona', trazo('M10 80V28L31 50 50 16 69 50 90 28V80Z', (g, a, b) => linea(g, 'M12 69H88', b, 4))],
  ['llama', 'Llama', trazo('M50 6C58 25 80 35 80 62 80 81 66 94 50 94 34 94 20 81 20 62 20 48 30 42 34 28 40 35 44 40 46 44 50 32 52 20 50 6Z', (g, a) => {
    g.fillStyle = aclarar(a, 0.55);
    g.fill(new Path2D('M50 48C56 58 64 64 64 76 64 85 58 90 50 90 42 90 36 85 36 76 36 66 46 62 50 48Z'));
  })],
  ['calavera', 'Calavera', trazo('M50 8C26 8 11 24 11 45 11 58 17 66 27 71V88H73V71C83 66 89 58 89 45 89 24 74 8 50 8Z', (g, a, b) => {
    for (const x of [33, 67]) disco(g, x, 46, 11, b);
    g.fillStyle = b;
    g.fill(new Path2D('M50 56L43 68H57Z'));
    linea(g, 'M41 78V88M50 78V88M59 78V88', b, 3.5);
  })],
  ['cara', 'Cara feliz', trazo('M50 9A41 41 0 1 0 50.1 9Z', (g, a, b) => {
    g.fillStyle = b;
    for (const x of [36, 64]) g.fill(new Path2D(`M${x - 5} 40A5 9 0 1 0 ${x + 5} 40A5 9 0 1 0 ${x - 5} 40Z`));
    linea(g, 'M27 58C34 76 66 76 73 58', b, 6);
  })],
  ['flor', 'Flor', (g, a, b) => {
    const P = c => {
      for (let i = 0; i < 7; i++) disco(g, 50 + Math.sin((i * 6.283) / 7) * 25, 50 - Math.cos((i * 6.283) / 7) * 25, c === b ? 18 : 14.5, c);
    };
    P(b);
    P(a);
    disco(g, 50, 50, 15, b);
    disco(g, 50, 50, 11.5, '#ffd23f');
  }],
  ['ojo', 'Ojo', trazo('M6 50C22 22 78 22 94 50 78 78 22 78 6 50Z', (g, a, b) => {
    g.fillStyle = '#ffffff';
    g.fill(new Path2D('M12 50C26 28 74 28 88 50 74 72 26 72 12 50Z'));
    disco(g, 50, 50, 18, a);
    disco(g, 50, 50, 9, b);
    disco(g, 56, 44, 4, '#ffffff');
  })],
  ['gato', 'Gato', trazo('M20 12L38 27C46 25 54 25 62 27L80 12 84 48C88 72 72 90 50 90 28 90 12 72 16 48Z', (g, a, b) => {
    disco(g, 36, 53, 6, b);
    disco(g, 64, 53, 6, b);
    linea(g, 'M50 64V69M50 69C46 76 40 75 38 72M50 69C54 76 60 75 62 72M22 62L6 58M22 68L7 71M78 62L94 58M78 68L93 71', b, 3);
  })],
  ['alien', 'Marciano', trazo('M50 7C27 7 13 24 13 45 13 68 36 93 50 93 64 93 87 68 87 45 87 24 73 7 50 7Z', (g, a, b) => {
    g.fillStyle = b;
    g.fill(new Path2D('M22 42C34 42 45 50 46 63 33 65 21 56 22 42ZM78 42C66 42 55 50 54 63 67 65 79 56 78 42Z'));
    linea(g, 'M43 79C47 81 53 81 57 79', b, 3);
  })],
  ['mariposa', 'Mariposa', trazo('M50 44C40 14 8 8 9 32 10 48 28 54 40 54 24 58 16 70 24 82 33 92 46 78 50 60 54 78 67 92 76 82 84 70 76 58 60 54 72 54 90 48 91 32 92 8 60 14 50 44Z', (g, a, b) => {
    linea(g, 'M50 36V74M50 36C47 26 42 22 38 20M50 36C53 26 58 22 62 20', b, 4);
    for (const x of [26, 74]) disco(g, x, 33, 7, aclarar(a, 0.5));
  })],
  ['luna', 'Luna', trazo('M62 9A42 42 0 1 0 91 66 35 35 0 0 1 62 9Z')],
  ['sol', 'Sol', (g, a, b) => {
    trazo(punta(12, 32, 45, 50, 50))(g, a, b);
    disco(g, 50, 50, 24, b);
    disco(g, 50, 50, 20, aclarar(a, 0.35));
  }],
  ['nube', 'Nube', trazo('M26 78C10 78 5 60 18 53 14 36 36 28 45 40 54 22 82 30 78 50 96 50 96 78 80 78Z')],
  ['hongo', 'Hongo', (g, a, b) => {
    trazo('M36 56C36 72 32 80 32 90H68C68 80 64 72 64 56Z')(g, '#f6ead2', b);
    trazo('M7 56C7 26 27 9 50 9 73 9 93 26 93 56Z')(g, a, b);
    for (const [x, y, r] of [[34, 32, 7], [58, 25, 8], [75, 43, 6], [48, 46, 5], [21, 47, 4]]) disco(g, x, y, r, '#ffffff');
  }],
  ['planeta', 'Planeta', (g, a, b) => {
    trazo('M50 22A28 28 0 1 0 50.1 22Z')(g, a, b);
    linea(g, 'M25 42C40 48 62 44 76 38M24 56C42 62 60 60 77 50', aclarar(a, -0.25), 4);
    linea(g, 'M22 58C4 74 10 80 34 70 60 60 92 38 90 28 88 22 80 26 74 30', b, 9);
    linea(g, 'M22 58C4 74 10 80 34 70 60 60 92 38 90 28 88 22 80 26 74 30', aclarar(a, 0.5), 4);
  }],
  ['diamante', 'Diamante', trazo('M26 16H74L93 40 50 92 7 40Z', (g, a, b) => linea(g, 'M7 40H93M26 16L36 40 50 92 64 40 74 16M36 40L50 16 64 40', b, 3))],
  ['flecha', 'Flecha', trazo('M8 40H57V19L93 50 57 81V60H8Z')],
  ['paz', 'Paz', (g, a, b) => {
    for (const [c, w] of [[b, 16], [a, 9]]) linea(g, 'M50 10A40 40 0 1 0 50.1 10ZM50 10V90M50 50L22 78M50 50L78 78', c, w);
  }],
  ['nota', 'Nota musical', trazo('M36 16L82 8V68A13 11 0 1 1 73 58V28L45 33V80A13 11 0 1 1 36 70Z')],
  ['mancha', 'Mancha', (g, a) => {
    g.fillStyle = a;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = (i * 6.283) / 40,
        r = 27 + Math.sin(t * 5 + 1) * 6 + Math.sin(t * 11) * 4 + (i % 7 === 3 ? 9 : 0);
      g.lineTo(50 + Math.cos(t) * r, 42 + Math.sin(t) * r);
    }
    g.fill();
    chorro(g, a, [[34, 60, 22, 5], [47, 62, 32, 6], [62, 58, 17, 4], [71, 52, 10, 4]]);
    for (const [x, y, r] of [[10, 20, 3], [90, 24, 4], [84, 62, 2.5], [14, 58, 2.5], [78, 8, 2], [22, 6, 2.5]]) disco(g, x, y, r, a);
  }],
  ['chorreado', 'Pintura chorreada', (g, a) => {
    g.fillStyle = a;
    g.fillRect(0, 0, 100, 26);
    chorro(g, a, [[5, 20, 26, 5], [14, 20, 48, 5], [24, 20, 18, 4], [35, 20, 62, 6], [47, 20, 30, 5], [58, 20, 44, 5], [68, 20, 16, 4], [79, 20, 58, 6], [91, 20, 34, 5]]);
  }, 2],
  ['montanas', 'Montañas', (g, a, b) => {
    const q = g.createLinearGradient(0, 0, 0, 70);
    q.addColorStop(0, aclarar(a, 0.2));
    q.addColorStop(1, aclarar(a, 0.8));
    g.fillStyle = q;
    g.fillRect(0, 0, 100, 100);
    g.save();
    g.translate(72, 28);
    g.scale(0.36, 1);
    disco(g, 0, 0, 12, '#fff3d0');
    g.restore();
    [['M0 64L14 40 24 54 38 26 54 58 68 38 84 60 100 44V100H0Z', 0.45], ['M0 78L18 56 34 74 50 52 70 78 86 60 100 74V100H0Z', 0.1], ['M0 90L22 74 44 90 66 72 88 90 100 82V100H0Z', -0.35]].forEach(([d, k]) => {
      g.fillStyle = aclarar(b, k);
      g.fill(new Path2D(d));
    });
  }, 3],
  ['olas', 'Olas', (g, a, b) => {
    g.fillStyle = aclarar(a, 0.75);
    g.fillRect(0, 0, 100, 100);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i & 1 ? aclarar(b, 0.12 * i) : aclarar(a, 0.4 - i * 0.12);
      g.beginPath();
      g.moveTo(0, 100);
      for (let x = 0; x <= 100; x += 2) g.lineTo(x, 26 + i * 15 + Math.sin(x * 0.25 + i * 1.7) * 6 + Math.sin(x * 0.11 + i) * 4);
      g.lineTo(100, 100);
      g.fill();
    }
  }, 3],
  ['ciudad', 'Ciudad', (g, a, b) => {
    const q = g.createLinearGradient(0, 0, 0, 100);
    q.addColorStop(0, aclarar(a, -0.55));
    q.addColorStop(1, aclarar(a, 0.35));
    g.fillStyle = q;
    g.fillRect(0, 0, 100, 100);
    for (let c = 0; c < 2; c++)
      for (let i = 0, x = -1; x < 100; i++) {
        const w = 5 + azar(i, c, 3) * 5,
          h = (c ? 18 : 34) + azar(i, c, 5) * (c ? 32 : 46);
        g.fillStyle = aclarar(b, c ? 0 : 0.22);
        g.fillRect(x, 100 - h, w + 0.4, h);
        if (c) {
          g.fillStyle = '#ffd98a';
          for (let y = 100 - h + 4; y < 98; y += 7) for (let u = x + 1; u < x + w - 1; u += 2) if (azar((u * 3) | 0, y | 0, 7) > 0.55) g.fillRect(u, y, 0.9, 3);
        }
        x += w;
      }
  }, 3],
  ['selva', 'Hojas', (g, a, b) => {
    g.fillStyle = aclarar(b, -0.2);
    g.fillRect(0, 0, 100, 100);
    for (let i = 0; i < 46; i++) {
      const x = azar(i, 1, 9) * 100,
        y = azar(i, 2, 9) * 110,
        r = azar(i, 3, 9) * 6.28,
        s = 12 + azar(i, 4, 9) * 14;
      g.save();
      g.translate(x, y);
      g.scale(0.5, 1);
      g.rotate(r);
      g.fillStyle = aclarar(a, azar(i, 5, 9) * 0.7 - 0.45);
      g.beginPath();
      g.ellipse(0, 0, s, s * 0.36, 0, 0, 7);
      g.fill();
      linea(g, `M${-s} 0H${s}`, aclarar(a, -0.5), 1);
      g.restore();
    }
  }, 2],
  ['arcoiris', 'Arcoíris', g => {
    ['#e5484d', '#f59e0b', '#fde047', '#46a758', '#3b82f6', '#8b5cf6'].forEach((c, i) => {
      g.strokeStyle = c;
      g.lineWidth = 7.2;
      g.save();
      g.scale(1, 2);
      g.beginPath();
      g.arc(50, 48, 44 - i * 6.4, Math.PI, 0);
      g.stroke();
      g.restore();
    });
  }, 2],
  ['rombos', 'Rombos', (g, a, b) => {
    g.fillStyle = a;
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = b;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) g.fill(new Path2D(`M${i * 12.5 + 6.25} ${j * 25}L${i * 12.5 + 12.5} ${j * 25 + 12.5} ${i * 12.5 + 6.25} ${j * 25 + 25} ${i * 12.5} ${j * 25 + 12.5}Z`));
  }, 2],
  ['rayas', 'Rayas', (g, a, b) => {
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i & 1 ? a : b;
      g.fillRect(0, i * 10, 100, 10.2);
    }
  }, 2],
])
  DISENOS.set(id, { id, nombre, w, dibujar });
const LETRAS = {
  bomba: { nombre: 'Burbuja', f: '900 72px "Arial Black",Impact,system-ui,sans-serif', borde: 16, baila: 0.07 },
  marca: { nombre: 'Marcador', f: 'italic 700 74px "Segoe Print","Bradley Hand","Comic Sans MS",cursive', borde: 0, baila: 0.04 },
  aero: { nombre: 'Aerosol', f: '900 74px Impact,"Arial Narrow",system-ui,sans-serif', borde: 7, baila: 0, gotas: true },
  limpia: { nombre: 'Prolija', f: '700 74px system-ui,"Segoe UI",sans-serif', borde: 0, baila: 0 },
};
const anchoTexto = t => clamp([...t].length * 0.62, 1, 9); // cuántas veces más ancho que alto
function escribir(g, estilo, a, b, t) {
  const L = LETRAS[estilo] || LETRAS.limpia,
    l = [...t];
  g.font = L.f;
  g.textBaseline = 'alphabetic';
  const w = l.map(c => g.measureText(c).width + (L.borde ? 1 : 0)),
    total = w.reduce((q, v) => q + v, 0) + 18;
  g.save();
  g.scale(100 / total, 1);
  g.lineJoin = 'round';
  const cada = f => {
    let x = 9;
    l.forEach((c, i) => {
      g.save();
      g.translate(x + w[i] / 2, 76 + (i & 1 ? 3 : -2) * (L.baila ? 1 : 0));
      g.rotate((i & 1 ? 1 : -1) * L.baila);
      f(c, -w[i] / 2, i);
      g.restore();
      x += w[i];
    });
  };
  if (L.gotas) {
    g.shadowColor = a;
    g.shadowBlur = 14;
  }
  if (L.borde) {
    g.strokeStyle = b;
    g.lineWidth = L.borde;
    cada((c, x) => g.strokeText(c, x, 0));
  }
  g.shadowBlur = 0;
  g.fillStyle = a;
  cada((c, x) => g.fillText(c, x, 0));
  if (estilo === 'bomba') {
    // el brillo de las letras gordas
    g.globalCompositeOperation = 'source-atop';
    const q = g.createLinearGradient(0, 16, 0, 84);
    q.addColorStop(0, '#ffffff8c');
    q.addColorStop(0.45, '#ffffff00');
    g.fillStyle = q;
    cada((c, x) => g.fillText(c, x, 0));
    g.globalCompositeOperation = 'source-over';
  }
  if (L.gotas) cada((c, x, i) => i % 2 === 0 && c !== ' ' && chorro(g, a, [[(azar(i, 4) - 0.5) * 16, -8, 14 + azar(i, 7) * 12, 3]]));
  g.restore();
}
const HEX6 = '#[0-9a-f]{6}';
const DIB_RE = [new RegExp(`^s:[a-z0-9]{1,20}:${HEX6}:${HEX6}$`), new RegExp(`^t:[a-z]{1,10}:${HEX6}:${HEX6}:[^\\u0000-\\u001f]{1,40}$`), /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/];
const dibujoVale = s => TXT(s, DIB_MAX) && DIB_RE.some(r => r.test(s));
REVISAR.d = (k, v) =>
  k.length === 2 &&
  v.length === 12 &&
  v.slice(0, 5).every(ENT) &&
  v[0] >= FONDO_MIN &&
  v[0] < NIVELES &&
  (v[3] === 0 || v[3] === 1) &&
  (v[4] === 0 || v[4] === 1) &&
  v.slice(5, 9).every(NUM) &&
  v[5] >= 0 &&
  v[5] <= 1 &&
  Math.abs(v[6]) <= 6 &&
  v[7] >= 0.05 &&
  v[7] <= 12 &&
  v[8] >= 0.05 &&
  v[8] <= 12 &&
  ENT(v[9]) &&
  ENT(v[10]) &&
  dibujoVale(v[11]);
// dibuja uno en un lienzo cuadrado. Las imágenes tardan un ratito: avisa cuando está
function pintarDibujo(s, g, L, listo) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, L, L);
  if (s.startsWith('data:')) {
    const i = new Image();
    i.onload = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, L, L);
      g.drawImage(i, 0, 0, L, L);
      listo();
    };
    i.src = s;
    return;
  }
  const q = s.split(':');
  g.save();
  g.setTransform(L / 100, 0, 0, L / 100, 0, 0);
  if (q[0] === 't') escribir(g, q[1], q[2], q[3], q.slice(4).join(':'));
  else {
    const d = DISENOS.get(q[1]);
    if (d) d.dibujar(g, q[2], q[3]);
  }
  g.restore();
  listo();
}

// ---------- en la placa: una pila de hojas que crece si hace falta ----------
const HOJAS_D = { t: null, cap: 0, de: new Map(), libres: [] }, // dibujo -> { i, uso }
  LIENZO_D = document.createElement('canvas');
LIENZO_D.width = LIENZO_D.height = LADO_HD;
const G_D = LIENZO_D.getContext('2d', { willReadFrequently: true });
let mipsD = false;
function subirDibujo(s, h) {
  const c = s.startsWith('data:') ? Object.assign(document.createElement('canvas'), { width: LADO_HD, height: LADO_HD }) : LIENZO_D,
    g = c === LIENZO_D ? G_D : c.getContext('2d');
  pintarDibujo(s, g, LADO_HD, () => {
    if (HOJAS_D.de.get(s) !== h) return;
    gl.activeTexture(gl.TEXTURE0 + U_TD);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, HOJAS_D.t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, h.i, LADO_HD, LADO_HD, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    mipsD = true;
  });
}
function pilaDibujos(cap) {
  if (HOJAS_D.t) gl.deleteTexture(HOJAS_D.t);
  HOJAS_D.t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + U_TD);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, HOJAS_D.t);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(LADO_HD) + 1, gl.RGBA8, LADO_HD, LADO_HD, cap);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  for (let i = HOJAS_D.cap; i < cap; i++) HOJAS_D.libres.push(i);
  HOJAS_D.libres.sort((a, b) => b - a);
  HOJAS_D.cap = cap;
  for (const [s, h] of HOJAS_D.de) subirDibujo(s, h);
}
const TOPE_D = MOBILE ? 32 : 64;
// en qué hoja está un dibujo. Los iguales comparten la suya
function hojaDe(s) {
  let h = HOJAS_D.de.get(s);
  if (h) return h;
  if (!HOJAS_D.libres.length) {
    if (HOJAS_D.cap < TOPE_D) pilaDibujos(HOJAS_D.cap ? HOJAS_D.cap * 2 : 8);
    else {
      // llena: se recicla la que hace más que no se ve
      const [v, q] = [...HOJAS_D.de].reduce((a, b) => (b[1].uso < a[1].uso ? b : a));
      if (performance.now() - q.uso < 3000) return null;
      HOJAS_D.de.delete(v);
      HOJAS_D.libres.push(q.i);
      for (const T of TROZOS.values()) for (const d of T.dibujos) if (d.v[11] === v) T.sucioD = true;
    }
  }
  h = { i: HOJAS_D.libres.pop(), uso: performance.now() };
  HOJAS_D.de.set(s, h);
  subirDibujo(s, h);
  return h;
}

// ---------- el dibujo, recortado a la pared ----------
const recortar = (P, eje, v, s) => {
  const R = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      da = (a[eje] - v) * s,
      db = (b[eje] - v) * s;
    if (da >= 0) R.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      R.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return R;
};
const CORTES_Y = [0, 0.6, 1.2, 1.7, 2.1, 2.35, 3];
const ladoU = (d, cara) => ((d === 1) === (cara === 1) ? 1 : -1); // mirando la pared de frente, ¿la derecha va para + o para -?
// M: la malla, D: por cada punto, dónde cae en el dibujo y en qué hoja
function mallaDibujo(M, D, v, hoja) {
  const [n, x, z, d, cara, u, y, w, h, giro, acabado_] = v,
    N = NIV[n];
  if (!N) return;
  const s = ladoU(d, cara),
    c = (d ? z : x) + u,
    a = (giro * Math.PI) / 12,
    ca = Math.cos(a),
    sa = Math.sin(a),
    ancho = (Math.abs(ca) * w + Math.abs(sa) * h) / 2,
    P0 = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([i, j]) => [c + s * (i * ca - j * sa), y + i * sa + j * ca]),
    fijo = d ? x : z,
    dentro = d ? (cara ? x - 1 : x) : cara ? z - 1 : z,
    N3 = d ? [cara ? -1 : 1, 0, 0] : [0, 0, cara ? -1 : 1],
    cruza = i => muroA(N, d ? dentro : i, d ? i : dentro, d ? 0 : 1), // una pared que sale de esta corta el dibujo
    medio = Math.floor(c);
  for (const paso of [1, -1])
    for (let i = paso > 0 ? medio : medio - 1; paso > 0 ? i < c + ancho : i + 1 > c - ancho; i += paso) {
      if (paso > 0 ? i > medio && cruza(i) : cruza(i + 1)) break;
      const X = d ? fijo : i,
        Z = d ? i : fijo,
        p = N.pared.get(claveP(X, Z, d)),
        def = p && PAREDES.get(p[0]);
      if (!def || def.dibujar) continue;
      const hab = habitacion(n, d ? dentro : i, d ? i : dentro),
        A = d ? habitacion(n, x, i) : habitacion(n, i, z),
        B = d ? habitacion(n, x - 1, i) : habitacion(n, i, z - 1),
        f = acab('pared', p[cara ? 3 : 1]),
        o = N.hueco.get(claveP(X, Z, d)),
        q = o && huecoDe(o.o),
        [ha, hb, y0, y1] = q ? [q[0] - o.i, q[1] - o.i, q[2], q[3]] : [9, 9, 0, 0],
        w0 = (cara ? -1 : 1) * (def.grosor / 2 + 0.004),
        m1 = def.cierra ? 1 | (A ? 4 : 0) | (B ? 8 : 0) | (d ? 16 : 0) : 0,
        e = { capa: f.capa, col: [acabado_ === 1 ? 255 : 0, acabado_ === 2 ? 255 : 0, 0], m1, m2: hab ? 1 : 4, n, hab },
        cortes = [0, 0.5, 1];
      if (q) for (const k of [ha, hb]) if (k > 0.01 && k < 0.99) cortes.push(k);
      cortes.sort((a, b) => a - b);
      const alturas = [...CORTES_Y.filter(k => k < def.alto), def.alto];
      if (q) alturas.push(y0, y1), alturas.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cortes.length; k++) {
        let F = recortar(recortar(P0, 0, i + cortes[k], 1), 0, i + cortes[k + 1], -1);
        if (F.length < 3) continue;
        const um = (cortes[k] + cortes[k + 1]) / 2;
        for (let j = 0; j + 1 < alturas.length; j++) {
          const ym = (alturas[j] + alturas[j + 1]) / 2;
          if (alturas[j + 1] - alturas[j] < 0.001 || (q && um > ha && um < hb && ym > y0 && ym < y1)) continue;
          const G = recortar(recortar(F, 1, alturas[j], 1), 1, alturas[j + 1], -1);
          if (G.length < 3) continue;
          M.poli(
            G.map(([b, t]) => (d ? [x + w0, n * H + t, b] : [b, n * H + t, z + w0])),
            N3,
            e,
            r => uvDe(d ? r[2] : r[0], -r[1]),
          );
          const T = G.map(([b, t]) => {
            const dx = (b - c) * s,
              dy = t - y;
            return [(dx * ca + dy * sa) / w + 0.5, 0.5 - (-dx * sa + dy * ca) / h];
          });
          for (let b = 1; b < T.length - 1; b++) for (const r of [0, b, b + 1]) D.push(T[r][0], T[r][1], hoja);
        }
      }
    }
}
const nuevaMallaD = () => {
  const b = gl.createBuffer(),
    b2 = gl.createBuffer(),
    v = vaoCasa(b);
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, b2);
  gl.enableVertexAttribArray(10);
  gl.vertexAttribPointer(10, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { b, b2, v, n: 0 };
};
const MOLDE_D = new Malla(256);
// lista de valores -> triángulos en la placa
function armarDibujos(m, lista) {
  const D = [];
  MOLDE_D.n = 0;
  let faltan = false;
  for (const v of lista) {
    const h = hojaDe(v[11]);
    if (h) mallaDibujo(MOLDE_D, D, v, h.i);
    else faltan = true;
  }
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(MOLDE_D.b, 0, MOLDE_D.n * PASO_V), gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.b2);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.DYNAMIC_DRAW);
  m.n = MOLDE_D.n;
  return faltan;
}
function soltarDibujos(T) {
  if (!T.malD) return;
  gl.deleteVertexArray(T.malD.v);
  gl.deleteBuffer(T.malD.b);
  gl.deleteBuffer(T.malD.b2);
  T.malD = null;
}
const FS_DI = liv => {
  const fin = ' if(uFan.a>0.)o.rgb=mix(o.rgb,uFan.rgb,uFan.a);\n}';
  return FS_CO(liv, false)
    .replace(DENTRO_CO, '')
    .replace('uniform sampler2DArray uTx;', 'uniform sampler2DArray uTx,uTd;in vec3 vD;')
    .replace(' if((m&64)!=0){', ` vec4 dt=texture(uTd,vD);float al=dt.a;
 al*=mix(1.,smoothstep(.16,.62,h*.55+${liv ? '.2' : 'vn(vT*2.3)*.45'}),vC.r);if(al<.02)discard;
 k=dt.rgb/max(dt.a,.004)*(.80+.20*h);M.x=.6;M.y=0.;M.w=0.;
 if((m&64)!=0&&false){`)
    .replace(' o=vec4(tono(x),1.);', ' x+=C*vC.g*1.1;o=vec4(tono(x),1.);')
    .replace(fin, fin.slice(0, -1) + ' o.a=al;\n}');
};
const VS_DI = VS_CO('').replace('uniform mat4 uVP;', 'layout(location=10) in vec3 aD;out vec3 vD;uniform mat4 uVP;') + CUERPO_VS.replace('void main(){', 'void main(){vD=aD;');
const P_DI = segunModo(
  () => prog(VS_DI, FS_DI(false), 'construir dibujos'),
  () => prog(VS_DI, FS_DI(true), 'construir dibujos liviano'),
);
let HAYD = 0; // cuántos hay
function empezarDibujos(v, G) {
  const { p, u } = P_DI();
  gl.useProgram(p);
  G ? cargarG(G, p, u, v) : cargarCasa(u, v);
  gl.uniform1i(u.uTd, U_TD);
  gl.activeTexture(gl.TEXTURE0 + U_TD);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, HOJAS_D.t);
  if (mipsD) {
    mipsD = false;
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.vertexAttrib4f(7, 0, 0, 0, 0);
  gl.vertexAttrib4f(8, 1, 1, 1, 1);
  return u;
}
function terminarDibujos() {
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}
MOTOR.pase('construccion dibujos', 203.05, v => pasarDibujos(v));
function pasarDibujos(v, G) {
  if (!CO.listo || !HAYD) return;
  let u = null;
  const ahora = performance.now();
  for (const [T, d] of VISTOS) {
    if (!T.dibujos.size || d > 80 || !seVe(T.n, 'muro')) continue;
    if (T.sucioD) {
      T.malD ||= nuevaMallaD();
      T.sucioD = conOrigenG(T.cx * TR, () => armarDibujos(T.malD, [...T.dibujos].map(q => q.v)));
    }
    if (!T.malD?.n) continue;
    for (const q of T.dibujos) {
      const h = HOJAS_D.de.get(q.v[11]);
      if (h) h.uso = ahora;
    }
    u ||= empezarDibujos(v, G);
    gl.uniform1f(u.uBase, T.n * H);
    gl.uniform1f(u.uCorte, ED.on && T.n === ED.nivel ? corteDe() : 0);
    gl.bindVertexArray(T.malD.v);
    gl.drawArrays(gl.TRIANGLES, 0, T.malD.n);
  }
  if (u) terminarDibujos();
}

// ---------- cuál se señala ----------
function dibujoEn(p) {
  const b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel);
  if (!b) return null;
  let mejor = null;
  const c = (b.d ? b.z : b.x) + b.u;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const T = trozo(b.n, tc(b.x) + i, tc(b.z) + j);
      if (T)
        for (const q of T.dibujos) {
          const v = q.v;
          if (v[3] !== b.d || v[4] !== b.lado || (b.d ? v[1] !== b.x : v[2] !== b.z)) continue;
          const a = (v[9] * Math.PI) / 12,
            dx = (c - ((b.d ? v[2] : v[1]) + v[5])) * ladoU(b.d, b.lado),
            dy = b.y - v[6];
          if (Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) <= v[7] / 2 && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) <= v[8] / 2) mejor = q;
        }
    }
  return mejor && { ...mejor, t: b.t };
}
vaciarIndice();
