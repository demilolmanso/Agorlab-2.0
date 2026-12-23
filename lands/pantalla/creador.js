// CREADOR: la pantalla para hacerse un personaje eligiendo pelo, ojos, ropa y colores. Se abre desde Skins.
MOTOR.pieza('creador', ['vrm-piezas', 'vrm-guardarropa', 'guardarropa']);

// ---------- la pantalla del creador ----------
MOTOR.estilo(`body.creando>*:not(#c):not(#tsk):not(#av){visibility:hidden!important}body.creando #av{z-index:31;top:64px;left:var(--mitad,50%)}
#tsk{--f:#101b2c;--bo:#26395a;--ho:#0b1422;--lu:#ffc56b;position:fixed;z-index:30;inset:0;height:var(--alto);display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,440px);color:#eef2f6;font:500 14px/1.4 system-ui,sans-serif;user-select:none;-webkit-user-select:none}
#tsk .v{position:relative;min-width:0;min-height:0;overflow:hidden;touch-action:none;cursor:grab}#tsk .v:active{cursor:grabbing}
#tsk button,#tsk input{font:600 13px system-ui,sans-serif}
#tsk .b{border-radius:0;min-height:36px;background:var(--bo);box-shadow:inset 0 2px 0 #36507c,inset 0 -3px 0 #16233a}#tsk .b:hover{background:#2d456d}#tsk .b:disabled{opacity:.45;cursor:default}
#tsk .b.g,#tsk .b[aria-pressed=true]{background:var(--lu);color:#1a1206;box-shadow:inset 0 2px 0 #ffe0ad,inset 0 -3px 0 #ff7a14}#tsk .b.g{padding:7px 16px}
#tsk .a{position:absolute;left:calc(12px + env(safe-area-inset-left));right:12px;top:12px;display:flex;gap:8px;justify-content:space-between;pointer-events:none}#tsk .a>*{pointer-events:auto}
#tsk .ba{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);padding:8px 14px;color:#fff;background:#0b1422d9;pointer-events:none;white-space:nowrap}
#tsk .p{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--f)}
#tsk .ct{flex:none;display:flex;gap:6px;overflow-x:auto;padding:12px 16px;scrollbar-width:none;touch-action:pan-x;background:var(--ho)}#tsk .ct::-webkit-scrollbar{display:none}#tsk .ct .b{flex:none}
@media (min-height:441px) and (min-width:721px){#tsk .ct{display:grid;grid-template-columns:repeat(4,1fr)}}
#tsk .cu{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 16px 18px;display:flex;flex-direction:column;gap:16px;scrollbar-width:thin;scrollbar-color:var(--bo) transparent;touch-action:pan-y}
#tsk h3{margin:0;font-size:14px;font-weight:600;color:#fff}#tsk .gr{display:flex;flex-direction:column;gap:8px}
#tsk .op{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}#tsk .op.ch{grid-template-columns:repeat(7,1fr);gap:5px}#tsk .op.ci{grid-template-columns:repeat(5,1fr)}
#tsk .op button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:4px 3px 7px;border:0;color:#eef2f6;background:#ffffff14;font-size:12px;line-height:1.2;cursor:pointer}#tsk .op.ch button{padding:3px}#tsk .op button:hover{background:#ffffff24}#tsk .op button[aria-pressed=true]{background:#ffffff2e;box-shadow:inset 0 0 0 2px var(--lu)}
#tsk .op i{display:block;width:100%;aspect-ratio:1;background:#5d7391 center/contain no-repeat}
#tsk .co{display:flex;flex-wrap:wrap;gap:6px}#tsk .co button,#tsk .co label{position:relative;width:32px;height:32px;padding:0;border:0;cursor:pointer;box-shadow:inset 0 3px 0 #ffffff40,inset 0 -4px 0 #00000038}#tsk .co [aria-pressed=true]{outline:2px solid #fff;outline-offset:2px}
#tsk .co label{background:conic-gradient(#e0574f,#e8b93e,#5d9a4a,#4b9bb8,#6a4a9c,#e0574f)}#tsk .co input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
#tsk .fi{display:flex;flex-wrap:wrap;gap:8px}#tsk .fi .b{flex:1 1 auto}#tsk p{margin:0;color:#c0cad8}
#tsk .gu{flex:none;display:flex;gap:8px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--ho)}#tsk .gu input{flex:1;min-width:0;border:0;padding:8px 10px;color:#fff;font-size:15px;background:#060b14;user-select:text;-webkit-user-select:text}
#tsk :focus-visible{outline:2px solid var(--lu);outline-offset:2px}
@media (max-width:720px) and (orientation:portrait){#tsk{grid-template-columns:none;grid-template-rows:46% minmax(0,1fr)}}
@media (max-height:440px){#tsk{grid-template-columns:minmax(0,1fr) minmax(300px,56%)}#tsk .ct{padding:7px 12px}#tsk .cu{padding:10px 12px;gap:12px}#tsk .gu{padding:7px 12px}}
#sk .ts{position:absolute;left:4px;top:4px;height:24px;padding:0 7px;border:0;background:#0b0f16d0;color:#fff;font:600 12px system-ui,sans-serif;cursor:pointer}`);
const TK = MOTOR.html(
    `<section id="tsk" role="dialog" aria-label="Crear un personaje" hidden><div class="v"><div class="a"><button class="b" type="button" data-q="salir">Salir</button><button class="b" type="button" data-q="azar">Al azar</button></div><div class="ba" role="status" hidden></div></div>
<div class="p"><div class="ct"></div><div class="cu"></div><div class="gu"><input type="text" maxlength="24" placeholder="Nombre" aria-label="Nombre del personaje" autocomplete="off"><button class="b g" type="button" data-q="guardar">Guardar</button></div></div></section>`,
  ),
  [vK, ctK, cuK, baK] = ['.v', '.ct', '.cu', '.ba'].map(x => TK.querySelector(x)),
  nomK = TK.querySelector('.gu input'),
  botK = q => TK.querySelector(`[data-q=${q}]`);
const CATS = [
  ['persona', 'Persona', null, [0.52, 0.62]],
  ['head', 'Pelo', null, [0.9, 0.19]],
  ['eyes', 'Ojos', null, [0.885, 0.13]],
  ['chest', 'Torso', 'Prenda', [0.68, 0.34]],
  ['outer', 'Abrigo', 'Abrigo', [0.6, 0.46]],
  ['legs', 'Piernas', 'Prenda', [0.36, 0.36]],
  ['feet', 'Pies', 'Calzado', [0.13, 0.22]],
  ['accessories', 'Accesorios', null, [0.5, 0.56]],
];
const CREA = {
  ab: false,
  r: null,
  cat: 'persona',
  jug: 0,
  edita: null,
  tocado: false,
  turno: 0,
  cuerpo: null,
  yaw: 0.45,
  pit: 0.06,
  zoom: 1,
  mira: [0.52, 0.62],
  texs: new Map(),
  j: null,
  t: 0,
  tf: 0,
  ocupado: 0,
};
const elK = (t, p = {}, ...h) => {
  const e = document.createElement(t);
  for (const k in p) k === 'on' ? e.setAttribute('aria-pressed', String(!!p[k])) : (e[k] = p[k]);
  e.append(...h);
  return e;
};
const botonK = (t, on, fn) => elK('button', { type: 'button', className: 'b', on, onclick: fn }, t),
  grupoK = (t, ...h) => elK('div', { className: 'gr' }, elK('h3', {}, t), ...h);
// fotitos: se guardan, para no pedirlas de nuevo cada vez
const fotitos = new Map();
async function fotito(f) {
  if (!fotitos.has(f))
    fotitos.set(
      f,
      (async () => {
        const u = dirDe(f);
        try {
          const c = await caches.open(JUEGO.clave + '-creador');
          let r = await c.match(u);
          if (!r) {
            r = await bajarM3(f);
            await c.put(u, r.clone());
          }
          return URL.createObjectURL(await r.blob());
        } catch (_) {
          return u;
        }
      })(),
    );
  return fotitos.get(f);
}
const verMini =
  window.IntersectionObserver &&
  new IntersectionObserver(l => {
    for (const x of l)
      if (x.isIntersecting) {
        verMini.unobserve(x.target);
        ponerMini(x.target);
      }
  });
const ponerMini = i => fotito(i.foto).then(u => (i.style.backgroundImage = `url("${u}")`));
function tarjeta(foto, texto, on, fn) {
  const i = elK('i');
  if (foto) {
    i.foto = CREA.r.q + '/' + foto;
    if (fotitos.has(i.foto) || !verMini) ponerMini(i);
    else verMini.observe(i);
  }
  const b = elK('button', { type: 'button', on, onclick: fn }, i, ...(texto && foto !== undefined ? [texto] : []));
  return b;
}
const cambiarK = fn => {
  fn(CREA.r);
  CREA.tocado = true;
  pintarK();
  rearmar();
};
// los siete colores de una prenda
const variantes = (x, v, pon) => {
  const d = elK('div', { className: 'op ch' });
  for (let i = 0; i < 7; i++) {
    const b = tarjeta(x[7] + i + '.png', '', i === v, () => cambiarK(() => pon(i)));
    b.setAttribute('aria-label', `${x[1]}, color ${i + 1}`);
    d.append(b);
  }
  return grupoK('Color: ' + x[1].toLowerCase(), d);
};
function pintarK() {
  if (!CREA.ab) return;
  const { r, cat } = CREA,
    y = cuK.scrollTop,
    x0 = ctK.scrollLeft,
    l = [];
  ctK.replaceChildren(
    ...CATS.map(([id, n]) =>
      botonK(n, id === cat, () => {
        CREA.cat = id;
        CREA.zoom = 1;
        pintarK();
        cuK.scrollTop = 0;
      }),
    ),
  );
  ctK.scrollLeft = x0;
  ctK.querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'nearest', block: 'nearest' });
  const b = catalogo(r.q, 'body')[0],
    e = catalogo(r.q, 'eyes')[0];
  if (cat === 'persona') {
    l.push(
      grupoK(
        'Cuerpo',
        elK(
          'div',
          { className: 'fi' },
          ...QUIENES.map(([q, n]) =>
            botonK(n, r.q === q, () => {
              if (r.q === q) return;
              CREA.otros[r.q] = r;
              CREA.r = CREA.otros[q] || copiarR(RECETA0[q]);
              CREA.tocado = true;
              pintarK();
              rearmar();
            }),
          ),
        ),
      ),
    );
    const p = elK('div', { className: 'op ci' });
    for (let i = 0; i < 5; i++) {
      const t = tarjeta(b[7][i * 4], '', r.piel === i, () => cambiarK(r => (r.piel = i)));
      t.setAttribute('aria-label', 'Tono de piel ' + (i + 1));
      p.append(t);
    }
    l.push(grupoK('Piel', p));
    l.push(
      grupoK(
        'Debajo de la ropa',
        elK(
          'div',
          { className: 'fi' },
          ...['Nada', 'Mangas', 'Medias', 'Medias largas'].map((n, i) =>
            botonK(n, r.medias === i, () => cambiarK(r => (r.medias = i))),
          ),
        ),
      ),
    );
  } else if (cat === 'head') {
    const c = elK('div', { className: 'co' });
    for (const h of PELOS_C) {
      const q = elK('button', { type: 'button', on: h === r.tinte, onclick: () => cambiarK(r => (r.tinte = h)) });
      q.style.background = h;
      q.setAttribute('aria-label', 'Color ' + h);
      c.append(q);
    }
    const i = elK('input', { type: 'color', value: r.tinte }),
      lb = elK('label', { title: 'Otro color' }, i);
    i.setAttribute('aria-label', 'Elegir otro color de pelo');
    lb.setAttribute('aria-pressed', String(!PELOS_C.includes(r.tinte)));
    i.onchange = () => cambiarK(r => (r.tinte = i.value));
    c.append(lb);
    l.push(grupoK('Color', c));
    const o = elK(
      'div',
      { className: 'op' },
      tarjeta('', 'Sin pelo', !r.pelo, () => cambiarK(r => (r.pelo = ''))),
    );
    for (const x of catalogo(r.q, 'head')) o.append(tarjeta(x[7], x[1], r.pelo === x[0], () => cambiarK(r => (r.pelo = x[0]))));
    l.push(grupoK('Peinado', o));
  } else if (cat === 'eyes') {
    const o = elK('div', { className: 'op ch' });
    e[7].forEach((f, i) => {
      const t = tarjeta(f, '', r.ojos === i, () => cambiarK(r => (r.ojos = i)));
      t.setAttribute('aria-label', 'Ojos ' + (i + 1));
      o.append(t);
    });
    l.push(grupoK('Color de ojos', o));
  } else if (cat === 'accessories') {
    const o = elK('div', { className: 'op' });
    for (const x of catalogo(r.q, cat))
      o.append(
        tarjeta(x[7] + (r.acc[x[0]] ?? 0) + '.png', x[1], x[0] in r.acc, () =>
          cambiarK(r => {
            if (x[0] in r.acc) delete r.acc[x[0]];
            else {
              r.acc[x[0]] = 0;
              acomodarReceta(r, cat, x[0]);
            }
          }),
        ),
      );
    l.push(grupoK('Podés ponerle varios', o));
    for (const id in r.acc) l.push(variantes(ficha_(r.q, cat, id), r.acc[id], i => (r.acc[id] = i)));
  } else {
    const a = r.r[cat];
    if (a) l.push(variantes(ficha_(r.q, cat, a[0]), a[1], i => (r.r[cat][1] = i)));
    const o = elK('div', { className: 'op' });
    if (cat === 'outer' || cat === 'feet')
      o.append(tarjeta('', cat === 'feet' ? 'Descalzo' : 'Sin abrigo', !a, () => cambiarK(r => delete r.r[cat])));
    for (const x of catalogo(r.q, cat))
      o.append(
        tarjeta(x[7] + (a && a[0] === x[0] ? a[1] : 0) + '.png', x[1], !!a && a[0] === x[0], () =>
          cambiarK(r => {
            r.r[cat] = [x[0], 0];
            acomodarReceta(r, cat, x[0]);
          }),
        ),
      );
    l.push(grupoK(CATS.find(c => c[0] === cat)[2], o));
  }
  if (cat === 'persona')
    l.push(
      elK(
        'p',
        {},
        'Las piezas son del proyecto CharacterStudio, de M3. Se bajan la primera vez que las usás y quedan guardadas.',
      ),
    );
  cuK.replaceChildren(...l);
  cuK.scrollTop = y;
}
const decirK = t => {
  baK.hidden = !t;
  baK.textContent = t || '';
};
async function rearmar() {
  const t = ++CREA.turno,
    r = copiarR(CREA.r);
  const cartel = setTimeout(() => t === CREA.turno && decirK('Preparando…'), 250);
  try {
    const ps = await reunir(r, (a, b) => t === CREA.turno && CREA.lento && decirK(`Bajando piezas: ${a} de ${b}`));
    if (t !== CREA.turno || !CREA.ab) return;
    const { datos, claves } = await combinar(ps, '', true);
    if (t !== CREA.turno || !CREA.ab) return;
    const m = await armarModelo(
      'creador',
      datos,
      claves.map(k => CREA.texs.get(k)),
    );
    claves.forEach((k, i) => CREA.texs.set(k, m.tex[i]));
    if (t !== CREA.turno || !CREA.ab) return soltarK(m);
    if (CREA.cuerpo) {
      soltarK(CREA.cuerpo.m);
      gl.deleteTexture(CREA.cuerpo.tx);
    }
    CREA.cuerpo = cuerpoDe(m);
  } catch (e) {
    if (typeof e !== 'string') console.error(e);
    if (t === CREA.turno && CREA.ab) aviso(typeof e === 'string' ? e : 'No pude armar esa combinación', 6000);
  } finally {
    clearTimeout(cartel);
    if (t === CREA.turno) decirK('');
  }
}
// las texturas se comparten entre pruebas: se sueltan todas juntas al salir
const soltarK = m => soltarModelo(Object.assign({}, m, { tex: [] }));

// ---------- dibujarlo: en la misma pantalla del juego, que mientras tanto no dibuja el mundo ----------
const FONDOK = prog(
  VQ,
  `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform vec4 uPi;void main(){float y=vU.y,d=mod(gl_FragCoord.x+gl_FragCoord.y*2.,4.)/4.-.4;
 vec3 c=mix(vec3(.80,.87,.90),vec3(.36,.52,.69),floor(clamp(y,0.,1.)*11.+d)/11.);vec2 q=(vU-uPi.xy)/uPi.zw;float r=length(q);c=mix(c,vec3(.93,.95,.93),smoothstep(3.02,2.98,r)*.55);c*=1.-.42*smoothstep(1.35,.1,r);o=vec4(c,1.);}`,
  'fondo del creador',
);
function quietoK(t) {
  // un muñeco de mentira, parado y respirando, con la animación de siempre
  const m = ANM.idle,
    f = ((t % m[2]) / m[2]) * (m[1] - 1),
    a = (m[0] + (f | 0)) * 47,
    b = (m[0] + Math.min(m[1] - 1, (f | 0) + 1)) * 47,
    k = f % 1,
    p = new Float32Array(47);
  for (let q = 0; q < 11; q++) mezclaQ(p, q * 4, AND, a + q * 4, AND, b + q * 4, k);
  for (let i = 44; i < 47; i++) p[i] = AND[a + i] * (1 - k) + AND[b + i] * k;
  return p;
}
function dibujarK() {
  const lo = vK.getBoundingClientRect(),
    e = clamp((devicePixelRatio || 1) * (MOBILE ? 1 : 1.5), 1, MOBILE ? 1.5 : 2.5),
    W = Math.max(2, Math.round(innerWidth * e)),
    A = Math.max(2, Math.round(innerHeight * e));
  if (cv.width !== W || cv.height !== A) {
    cv.width = W;
    cv.height = A;
  }
  const ahora = performance.now() / 1000,
    dt = clamp(ahora - CREA.t, 0, 0.05);
  CREA.t = ahora;
  CREA.tf += dt;
  const w = Math.max(2, Math.round(lo.width * e)),
    h = Math.max(2, Math.round(lo.height * e)),
    x = Math.round(lo.left * e),
    y = A - Math.round(lo.bottom * e),
    meta = CATS.find(c => c[0] === CREA.cat)[3],
    k = 1 - Math.exp(-dt * 7);
  CREA.mira = CREA.mira.map((v, i) => v + (meta[i] - v) * k);
  const alto = CREA.cuerpo ? CREA.cuerpo.m.alto * 1.13 : 1.7,
    cy = CREA.mira[0] * alto,
    asp = w / h,
    F = 1 / Math.tan(0.24),
    D = ((CREA.mira[1] * alto) / CREA.zoom) * F * Math.max(1, 0.62 / asp),
    s = Math.sin(CREA.pit),
    c = Math.cos(CREA.pit),
    n = 0.1,
    z = 60,
    P = [F / asp, 0, 0, 0, 0, F, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0],
    // la cámara gira alrededor de (0, cy, 0)
    V = [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, -cy * c, -cy * s - D, 1],
    VP = Float32Array.from(M4.mul(P, V));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(x, y, w, h);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.disable(gl.CULL_FACE);
  gl.depthMask(true);
  gl.useProgram(FONDOK.p);
  const pw = VP[15],
    r = (0.27 * F) / pw / 2;
  gl.uniform4f(FONDOK.u.uPi, 0.5, (VP[13] / pw) * 0.5 + 0.5, r / asp, Math.max(0.01, r * (0.16 + Math.abs(s))));
  gl.bindVertexArray(VAO_PANTALLA);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  if (!CREA.cuerpo) return;
  const C = CREA.cuerpo,
    j = CREA.j,
    yo = JUG[0],
    ev = MOTOR.eventos.pose;
  j.AC.pose = quietoK(CREA.tf);
  j.AC.by = Math.PI - CREA.yaw;
  // la pose no se la mostramos a los otros mods: este no es un jugador
  MOTOR.eventos.pose = null;
  try {
    con(j);
    huesos(j);
    // que la suela quede justo en el piso
    let baja = 1e9;
    for (const q of [11, 12])
      for (const z of [-2, 2])
        baja = Math.min(baja, (j.BN[q * 12 + 4] * JR[q][0] + j.BN[q * 12 + 6] * z) * PXL + j.BN[q * 12 + 7]);
    j.P.g -= baja;
    for (let q = 0; q < 13; q++) j.BN[q * 12 + 7] -= baja;
  } finally {
    MOTOR.eventos.pose = ev;
    con(yo);
  }
  gestos(j, C, dt);
  posarVRM(j, C, dt);
  gl.activeTexture(gl.TEXTURE0 + U_EM);
  gl.bindTexture(gl.TEXTURE_2D, BLANCA);
  gl.useProgram(PVR.p);
  gl.uniformMatrix4fv(PVR.u.uVP, false, VP);
  gl.uniform3f(PVR.u.uOf, 0, 0, 0);
  piezas(PVR.u, C, 0, false);
}
MOTOR.reemplazar('draw', antes => t => (CREA.ab ? dibujarK() : antes(t)));
{
  // girar y acercar
  const dedos = new Map();
  vK.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    nomK.blur();
    vK.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
  });
  vK.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId);
    if (!a) return;
    const b = [e.clientX, e.clientY];
    if (dedos.size > 1) {
      const o = [...dedos].find(([i]) => i !== e.pointerId)[1],
        l = q => Math.hypot(q[0] - o[0], q[1] - o[1]);
      CREA.zoom = clamp((CREA.zoom * l(b)) / Math.max(20, l(a)), 0.6, 4);
    } else {
      CREA.yaw += (b[0] - a[0]) * 0.011;
      CREA.pit = clamp(CREA.pit + (b[1] - a[1]) * 0.006, -0.35, 1.1);
    }
    dedos.set(e.pointerId, b);
  });
  for (const n of ['pointerup', 'pointercancel']) vK.addEventListener(n, e => dedos.delete(e.pointerId));
  vK.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      CREA.zoom = clamp(CREA.zoom * Math.exp(-e.deltaY * 0.0012), 0.6, 4);
    },
    { passive: false },
  );
}

// ---------- abrir, guardar y salir ----------
function abrirCreador(f, q = 0) {
  if (MOTOR.menu) MOTOR.menu(true);
  else for (const k in PANELES) PANELES[k].cerrar();
  if (document.exitPointerLock) document.exitPointerLock();
  const yo = JUG[0];
  Object.assign(CREA, {
    ab: true,
    r: f ? sanarReceta(f.receta) : copiarR(RECETA0.drophunter),
    otros: {},
    cat: 'persona',
    jug: q,
    edita: f || null,
    tocado: false,
    yaw: 0.45,
    pit: 0.06,
    zoom: 1,
    t: performance.now() / 1000,
  });
  CREA.j = Object.assign({}, yo, {
    red: false,
    BN: new Float32Array(156),
    LDM: new Float32Array(16),
    P: Object.assign({}, yo.P, { x: 0, y: 0, z: 0, g: 0, vx: 0, vy: 0, vz: 0, pj: PJ4 }),
    AC: Object.assign({}, yo.AC, {
      ft: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1]),
      hy: 0,
      hp: 0,
      cy: 0,
      cp: 0,
      hr: 1,
      qb: 0,
      lk: 0,
      cro: false,
      obj: null,
      lleva: null,
    }),
    WR: { x: 0, z: 0 },
    vrm: null,
    id: -1,
  });
  nomK.value = f ? f.n : '';
  porSalirK(false);
  document.body.classList.add('creando');
  TK.hidden = false;
  cv.style.imageRendering = 'auto';
  document.body.style.setProperty('--mitad', vK.getBoundingClientRect().width / 2 + 'px');
  pintarK();
  cuK.scrollTop = 0;
  CREA.lento = false;
  setTimeout(() => (CREA.lento = true), 900);
  rearmar();
}
function cerrarCreador() {
  CREA.ab = false;
  CREA.turno++;
  TK.hidden = true;
  document.body.classList.remove('creando');
  cv.style.imageRendering = '';
  if (CREA.cuerpo) {
    soltarK(CREA.cuerpo.m);
    gl.deleteTexture(CREA.cuerpo.tx);
    CREA.cuerpo = null;
  }
  for (const t of CREA.texs.values()) if (t !== BLANCA) gl.deleteTexture(t);
  CREA.texs.clear();
  abiertas = new Map();
  for (const k in K) K[k] = false;
  fit();
}
let saleK = false;
const porSalirK = v => {
  saleK = v;
  botK('salir').textContent = v ? '¿Salir sin guardar?' : 'Salir';
};
function salirK() {
  if (CREA.tocado && !saleK) return porSalirK(true);
  cerrarCreador();
  panelSk.abrir(CREA.jug);
}
async function guardarK() {
  const g = botK('guardar'),
    t = ++CREA.turno;
  g.disabled = true;
  decirK('Guardando…');
  try {
    const r = copiarR(CREA.r),
      nombre = nomK.value.trim().slice(0, 24) || 'Mi personaje',
      { datos: crudo } = await combinar(await reunir(r), nombre, false),
      datos = await apretar(crudo),
      id = huellaV(datos),
      viejo = CREA.edita;
    if (t !== CREA.turno || !CREA.ab) return;
    enMemoria.set(id, datos);
    const m = await modelo(id),
      f = {
        id,
        n: nombre,
        autor: m.c.autor,
        foto: retratoVRM(m),
        mia: (viejo && viejo.mia) || Date.now(),
        uso: Date.now(),
        peso: datos.length,
        receta: r,
      },
      q = CREA.jug;
    const entro = await guardarFicha(f, datos);
    if (entro) enMemoria.delete(id);
    if (viejo && viejo.id !== id) {
      PUESTOS = PUESTOS.map(x => (x === viejo.id ? id : x));
      await borrarFicha(viejo.id);
    }
    cerrarCreador();
    await vestirVRM(id, q);
    if (!entro) aviso('Se usa ahora, pero no hay lugar para guardarlo', 5000);
    pintarSk();
  } catch (e) {
    if (typeof e !== 'string') console.error(e);
    aviso(typeof e === 'string' ? e : 'No pude guardar el personaje', 6000);
  } finally {
    g.disabled = false;
    if (CREA.ab) decirK('');
  }
}
TK.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const q = b.dataset.q;
  if (q !== 'salir' && saleK) porSalirK(false);
  if (q === 'salir') salirK();
  else if (q === 'azar')
    cambiarK(() => {
      CREA.r = recetaAlAzar(CREA.r.q);
    });
  else if (q === 'guardar') guardarK();
});
nomK.addEventListener('input', () => (CREA.tocado = true));
addEventListener(
  'keydown',
  e => {
    if (!CREA.ab) return;
    e.stopImmediatePropagation();
    if (e.code === 'Escape') {
      e.preventDefault();
      if (e.target === nomK) nomK.blur();
      else salirK();
    } else if (e.code === 'Enter' && e.target === nomK) nomK.blur();
  },
  true,
);
{
  const b = elK('button', { type: 'button', className: 'b g' }, 'Crear un personaje');
  b.onclick = () => {
    b.blur();
    abrirCreador(null, quienSk());
  };
  $('su').before(b);
  $('su').classList.remove('g');
}
MOTOR.ayuda(101, 'En Skins (K) podés crear tu personaje');
