// PIEL: prepara cualquier skin de Minecraft y se la pone a un jugador. En línea, se la manda a los demás.
// Da: prepararSkin(imagen), usarSkin(url, jugador), abrirIm(url), skinDe(n).
MOTOR.pieza('piel', ['cuerpo', 'jugadores', 'skins']);

// deja cualquier skin en 64x64 (o su múltiplo): convierte las viejas de 64x32 y detecta el ancho de los brazos
function prepararSkin(im) {
  const w = im.naturalWidth,
    h = im.naturalHeight,
    k = w / 64;
  if (!(k >= 1 && k <= 16 && Number.isInteger(k) && (h === w || h === w / 2))) return null;
  const c = document.createElement('canvas');
  c.width = c.height = w;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  g.drawImage(im, 0, 0);
  const vieja = h === w / 2,
    D = (x, y, a, b) => g.getImageData(x * k, y * k, a * k, b * k),
    todos = (x, y, a, b, f) => {
      const d = D(x, y, a, b).data;
      for (let i = 0; i < d.length; i += 4) if (!f(d[i], d[i + 1], d[i + 2], d[i + 3])) return false;
      return true;
    };
  if (vieja) {
    const cp = (sx, sy, a, b, dx, dy) => {
      g.save();
      g.translate((dx + a) * k, dy * k);
      g.scale(-1, 1);
      g.drawImage(im, sx * k, sy * k, a * k, b * k, 0, 0, a * k, b * k);
      g.restore();
    };
    // pierna y brazo izquierdos: espejo de los derechos, cara por cara
    for (const [s, d] of [
      [0, 16],
      [40, 32],
    ]) {
      cp(s + 4, 16, 4, 4, d + 4, 48);
      cp(s + 8, 16, 4, 4, d + 8, 48);
      cp(s + 8, 20, 4, 12, d, 52);
      cp(s + 4, 20, 4, 12, d + 4, 52);
      cp(s, 20, 4, 12, d + 8, 52);
      cp(s + 12, 20, 4, 12, d + 12, 52);
    }
  }
  const op = (r, g, b, a) => a > 127;
  // capa de sombrero toda pintada en skins sin transparencia: Minecraft la ignora
  if (vieja && todos(32, 0, 32, 16, op)) g.clearRect(32 * k, 0, 32 * k, 16 * k);
  const liso = todos(44, 20, 8, 12, (r, g, b, a) => a === 255 && r + g + b === 765);
  // una capa de sombrero lisa y sin huecos que tapa una cara dibujada: se ignora (si no, no se vería la cara)
  {
    const f = D(40, 8, 8, 8).data,
      h = D(8, 8, 8, 8).data,
      uno = d => {
        for (let i = 4; i < d.length; i++) if (d[i] !== d[i % 4]) return false;
        return true;
      };
    if (f[3] === 255 && uno(f) && !uno(h)) g.clearRect(32 * k, 0, 32 * k, 16 * k);
  }
  const fina =
    !vieja &&
    [
      [54, 20, 2, 12],
      [50, 16, 2, 4],
    ].every(
      z =>
        todos(...z, (r, g, b, a) => a === 0) ||
        todos(...z, (r, g, b, a) => a === 255 && r + g + b === 0) ||
        (!liso && todos(...z, (r, g, b, a) => a === 255 && r + g + b === 765)),
    );
  // la capa de abajo no lleva transparencia, igual que en Minecraft
  const a = fina ? 14 : 16;
  for (const [x, y, W, H] of [
    [8, 0, 16, 8],
    [0, 8, 32, 8],
    [4, 16, 8, 4],
    [0, 20, 16, 12],
    [20, 16, 16, 4],
    [16, 20, 24, 12],
    [44, 16, a - 8, 4],
    [40, 20, a, 12],
    [20, 48, 8, 4],
    [16, 52, 16, 12],
    [36, 48, a - 8, 4],
    [32, 52, a, 12],
  ]) {
    const q = D(x, y, W, H);
    for (let i = 3; i < q.data.length; i += 4) q.data[i] = 255;
    g.putImageData(q, x * k, y * k);
  }
  return { c, fina, vieja, k };
}
function usarSkin(url, j) {
  j = j || JUG[0];
  return new Promise((ok, no) => {
    const im = new Image();
    im.onerror = () => no('No pude abrir esa imagen');
    im.onload = () => {
      const q = prepararSkin(im);
      if (!q) return no('Eso no parece una skin: tiene que medir 64x64 o 64x32');
      gl.activeTexture(gl.TEXTURE14);
      gl.bindTexture(gl.TEXTURE_2D, j.P.tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.c);
      for (const [p, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, p, v);
      j.P.pj = q.fina ? PJ3 : PJ4;
      j.P.sk = true;
      j.url = url;
      MOTOR.avisar('cambioSkin', j);
      ok(q);
    };
    im.src = url;
  });
}
const abrirIm = u =>
  new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no('No pude abrir esa imagen');
    im.src = u;
  });
// con qué skin arranca cada jugador de este aparato. La pieza "guardarropa" lo reemplaza por la elegida
let skinDe = q => SKINS[Math.min(q, SKINS.length - 1)].u;
MOTOR.cuando('listo', () => usarSkin(skinDe(0), JUG[0]));

// ---------- en línea: viaja en pedacitos ----------
const trozos = u => {
  if (!u || u.length > 700000) return [];
  const n = Math.ceil(u.length / 12000);
  return Array.from({ length: n }, (_, i) => ['k', i, n, u.substr(i * 12000, 12000)]);
};
MOTOR.cuando('cambioSkin', j => {
  if (NET.on && j === JUG[0]) for (const m of trozos(j.url)) enviar(m);
});
MOTOR.cuando('conectado', () => {
  for (const m of trozos(JUG[0].url)) enviar(m);
});
MOTOR.cuando('bienvenida', (mandarle, id) => {
  for (const m of trozos(JUG[0].url)) mandarle(m);
  for (const j of JUG) if (j.red && j.id !== id) for (const m of trozos(j.url)) mandarle(['@', j.id, m]);
});
MOTOR.mensaje('k', (m, de) => {
  const j = entra(de);
  if (!j) return;
  const [, i, n, t] = m;
  if (!(n > 0 && n < 60 && i >= 0 && i < n) || typeof t !== 'string' || t.length > 12000) return;
  if (i === 0) j.buf = [];
  if (!j.buf) return;
  j.buf[i] = t;
  if (i === n - 1) {
    const u = j.buf.join('');
    j.buf = null;
    if (/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u)) usarSkin(u, j).catch(() => {});
  }
});
