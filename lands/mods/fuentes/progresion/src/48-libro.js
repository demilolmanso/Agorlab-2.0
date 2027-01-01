
// ==================== el cuaderno ====================
// La guía: explica cómo se usa cada cosa, y nada más. No se controla nada desde acá, tampoco construir. Se tiene en las manos con el mundo andando atrás.
// Está apoyado al lado del fogón, y se saca de cualquier lado con la Q o desde la pausa. En una computadora se ven dos páginas; en un teléfono, una
const LIB = { on: false, i: 0, dos: true, giro: 0, dib: new Map() },
  LIBRO = document.createElement('section');
LIBRO.id = 'prLib';
LIBRO.hidden = true;
LIBRO.setAttribute('aria-label', 'Cuaderno');
MOTOR.estilo(`#prLib{--tinta:#22364a;--celeste:#3f93bd;--rojo:#c4552f;position:fixed;inset:0;z-index:5;display:flex;align-items:flex-end;justify-content:center;pointer-events:auto;color:var(--tinta);font:400 17px/1.45 Georgia,"Iowan Old Style","Noto Serif",serif;user-select:none;-webkit-user-select:none}#prLib[hidden]{display:none}
#prLib .tapa{position:relative;pointer-events:auto;box-sizing:border-box;width:min(1010px,calc(100vw - 96px));height:min(620px,calc(var(--alto,100vh) - 34px));margin-bottom:10px;padding:12px 14px 14px;border-radius:12px 14px 10px 10px;background:linear-gradient(90deg,#24506b,#2d6586 48%,#1d4257 49.6%,#1d4257 50.4%,#2d6586 52%,#24506b);box-shadow:0 18px 50px #000a,inset 0 0 0 1px #ffffff1f;animation:prLibSube .34s cubic-bezier(.2,.9,.3,1)}
@keyframes prLibSube{from{transform:translateY(70%) rotate(2deg);opacity:0}}
#prLib .hojas{position:relative;display:flex;height:100%;perspective:2200px}
#prLib .pag{position:relative;flex:1;min-width:0;box-sizing:border-box;padding:26px 30px 40px;background-color:#f6f0dd;background-image:radial-gradient(circle at 20% 15%,#fff9 0,#fff0 45%),radial-gradient(circle at 85% 90%,#d8c79a55 0,#d8c79a00 50%),repeating-linear-gradient(#0000 0 27px,#9fb9c626 27px 28px);display:flex;flex-direction:column;gap:9px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b9a97e #0000}
#prLib .pag.izq{border-radius:7px 0 0 7px;box-shadow:inset -26px 0 26px -20px #5b4a2466,-2px 0 0 #e9dfc3,-4px 1px 0 #d8cca9}#prLib .pag.der{border-radius:0 7px 7px 0;box-shadow:inset 26px 0 26px -20px #5b4a2466,2px 0 0 #e9dfc3,4px 1px 0 #d8cca9}#prLib.una .pag{border-radius:7px}
#prLib .pag.pasa{animation:prLibPasa .3s ease-out}#prLib .pag.vuelve{animation:prLibVuelve .3s ease-out}
@keyframes prLibPasa{from{transform:rotateY(-52deg);filter:brightness(.8)}}@keyframes prLibVuelve{from{transform:rotateY(52deg);filter:brightness(.8)}}#prLib .izq{transform-origin:right}#prLib .der{transform-origin:left}
#prLib h2{margin:0;font:700 30px/1.1 "Segoe Print","Bradley Hand","Noteworthy","Comic Neue",Georgia,serif;letter-spacing:-.01em;color:var(--tinta)}#prLib h2::after{content:"";display:block;height:5px;margin-top:3px;border-radius:99px;background:var(--cap,var(--celeste));opacity:.75;width:min(170px,60%);clip-path:polygon(0 35%,60% 0,100% 45%,98% 80%,40% 100%,1% 85%)}
#prLib p{margin:0}#prLib b{font-weight:700;color:#152638}#prLib ol,#prLib ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px;counter-reset:n}#prLib li{position:relative;padding-left:34px}
#prLib ol li::before{counter-increment:n;content:counter(n);position:absolute;left:0;top:0;width:23px;height:23px;border:2px solid var(--cap,var(--celeste));border-radius:52% 48% 55% 45%;font:700 14px/23px system-ui,sans-serif;text-align:center;color:var(--cap,var(--celeste))}
#prLib ul li::before{content:"";position:absolute;left:9px;top:.55em;width:8px;height:8px;border-radius:50%;background:var(--cap,var(--celeste))}
#prLib kbd{display:inline-block;min-width:1.1em;padding:0 6px;margin:0 1px;border:1.5px solid #6b7b86;border-bottom-width:3px;border-radius:5px;background:#fffdf4;font:700 14px/20px system-ui,sans-serif;text-align:center;color:#1d2f3f;white-space:nowrap}
#prLib .nota{margin-top:auto;padding:9px 13px;background:#fff6c4;border-radius:2px;box-shadow:0 2px 5px #5b4a2433;transform:rotate(-.6deg);font-size:15.5px;line-height:1.4}#prLib .nota::before{content:"Ojo: ";font-weight:700;color:var(--rojo)}#prLib .nota.dato::before{content:"Dato: ";color:var(--celeste)}
#prLib .dibs{display:flex;justify-content:center;align-items:flex-end;gap:14px;min-height:96px}#prLib figure{margin:0;text-align:center;font:600 13px/1.2 system-ui,sans-serif;color:#52626e}#prLib figure i{display:block;margin:auto;width:var(--w,130px);height:var(--h,98px);background:center/contain no-repeat;mix-blend-mode:multiply}
#prLib table{border-collapse:collapse;width:100%;font-size:15px}#prLib td,#prLib th{padding:4px 6px;border-bottom:1.5px dashed #a99c7866;text-align:left;vertical-align:middle}#prLib th{font:700 13px system-ui,sans-serif;color:#52626e}#prLib td.p{width:66px;padding-left:0}#prLib td.p i{display:block;width:62px;height:27px;background:center/contain no-repeat;mix-blend-mode:multiply}
#prLib .ind button{display:flex;width:100%;align-items:baseline;gap:10px;border:0;padding:6.5px 6px;background:none;cursor:pointer;color:inherit;font:600 19px/1.25 Georgia,serif;text-align:left;border-bottom:1.5px dashed #a99c7866}#prLib .ind button:hover{background:#3f93bd1c}#prLib .ind button::before{content:"";flex:none;width:12px;height:12px;border-radius:3px;background:var(--c)}#prLib .ind small{margin-left:auto;font:600 14px system-ui,sans-serif;color:#7a6d4b}
#prLib .num{position:absolute;bottom:11px;font:600 13px system-ui,sans-serif;color:#8d7f5b}#prLib .izq .num{left:30px}#prLib .der .num{right:30px}
#prLib .pest{position:absolute;right:-36px;top:26px;display:flex;flex-direction:column;gap:5px}#prLib .pest button{width:38px;height:44px;border:0;border-radius:0 9px 9px 0;background:var(--c);cursor:pointer;display:grid;place-items:center;box-shadow:inset 7px 0 7px -5px #0006;transition:transform .12s}#prLib .pest button:hover,#prLib .pest button[aria-current=true]{transform:translateX(5px)}#prLib .pest button[aria-current=true]{outline:2px solid #fff;outline-offset:-4px}#prLib .pest svg{width:22px;height:22px}
#prLib .va{position:absolute;bottom:4px;width:52px;height:38px;border:0;background:none;cursor:pointer;color:#6d5f3c;font:700 32px/1 system-ui,sans-serif;border-radius:8px}#prLib .va:hover{background:#3f93bd26;color:var(--tinta)}#prLib .va[hidden]{display:none}#prLib .ant{left:calc(50% - 62px)}#prLib .sig{left:calc(50% + 10px)}
#prLib .cierra{position:absolute;left:-34px;top:20px;width:40px;height:44px;border:0;border-radius:9px 0 0 9px;background:#c4552f;color:#fff;font:700 19px/1 system-ui,sans-serif;cursor:pointer}#prLib button:focus-visible{outline:3px solid #ffc56b;outline-offset:1px}
#prLib .portada{align-items:center;justify-content:center;text-align:center}#prLib .portada h2{font-size:42px}#prLib .portada h2::after{margin-inline:auto}
#prLib.una .tapa{width:min(560px,calc(100vw - 84px))}
#prLib .cadena{align-items:center;gap:4px}#prLib .cadena svg{flex:none}
#prLib .txt{flex:1;min-height:0;display:flex;flex-direction:column;gap:inherit;overflow:hidden auto;scrollbar-width:none;margin:0 -8px;padding:0 8px}#prLib .txt>*{flex:none}#prLib .portada .txt{justify-content:center;align-items:center}
#prLib .txt.mas{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),#0003);mask-image:linear-gradient(#000 calc(100% - 34px),#0003)}
@media (max-height:480px){#prLib{font-size:15px;line-height:1.36}#prLib .tapa{margin-bottom:4px;padding:7px 8px 8px;height:calc(var(--alto,100vh) - 10px)}#prLib .pag{padding:12px 18px 32px;gap:6px}#prLib h2{font-size:22px}#prLib figure i{width:calc(var(--w,130px)*.62);height:calc(var(--h,98px)*.62)}#prLib .dibs{min-height:0}#prLib .pest{top:8px;gap:3px}#prLib .pest button{height:34px}#prLib .ind button{font-size:16px;padding:2.5px 6px}#prLib .portada h2{font-size:30px}#prLib.una .tapa{width:min(660px,calc(100vw - 84px))}#prLib .nota{font-size:14px;padding:5px 10px}#prLib table{font-size:14px}#prLib td,#prLib th{padding:1.5px 6px}#prLib td.p i{height:26px}#prLib ol,#prLib ul{gap:4px}#prLib ol li::before{width:17px;height:17px;border-width:1.5px;font-size:11px;line-height:17px;left:2px;top:1px}}
@media (prefers-reduced-motion:reduce){#prLib .tapa,#prLib .pag{animation:none!important}}`);

// ---------- los dibujos: los modelos del juego, pasados a tinta y acuarela ----------
const tintar = (c, gordo = 1) => {
  // el contorno: la misma silueta, un poco más gorda, en azul oscuro y atrás
  const W = c.width,
    H = c.height,
    o = document.createElement('canvas'),
    s = document.createElement('canvas'),
    g = o.getContext('2d'),
    h = s.getContext('2d');
  o.width = s.width = W;
  o.height = s.height = H;
  h.drawImage(c, 0, 0);
  h.globalCompositeOperation = 'source-in';
  h.fillStyle = '#22364a';
  h.fillRect(0, 0, W, H);
  const r = (W / 120) * gordo;
  for (let a = 0; a < 12; a++) g.drawImage(s, Math.cos((a / 12) * 6.283) * r, Math.sin((a / 12) * 6.283) * r);
  g.globalAlpha = 1;
  g.drawImage(c, 0, 0);
  // aguada: apenas más claro y cálido, para que parezca pintado sobre el papel
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#fff1cf30';
  g.fillRect(0, 0, W, H);
  return o.toDataURL();
};
// un retrato de las mallas de verdad, con la placa de video: primero el color, después para dónde mira y qué tan lejos está
// cada punto. Donde eso pega un salto va una raya de tinta, así se distinguen las piezas
const LADO = 1024,
  RETRATO = { p: null, f: null, s: null },
  MATRIZ = new Float32Array(16);
// partes: [malla, x, y, z, giro, cabeceo, [ancho, alto, largo]]. mira: desde dónde. gira: cuánto se inclina el papel
function retratar(partes, mira = [0.62, 0.5, 0.72], { gira = 0, raya = 1 } = {}) {
  if (!RETRATO.p) {
    RETRATO.p = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;uniform mat4 uVP,uM;uniform mat3 uN;out vec3 vN;out vec2 vT;void main(){vN=uN*aN;vT=aT;gl_Position=uVP*uM*vec4(aP,1.);}`,
      `#version 300 es
precision highp float;in vec3 vN;in vec2 vT;uniform sampler2D uTx;uniform vec3 uF,uR,uU;uniform int uModo;out vec4 o;
void main(){vec3 n=normalize(vN);if(dot(n,uF)<0.)n=-n;
if(uModo==1){float d=clamp(gl_FragCoord.z,0.,.9999)*255.;o=vec4(dot(n,uR)*.5+.5,dot(n,uU)*.5+.5,floor(d)/255.,fract(d));return;}
vec3 c=texture(uTx,vT).rgb;float l=.7+.42*max(dot(n,normalize(vec3(-.25,.85,.5))),0.);o=vec4(min(c*l+.02,1.),1.);}`,
      'retrato del cuaderno',
    );
    const f = gl.createFramebuffer(),
      a = gl.createRenderbuffer(),
      b = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, a);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, LADO, LADO);
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, LADO, LADO);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, a);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b);
    RETRATO.f = f;
    RETRATO.s = gl.createSampler();
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.samplerParameteri(RETRATO.s, q, gl.LINEAR);
  }
  const l = Math.hypot(...mira),
    F = mira.map(q => q / l),
    rl = Math.hypot(F[2], F[0]),
    R0 = [F[2] / rl, 0, -F[0] / rl],
    U0 = [R0[2] * F[1], R0[0] * F[2] - R0[2] * F[0], -R0[0] * F[1]],
    [cg, sg] = [Math.cos(gira), Math.sin(gira)],
    R = R0.map((q, i) => q * cg + U0[i] * sg),
    U = U0.map((q, i) => q * cg - R0[i] * sg),
    por = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    lim = [R, U, F].map(() => [1e9, -1e9]),
    Q = partes.filter(Boolean).map(([m, x = 0, y = 0, z = 0, g = 0, cab = 0, esc = [1, 1, 1]]) => {
      const [c, s, d, e] = [Math.cos(g), Math.sin(g), Math.cos(cab), Math.sin(cab)],
        // a dónde van a parar los ejes de la malla
        X = [c, 0, -s],
        Y = [s * e, d, c * e],
        Z = [s * d, -e, c * d],
        en = [X, Y, Z].map((q, i) => q.map(w => w * esc[i])),
        { x0, x1, y0, y1, z0, z1 } = m.caja;
      for (const a of [x0, x1])
        for (const b of [y0 ?? 0, y1])
          for (const f of [z0, z1]) {
            const p = [x, y, z].map((q, i) => q + a * en[0][i] + b * en[1][i] + f * en[2][i]);
            [R, U, F].forEach((k, i) => (lim[i] = [Math.min(lim[i][0], por(p, k)), Math.max(lim[i][1], por(p, k))]));
          }
      return { m, M: [...en[0], 0, ...en[1], 0, ...en[2], 0, x, y, z, 1], N: [X, Y, Z].flatMap((q, i) => q.map(w => w / esc[i])) };
    }),
    e = 1.96 / Math.max(lim[0][1] - lim[0][0], lim[1][1] - lim[1][0]),
    ez = 1.9 / (lim[2][1] - lim[2][0]),
    med = lim.map(q => (q[0] + q[1]) / 2),
    antes = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map(q => [q, gl.isEnabled(q)]),
    { p, u } = RETRATO.p,
    px = [0, 1].map(() => new Uint8Array(LADO * LADO * 4));
  MATRIZ.set([R[0] * e, U[0] * e, -F[0] * ez, 0, R[1] * e, U[1] * e, -F[1] * ez, 0, R[2] * e, U[2] * e, -F[2] * ez, 0, -med[0] * e, -med[1] * e, med[2] * ez, 1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RETRATO.f);
  gl.viewport(0, 0, LADO, LADO);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, MATRIZ);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform1i(u.uTx, 14);
  gl.activeTexture(gl.TEXTURE14);
  gl.bindSampler(14, RETRATO.s);
  for (const modo of [0, 1]) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(u.uModo, modo);
    for (const { m, M, N } of Q) {
      gl.uniformMatrix4fv(u.uM, false, M);
      gl.uniformMatrix3fv(u.uN, false, N);
      gl.bindTexture(gl.TEXTURE_2D, m.tx);
      gl.bindVertexArray(m.v);
      gl.drawArrays(gl.TRIANGLES, 0, m.n);
    }
    gl.readPixels(0, 0, LADO, LADO, gl.RGBA, gl.UNSIGNED_BYTE, px[modo]);
  }
  gl.bindSampler(14, null);
  gl.bindVertexArray(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  for (const [q, si] of antes) gl[si ? 'enable' : 'disable'](q);
  const c = document.createElement('canvas');
  c.width = c.height = LADO;
  const g = c.getContext('2d'),
    im = g.createImageData(LADO, LADO),
    [C0, G] = px,
    hondo = i => G[i + 2] + G[i + 3] / 255,
    P2 = 2; // de a cuántos puntos se compara: es el ancho de la raya
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++) {
      const i = (y * LADO + x) * 4;
      if (!C0[i + 3]) continue;
      let t = 0;
      if (raya && x >= P2 && y >= P2 && x < LADO - P2 && y < LADO - P2)
        for (const s of [P2 * 4, P2 * LADO * 4]) {
          const a = i - s,
            b = i + s;
          if (!C0[a + 3] || !C0[b + 3]) continue;
          const h = Math.abs(hondo(a) + hondo(b) - 2 * hondo(i)),
            n = Math.hypot(G[a] - G[b], G[a + 1] - G[b + 1]);
          t = Math.max(t, clamp((h - 2.2) / 3, 0, 1) * 0.75, clamp((n - 62) / 60, 0, 1) * 0.5);
        }
      t *= raya;
      const o = ((LADO - 1 - y) * LADO + x) * 4;
      im.data[o] = C0[i] + (34 - C0[i]) * t;
      im.data[o + 1] = C0[i + 1] + (54 - C0[i + 1]) * t;
      im.data[o + 2] = C0[i + 2] + (74 - C0[i + 2]) * t;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return c;
}
const abrirFoto = src =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = src;
    });
// de qué está hecho cada uno: { im: la imagen que hay que esperar, l: las partes, mira y lo demás de retratar }
const de_ = d => Object.values(HALLAZGOS).filter(h => h[3] === d).map(h => h[0].toLowerCase() + ' ' + h[1]).join(', ');
const HECHOS = {
    carpa: () => ({ im: MODELOS.im.carpa, l: [[simple('carpa', 'carpa')], [simple('palos', 'palos')]], mira: [0.75, 0.42, 0.72] }),
    fogon: () => ({ im: MODELOS.im.madera, l: [[simple('piedras', 'madera')], [simple('lenos', 'madera')], [mallaReja(), 0, 0.236, 0, 0.07, 0.02]] }),
    atado: () => ({ im: MODELOS.im.madera, l: [[mallaAtado()]] }),
    baul: () => ({ im: CONTENEDOR.im, l: [[mallaCont('baul')], [mallaCont('baultapa'), 0, 0.46, -0.3]] }),
    contenedor: () => ({ im: CONTENEDOR.im, l: [[mallaCont('cuerpo')], [mallaCont('tapa'), 0, 0.7965, -0.4635], [mallaCont('luz', true)]] }),
    dron: () => ({ im: DRON.im, l: [[mallaD('dron')], ...DRON.he.map(([x, z], i) => [mallaD('helice'), x, DRON.hy, z, i * 0.7])] }),
    camioneta: () => ({ im: CAMIONETA.im, l: [[camionetaDe('caja', 'van')], ...RUEDAS.map(([x, z]) => [camionetaDe('rueda', 'vanR'), x, 0.42, z])], mira: [0.85, 0.32, 0.6] }),
    barco: () => ({ im: BARCO.im, l: [[mallaBar('casco')], [mallaBar('tapa'), 0, CUB + 0.1, -0.42], [mallaBar('rueda'), 0, CUB + 0.95, 0.52], [mallaBar('motor'), 0, 0.72, -3.72], [mallaBar('red'), 0, CUB, -2.62]], mira: [0.85, 0.42, 0.6] }),
    trampa: () => ({ l: [[mallaJaula()]], mira: [0.5, 0.5, 0.85], raya: 0.4 }),
    motorav: () => ({ l: [[window.NAVE.motor()]], mira: [0.5, 0.5, 0.75] }),
    panelbarco: () => ({ l: [[mallaPanelB()]], mira: [0.5, 0.7, 0.75] }),
    molinobarco: () => ({ l: [[mallaMastil()], [mallaCabeza(), 0, 1.02, 0], [mallaRotor(), 0, 1.02, 0.18]], mira: [0.6, 0.25, 0.8] }),
    conservadora: () => ({ l: [[mallaConserv()], [mallaTapaC(), 0, 0.32, -0.184]] }),
    hacha: () => ({ l: [[mallaHacha(), 0, 0, 0, 0.5, 1.45]], mira: [0.75, 0.5, 0.5], raya: 0.6 }),
    troncos: () => ({ im: BOSQUE.im, l: [[mallaTroncos('ppbprb')]], mira: [0.45, 0.35, 0.85] }),
    leno: () => ({ im: MODELOS.im.madera, l: [[mallaLeno()]] }),
    cuaderno: () => ({ l: [[mallaLibro()]], mira: [0.4, 0.8, 0.6] }),
    playa: () => ({ l: [[mallaHallado('KEDOT', 3)]], mira: [0.3, 0.9, 0.7] }),
    pico: () => ({ l: [[mallaPico(), 0, 0, 0, 0.5, 1.45]], mira: [0.75, 0.5, 0.5], raya: 0.6 }),
    rocas: () => ({ l: [[mallaRoca(false, 0), -0.85, 0, 0], [mallaRoca(true, 1), 0.85, 0, 0]], mira: [0.25, 0.5, 0.85] }),
    cristales: () => ({ l: [[mallaHallado('QMA', 3)]], mira: [0.3, 0.6, 0.9] }),
    'pesca:balde': () => ({ ...T.mallasDe('balde'), mira: [0.5, 0.42, 0.75] }),
    'pesca:carretilla': () => ({ ...T.mallasDe('carretilla'), mira: [0.8, 0.45, 0.5] }),
    // la caña de verdad es finita como un pelo: en el papel va más gorda
    'pesca:cana': () => ({ l: T.mallasDe('cana').l.map(q => [...q, 0, 0, [3.2, 1, 3.2]]), mira: [1, 0.05, 0.12], gira: 1.2 }),
  },
  retrato = async id => {
    const h = HECHOS[id]();
    if (h.im) await abrirFoto(h.im);
    // que la malla recién hecha llegue a tener su imagen puesta
    await new Promise(ok => setTimeout(ok, 160));
    return retratar(h.l, h.mira, h);
  };
// las fotos de lo que dibuja este mod, para el catálogo de Construir. Se sacan una vez
const FOTOS_C = new Map();
C.caja.foto = (id, i) => {
  const h = SIN_DIBUJO.has(id) && (id === 'progresion:hallado' ? 'playa' : id.slice(11));
  if (!h || !HECHOS[h]) return false;
  if (!FOTOS_C.has(h))
    FOTOS_C.set(
      h,
      retrato(h)
        .then(r => aLienzo(r, 120, 96))
        .then(c => c.toDataURL())
        .catch(() => null),
    );
  FOTOS_C.get(h).then(u => u && (i.style.backgroundImage = `url(${u})`));
  return true;
};
async function aLienzo(src, W, H) {
  const i = src instanceof HTMLCanvasElement ? src : await abrirFoto(src.src || src),
    c = document.createElement('canvas'),
    g = c.getContext('2d', { willReadFrequently: true });
  c.width = i.width;
  c.height = i.height;
  g.drawImage(i, 0, 0);
  // sin el aire de alrededor, así lo chico no queda perdido
  const D = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width,
    x1 = 0,
    y0 = c.height,
    y1 = 0;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (D[(y * c.width + x) * 4 + 3] > 20) ((x0 = Math.min(x0, x)), (x1 = Math.max(x1, x + 1)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y + 1)));
  if (x1 <= x0) return c;
  const w = x1 - x0,
    h = y1 - y0,
    k = Math.min((W - 20) / w, (H - 20) / h);
  c.width = W;
  c.height = H;
  g.imageSmoothingQuality = 'high';
  g.drawImage(i, x0, y0, w, h, (W - w * k) / 2, H - 10 - h * k, w * k, h * k);
  return c;
}
// el dibujo de algo: uno de los de arriba, 'pez:lubina', o la foto que Construir le saca a un mueble
async function dibujoDe(id) {
  if (LIB.dib.has(id)) return LIB.dib.get(id);
  let u = null;
  if (HECHOS[id]) u = tintar(await aLienzo(await retrato(id), 480, id === 'pesca:cana' ? 200 : 360), id === 'trampa' ? 0.4 : 1);
  else if (id.startsWith('pez:')) u = T.fotoPez ? tintar(await aLienzo(T.fotoPez(id.slice(4)), 300, 130)) : null;
  else {
    // la foto puede tardar: Construir la saca cuando terminó de abrir
    for (let n = 0; n < 12 && !(u = C.foto(id, '', 672)); n++) await new Promise(ok => setTimeout(ok, 250));
    if (u) u = tintar(await aLienzo(u, 420, 420));
  }
  if (u) LIB.dib.set(id, u);
  return u;
}

// ---------- lo que dice ----------
const tecla = (t, dedo) => (MOBILE && dedo !== undefined ? dedo : `<kbd>${t}</kbd>`),
  USAR = () => (MOBILE ? 'tocá <b>Usar</b>' : 'apretá <kbd>E</kbd>'),
  AGACHADO = () => (MOBILE ? 'agachado (el botón <b>Agachar</b>)' : 'agachado, con <kbd>C</kbd>'),
  CLIC = () => (MOBILE ? 'el botón grande, <b>Lanzar</b>' : 'el clic'),
  CEL = () => (MOBILE ? 'Sacá el celular con su botón' : 'Sacá el celular con <kbd>H</kbd>'),
  cr = id => precio(id).toLocaleString('es-AR'),
  dibs = (...l) => `<div class="dibs">${l.map(([id, t = '', w = 130, h = 98]) => `<figure><i data-dib="${id}" style="--w:${w}px;--h:${h}px"></i>${t}</figure>`).join('')}</div>`,
  pasos = (...l) => `<ol>${l.map(q => `<li>${q}</li>`).join('')}</ol>`,
  puntos_ = (...l) => `<ul>${l.map(q => `<li>${q}</li>`).join('')}</ul>`,
  nota = (t, c = '') => `<p class="nota ${c}">${t}</p>`,
  tabla = (cab, l) => `<table><tr>${cab.map(q => `<th>${q}</th>`).join('')}</tr>${l.map(f => `<tr>${f.map((q, i) => (i || !q.startsWith('pez:') ? `<td>${q}</td>` : `<td class="p"><i data-dib="${q}"></i></td>`)).join('')}</tr>`).join('')}</table>`,
  hayMod = id => !!ficha(id);
const enHoras = h => (h >= 48 && h % 24 === 0 ? h / 24 + ' días' : h >= 24 && h % 24 === 0 ? (h === 24 ? '1 día' : h / 24 + ' días') : h > 24 ? 'día y medio' : h + ' horas');
const pecesDe = (a, b) => {
  const l = [...T.PEZ.values()].sort((p, q) => p.hondo - q.hondo).slice(a, b);
  return tabla(['', 'Pez', 'Dónde y cuándo'], l.map(p => ['pez:' + p.id, `<b>${p.n}</b><br>${String(p.kg[0]).replace('.', ',')} a ${String(p.kg[1]).replace('.', ',')} kg`, p.pista]));
};
// el panel pegado a la batería, y de ahí el cable al dron
const CADENA = () =>
  `<div class="dibs cadena">${dibs(['electrical:solar', 'Panel', 96, 84], ['electrical:bateria', 'Batería', 62, 92]).slice(18, -6)}<svg viewBox="0 0 70 40" width="70" height="40" aria-hidden="true"><path d="M2 30C16 40 24 34 32 24S52 10 68 20" fill="none" stroke="#22364a" stroke-width="4" stroke-linecap="round"/><path d="M36 6l-8 13h7l-3 11 11-15h-8l5-9z" fill="#e0a92e" stroke="#22364a" stroke-width="1.5" stroke-linejoin="round"/></svg>${dibs(['dron', 'Dron', 130, 92]).slice(18, -6)}</div>`;
// cada capítulo: nombre, color, dibujito de la pestaña (en una grilla de 11) y sus páginas: [título, función que da el contenido]
const CAPITULOS = [
  {
    n: 'Empezar',
    c: '#3f93bd',
    d: 'M5 1h1v2h1v1h1v1h1v2h1v3H1V7h1V5h1V4h1V3h1zM5 7h1v3H5z',
    p: [
      ['Lo primero', () => `<p>Tenés una carpa, un fogón, una caña, un balde, un baúl y una camioneta. Con eso alcanza.</p>${dibs(['carpa', '', 210, 140])}${pasos('<b>Pescás</b> y ponés los pescados en el baúl.', 'El <b>Gremio Orbital de Comercio</b> manda su camioneta y se los lleva.', 'A la <b>mañana siguiente</b> tenés los créditos.', 'Con eso comprás en la <b>Tienda</b> del celular.')}${nota('un día dura 24 minutos. Nadie te apura y nunca tenés que comer.', 'dato')}`],
      [
        'Moverse',
        () =>
          MOBILE
            ? `${puntos_('Un dedo de un lado de la pantalla <b>camina</b>. Empujá más para correr.', 'El dedo del otro lado <b>mira</b>.', 'La <b>flecha grande</b> es para saltar. En el agua, mantenela para subir.', 'La <b>mano</b> usa lo que tenés adelante. Se pone amarilla cuando hay algo, y el <b>cartel</b> dice qué.', 'Con dos dedos acercás o alejás la cámara.')}${nota('las dos rayitas de arriba pausan el juego.', 'dato')}`
            : `${tabla(['Tecla', 'Qué hace'], [['<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>', 'Caminar'], ['<kbd>Shift</kbd>', 'Correr'], ['<kbd>Espacio</kbd>', 'Saltar'], ['<kbd>C</kbd>', 'Agacharse. Otra vez, pararse'], ['<kbd>E</kbd>', 'Usar lo que tenés adelante'], ['<kbd>V</kbd>', 'Cambiar la cámara'], ['<kbd>H</kbd>', 'Sacar y guardar el celular'], ['<kbd>B</kbd>', 'Construir'], ['<kbd>Q</kbd>', 'Este cuaderno'], ['<kbd>Esc</kbd>', 'Pausa']])}${nota('en el agua, mirá para donde querés ir. <kbd>C</kbd> para bucear, <kbd>Espacio</kbd> para subir.', 'dato')}`,
      ],
      ['Las manos', () => `<p>Todo se lleva en la mano, de a <b>dos cosas</b>: una en cada una.</p>${pasos(`Para <b>agarrar</b> algo, acercate, apuntale y ${USAR()}.`, `Para <b>apoyarlo</b>, mirá al piso o a una mesa y ${USAR()}.`, `Lo que se abre, como una conservadora o una caja, se levanta <b>${AGACHADO()}</b>.`)}${dibs(['pesca:balde', 'Balde', 100, 90], ['conservadora', 'Conservadora', 110, 90], ['pesca:tabla', 'Tabla', 110, 80])}${nota('si no te deja agarrar, fijate: seguro tenés las dos manos ocupadas.')}`],
      [
        'La montaña',
        () =>
          `<p>Lo muy parado no se sube corriendo: se <b>escala</b>.</p>${pasos('Con las manos libres, andá derecho contra la piedra: te agarrás solo.', `${MOBILE ? 'El botón de saltar' : '<kbd>Espacio</kbd>'} te impulsa para arriba.`, `${MOBILE ? 'El botón de agacharse' : '<kbd>C</kbd>'} te suelta.`)}${puntos_('Buscá el camino por la <b>piedra</b>: en la nieve las manos resbalan.', `Saltá y ${MOBILE ? 'tocá el botón otra vez' : 'apretá <kbd>Espacio</kbd> otra vez'} en el aire: <b>te tirás</b>. Por la nieve se resbala lejos. Saltando de nuevo, te parás.`)}`,
      ],
      ['Dormir', () => `<p>En la carpa, en cualquier cama, en la cucheta del barco o en la camioneta, con la Z.</p>${dibs(['cama1', '', 150, 110])}${puntos_(`Desde las <b>20</b>, ${USAR()} y dormís hasta las <b>6 de la mañana</b>.`, `A cualquier hora podés dormir una <b>siesta</b> de 2 horas. De noche, ${AGACHADO()}.`, 'Mientras dormís todo sigue: la camioneta, las trampas y los drones.', 'Con amigos, se tienen que acostar todos.')}${nota('<b>dormir es lo que guarda la partida.</b> Con una siesta alcanza. En el modo libre lo que hacés se guarda solo, y dormir guarda dónde estás.')}`],
    ],
  },
  {
    n: 'Pescar',
    c: '#2f9d8f',
    d: 'M1 5h1V4h1v1h1V4h1V3h3v1h1v1h1v1H9v1H8v1H5V7H4V6H3v1H2V6H1zM7 4v1h1V4z',
    p: [
      ['Tirar la caña', () => `${dibs(['pesca:cana', '', 230, 80])}${pasos('Con la caña en la mano, mirá al agua.', `Mantené apretado ${CLIC()}: <b>cuanto más, más lejos</b>. Soltá para tirar.`, 'Esperá entre 5 y 30 segundos, mirando la boya.', `Cuando la boya <b>se hunde</b>, ${MOBILE ? 'tocá' : 'clic'}. ¡Es tuyo!`)}${nota('si es grande, la caña se dobla y viene de a poco. No hay que hacer nada más.', 'dato')}`],
      ['El balde', () => `<p>Lo que sacás va solo al balde más cercano. Dejalo al lado tuyo <b>antes de tirar</b>.</p>${dibs(['pesca:balde', '15 kilos', 120, 110], ['pesca:carretilla', '60 kilos', 170, 120])}${pasos('Dejalo en el piso, a unos pasos como mucho.', 'Cuando se llena, llevalo hasta el baúl.', `Abrí el baúl y tocá el balde: <b>se vuelca todo junto</b>.`)}${nota('sin un balde con lugar cerca, el pescado vuelve al agua.')}`],
      ['Quién pica dónde (1)', () => `<p>Cuanto <b>más hondo</b>, más grandes y más caros.</p>${pecesDe(0, 5)}`],
      ['Quién pica dónde (2)', () => `${pecesDe(5, 10)}${nota('de la orilla sale poco y chico. Con un muelle llegás a lo hondo.', 'dato')}`],
    ],
  },
  {
    n: 'La huerta',
    c: '#7a8f3a',
    d: 'M5 0h1v3h1V2h2V1h2v2h-1v1H9v1H7v1H6v2h4v1h1v2H0V9h1V8h4V6H4V5H2V4H1V3H0V1h2v1h2v1h1z',
    p: [
      ['Plantar', () => `${dibs(['progresion:azada', '', 110, 90], ['progresion:regadera', '', 110, 90], ['progresion:semillapapa', '', 80, 90])}${pasos(`Con la <b>azada</b> en la mano, apuntale al <b>pasto</b> y ${USAR()}: queda un cuadrado de tierra.`, 'Con las <b>semillas</b> en la mano, plantás una en cada cuadrado.', 'Con la <b>regadera</b>, regás. Se llena en el mar o en una pileta, y alcanza para 40.')}${MOBILE ? '' : '<p>Con la <kbd>E</kbd> apretada seguís, de cuadrado en cuadrado.</p>'}${nota(`${AGACHADO()} y con la azada se deshace un cuadrado, o se saca una planta.`, 'dato')}`],
      ['Que crezca', () => `<p>Regá <b>una vez por día</b>. A la mañana, lo que quedó regado creció un día.</p>${tabla(['Qué', 'Tarda', 'Da', 'Se vende'], [['<b>Papa</b>', '3 días', 'Una vez, y a veces más de una', '80'], ['<b>Tomate</b>', '6 días', 'Uno cada 2 días', '60']])}${puntos_('La tierra regada se ve <b>oscura</b>.', 'Si un día no regás, <b>no se muere</b>: ese día no crece.', 'Si <b>llueve</b>, se riega sola.', 'Para vender, dejá la cosecha <b>al lado</b> del baúl o de un contenedor.')}`],
    ],
  },
  {
    n: 'Talar',
    c: '#5f7f3a',
    d: 'M2 1h4v1h1v1h2v3H8v1H6V6H5v1H4v1H3v1H2v1H0V9h1V8h1V7h1V6h1V5H3V4H2z',
    p: [
      ['Cortar un árbol', () => `<p>El <b>hacha</b> está en el campamento. En la Tienda hay más.</p>${dibs(['hacha', cr('progresion:hacha'), 170, 110])}${pasos('Con el hacha en una mano y la <b>otra libre</b>, apuntale a un árbol.', `${MOBILE ? 'Mantené <b>Hachar</b>. O tocá <b>Usar</b> y sigue solo: si te movés, para' : 'Mantené apretado el <b>clic</b>. O <kbd>E</kbd>, y sigue solo hasta que te movés'}.`, 'Cuando <b>cruje</b>, está por caer: para el otro lado de donde estás.', 'Quedan los <b>troncos</b> en el suelo. El <b>tocón</b> te da uno más.')}${nota('si dejás el tocón, a los cuatro días vuelve a crecer.', 'dato')}`],
      ['Llevar y vender', () => `${dibs(['troncos', '', 150, 110], ['pesca:carretilla', 'Entran 16', 150, 110])}${puntos_('Hasta <b>cuatro en cada mano</b>, uno arriba del otro. Empujando la carretilla, apuntales y se cargan.', 'Frente al baúl o a un contenedor, <b>dejalos para vender</b>: quedan apilados al lado y se los lleva la camioneta.', 'Un contenedor <b>en el medio del bosque</b> te ahorra el camino.', 'En el fogón, un tronco dura como <b>cuatro leños</b>.')}`],
      ['Cada madera', () => `<p>Mirá qué árbol es <b>antes de cortarlo</b>: el cartel te lo dice.</p>${tabla(['Madera', 'Cada tronco'], [...ESPECIES.map(e => [MADERAS[e][0].replace(/^./, c => c.toUpperCase()), String(MADERAS[e][1])])])}${nota('cuanto más alto el árbol, más troncos: hasta seis. Los más altos están bien adentro del bosque y al pie de la montaña.', 'dato')}`],
      ['Cosas para encontrar', () => `<p>En la <b>orilla</b>, en el <b>bosque</b> y en la <b>montaña</b>. Cada mañana aparecen más.</p>${dibs(['playa', '', 150, 80], ['cristales', '', 150, 80])}${tabla(['Dónde', 'Qué, y cuánto pagan'], [['Orilla', `atado de ramas ${VALE_RAMAS}, ` + de_('playa')], ['Bosque', de_('bosque')], ['Montaña', de_('monte')]])}${nota('entran ocho en cada mano. Frente al baúl, el cartel te dice cuánto te dan.')}`],
    ],
  },
  {
    n: 'Cocinar',
    c: '#d0782d',
    d: 'M5 0h1v2h1v2h1V3h1v3h1v3H9v1H8v1H3v-1H2V9H1V6h1V4h1v1h1V2h1zM5 6v2H4v2h3V8H6V6z',
    p: [
      ['Prender el fuego', () => `${dibs(['atado', '', 130, 110], ['fogon', '', 170, 110])}${pasos('El mar deja <b>atados de ramas</b> en la orilla, cada mañana. Agarrá uno.', 'Con las ramas en la mano, apuntale al fogón y ponelas.', 'Con las manos libres, <b>prendelo</b>.')}${puntos_('Un atado arde <b>9 horas</b> del juego: 9 minutos.', 'Un <b>tronco</b> de los que talás, 12 horas, y ya no entra más.', 'Los <b>arbustos</b> y los pinitos sin tronco se rompen a mano, y dejan un atado. Ahí no vuelven a crecer.')}${nota('mirando al fogón prendido también se apaga, para no gastar leña.', 'dato')}`],
      ['El punto justo', () => `${pasos('Con el pescado en la mano, apuntá a la reja y <b>ponelo</b>.', 'Mirá el color y el <b>vapor</b>. Poquito y blanco: le falta. Más vapor y dorado: está.', `Apuntale y ${USAR()} para <b>darlo vuelta</b>. Los dos lados se hacen aparte.`, 'Cuando están los dos dorados, sacalo.')}${tabla(['Cómo salió', 'Se vende'], [['Crudo y fresco', 'Precio normal'], ['Dorado de los dos lados', '<b>Hasta la mitad más caro</b>'], ['A medio hacer', 'No'], ['Quemado', 'No']])}${nota('humo negro es que se está quemando.')}`],
      ['Tabla, cuchillo y sartén', () => `${dibs(['pesca:tabla', '', 105, 80], ['pesca:cuchillo', '', 95, 80], ['cocina:sarten', '', 110, 80])}${pasos('Apoyá el pescado arriba de la <b>tabla</b>.', `Con el <b>cuchillo</b> en la mano, ${USAR()} en la tabla.`, `${MOBILE ? 'Mantené <b>Cortar</b> y deslizá el dedo' : 'Movés el cuchillo con el mouse, y con el clic apretado <b>cortás</b>. <kbd>E</kbd> para terminar'}.`, 'Cada pedazo se agarra con la mano.')}<p>La <b>sartén</b> va arriba de una cocina o del fogón: entran hasta cuatro pedazos.${MOBILE ? ' Con <b>Usar</b> te acercás y el dedo es la espátula: manteniendo <b>Agarrar</b> levantás el pescado, y un tirón para arriba lo da vuelta. Nada se quema.' : ' Con <kbd>E</kbd> te acercás y el mouse es la espátula: con el clic levantás el pescado, y un tirón para arriba lo da vuelta. Nada se quema.'} En una <b>parrilla</b>, doce. En el <b>plato</b> servís lo que ya está.</p>`],
    ],
  },
  {
    n: 'Vender y comprar',
    c: '#b8902a',
    d: 'M3 1h5v1h1v1h1v5H9v1H8v1H3V9H2V8H1V3h1V2h1zM5 3v1H4v1h1v1h1v1H4v1h1v1h1V8h1V6H6V5H5V4h2V3z',
    p: [
      ['La camioneta', () => `${dibs(['camioneta', '', 240, 140])}<p>Es del <b>Gremio Orbital de Comercio</b>, los que compran lo que producís. Baja <b>dos veces por día</b>: a las <b>12</b> y a las <b>20</b>.</p>${puntos_('Se lleva lo <b>fresco</b> que haya en el baúl y en <b>todos</b> los contenedores, también los de otras bases.', 'No hace falta que estés: también pasa mientras dormís.', 'Los créditos te llegan <b>a la mañana</b>.')}${nota('dejá libre el lugar de adelante del baúl, del lado del mar: ahí baja.')}`],
      [
        'Que no se pase',
        () =>
          `<p>El pescado está <b>fresco</b>, después <b>pasado</b> y al final <b>podrido</b>. Solo el fresco se vende. Cuánto dura fresco:</p>${tabla(['Dónde', 'Crudo', 'Cocinado'], [['Baúl, balde o contenedor', enHoras(12), enHoras(24)], ['Conservadora', enHoras(36), enHoras(48)], ['Heladera', enHoras(72), enHoras(120)], ['Freezer', enHoras(720), enHoras(720)], ['Adentro de una trampa', 'Siempre: está vivo', '']])}${nota('lo que pescás después de las 20 espera hasta el mediodía siguiente. Si es antes de medianoche, dejalo en frío o se pasa.')}`,
      ],
      ['La Tienda', () => `<p>También es del <b>Gremio Orbital de Comercio</b>: te compran y te venden.</p>${pasos(`${CEL()} y abrí la <b>Tienda</b>.`, 'Tocá algo y compralo. Se cancela en el <b>Carrito</b>, hasta que llegue.', 'Lo que comprás llega <b>a la mañana siguiente</b>, en una caja al lado del baúl.', `Abrí la caja. Lo que se lleva en la mano, te queda en la mano. Los <b>muebles</b> se ponen con ${tecla('B', 'Construir')}.`)}${tabla(['Para arrancar', 'Créditos'], [['Conservadora', cr('progresion:conservadora')], ['Carretilla', cr('pesca:carretilla')], ['Trampa', cr('progresion:trampa')], ['Contenedor', cr('progresion:contenedor')], ['Dron', cr('progresion:dron')]])}`],
    ],
  },
  {
    n: 'Guardar y llevar',
    c: '#6b7f94',
    d: 'M2 2h7v1h1v2H1V3h1zM1 6h3v1h3V6h3v4H1zM5 5h1v1H5z',
    p: [
      ['Baúl y contenedores', () => `${dibs(['baul', '40 cosas, 120 kilos', 150, 105], ['contenedor', '160 cosas, 160 kilos', 170, 115])}${puntos_(`Se abren con ${tecla('E', 'Usar')}. Tocás algo para agarrarlo, y lo de tu mano para guardarlo.`, 'Un <b>balde</b> o una <b>carretilla</b> se vuelcan enteros.', 'El tachito tira a la basura: hay que tocar dos veces.', 'El primer <b>contenedor</b> reemplaza al baúl, con todo lo de adentro. Los siguientes se ponen solos, en fila.')}${nota('lo que pongas en un contenedor se vende, esté donde esté. Para guardar cosas usá la heladera u otro mueble.')}`],
      ['La carretilla', () => `${dibs(['pesca:carretilla', '', 210, 140])}${puntos_(`Agarrala con ${tecla('E', 'Usar')} y empujala caminando. Con ${tecla('E', 'Usar')} la soltás.`, 'Lo que tengas en la otra mano viaja <b>arriba</b>.', 'Con un balde lleno en la mano, apuntale y lo <b>volcás</b> adentro.', 'Con la caña arriba, mirá al agua y tirá: se apoya sola y te queda la caña lista.')}`],
      ['Guardar en frío', () => `${dibs(['conservadora', 'Se lleva en la mano', 130, 100], ['heladera', 'Heladera', 90, 120], ['pesca:freezer', 'Freezer', 130, 100])}<p>Para <b>juntar varios días</b> de pesca sin que se pase.</p>${puntos_(`La <b>conservadora</b> se abre con ${tecla('E', 'Usar')}. Para levantarla, ${AGACHADO()}. Entran 14 cosas.`, 'La <b>heladera</b> y el <b>freezer</b> son muebles.' + (hayMod('electrical:solar') ? ` Con ${tecla('E', 'Usar')} se <b>enchufan</b> a una batería, a menos de 20 metros.` : ' Van en tu casa.'))}${hayMod('electrical:solar') ? nota('luz <b>roja</b>: no enfría. Un panel alcanza para dos freezers.') : ''}`],
    ],
  },
  {
    n: 'El barco y otras bases',
    c: '#2f7fa8',
    d: 'M6 0h1v2h3v1H7v2h5L10 8H2L0 5h6z',
    p: [
      ['La camioneta', () => `${dibs(['motorav', 'Motor antigravedad', 150, 110])}${puntos_(`Está en tu campamento desde el primer día. Apuntale a una puerta y ${USAR()}. Van cuatro: dos adentro y dos en el techo.`, 'Atrás tiene un <b>baúl</b> para 160 cosas y 160 kilos.', `Para <b>volar</b> necesita el <b>motor antigravedad</b>: ${cr('progresion:motorav')} créditos en la Tienda. Llega en una caja, lo llevás en la mano, apuntás a la camioneta y ${USAR()}.`, `Con el motor puesto, ${MOBILE ? 'el botón <b>Volar</b>' : 'la <kbd>R</kbd>'} despega. Con ella llegás hasta la luna.`)}`],
      ['Los mundos de otros', () => `<p>Cada jugador con su mundo <b>público</b> es una estrella de color en el cielo. Podés ir volando.</p>${pasos(`En la pausa, en <b>Multijugador</b>, tocá <b>Hacer público tu mundo</b>.`, `Salí al espacio con la camioneta. ${MOBILE ? 'Las marcas dicen quién es cada uno: mirá una y tocá <b>Fijar</b>' : 'Con <kbd>Espacio</kbd> apretado se ven los nombres: mirá uno y apretá la <kbd>F</kbd>'}.`, `La trompa lo sigue sola y le da la vuelta al sol. Con ${MOBILE ? '<b>Turbo</b>' : '<kbd>Shift</kbd>'}, cuanto más lejos de todo, más rápido vas.`, 'Frena sola al llegar, y bajás como en cualquier planeta.')}${puntos_('Los que van en la camioneta <b>viajan con vos</b>.', 'Si alguien se queda en tu mundo, <b>sigue abierto</b> con el reloj quieto. Al volver ves lo que hizo.')}${nota('tu mundo te espera como lo dejaste. Pero lo del día se guarda solo cuando dormís en lo tuyo.')}`],
      ['Minería', () => `${dibs(['pico', '', 110, 64], ['rocas', '', 160, 64])}${pasos(`Con el <b>pico</b> y la otra mano libre, apuntale a una roca y ${MOBILE ? 'mantené <b>Picar</b>' : 'mantené el <b>clic</b>, o <kbd>E</kbd>'}.`, 'En la <b>Tierra</b>, las más grandes dan más piedras. En la <b>luna</b>, buscá las que brillan en los cráteres.', 'Cada pedazo pesa 2 kilos: en la <b>camioneta</b> entran 80.', 'Se venden al lado de un baúl o contenedor, también en la luna.')}${tabla(['Qué', 'Cada pedazo'], [['Piedra', HALLAZGOS.N[1]], ['Hierro lunar', HALLAZGOS.F[1]], ['Cristal lunar, en los cráteres grandes', HALLAZGOS.C[1]]])}`],
      ['Domus Vermium', () => `<p>El planeta de los <b>gusanos</b>. Queda más lejos que la luna: se ve en el mapa, en <b>Sistema</b>.</p>${puntos_('Andan abajo de la arena, del lado donde da el <b>sol</b>. Caminando se despiertan, y vienen de a varios.', 'Cuando la arena salta alrededor tuyo, <b>rodá</b>: sale uno abajo de tus pies.', 'Después de morder queda tirado con la <b>boca abierta</b> unos segundos. Solo ahí lo lastima el <b>revólver</b>, y solo en la boca.', 'En la <b>roca</b> y al lado de la <b>camioneta</b> no llegan.', 'Al lado de la camioneta el revólver <b>se carga solo</b>: dejala cerca de donde pelees.', 'Muerto deja <b>escamas</b> y <b>colmillos</b>, que se venden.')}`],
      ['Teletransportarse', () => `${pasos('Comprá dos <b>teletransportadores</b> en la Tienda.', 'Poné uno en tu base y otro donde quieras volver: la luna, Domus Vermium, la montaña.', `Parate arriba de uno y ${USAR()}: elegís a cuál ir.`)}${puntos_('Llegás en el momento, con lo que lleves encima. La camioneta se queda donde está.', 'Los de tus amigos también sirven, si están en el mismo mundo.')}`],
      ['La vida', () => `${puntos_(`La ves en el <b>reloj</b> de la muñeca: ${MOBILE ? 'cuando te falta, aparece el botón <b>Reloj</b>' : 'con la <kbd>N</kbd>'}. Son cinco rayas.`, 'Si te pegan aparece una barrita, y se va sola.', 'Un rato sin que te peguen, y vuelve de a poco.', 'Si te quedás sin nada, despertás <b>donde dormiste por última vez</b>, y se pierde todo lo que hiciste desde entonces. Antes de ir a buscar gusanos, dormí.')}`],
      ['El revólver', () => `${dibs(['revolver', '', 210, 120])}${puntos_('Está en la Tienda. Dispara <b>luz</b>: en lugar de balas lleva seis <b>baterías chiquitas</b>.', MOBILE ? '<b>Disparar</b>, <b>Apuntar</b> (queda apuntando hasta que lo tocás otra vez) y <b>Cargar</b>, que lo abre. Arrastrando el dedo desde Disparar también movés la vista.' : '<b>Clic</b> dispara, <b>clic derecho</b> apunta y la <kbd>R</kbd> lo abre.', `Abierto, ${MOBILE ? 'tocá' : 'hacé clic en'} un lugar para sacar o poner una. También podés llenarlo, vaciarlo o <b>girarlo fuerte</b>: frena solo, donde caiga.`, 'Las gastadas no se tiran: parado cerca de una <b>batería</b> con carga, se cargan solas.')}`],
      ['El barco', () => `${dibs(['barco', '', 250, 150])}<p>Se compra en la Tienda. A la mañana está en el agua, contra tu <b>muelle</b> si tenés uno.</p>${puntos_(`Del muelle se baja caminando. Para volver, mirá el muelle y ${USAR()}.`, 'Desde el agua se sube por la <b>escalerita</b> de atrás' + (MOBILE ? '.' : ', o por el costado con <b>Espacio</b>.'), `En el timón, ${USAR()} y manejalo como si caminaras. ${MOBILE ? 'Con la mano' : 'Con otra E'} lo soltás.`, `Adelante tiene una <b>cucheta</b>: se duerme y se guarda en medio del mar. Las compras te esperan en tu última base.`)}`],
      ...(hayMod('electrical:solar')
        ? [
            [
              'Las baterías del barco',
              () =>
                `<p>El barco anda a batería. Viene con <b>dos cargadas</b> y entran <b>diez</b>, en el cajón al costado de la bodega.</p>${dibs(['electrical:bateria', '', 70, 66])}${pasos('Cargá una batería al lado de un <b>panel solar</b>.', `${AGACHADO()[0].toUpperCase() + AGACHADO().slice(1)}, ${USAR()}: la llevás en la mano, con su carga.`, `En el barco, mirá el cajón y ${USAR()}.`)}${puntos_('Una llena alcanza para una <b>salida de pesca</b>. A fondo gasta mucho; <b>despacio</b>, muy poco.', 'Las diez llegan a <b>media vuelta al planeta</b>.', 'El reloj del tablero tiene una rayita por batería.')}${nota('si titila en <b>rojo</b>, va despacio. Sin carga no anda.')}`,
            ],
            [
              'Que se cargue solo',
              () =>
                `<p>Dos cosas que se le ponen al barco y cargan sus baterías, aunque estés pescando o durmiendo.</p>${dibs(['panelbarco', 'Panel', 130, 90], ['molinobarco', 'Mini molino', 90, 110])}${pasos('Se compran en la <b>Tienda</b> y llegan en su caja.', 'Llevalos a bordo en la mano.', `El <b>panel</b> va en el techo: miralo y ${USAR()}. El <b>molino</b>, en el arco de atrás.`)}${puntos_('Entran <b>dos paneles</b> y <b>un molino</b>.', 'El panel da de día. El molino, con viento, también de noche.')}${nota('con los dos paneles y buen sol, yendo <b>despacio</b> casi no gastás.')}`,
            ],
          ]
        : []),
      ['Pescar con la red', () => `${pasos('Andá a donde el agua sea honda y frená.', `En la parte de atrás, mirá la red y ${USAR()}: la tirás.`, 'Volvé al timón y navegá. Con la red en el agua el barco va <b>despacio</b>.', 'Cuando atrás el agua <b>hierve</b> de pescados, frená y subila.')}${puntos_('Entran hasta 50 pescados o 420 kilos por vez. <b>Mar adentro</b> salen los más grandes, y ahí está la plata.', 'Caen en la <b>bodega</b>, en el medio de la cubierta: 250 cosas, 2.000 kilos.', 'Con un <b>balde</b> o una <b>carretilla</b> vacíos se saca de a muchos.')}${nota('la bodega no se vende sola: hay que pasar todo a un contenedor.')}`],
      ['El mapa', () => `<p>Es una app del celular${MOBILE ? '' : '. También se abre con la <b>M</b>'}. Muestra el planeta entero.</p>${puntos_('La <b>flecha</b> sos vos. La <b>casita</b> es una base, y también se ven tus barcos.', 'Lo que no recorriste está tapado por la <b>niebla</b>. Se va al pasar cerca.', 'Tocá cualquier lugar y <b>Marcar acá</b>: queda un waypoint, y lo ves de lejos.', 'Tocá un waypoint para cambiarle el color, esconderlo o borrarlo.', MOBILE ? 'Con dos dedos lo acercás y lo alejás.' : 'Con la rueda del mouse lo acercás y lo alejás.')}${nota('lo descubierto se guarda al dormir, como todo.', 'dato')}`],
      ['Otra base', () => `${dibs(['cama1', '', 120, 90], ['contenedor', '', 120, 90])}<p>Una <b>cama</b> y un <b>contenedor</b> cerca ya son una base, en cualquier costa.</p>${puntos_('El Gremio pasa a buscar por <b>todos</b> los contenedores, estés donde estés.', 'Lo que comprás llega a la base donde <b>dormiste</b>.', 'Las trampas, los drones y los paneles que dejaste siguen trabajando.', 'Cada base queda marcada con un haz de luz y su distancia.' + (MOBILE ? '' : ' Con la <b>L</b> se esconden.'))}${nota('el nombre y el color de cada base se cambian en la pausa, en Waypoints.', 'dato')}`],
    ],
  },
  {
    n: 'Que trabajen solos',
    c: '#7a5fa8',
    d: 'M0 2h4v1H3v1h1v1h3V4h1V3H7V2h4v1h-1v1H9v1H8v3H7v1H4V8H3V5H2V4H1V3H0zM5 6v1h1V6z',
    p: [
      ['Las trampas', () => `${dibs(['trampa', '', 170, 125])}${pasos('Hacé un <b>muelle</b>, o cualquier piso que quede arriba del agua.', 'Con la trampa en la mano, mirá el <b>borde</b> y enganchala.', `Para vaciarla, apuntale y ${USAR()}. Con un balde se pasa todo junto.`, `Para sacarla, vacía, ${AGACHADO()}.`)}${puntos_('Cae algo cada <b>3 horas</b>, de día y de noche. Entran 12.', 'Lo que cae queda vivo: no se pasa nunca.')}${nota('más hondo, más grande lo que saca. Conviene la punta del muelle.', 'dato')}`],
      ['El dron', () => `${hayMod('electrical:solar') ? CADENA() + pasos('Poné una <b>batería</b> y, pegado, un <b>panel solar</b> al aire libre.', `Apoyá el dron a menos de 20 metros. Apuntale a su base y ${USAR()}: se <b>enchufa</b>.`, 'Vuela, vuelve y <b>se carga solo</b>.') : dibs(['dron', '', 210, 130]) + pasos('Apoyalo en el piso. Ahí queda su <b>base</b>.', 'Nada más. Ya trabaja solo.')}${puntos_('Junta <b>15 kilos</b> por viaje, hasta a 500 metros, y los reparte entre los contenedores.', 'De noche espera, para que el pescado no se pase.')}${nota(hayMod('electrical:solar') ? 'luz <b>roja</b>: está sin enchufar o la batería se vació. Calculá un panel por dron.' : 'las trampas tienen que estar a menos de 500 metros de la base.')}`],
      ['Ganar durmiendo', () => `${dibs(['trampa', '', 78, 74], ['dron', '', 94, 74], ['contenedor', '', 84, 74], ['camioneta', '', 94, 74])}<p>Con las tres cosas, la plata crece sola:</p>${pasos('Las <b>trampas</b> pescan.', 'El <b>dron</b> las vacía y llena los <b>contenedores</b>.', 'El <b>Gremio</b> manda la camioneta y se lleva todo.', 'Vos dormís, y a la mañana cobrás.')}${nota('empezá por dos o tres trampas y vacialas vos. Cuando te canses de ir y venir, comprá el dron.', 'dato')}`],
    ],
  },
  {
    n: 'Construir',
    c: '#b5483a',
    d: 'M5 0h1v1h1v1h1v1h1v1h1v1h1v1H9v4H7V7H4v3H2V6H0V5h1V4h1V3h1V2h1V1h1z',
    p: [
      ['Entrar a construir', () => `<p>Construir es un servicio del <b>Gremio Orbital de Comercio</b>: vos elegís qué va y dónde, y su impresora lo hace en el lugar.</p><p>${MOBILE ? 'Tocá el botón de <b>pausa</b> y elegí Construir' : 'Apretá <kbd>B</kbd>'}. Ves todo desde arriba, y abajo están las herramientas.</p>${MOBILE ? puntos_('Un dedo usa la herramienta. Con la palanca te corrés, y dos dedos mueven y acercan la vista.', 'Un mueble se arrastra a su lugar y recién queda con <b>Poner</b>. <b>Girar</b>, mantenido, gira de a poco.', 'Al tocar el mundo, el catálogo se pliega. <b>Cambiar</b> lo abre.') : tabla(['Tecla', 'Qué hace'], [['<kbd>1</kbd> a <kbd>9</kbd>', 'Elegir herramienta'], ['<kbd>R</kbd>', 'Girar lo que vas a poner'], ['<kbd>T</kbd> y <kbd>G</kbd>', 'Subir y bajar un piso'], ['<kbd>V</kbd>', 'Cortar las paredes para ver adentro'], ['<kbd>Q</kbd>', 'Copiar lo que señalás'], ['<kbd>Ctrl</kbd> <kbd>Z</kbd>', 'Deshacer'], ['<kbd>B</kbd>', 'Salir']])}${nota('las paredes, los pisos y las luces se pagan al ponerlos. <b>Si los sacás, te devuelve todo</b>: probá tranquilo.', 'dato')}`],
      ['Tu primera casa', () => `${pasos('Elegí <b>Cuarto</b> y arrastrá en diagonal: sale con paredes, piso y cielorraso.', `Elegí <b>Puertas</b> y tocá una pared.${MOBILE ? '' : ' Con <kbd>R</kbd> cambiás para dónde abre.'}`, 'Elegí <b>Ventanas</b> y tocá donde quieras luz.', 'Elegí <b>Techo</b> y arrastrá de una esquina a la otra. Después podés cambiarle la forma y las tejas.', 'Con <b>Pintar</b> elegís el color y el material, por adentro y por afuera.')}${tabla(['Cuánto sale', 'Créditos'], [['Pared, el metro', '30'], ['Piso, cada metro', '10'], ['Techo, cada metro', '8'], ['Puerta o ventana, desde', '45'], ['Escalera', '120']])}`],
      ['Paredes, pisos y altos', () => `${puntos_(`<b>Pared:</b> arrastrá para levantarla.${MOBILE ? '' : ' Con <kbd>Shift</kbd>, un cuarto entero.'}`, `<b>Pisos:</b> arrastrá.${MOBILE ? '' : ' Con <kbd>Shift</kbd>, todo el cuarto.'}`, '<b>Escalera:</b> un toque, y abre sola el hueco del piso de arriba. También podés cavar un <b>sótano</b>.', `<b>Para subir</b> un piso y construir arriba, ${tecla('T', 'la flecha para arriba')}.`, `<b>Para borrar</b>, el martillo.${MOBILE ? '' : ' O la misma herramienta con <kbd>Ctrl</kbd>.'}`)}${nota('un mueble con cosas adentro no se puede sacar. Vacialo primero.')}`],
      ['Un muelle', () => `<p>Es lo que más conviene hacer primero: llegás a lo hondo y tenés dónde colgar trampas.</p>${pasos('Elegí <b>Muelle</b> en la barra.', 'Arrastrá <b>desde la orilla</b> hacia el agua, hasta donde quieras.', 'Si te quedó corto, seguí desde la punta.', 'Agregale una <b>escalera</b> si queda alto.')}<p>También se pueden hacer <b>piletas</b>: arrastrá la forma y sumale partes.</p>${nota('cuanto más largo, más hondo abajo, y mejor lo que pica.', 'dato')}`],
      ['Muebles y luces', () => `${dibs(['sofa', '', 130, 95], ['mesa', '', 120, 90], ['cama1', '', 120, 90])}${pasos('Comprá el mueble en la <b>Tienda</b> y abrí su caja a la mañana.', 'En Construir, elegí <b>Muebles</b>: ahí aparece.', `Tocá dónde va.${MOBILE ? '' : ' <kbd>R</kbd> lo gira.'}`, 'Para cambiarlo de lugar, <b>Mover</b> y tocalo.')}${puntos_('Las <b>luces</b> no se piden: se ponen y se pagan en el momento.', 'Los cuadros y las lámparas de pared van directo en la pared.')}`],
    ],
  },
];
// lo de otro mod, solo si está puesto. Los números salen de Electrical, 36-dron.js y 37-frio.js
if (hayMod('electrical:solar'))
  CAPITULOS.push({
    n: 'Electricidad',
    c: '#d4a017',
    d: 'M6 0h3v1H8v2H7v1h3v1H9v1H8v1H7v1H6v1H5v2H3v-1h1V8h1V6H2V5h1V4h1V2h1V1h1z',
    p: [
      [
        'Cómo empezar con la luz',
        () =>
          `${CADENA()}${pasos('Comprá un <b>panel solar</b> y una <b>batería</b> en la Tienda.', 'Ponelos juntos, a menos de 3 metros, con el panel al <b>aire libre</b>. Se conectan solos.', `Apuntale al dron, la heladera o el freezer y ${USAR()}: se <b>enchufa</b>.`)}${puntos_('El cable llega a 20 metros y busca la batería más cercana.', 'La batería llega <b>vacía</b>. Las rayitas verdes dicen cuánto tiene.')}${nota('mientras dormís, los paneles siguen cargando.', 'dato')}`,
      ],
      [
        'De dónde sale',
        () =>
          `${dibs(['electrical:solar', '', 84, 74], ['electrical:molino', '', 70, 90], ['electrical:generador', '', 84, 74], ['electrical:bateria', '', 50, 84])}${tabla(['Qué', 'Cuándo da', 'Hasta', 'Créditos'], [
            ['<b>Panel solar</b>', 'De día, sin techo', '120 W', cr('electrical:solar')],
            ['<b>Molino</b>', 'Con viento. Más en tormenta', '200 W', cr('electrical:molino')],
            ['<b>Generador</b>', `Cuando lo arrancás con ${tecla('E', 'Usar')}`, '500 W', cr('electrical:generador')],
            ['<b>Batería</b>', 'Guarda lo que sobra', '', cr('electrical:bateria')],
          ])}${nota(`el generador anda 20 minutos con un tanque. Vacío, con ${tecla('E', 'Usar')} lo volvés a llenar.`, 'dato')}`,
      ],
      [
        'Cuánto gasta cada cosa',
        () =>
          `<p>Un <b>panel</b> junta unos <b>1.000</b> por día. Una <b>batería</b> guarda <b>3.000</b>.</p>${tabla(['Qué', 'Gasta por día'], [
            ['Dron, a pleno', 'unos 1.000 (80 por viaje)'],
            ['Freezer', '480'],
            ['Heladera de dos puertas', '360'],
            ['Heladera', '240'],
            ['Una lámpara, toda la noche', 'de 120 a 480'],
          ])}${puntos_('<b>Un panel por dron</b>, y otro cada dos freezers.', 'Con muchos drones, <b>dos baterías</b>, para que alcance a la madrugada.')}${nota('si la batería se vacía, los drones se quedan en su base y el pescado de la heladera se pasa.')}`,
      ],
      [
        'Las luces de tu casa',
        () =>
          `<p>Se prenden solas de noche. Para manejarlas, poné uno de estos en la pared:</p>${tabla(['Qué', 'Qué hace'], [
            ['<b>Interruptor</b>', 'Prende y apaga su cuarto'],
            ['<b>Llave general</b>', 'Prende y apaga toda la casa'],
            ['<b>Regulador</b>', 'Cuánto alumbran y de qué color'],
            ['<b>Sensor de luz</b>', 'De noche prende, de día apaga'],
            ['<b>Sensor de movimiento</b>', 'Prende cuando entra alguien'],
          ])}${puntos_('Están en <b>Construir</b>, en Muebles, Luces. Se pagan al ponerlos.')}${nota('sin paneles ni baterías, las luces andan gratis. Apenas ponés uno en la casa, viven de esa energía.')}`,
      ],
      [
        'Que maneje otras luces',
        () =>
          `<p>Un interruptor maneja su cuarto. Con cables, elegís vos cuáles.</p>${pasos('En la <b>pausa</b>, abrí <b>Electrical</b> y tocá <b>Conectar con cables</b>.', `Mirá el interruptor y ${MOBILE ? 'tocá <b>Elegir</b>' : 'apretá <kbd>E</kbd>'}.`, 'Mirá cada luz y hacé lo mismo. Otra vez, y la saca.', MOBILE ? 'Tocá <b>Listo</b>.' : 'Con <kbd>Esc</kbd> terminás.')}${nota('solo maneja luces de la misma casa.')}`,
      ],
      [
        'Llevar la luz lejos',
        () =>
          `${dibs(['electrical:poste', 'Poste', 70, 110], ['electrical:transformador', 'Transformador', 100, 90])}${pasos('Poné <b>postes</b>, a no más de 30 metros uno del otro.', `Apuntale a uno y ${USAR()}. Después mirá el siguiente y ${USAR()}: queda el cable colgado.`, 'Uní una punta a los paneles o a la batería.', 'En la casa va un <b>transformador</b>, al lado. Unilo al último poste.')}${nota(`si un rayo corta un poste, apuntale y ${USAR()} para arreglarlo.`)}`,
      ],
      [
        'El medidor',
        () =>
          `<p>En la <b>pausa</b>, en <b>Electrical</b>, abajo de todo. También se abre apuntándole a un panel o a una batería.</p>${tabla(['Barra', 'Qué dice'], [
            ['<b>Entra</b>', 'Lo que dan el sol, el viento y el generador'],
            ['<b>Se gasta</b>', 'Lo que piden las luces prendidas'],
            ['<b>Batería</b>', 'Cuánta carga queda'],
          ])}${puntos_('Si se gasta más de lo que entra, sale de la batería.', 'Si se vacía, <b>se corta la luz</b>. Apagá luces o sumá un panel, y vuelve sola.')}${nota('ahí mismo se cambian el color y la intensidad de las luces.', 'dato')}`,
      ],
    ],
  });
CAPITULOS.push({
  n: 'Si algo no sale',
  c: '#55606b',
  d: 'M4 0h3v1h1v1h1v2H8v1H7v1H6v2H5V5h1V4h1V2H4v1H2V2h1V1h1zM5 9h1v2H5z',
  p: [
    [
      'Si algo no sale',
      () =>
        `${tabla(['Qué pasa', 'Por qué'], [
          ['No puedo agarrar nada', 'Tenés las dos manos ocupadas, o hay que agacharse.'],
          ['El pescado volvió al agua', 'No había un balde cerca, o estaba lleno.'],
          ['La camioneta dejó pescados', 'No estaban frescos, o quedaron a medio hacer o quemados.'],
          ['No me pagaron', 'Se cobra a la mañana, cuando amanece.'],
          ['El dron no sale', 'Las trampas están vacías, o no hay lugar en los contenedores.'],
          ...(hayMod('electrical:solar') ? [['Hay una luz roja', 'Falta enchufarlo, o la batería se vació.']] : []),
          ['La trampa no se engancha', 'Está muy playo. Probá más adentro del mar.'],
          ['No encuentro lo que compré', 'La caja llega al otro día. Si es un mueble, después de abrirla está en Construir.'],
          ['Anda lento', 'Cerrá las otras pestañas y programas, y achicá la ventana del navegador.'],
        ])}`,
    ],
  ],
});
// ---------- armarlo ----------
let HOJAS = []; // { cap, t, b, k } de corrido: la portada, el índice y las demás
function hojas() {
  const l = [{ portada: true }, { indice: true }];
  CAPITULOS.forEach((c, k) => {
    c.en = l.length;
    c.p.forEach(([t, b]) => l.push({ cap: c, k, t, b }));
  });
  return l;
}
function ponerHoja(el, i) {
  const h = HOJAS[i];
  el.className = 'pag ' + (i % 2 && LIB.dos ? 'der' : 'izq');
  el.scrollTop = 0;
  el.style.setProperty('--cap', h?.cap?.c || '#3f93bd');
  if (!h) return void (el.innerHTML = '');
  if (h.portada) {
    el.classList.add('portada');
    el.innerHTML = `${dibs(['pez:lubina', '', 220, 90])}<h2>Cuaderno</h2><p>Cómo se usa cada cosa.</p><p style="margin-top:14px;font-size:15px;color:#6d6040">${MOBILE ? 'Pasá las páginas con las flechas, o andá directo con las pestañas de colores.' : 'Pasá las páginas con <kbd>A</kbd> y <kbd>D</kbd>, la rueda o las flechas.<br>Las pestañas de colores van directo.<br>Lo cerrás con <kbd>Q</kbd>.'}</p>`;
  } else if (h.indice) {
    el.innerHTML = '<h2>Qué hay adentro</h2>';
    const d = nodo('div', 'ind');
    CAPITULOS.forEach(c => {
      const b = nodo('button', '', c.n, () => irAHoja(c.en));
      b.style.setProperty('--c', c.c);
      b.append(nodo('small', '', String(c.en + 1)));
      d.append(b);
    });
    el.append(d);
  } else el.innerHTML = `<h2>${h.t}</h2>${h.b()}`;
  // lo escrito va en su propia caja: si no entra, se desliza sin pasar por abajo de las flechas
  const txt = nodo('div', 'txt');
  txt.append(...el.childNodes);
  el.append(txt, nodo('span', 'num', String(i + 1)));
  const mas = () => txt.classList.toggle('mas', txt.scrollHeight - txt.clientHeight - txt.scrollTop > 6);
  txt.onscroll = mas;
  requestAnimationFrame(mas);
  for (const f of el.querySelectorAll('[data-dib]'))
    dibujoDe(f.dataset.dib)
      .then(u => (u ? (f.style.backgroundImage = `url(${u})`) : f.closest('figure')?.remove()))
      .catch(e => console.error('Cuaderno:', f.dataset.dib, e));
}
const TAPA = nodo('div', 'tapa'),
  LAS = nodo('div', 'hojas'),
  IZQ = nodo('div', 'pag izq'),
  DER = nodo('div', 'pag der'),
  PEST = nodo('nav', 'pest'),
  ANT = nodo('button', 'va ant', '‹', () => pasarHoja(-1)),
  SIG = nodo('button', 'va sig', '›', () => pasarHoja(1)),
  CIERRA = nodo('button', 'cierra', '✕', () => cerrarLibro());
ANT.setAttribute('aria-label', 'Página anterior');
SIG.setAttribute('aria-label', 'Página siguiente');
CIERRA.setAttribute('aria-label', 'Cerrar el cuaderno');
LAS.append(IZQ, DER);
TAPA.append(LAS, PEST, CIERRA, ANT, SIG);
LIBRO.append(TAPA);
document.body.append(LIBRO);
for (const e of ['pointerdown', 'touchstart', 'touchmove']) TAPA.addEventListener(e, e => e.stopPropagation(), { passive: true });
CAPITULOS.forEach(c => {
  const b = nodo('button', '', '', () => irAHoja(c.en));
  b.style.setProperty('--c', c.c);
  b.title = c.n;
  b.setAttribute('aria-label', c.n);
  b.innerHTML = `<svg viewBox="0 0 11 11" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="${c.d}"/></svg>`;
  PEST.append(b);
});
function pintarLibro(mueve = 0) {
  if (LIB.dos) LIB.i -= LIB.i % 2;
  LIBRO.classList.toggle('una', !LIB.dos);
  DER.style.display = LIB.dos ? '' : 'none';
  ponerHoja(IZQ, LIB.i);
  if (LIB.dos) ponerHoja(DER, LIB.i + 1);
  const el = !LIB.dos ? IZQ : mueve > 0 ? DER : IZQ;
  if (mueve) el.classList.add(mueve > 0 ? 'pasa' : 'vuelve');
  const k = HOJAS[LIB.i]?.k;
  [...PEST.children].forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  ANT.hidden = LIB.i <= 0;
  SIG.hidden = LIB.i + (LIB.dos ? 2 : 1) >= HOJAS.length;
}
const ruidoHoja = () => suena('papel', 0.7);
function irAHoja(i) {
  const n = clamp(LIB.dos ? i - (i % 2) : i, 0, HOJAS.length - 1),
    d = Math.sign(n - LIB.i);
  if (!d) return;
  LIB.i = n;
  ruidoHoja();
  pintarLibro(d);
}
const pasarHoja = d => irAHoja(clamp(LIB.i + d * (LIB.dos ? 2 : 1), 0, HOJAS.length - 1));
function medirLibro() {
  const dos = innerWidth >= 860 && innerHeight >= 430;
  if (dos !== LIB.dos || !HOJAS.length) {
    // al dar vuelta el teléfono, se queda en la misma página
    const h = HOJAS[LIB.i];
    LIB.dos = dos;
    HOJAS = hojas();
    LIB.i = h ? Math.max(0, h.t ? HOJAS.findIndex(q => q.t === h.t && q.cap === h.cap) : h.cap ? h.cap.en : LIB.i) : 0;
  }
}
addEventListener('resize', () => {
  medirLibro();
  if (LIB.on) pintarLibro();
});
function abrirLibro() {
  if (LIB.on || C.ocupado || !INI.hidden || PAUSA.on || document.body.classList.contains('obra') || !progresion()) return;
  MOTOR.menu(true);
  LIB.on = true;
  LIB.desde = performance.now();
  C.ocupado = true;
  medirLibro();
  soltarMouse();
  for (const k in K) K[k] = false;
  LIBRO.hidden = false;
  pintarLibro();
  suena('libro', 0.7);
}
function cerrarLibro() {
  if (!LIB.on) return;
  LIB.on = false;
  LIBRO.hidden = true;
  C.ocupado = false;
  suena('libro', 0.55);
}
// un toque afuera lo cierra, y no le llega al juego. Tiene que empezar y terminar afuera: arrastrar desde la hoja no cuenta
let afuera = false;
for (const q of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'touchstart', 'touchend', 'wheel', 'contextmenu'])
  LIBRO.addEventListener(
    q,
    e => {
      e.stopPropagation();
      if (q === 'pointerdown') afuera = e.target === LIBRO;
      if (q === 'contextmenu') e.preventDefault();
    },
    { passive: q !== 'contextmenu' },
  );
LIBRO.addEventListener('click', e => {
  e.stopPropagation();
  if (e.target === LIBRO && afuera) cerrarLibro();
});
let ruedaT = 0;
TAPA.addEventListener(
  'wheel',
  e => {
    e.stopPropagation();
    // si la página tiene más para abajo, primero se lee
    const p = e.target.closest('.txt');
    if (p && p.scrollHeight > p.clientHeight + 4 && (e.deltaY > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 3 : p.scrollTop > 2)) return;
    if (performance.now() - ruedaT < 260 || Math.abs(e.deltaY) < 8) return;
    ruedaT = performance.now();
    pasarHoja(Math.sign(e.deltaY));
  },
  { passive: true },
);
addEventListener(
  'keydown',
  e => {
    if (!LIB.on || delNavegador(e)) return;
    e.stopImmediatePropagation();
    if (e.key !== 'Tab' && !(['Enter', ' '].includes(e.key) && LIBRO.contains(e.target) && e.target.tagName === 'BUTTON')) e.preventDefault();
    if (['ArrowRight', 'KeyD', 'PageDown', 'Space'].includes(e.code) && !(e.code === 'Space' && e.target.tagName === 'BUTTON')) pasarHoja(1);
    else if (['ArrowLeft', 'KeyA', 'PageUp'].includes(e.code)) pasarHoja(-1);
    else if (!e.repeat && performance.now() - LIB.desde > 80 && ['KeyQ', 'KeyE', 'Escape'].includes(e.code)) cerrarLibro();
    else if (/^Digit[1-9]$/.test(e.code) && CAPITULOS[+e.code[5] - 1]) irAHoja(CAPITULOS[+e.code[5] - 1].en);
  },
  true,
);
MOTOR.tecla('KeyQ', e => (e && e.repeat ? undefined : abrirLibro()));
MOTOR.ayuda(127, 'Q abre el cuaderno: explica cómo se usa cada cosa');
// si algo lo saca de ahí (otro empieza a dormir, se corta la partida), no queda abierto
MOTOR.cuando('cuadro', () => LIB.on && (!progresion() || !C.ocupado || DUERMEN.has(casa)) && ((LIB.on = false), (LIBRO.hidden = true)));

// ---------- el que está apoyado en el campamento ----------
const mallaLibro = () =>
  malla('libro', () =>
    conColores(
      pegar(
        cajaB([0, 0.008, 0], [0.24, 0.012, 0.31], 0.004, '#2d6586'),
        cajaB([0.004, 0.028, 0], [0.222, 0.03, 0.292], 0.003, '#f1e9d2'),
        cajaB([0, 0.047, 0], [0.24, 0.012, 0.31], 0.004, '#2d6586'),
        cajaB([-0.117, 0.028, 0], [0.014, 0.045, 0.31], 0.005, '#24506b'),
        cajaB([0.02, 0.054, -0.04], [0.12, 0.004, 0.09], 0.001, '#f1e9d2'),
        ...['#3f93bd', '#2f9d8f', '#d0782d', '#b8902a', '#7a5fa8', '#b5483a'].map((c, i) => cajaB([0.118, 0.028, -0.115 + i * 0.045], [0.026, 0.006, 0.034], 0.001, c)),
      ),
    ),
  );
mueble({ id: 'cuaderno', nombre: 'Cuaderno', pasa: true, caja: [-0.17, 0.17, 0, 0.12, -0.19, 0.19], usos: [{ texto: () => 'Leer', hacer: () => abrirLibro() }] });
PARTES['progresion:cuaderno'] = () => [[mallaLibro(), 0, 0.005, 0]];
let faltaLibro = 0;
MOTOR.cuando('cuadro', dt => {
  // en las partidas de antes, aparece al lado del fogón
  if (faltaLibro < 0 || visita() || !progresion() || !JUGANDO || (faltaLibro += dt) < 4) return;
  faltaLibro = -1;
  const M = C.muebles(),
    f = M.find(m => m.mueble === 'progresion:fogon') || M.find(m => m.mueble === 'progresion:carpa');
  if (!f || CUENTA.inv['progresion:cuaderno'] || M.some(m => m.mueble === 'progresion:cuaderno')) return;
  const [x, , z] = alMundo(f, -0.15, 0, -1.15);
  C.cambiar([['m|cuaderno', ['progresion:cuaderno', f.nivel, num(x), +Math.max(AGUA.piso(x, z), f.nivel ? f.y : -9).toFixed(3), num(z), 1, 0, 0, 0]]]);
});
