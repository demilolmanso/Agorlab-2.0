// ==================== 7. la barra de abajo ====================
const ORDEN = ['mano', 'cuarto', 'pared', 'puerta', 'ventana', 'piso', 'pintar', 'escalera', 'techo', 'mueble', 'muelle', 'pileta', 'dibujo', 'maza', 'parcela'];
const DIB = {
  mano: ['....#......', '....#......', '....#.#....', '....#.#.#..', '....#.#.#.#', '#...#.#.#.#', '##..#######', '.##.#######', '..#########', '...#######.', '....#####..'],
  cuarto: ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '####...####'],
  pared: ['...........', '###.###.###', '###.###.###', '...........', '#.###.###.#', '#.###.###.#', '...........', '###.###.###', '###.###.###', '...........', '...........'],
  puerta: ['..#######..', '..#.....#..', '..#.....#..', '..#.....#..', '..#.....#..', '..#...#.#..', '..#.....#..', '..#.....#..', '..#.....#..', '..#.....#..', '###########'],
  ventana: ['###########', '#....#....#', '#....#....#', '#....#....#', '#....#....#', '###########', '#....#....#', '#....#....#', '#....#....#', '###########', '...........'],
  piso: ['#####.#####', '#####.#####', '#####.#####', '#####.#####', '#####.#####', '...........', '#####.#####', '#####.#####', '#####.#####', '#####.#####', '#####.#####'],
  pintar: ['#########..', '#########.#', '#########.#', '..........#', '....#######', '....#......', '...###.....', '...###.....', '...###.....', '...###.....', '...###.....'],
  escalera: ['.........##', '.........##', '......#####', '......#####', '...########', '...########', '###########', '###########', '...........', '...........', '...........'],
  techo: ['.....#.....', '....###....', '...##.##...', '..##...##..', '.##.....##.', '##.......##', '.#.......#.', '.#..###..#.', '.#..#.#..#.', '.#..#.#..#.', '.#########.'],
  mueble: ['.#########.', '.#.......#.', '.#.......#.', '.#.......#.', '##.......##', '##.......##', '###########', '###########', '###########', '.#.......#.', '...........'],
  maza: ['.######....', '.#######...', '.#######...', '.######....', '....##.....', '....##.....', '....##.....', '....##.....', '....##.....', '....##.....', '....##.....'],
  dibujo: ['.........##', '...###.###.', '...#.###...', '..#####....', '..#####.#..', '..##.##....', '..#...#..#.', '..##.##....', '..#####....', '..#####....', '..#####....'],
  parcela: ['#.#.#.#.#.#', '...........', '#.........#', '...........', '#....#....#', '....###....', '#..#####..#', '....###....', '#...###...#', '...........', '#.#.#.#.#.#'],
  muelle: ['...........', '###########', '###########', '.#...#...#.', '.#...#...#.', '.#...#...#.', '##.#####.##', '.#...#...#.', '##.#####.##', '.#...#...#.', '...........'],
  pileta: ['.......###.', '......#...#', '......#....', '..#...#...#', '..#####...#', '..#...#....', '..#####....', '..#...#....', '##.##.##.##', '...........', '##.##.##.##'],
  arriba: ['.....#.....', '....###....', '...#####...', '..#######..', '....###....', '....###....', '....###....', '....###....', '', '', ''],
  abajo: ['....###....', '....###....', '....###....', '....###....', '..#######..', '...#####...', '....###....', '.....#.....', '', '', ''],
  muros: ['#..........', '#..........', '#..........', '#..........', '#.........#', '#.........#', '###########', '#.........#', '#.........#', '###########', ''],
  des: ['...#.......', '..##.......', '.########..', '..##....##.', '...#.....##', '..........#', '..........#', '.........##', '........##.', '....#####..', ''],
  re: ['.......#...', '.......##..', '..########.', '.##....##..', '##.....#...', '#..........', '#..........', '##.........', '.##........', '..#####....', ''],
  sale: ['######.....', '#....#.....', '#....#..#..', '#....#..##.', '#...#######', '#...#######', '#....#..##.', '#....#..#..', '#....#.....', '######.....', ''],
  gira: ['...#####...', '..#.....#..', '.#.......#.', '#.........#', '#..........', '#.......###', '#........#.', '.#.......#.', '..#.....#..', '...#####...', ''],
};
MOTOR.estilo(`#obra{position:fixed;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 10px calc(10px + env(safe-area-inset-bottom));pointer-events:none;color:#fff;font:500 13px/1.3 system-ui,sans-serif}
#obra>*{pointer-events:auto;box-sizing:border-box;max-width:100%}
#obPista{pointer-events:none;background:#05090fb0;border-radius:8px;padding:6px 11px;text-align:center}
#obOp{width:min(940px,100%);background:#0b0f16f2;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
#obOp:empty{display:none}.obF{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#ffffff40 transparent;padding-bottom:3px}
.obF .b{flex:none}.obF .t{color:#c9d2de;flex:none;margin-right:4px}
.obC{flex:none;width:70px;padding:0;border:0;border-radius:8px;background:#ffffff12;color:#fff;font:500 11px/1.15 system-ui,sans-serif;cursor:pointer;overflow:hidden;display:flex;flex-direction:column;align-items:center}
.obC i{display:block;width:70px;height:56px;background:#ffffff24 center/contain no-repeat;image-rendering:auto}.obC.x i{background-size:28px;image-rendering:pixelated;background-repeat:repeat}
.obC span{padding:4px 3px 6px;min-height:26px;display:grid;place-items:center;overflow-wrap:anywhere}
.obC[aria-pressed=true]{outline:2px solid #ffc56b;outline-offset:-2px;background:#ffc56b2e}.obC:focus-visible,.obT button:focus-visible,.obP:focus-visible{outline:2px solid #ffc56b}
.obP{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #ffffff30;padding:0;cursor:pointer}.obP[aria-pressed=true]{border-color:#ffc56b;box-shadow:0 0 0 2px #ffc56b}
#obPal{display:flex;gap:12px;align-items:stretch}#obSV{position:relative;flex:none;width:190px;height:112px;border-radius:8px;cursor:crosshair;touch-action:none}#obSV i{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #000a;box-sizing:border-box;pointer-events:none}
.obPd{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:6px}#obH{-webkit-appearance:none;appearance:none;width:100%;height:16px;margin:4px 0 0;border-radius:8px;cursor:pointer;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
#obH::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:24px;border-radius:5px;background:#fff;border:0;box-shadow:0 0 0 2px #0008}#obH::-moz-range-thumb{width:12px;height:24px;border-radius:5px;background:#fff;border:0;box-shadow:0 0 0 2px #0008}#obH:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}
#obVe{flex:none;width:34px;height:34px;border-radius:8px;border:2px solid #ffffff30;box-sizing:border-box}#obHex{width:92px;font-family:ui-monospace,monospace}.obQ{display:inline-flex;align-items:center;gap:7px}.obQ i{width:15px;height:15px;border-radius:50%;border:1px solid #ffffff50;box-sizing:border-box}
.obT{display:flex;align-items:center;gap:2px;background:#0b0f16f2;border-radius:12px;padding:5px;overflow-x:auto;scrollbar-width:none}
.obT button{position:relative;flex:none;min-width:44px;height:44px;border:0;border-radius:8px;background:none;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0 9px;font:600 13px system-ui,sans-serif}
.obT button:hover{background:#ffffff1c}.obT button[aria-pressed=true]{background:#ffc56b;color:#1a1206}.obT svg{width:24px;height:24px;shape-rendering:crispEdges;display:block}.obT s{flex:none;width:1px;height:26px;background:#ffffff26;margin:0 5px}
.obT b{flex:none;font-weight:600;min-width:86px;text-align:center}
#obMed{position:fixed;z-index:5;pointer-events:none;background:#ffc56b;color:#1a1206;font:700 12px system-ui,sans-serif;border-radius:6px;padding:3px 7px;transform:translate(14px,14px)}
body.obra #bt,body.obra #t,body.obra #h,body.obra #coUsa,body.obra #av~.nm{display:none!important}
.coLote{position:fixed;left:0;top:0;z-index:1;pointer-events:none;background:#05090fb0;color:#fff;border-radius:6px;padding:4px 8px;font:600 12px/1.25 system-ui,sans-serif;text-align:center;white-space:nowrap}.coLote small{display:block;font-weight:500;color:#c9d2de}
@media (max-height:480px){#obPista{display:none}.obC{width:58px}.obC i{width:58px;height:40px}.obT button{height:38px;min-width:38px}#obOp{padding:7px 9px;gap:5px;max-height:calc(100dvh - 70px);overflow-y:auto}#obSV{width:130px;height:78px}}`);
const BARRA = MOTOR.html('<div id="obra" hidden><div id="obPista"></div><div id="obOp"></div><nav class="obT" id="obT" aria-label="Construir"></nav></div>'),
  MED = MOTOR.html('<div id="obMed" hidden></div>');
let MEDIDA = null;
MOTOR.cuando('cuadro', () => {
  const v = !(ED.on && MEDIDA && ED.raton);
  if (MED.hidden !== v) MED.hidden = v;
  if (v) return;
  MED.textContent = typeof MEDIDA === 'string' ? MEDIDA : MEDIDA.length > 1 ? MEDIDA.join(' × ') + ' m' : MEDIDA[0] + ' m';
  MED.style.left = ED.raton.x + 'px';
  MED.style.top = ED.raton.y + 'px';
});
const nombrePiso = n => (n > 0 ? 'Piso ' + n : n < 0 ? (mirandoMar() ? 'Bajo el agua' : 'Sótano') + (n < -1 ? ' ' + -n : '') : 'Planta baja');

// ---------- las fotitos del catálogo ----------
const FOTOS = new Map(),
  POR_SACAR = [];
const FOTO_F = new Map(); // el lado de la foto -> dónde se saca
const P_FOTO = prog(
  VS_CO('') +
    `out vec3 vN;out vec4 vC;out vec2 vT;flat out int vK;void main(){vec3 n,p=lugar(n);vN=n;int m=int(aE.y+.5);vC=vec4((m&32)!=0?iC.rgb*aC.r*2.:aC.rgb,(m&64)!=0?1.:0.);vT=aT/256.;vK=int(aK+.5);gl_Position=uVP*vec4(p,1.);}`,
  `#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vN;in vec4 vC;in vec2 vT;flat in int vK;uniform sampler2DArray uTx;uniform vec3 uOj;out vec4 o;void main(){vec3 n=normalize(vN),c=vC.rgb;if(dot(n,uOj)<0.)n=-n;if(vK<255)c*=texture(uTx,vec3(vT,float(vK))).rgb;o=vec4(c*mix(.52+.55*max(dot(n,normalize(vec3(.35,.8,.55))),0.),1.1,vC.a),1.);}`,
  'construir foto',
);
function sacarFoto(def, color, vista, LF = 112) {
  const m = modelo((def.clave || def.id) + (def.foto ? '#foto' : ''), def);
  if (!m) return null;
  if (!FOTO_F.has(LF)) {
    const f = gl.createFramebuffer(),
      c = gl.createRenderbuffer(),
      d = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, c);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, LF, LF);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, LF, LF);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    FOTO_F.set(LF, f);
  }
  const c = def.caja,
    F = norm(vista || [0.55, 0.5, 0.75]),
    R = norm([F[2], 0, -F[0]]),
    U = [R[2] * F[1], R[0] * F[2] - R[2] * F[0], -R[0] * F[1]],
    P = [];
  for (let i = 0; i < 8; i++) P.push([c[i & 1], c[2 + ((i >> 1) & 1)], c[4 + ((i >> 2) & 1)]]);
  const lim = a => P.map(p => dot(p, a)).reduce(([x, y], q) => [Math.min(x, q), Math.max(y, q)], [1e9, -1e9]),
    [r0, r1] = lim(R),
    [u0, u1] = lim(U),
    [f0, f1] = lim(F),
    e = 1.9 / Math.max(r1 - r0, u1 - u0, 0.01),
    ez = 1.8 / Math.max(f1 - f0, 0.01);
  gl.bindFramebuffer(gl.FRAMEBUFFER, FOTO_F.get(LF));
  gl.viewport(0, 0, LF, LF);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P_FOTO.p);
  const u = P_FOTO.u;
  gl.uniformMatrix4fv(u.uVP, false, new Float32Array([R[0] * e, U[0] * e, -F[0] * ez, 0, R[1] * e, U[1] * e, -F[1] * ez, 0, R[2] * e, U[2] * e, -F[2] * ez, 0, (-(r0 + r1) / 2) * e, (-(u0 + u1) / 2) * e, ((f0 + f1) / 2) * ez, 1]));
  gl.uniform3fv(u.uOj, F);
  gl.uniform1i(u.uTx, U_TX);
  gl.bindVertexArray(m.v);
  for (const i of [6, 7, 8, 9]) gl.disableVertexAttribArray(i);
  gl.vertexAttrib4f(7, 0, 0, 0, 0);
  gl.vertexAttrib4f(8, ...rgb(color).map(q => q / 255), 1);
  gl.drawElements(gl.TRIANGLES, m.macizos + m.vidrios, gl.UNSIGNED_SHORT, 0);
  for (const i of [6, 7, 8, 9]) gl.enableVertexAttribArray(i);
  gl.bindVertexArray(null);
  const px = new Uint8Array(LF * LF * 4),
    k = document.createElement('canvas');
  gl.readPixels(0, 0, LF, LF, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  k.width = k.height = LF;
  const g = k.getContext('2d'),
    im = g.createImageData(LF, LF);
  for (let y = 0; y < LF; y++) im.data.set(px.subarray((LF - 1 - y) * LF * 4, (LF - y) * LF * 4), y * LF * 4);
  g.putImageData(im, 0, 0);
  return k.toDataURL();
}
const FOTO_DE = {
  mueble: MUEBLES,
  puerta: ABERTURAS,
  ventana: ABERTURAS,
  pared: PAREDES,
  techo: TECHOS,
};
const defFoto = new Map();
// de una puerta, una pared o un techo se arma un modelito para la foto
function paraFoto(que, id) {
  const k = que + '/' + id;
  if (defFoto.has(k)) return defFoto.get(k);
  const d = FOTO_DE[que].get(id);
  let r = d;
  if (que === 'puerta' || que === 'ventana')
    r = {
      clave: 'f' + k,
      foto: true,
      vista: [0.35, 0.18, 0.9],
      caja: [d.hueco[0], d.hueco[1], d.hueco[2], d.hueco[3], -0.1, 0.1],
      dibujar: B => {
        if (d.dibujar) d.dibujar(B);
        for (const h of d.hojas) h.dibujar((a, b, ...q) => (h.reves ? B(h.eje - b, h.eje - a, ...q) : B(h.eje + a, h.eje + b, ...q)));
      },
    };
  else if (que === 'pared')
    r = { clave: 'f' + k, foto: true, caja: [0, 1, 0, Math.min(d.alto, 1.9), -0.1, 0.1], dibujar: d.dibujar || (B => B(0, 1, 0, Math.min(d.alto, 1.9), -d.grosor / 2, d.grosor / 2, 'c')) };
  else if (que === 'techo') {
    const f = d.forma(4, 3, 0.7),
      puntos = [],
      colores = [];
    for (const c of f.caras)
      for (let i = 1; i < c.length - 1; i++) {
        for (const q of [0, i, i + 1]) puntos.push(...c[q]);
        colores.push('c');
      }
    r = { clave: 'f' + k, foto: true, caja: [0, 4, 0, 1.4, 0, 3], modelo: { puntos, colores }, vista: [0.6, 0.55, 0.7] };
    if (!puntos.length) r.partes = [[2, 0.1, 1.5, 4, 0.2, 3, '#d9d4c8'], [2, 0.35, 0.05, 4, 0.5, 0.1, 'c'], [2, 0.35, 2.95, 4, 0.5, 0.1, 'c'], [0.05, 0.35, 1.5, 0.1, 0.5, 3, 'c'], [3.95, 0.35, 1.5, 0.1, 0.5, 3, 'c']];
  }
  defFoto.set(k, r);
  return r;
}
function pedirFoto(i, que, id, color) {
  const k = que + '/' + id + '/' + color;
  if (FOTOS.has(k)) i.style.backgroundImage = `url(${FOTOS.get(k)})`;
  else POR_SACAR.push([k, i, que, id, color]);
}
// de a pocas por cuadro, para que abrir el catálogo no trabe
MOTOR.cuando('cuadro', () => {
  if (!ED.on || !GEO || !CO.listo || !POR_SACAR.length) return;
  for (let n = 0; n < (MOBILE ? 2 : 5) && POR_SACAR.length; n++) {
    const [k, i, que, id, color] = POR_SACAR.shift(),
      d = paraFoto(que, id);
    if (!i.isConnected) continue;
    const f = FOTOS.get(k) || sacarFoto(d, color, d.vista);
    if (!f) continue;
    FOTOS.set(k, f);
    i.style.backgroundImage = `url(${f})`;
  }
});
const muestras = new Map();
function muestra(a, color) {
  const k = a.id + a.capa + color;
  if (muestras.has(k)) return muestras.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = LADO;
  const g = c.getContext('2d');
  g.drawImage(hojas[a.capa].c, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = color;
  g.fillRect(0, 0, LADO, LADO);
  const u = c.toDataURL();
  muestras.set(k, u);
  return u;
}

// ---------- pintar la barra ----------
const el = (t, clase, texto, fn) => {
  const e = document.createElement(t);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  if (t === 'button') e.type = 'button';
  if (fn) e.addEventListener('click', fn);
  return e;
};
const opcion = (nombre, puesto, tocar, foto) => {
  const b = el('button', 'obC', '', tocar),
    i = el('i');
  b.append(i, el('span', '', nombre));
  b.setAttribute('aria-pressed', String(puesto));
  foto(i, b);
  return b;
};
// ---------- el color a gusto: cualquiera, con el cuadrado (claro, oscuro, vivo, apagado) y la barra de tonos ----------
let MEZCLA = null, // { color, tocar(color, vivo) }: de qué es la paleta abierta
  HSV = [0, 0, 1],
  recientes = [];
try {
  recientes = JSON.parse(leer('construir-colores') || '[]').filter(c => COL(c) && c).slice(0, 14);
} catch (_) {}
const hsvDe = c => {
  const [r, g, b] = rgb(c).map(q => q / 255),
    m = Math.max(r, g, b),
    d = m - Math.min(r, g, b),
    h = !d ? HSV[0] : m === r ? (((g - b) / d + 6) % 6) * 60 : m === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
  return [h, m ? d / m : 0, m];
};
const deHsv = ([h, s, v]) => aHex([5, 3, 1].map(n => (k => 255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))))((n + h / 60) % 6)));
const PALETA = MOTOR.html(
  '<div id="obPal"><div id="obSV" aria-label="Claro, oscuro, vivo o apagado"><i></i></div><div class="obPd"><input id="obH" type="range" min="0" max="359" step="1" aria-label="Tono"><div class="obF"><b id="obVe"></b><input id="obHex" class="b" type="text" maxlength="7" spellcheck="false" aria-label="Código del color"></div><div class="obF" id="obRe"></div></div></div>',
);
PALETA.remove();
const [SV, TONO_, HEX_, VE_, RE_] = ['#obSV', '#obH', '#obHex', '#obVe', '#obRe'].map(q => PALETA.querySelector(q));
if (window.EyeDropper) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'b';
  b.textContent = 'Copiar de la pantalla';
  b.addEventListener('click', () =>
    new EyeDropper().open().then(
      q => elegirColor(q.sRGBHex, false),
      () => {},
    ),
  );
  HEX_.after(b);
}
function pintarPaleta() {
  const c = deHsv(HSV);
  SV.style.background = `linear-gradient(to top,#000,#0000),linear-gradient(to right,#fff,hsl(${HSV[0]},100%,50%))`;
  SV.firstChild.style.cssText = `left:${HSV[1] * 100}%;top:${(1 - HSV[2]) * 100}%;background:${c}`;
  TONO_.value = HSV[0];
  VE_.style.background = c;
  if (document.activeElement !== HEX_) HEX_.value = c;
}
let porVer = null,
  verT = 0;
// vivo: todavía se está arrastrando
function elegirColor(c, vivo) {
  c = c.toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(c) || !MEZCLA) return;
  if (deHsv(HSV) !== c) HSV = hsvDe(c);
  pintarPaleta();
  if (vivo) return void (porVer = c);
  porVer = null;
  recientes = [c, ...recientes.filter(q => q !== c)].slice(0, 14);
  poner('construir-colores', JSON.stringify(recientes));
  MEZCLA.color = c;
  MEZCLA.tocar(c, false);
}
MOTOR.cuando('cuadro', dt => {
  if ((verT += dt) < 0.07 || !porVer || !MEZCLA) return;
  verT = 0;
  MEZCLA.tocar(porVer, true);
  porVer = null;
});
{
  let id = null;
  const va = (e, vivo) => {
    const q = SV.getBoundingClientRect();
    HSV = [HSV[0], clamp((e.clientX - q.left) / q.width, 0, 1), 1 - clamp((e.clientY - q.top) / q.height, 0, 1)];
    elegirColor(deHsv(HSV), vivo);
  };
  SV.addEventListener('pointerdown', e => {
    e.preventDefault();
    id = e.pointerId;
    va(e, true);
  });
  addEventListener('pointermove', e => e.pointerId === id && va(e, true), true);
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(
      t,
      e => {
        if (e.pointerId !== id) return;
        id = null;
        va(e, false);
      },
      true,
    );
}
for (const [t, vivo] of [
  ['input', true],
  ['change', false],
])
  TONO_.addEventListener(t, () => {
    // de un gris no se nota el tono: se le da un poco de color
    HSV = [+TONO_.value, HSV[1] < 0.05 ? 0.6 : HSV[1], HSV[2] < 0.08 ? 0.6 : HSV[2]];
    elegirColor(deHsv(HSV), vivo);
  });
HEX_.addEventListener('change', () => {
  const v = HEX_.value.trim().replace(/^#?/, '#');
  elegirColor(v.length === 4 ? '#' + [...v.slice(1)].map(q => q + q).join('') : v, false);
  HEX_.blur();
});
HEX_.addEventListener('keydown', e => e.key === 'Enter' && HEX_.blur());

// los colores sugeridos, y al principio el que se elige a gusto
const colores = (lista, puesto, tocar) => {
  const f = el('div', 'obF'),
    propio = !lista.includes(puesto);
  MEZCLA = { color: puesto, tocar };
  const g = el('button', 'b obG', 'A gusto', () => ((SEL.mezcla = !SEL.mezcla), pintarBarra()));
  g.setAttribute('aria-pressed', String(SEL.mezcla));
  g.title = 'Elegir cualquier color';
  f.append(g);
  if (propio) lista = [puesto, ...lista];
  for (const c of lista) {
    const b = el('button', 'obP', '', () => tocar(c, false));
    b.style.background = c;
    b.setAttribute('aria-label', 'Color ' + c);
    b.setAttribute('aria-pressed', String(c === puesto));
    f.append(b);
  }
  return f;
};
// todas las texturas, primero las más propias de esa cosa
const texturas = (para, a, color, tocar, ninguna) => {
  const f = el('div', 'obF');
  f.dataset.fila = 'tex-' + para;
  if (ninguna) f.append(opcion('Sin textura', !a, () => tocar(null), im => (im.style.background = color)));
  for (const q of todasLasTexturas(para))
    f.append(
      opcion(q.nombre, q === a || q.dibujo === a?.dibujo, () => tocar(q), (im, b) => {
        b.classList.add('x');
        im.style.backgroundImage = `url(${muestra(q, q === a || ninguna ? color : q.colores[0])})`;
      }),
    );
  return f;
};
// sel[i] es la textura y sel[i + 1] su color. luego(vivo): qué hacer después de cambiar
const conAcabado = (para, sel, i = 0, luego = vivo => vivo || pintarBarra()) => {
  const a = acab(para, sel[i]),
    color = sel[i + 1] || a.colores[0];
  return [
    colores(a.colores, color, (c, vivo) => ((sel[i + 1] = c), luego(vivo))),
    texturas(para, a, color, q => {
      // un color elegido a gusto queda al cambiar de textura
      if (a.colores.includes(color)) sel[i + 1] = 0;
      sel[i] = q.id;
      luego(false);
    }),
  ];
};
// los colores de algo con partes. poner(pintura, vivo)
const porPartes = (partes, sugeridos, v, poner_, cambio) => {
  if (!partes.length) return [[], null];
  if (!partes.some(q => q.k === SEL.parte)) SEL.parte = partes[0].k;
  const p = partes.find(q => q.k === SEL.parte),
    [c, t] = parteDe(v, p.k),
    // la hoja, si no se tocó, va como el marco
    fabrica = p.k === 'hoja' ? colorDe(v) || p.color : p.color,
    color = c || fabrica,
    l = [];
  if (partes.length > 1 || cambio) {
    const f = el('div', 'obF');
    if (partes.length > 1)
      for (const q of partes) {
        const b = el('button', 'b obQ', '', () => ((SEL.parte = q.k), pintarBarra()));
        const i = el('i');
        i.style.background = parteDe(v, q.k)[0] || (q.k === 'hoja' && colorDe(v)) || q.color;
        b.append(i, q.nombre);
        b.setAttribute('aria-pressed', String(q === p));
        f.append(b);
      }
    if (cambio) f.append(...cambio(p));
    l.push(f);
  }
  const lista = [...new Set([fabrica, ...(p.k && p.k !== 'hoja' ? TINTES : sugeridos.length ? sugeridos : TINTES)])];
  l.push(colores(lista, color, (q, vivo) => poner_(vestir(v, p.k, q === fabrica ? 0 : q, t), vivo)));
  return [l, p.lisa ? null : texturas(p.piso ? 'piso' : 'pared', t ? acab('pared', t) : null, color, q => poner_(vestir(v, p.k, c, q && q.id), false), !p.piso)];
};
const conFotos = (que, lista, sel) => {
  const d = FOTO_DE[que].get(sel[0]),
    f = el('div', 'obF');
  f.dataset.fila = que;
  for (const q of lista) {
    const c = q === d ? colorDe(sel[1]) || q.colores?.[0] : q.colores?.[0];
    f.append(opcion(q.nombre + (window.CONSTRUIR.caja?.rotulo(que, q.id) || ''), q === d, () => ((sel[0] = q.id), (sel[1] = 0), (SEL.parte = ''), (ED.idM = null), pintarBarra(), alElegir()), // el que lleva la caja puede tener su propia foto, para lo que dibuja él
        i => (que === 'mueble' && window.CONSTRUIR.caja?.foto?.(q.id, i)) || pedirFoto(i, que, q.id, c || '#e8e2d6')));
  }
  // la pared común se pinta con Pintar
  if (!d || (que === 'pared' && !d.dibujar)) return [f];
  const [l, t] = porPartes(
    partesDe(d),
    d.colores,
    sel[1],
    (v, vivo) => ((sel[1] = v), vivo || pintarBarra()),
    p => (p.lisa ? [] : [el('button', 'b', SEL.verTex ? 'Ver modelos' : 'Ver texturas', () => ((SEL.verTex = !SEL.verTex), pintarBarra()))]),
  );
  return [...l, SEL.verTex && t ? t : f];
};
const chips = (titulo, lista) => {
  const f = el('div', 'obF');
  if (titulo) f.append(el('span', 't', titulo));
  for (const [texto, puesto, fn] of lista) {
    const b = el('button', 'b', texto, fn);
    if (puesto !== null) b.setAttribute('aria-pressed', String(!!puesto));
    f.append(b);
  }
  return f;
};
// lo que va colgado: a la altura que se apunta, o siempre a la misma
function alturaDe(def) {
  if (!def || (def.en !== 'w' && !def.pared && !def.cielo)) return [];
  const f = chips(def.pared ? 'En la pared, a qué altura' : 'A qué altura', [
    ['Donde apunto', SEL.altura === null, () => ((SEL.altura = null), pintarBarra())],
    ['Siempre a la misma', SEL.altura !== null, () => ((SEL.altura ??= def.pared || def.cielo ? 2.45 : (def.caja[2] + def.caja[3]) / 2), pintarBarra())],
  ]);
  if (SEL.altura !== null) {
    const r = el('input'),
      t = el('span', 't', metros(SEL.altura));
    Object.assign(r, { type: 'range', min: 0.1, max: 2.9, step: 0.05, value: SEL.altura });
    r.setAttribute('aria-label', 'Altura desde el piso');
    r.style.width = '150px';
    r.addEventListener('input', () => {
      SEL.altura = +r.value;
      t.textContent = metros(SEL.altura);
    });
    f.append(r, t);
  }
  return [f];
}
const metros = v => v.toFixed(2).replace('.', ',') + ' m';
// con la caja de otro mod, solo lo que uno tiene
const seMuestra = m => (window.CONSTRUIR.caja ? window.CONSTRUIR.caja.muestra(m.id) : !m.escondido);
// si lo elegido ya no está (se puso el último, o nunca lo tuvo), pasa a lo primero que haya
function elegirVisible() {
  const l = [...MUEBLES.values()].filter(seMuestra),
    m = MUEBLES.get(SEL.mueble[0]);
  if (!window.CONSTRUIR.caja || !l.length || (m && seMuestra(m) && m.categoria === SEL.cat)) return;
  if (m && seMuestra(m) && l.some(q => q.categoria === SEL.cat)) return;
  // nunca elige sola algo que se paga al ponerlo: que un clic de más no gaste
  const libre = l.filter(q => q.categoria !== 'luces'),
    q = libre.find(m => m.categoria === SEL.cat) || (l.some(m => m.categoria === SEL.cat) ? null : libre[0]);
  if (!q) return void (l.some(m => m.categoria === SEL.cat) || (SEL.cat = l[0].categoria));
  SEL.cat = q.categoria;
  SEL.mueble = [q.id, 0];
  ED.idM = null;
}
const OPCIONES = {
  mano: () => {
    if (!ED.lleva) return [];
    const f = el('div', 'obF');
    f.append(el('button', 'b', window.CONSTRUIR.caja?.guarda?.() ? 'Guardar en el inventario' : 'Borrar', sacarLevantado));
    return [...alturaDe(ED.lleva.def), f];
  },
  maza: () => [],
  pared: () => conFotos('pared', PAREDES.values(), SEL.pared),
  cuarto: () => [],
  puerta: () => conFotos('puerta', [...ABERTURAS.values()].filter(q => q.clase === 'puerta'), SEL.puerta),
  ventana: () => conFotos('ventana', [...ABERTURAS.values()].filter(q => q.clase === 'ventana'), SEL.ventana),
  piso: () => conAcabado('piso', SEL.piso),
  pintar: () => {
    const cual = q => () => ((SEL.que = q), (SEL.cosaK = null), pintarBarra()),
      pared = SEL.que === 'dentro' || SEL.que === 'fuera',
      f = chips('', [
        ['Paredes de adentro', SEL.que === 'dentro', cual('dentro')],
        ['Paredes de afuera', SEL.que === 'fuera', cual('fuera')],
        ['Techo de adentro', SEL.que === 'cielo', cual('cielo')],
        ['Techo de afuera', SEL.que === 'techo', cual('techo')],
        ['Muebles y puertas', SEL.que === 'cosa', cual('cosa')],
      ]);
    if (pared) {
      f.append(el('span', 't', ' '));
      f.append(
        ...chips('', [
          ['Un tramo', !SEL.todo, () => ((SEL.todo = false), pintarBarra())],
          [SEL.que === 'dentro' ? 'Todo el cuarto' : 'Todo el frente', SEL.todo, () => ((SEL.todo = true), pintarBarra())],
        ]).children,
      );
    }
    if (SEL.que === 'cosa') {
      const k = cosaElegida(),
        c = k && cosaDe(k);
      if (!c) return [f];
      const [l, t] = porPartes(
        c.partes,
        c.colores,
        c.v,
        (v, vivo) => {
          const o = (cosaDe(k).claves || [k]).map(q => [q, cosaDe(q).poner(v)]);
          if (vivo) enVivo(o);
          else if (!hacer(o)) pintarBarra();
        },
        () => [el('button', 'b', 'Listo', () => elegirCosa(null))],
      );
      if (l[0]) l[0].prepend(el('span', 't', c.nombre));
      return [f, ...l, ...(t ? [t] : [])];
    }
    return [f, ...conAcabado(SEL.que === 'techo' ? 'techo' : 'pared', SEL.pinturas[SEL.que])];
  },
  escalera: () => {
    const lado = SEL.parte === 'lado',
      S = SEL.escalera;
    if (lado && !S[2]) [S[2], S[3]] = ['liso', aHex(CAL)];
    return [
      chips('', [
        ['Sube', !SEL.baja, () => ((SEL.baja = false), pintarBarra())],
        [ED.nivel > 0 ? 'Baja' : mirandoMar() ? 'Baja abajo del agua' : ED.nivel < 0 ? 'Baja a otro sótano' : 'Baja a un sótano', SEL.baja, () => ((SEL.baja = true), pintarBarra())],
      ]),
      chips('', [
        ['Escalones', !lado, () => ((SEL.parte = ''), pintarBarra())],
        ['Costados', lado, () => ((SEL.parte = 'lado'), pintarBarra())],
      ]),
      ...conAcabado(lado ? 'pared' : 'piso', S, lado ? 2 : 0),
    ];
  },
  techo: () => {
    const S = SEL.techo,
      k = techoElegido(),
      l = [];
    if (k)
      l.push(
        chips('Este techo', [
          ['Borrar', null, () => borrarTecho()],
          ['Girar', null, () => cambiarTecho(1)],
          ['Listo', null, () => elegirTecho(null)],
          ['Por afuera', !SEL.techoAbajo, () => ((SEL.techoAbajo = false), pintarBarra())],
          ['Por abajo', SEL.techoAbajo, () => ((SEL.techoAbajo = true), pintarBarra())],
        ]),
      );
    // la selección de acabado vive adentro de la del techo: i es dónde
    const abajo = k && SEL.techoAbajo,
      i = abajo ? 5 : 2,
      s = [S[i] || 'liso', S[i + 1]],
      pon = vivo => {
        [S[i], S[i + 1]] = s;
        if (vivo) return cambiarTecho(0, true);
        if (!cambiarTecho()) pintarBarra();
      },
      [c, a] = conAcabado(abajo ? 'pared' : 'techo', s, 0, pon);
    if (abajo) return [...l, c, a];
    const f = el('div', 'obF');
    for (const t of TECHOS.values()) if (!S[1] || t.hastiales) f.append(opcion(t.nombre, t.id === S[0], () => ((S[0] = t.id), pon()), i => pedirFoto(i, 'techo', t.id, '#b4573a')));
    f.append(...a.children);
    f.dataset.fila = 'techo';
    const g = chips(
      'Caída',
      [
        ['Suave', 0.35],
        ['Media', 0.6],
        ['Empinada', 0.95],
      ].map(([t, v]) => [t, S[4] === v, () => ((S[4] = v), pon())]),
    );
    g.append(...c.children);
    // apoyado en las paredes, o desde el piso: una casa que es todo techo
    if (!k && ED.nivel >= 0)
      l.push(
        chips('Va', [
          ['Sobre las paredes', !S[1], () => ((S[1] = 0), pintarBarra())],
          ['Desde el piso', !!S[1], () => ((S[1] = 1), TECHOS.get(S[0])?.hastiales || (S[0] = 'aguas2'), pintarBarra())],
        ]),
      );
    return [...l, g, f];
  },
  mueble: () => (elegirVisible(), [
    ...alturaDe(MUEBLES.get(SEL.mueble[0])),
    Object.assign(chips(
      '',
      CATEGORIAS.filter(c => [...MUEBLES.values()].some(m => m.categoria === c && seMuestra(m))).map(c => [c[0].toUpperCase() + c.slice(1), c === SEL.cat, () => ((SEL.cat = c), (SEL.mueble = [[...MUEBLES.values()].find(m => m.categoria === c && seMuestra(m))?.id || 'sofa', 0]), pintarBarra())]),
    ), { className: 'obF obCat' }),
    ...conFotos('mueble', [...MUEBLES.values()].filter(m => m.categoria === SEL.cat && seMuestra(m)), SEL.mueble),
  ]),
  parcela: () => fichaParcela(),
};
function fichaParcela() {
  const k = SEL.parcela,
    v = k && DATOS.get(k),
    M = modo(),
    l = [];
  if (admin())
    l.push(
      chips('Cómo se juega', [
        ['Libre', !M[0], () => cambiarModo(0)],
        ['Con parcelas', M[0], () => cambiarModo(1)],
        ...(M[0] ? [['Cualquiera puede tomar una libre', M[1], () => hacer([['c|modo', [M[0], M[1] ? 0 : 1]]])]] : []),
      ]),
    );
  if (!v) return l.length ? l : [chips('Tocá una parcela para ver de quién es', [])];
  const mia = v[5] === YO,
    pone = f => {
      const w = structuredClone(v);
      f(w);
      hacer([[k, w]]);
      pintarBarra();
    },
    f = chips(`${v[2] - v[0]} × ${v[3] - v[1]} m · ${v[5] ? 'de ' + (mia ? 'vos' : v[6]) : 'libre'}`, []);
  if (admin() || mia) {
    const n = el('input', 'b');
    n.type = 'text';
    n.maxLength = 24;
    n.value = v[4];
    n.setAttribute('aria-label', 'Nombre de la parcela');
    n.style.width = '150px';
    n.addEventListener('change', () => pone(w => (w[4] = n.value.trim() || v[4])));
    f.prepend(n);
  }
  const gente = JUG.filter(j => j === JUG[0] || j.red)
    .map(j => [carnetDe(j), j === JUG[0] ? miNombre() : quien(j), j])
    .filter(q => q[0]);
  const boton = (t, fn) => f.append(el('button', 'b', t, fn));
  if (!v[5] && (admin() || (M[1] && !parcelas().some(([, q]) => q[5] === YO)))) boton('Quedármela', () => pone(w => ([w[5], w[6]] = [YO, miNombre()])));
  if (admin()) for (const [c, n, j] of gente) if (j !== JUG[0] && v[5] !== c) boton('Dársela a ' + n, () => pone(w => ([w[5], w[6]] = [c, n])));
  if (mia || (admin() && v[5]))
    for (const [c, n] of gente)
      if (c !== v[5] && !v[7].includes(c)) boton('Invitar a ' + n + ' a construir', () => pone(w => (w[7].push(c), w[8].push(n))));
  if (mia || admin()) v[7].forEach((c, i) => boton('Sacar a ' + v[8][i], () => pone(w => (w[7].splice(i, 1), w[8].splice(i, 1)))));
  if (v[5] && (mia || admin())) boton(mia ? 'Dejarla libre' : 'Quitarle el dueño', () => pone(w => ([w[5], w[6], w[7], w[8]] = ['', '', [], []])));
  if (admin()) boton('Borrar la parcela', () => (hacer([[k, null]]), (SEL.parcela = null), pintarBarra()));
  l.push(f);
  return l;
}
const miNombre = () => (JUG[0].nom || 'Jugador ' + (JUG[0].id + 1)).slice(0, 24);
const cambiarModo = n => {
  hacer([['c|modo', [n, modo()[1]]]]);
  lindesViejas = true;
  pintarBarra();
  MOTOR.pintar('construir');
};
const CORTO_H = { 'Grafitis y diseños': 'Dibujos' };
let filas = {};
function pintarBarra() {
  if (!ED.on) return;
  const T = TOOLS[ED.herr];
  $('obPista').textContent = (window.CONSTRUIR.caja?.pista(ED.herr) || '') + (MOBILE ? pistaDedo() : typeof T.pista === 'function' ? T.pista() : T.pista);
  const o = $('obOp');
  // la fila larga queda donde estaba
  for (const f of o.querySelectorAll('[data-fila]')) filas[f.dataset.fila + (f.dataset.fila === 'mueble' ? o.dataset.cat : '')] = f.scrollLeft;
  POR_SACAR.length = 0;
  MEZCLA = null;
  const filasN = OPCIONES[ED.herr]();
  if (MEZCLA && SEL.mezcla) {
    if (deHsv(HSV) !== MEZCLA.color) HSV = hsvDe(MEZCLA.color);
    RE_.replaceChildren(
      ...recientes.map(c => {
        const b = el('button', 'obP', '', () => elegirColor(c, false));
        b.style.background = c;
        b.setAttribute('aria-label', 'Color usado hace poco ' + c);
        return b;
      }),
    );
    pintarPaleta();
    // abajo de la fila de colores que la abre
    const donde = filasN.findIndex(f => f.querySelector('.obG'));
    filasN.splice(donde + 1, 0, PALETA);
  }
  o.replaceChildren(...filasN);
  o.dataset.cat = SEL.cat;
  for (const f of o.querySelectorAll('[data-fila]')) {
    const antes = filas[f.dataset.fila + (f.dataset.fila === 'mueble' ? SEL.cat : '')],
      e = [...f.querySelectorAll('.obC[aria-pressed=true]')].pop();
    f.scrollLeft = antes || 0;
    // la primera vez, que se vea lo que está elegido
    if (antes === undefined && e && e.offsetLeft + e.offsetWidth > f.offsetLeft + f.clientWidth) f.scrollLeft = e.offsetLeft - f.offsetLeft - 80;
  }
  const t = $('obT'),
    s0 = t.scrollLeft,
    l = [];
  const boton = (dib, nombre, fn, puesto, texto) => {
    const b = el('button', '', '', fn);
    b.innerHTML = dibujarIcono(DIB[dib]);
    b.title = nombre;
    b.setAttribute('aria-label', nombre);
    if (puesto !== undefined) b.setAttribute('aria-pressed', String(!!puesto));
    if (texto) b.append(texto);
    l.push(b);
  };
  ORDEN.forEach((h, i) => {
    if (h === 'parcela' && !admin() && !modo()[0]) return;
    boton(h, TOOLS[h].nombre + (i < 9 && !MOBILE ? ' (' + (i + 1) + ')' : ''), () => (MOBILE && h === ED.herr && $('obOp').firstChild ? plegarCat(!ED.plegada) : elegir(h)), h === ED.herr);
  });
  // en el teléfono, en la barra van solo las herramientas, con su nombre: lo demás son botones (77-dedos.js)
  if (MOBILE) {
    l.forEach((b, i) => b.append(el('em', '', CORTO_H[l[i].title] || l[i].title)));
    t.replaceChildren(...l);
    t.scrollLeft = s0;
    const e = t.querySelector('[aria-pressed=true]');
    if (e && (e.offsetLeft < t.scrollLeft || e.offsetLeft + e.offsetWidth > t.scrollLeft + t.clientWidth)) t.scrollLeft = e.offsetLeft - t.clientWidth / 2;
    return pintarDedos();
  }
  l.push(el('s'));
  boton('abajo', 'Bajar un piso (G)', () => subirPiso(-1));
  l.push(el('b', '', nombrePiso(ED.nivel)));
  boton('arriba', 'Subir un piso (T)', () => subirPiso(1));
  boton('muros', CORTES[ED.corte] + ' (V)', () => ((ED.corte = (ED.corte + 2) % 3), aviso(CORTES[ED.corte], 1500), pintarBarra()));
  l.push(el('s'));
  boton('des', 'Deshacer (Ctrl Z)', () => deshacer());
  boton('re', 'Rehacer (Ctrl Y)', () => rehacer());
  boton('sale', 'Salir (B)', () => construir(false));
  t.replaceChildren(...l);
  t.scrollLeft = s0;
}
const pistaDedo = () =>
  ({
    mano: ED.lleva || CARGA ? 'Arrastralo a su lugar, y tocá Poner' : SEL.lleva === 'mueble' ? 'Tocá un mueble para levantarlo' : SEL.lleva === 'casa' ? 'Tocá una casa para levantarla' : 'Arrastrá para marcar la zona',
    muelle: 'Arrastrá desde la orilla hacia el agua',
    pileta: 'Arrastrá para marcar la pileta, o tocá una para cambiarla',
    pared: 'Arrastrá para levantar una pared',
    cuarto: 'Arrastrá en diagonal: sale un cuarto',
    piso: 'Arrastrá para poner piso',
    pintar: PISTA_PINTAR[SEL.que].split(' · ')[0],
    maza: MANOJO ? 'En rojo, lo que se va: tocá Borrar' : { cosa: 'Tocá lo que quieras sacar', cuarto: 'Tocá un cuarto', casa: 'Tocá una casa', zona: 'Arrastrá para marcar la zona' }[SEL.borra],
    dibujo: 'Tocá una pared para pintarlo, o uno ya puesto para cambiarlo',
    parcela: 'Arrastrá para marcar una, o tocá una para elegirla',
    techo: techoElegido() ? 'Elegí otra forma, tejas o color, o borralo' : 'Arrastrá sobre la casa, o tocá un techo para cambiarlo',
    mueble: 'Arrastralo a su lugar, y tocá Poner',
  })[ED.herr] || 'Tocá dónde va';
MOTOR.cuando('cuadro', () => {
  if (ED.on && ultimo.cat !== BARRA.cat && GEO) {
    BARRA.cat = ultimo.cat;
    pintarBarra();
  }
});

// ---------- el cartelito de cada parcela ----------
const LOTES = new Map();
let loteT = 0;
MOTOR.cuando('cuadro', dt => {
  if ((loteT += dt) < (LOTES.size ? 0 : 0.3)) return;
  loteT = 0;
  const [cx, cz] = centro(),
    adentro = !ED.on && habitacion(Math.max(0, Math.round((JUG[0].P.g || 0) / H)), Math.floor(cx), Math.floor(cz)),
    hay = modo()[0] && !adentro ? parcelas() : [],
    v = MOTOR.ojo,
    vistos = new Set();
  for (const [k, p] of hay) {
    const x = clamp(cx, p[0], p[2]),
      z = clamp(cz, p[1], p[3]),
      d = Math.hypot(x - cx, z - cz);
    // de cerca y desde afuera, en el medio del frente
    if (d > (ED.on ? 60 : 16) || (!ED.on && d < 0.5)) continue;
    const q = MOTOR.enPantalla((p[0] + p[2]) / 2, 1.6, ED.on ? (p[1] + p[3]) / 2 : clamp(cz, p[1], p[3]));
    if (!q || !v) continue;
    vistos.add(k);
    let e = LOTES.get(k);
    if (!e) {
      e = MOTOR.html('<div class="coLote"><span></span><small></small></div>');
      LOTES.set(k, e);
    }
    if (e.firstChild.textContent !== p[4]) e.firstChild.textContent = p[4];
    const s = p[5] ? (p[5] === YO ? 'Tuya' : 'De ' + p[6]) : 'Libre';
    if (e.lastChild.textContent !== s) e.lastChild.textContent = s;
    e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`;
  }
  for (const [k, e] of LOTES)
    if (!vistos.has(k)) {
      e.remove();
      LOTES.delete(k);
    }
});

// ---------- la app del celular ----------
MOTOR.panel('construir', { titulo: 'Construir', orden: 60, icono: DIB.techo });
MOTOR.seccion(
  'construir',
  10,
  '<p>Paredes, pisos, techos y muebles. Elegís dónde va, y la impresora del <b>Gremio Orbital de Comercio</b> lo arma en el lugar. En la compu también se entra con la B.</p><button id="coEntra" class="b g" type="button">Construir</button><button id="coCasa" class="b" type="button">Poner una casa de ejemplo</button>',
);
MOTOR.seccion(
  'construir',
  20,
  '<p id="coModo"></p><button id="coLibre" class="b" type="button">Libre</button><button id="coParc" class="b" type="button">Con parcelas</button>',
  () => {
    const m = modo()[0];
    $('coModo').textContent = (m ? 'Con parcelas: cada uno construye solo en la suya.' : 'Libre: cualquiera construye en cualquier lado.') + (admin() ? '' : ' Lo elige quien creó la partida.');
    for (const [id, v] of [
      ['coLibre', 0],
      ['coParc', 1],
    ]) {
      $(id).hidden = !admin();
      $(id).setAttribute('aria-pressed', String(!!m === !!v));
    }
  },
);
MOTOR.seccion('construir', 30, '<button id="coGuia" class="b" type="button">Copiar la guía para hacer packs</button><button id="coTodo" class="b" type="button">Borrar todo lo construido</button>', () => {
  $('coTodo').hidden = !admin() || !DATOS.size;
});
$('coEntra').addEventListener('click', () => construir(true));
$('coCasa').addEventListener('click', () => {
  MOTOR.menu(true);
  casaDeEjemplo();
});
$('coLibre').addEventListener('click', () => cambiarModo(0));
$('coParc').addEventListener('click', () => cambiarModo(1));
$('coGuia').addEventListener('click', () =>
  navigator.clipboard.writeText(CONSTRUIR.guia).then(
    () => aviso('Guía copiada: pegala en un chat de IA y pedile un pack'),
    () => aviso('No se pudo copiar'),
  ),
);
let seguro = 0;
$('coTodo').addEventListener('click', e => {
  if (performance.now() - seguro > 4000) {
    seguro = performance.now();
    e.target.textContent = 'Tocá otra vez para borrar todo';
    setTimeout(() => (e.target.textContent = 'Borrar todo lo construido'), 4000);
    return;
  }
  seguro = 0;
  e.target.textContent = 'Borrar todo lo construido';
  hacer([...DATOS.keys()].filter(k => k !== 'c|modo').map(k => [k, null]));
  MOTOR.pintar('construir');
});
