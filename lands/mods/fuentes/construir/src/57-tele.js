// ==================== las pantallas: YouTube en una tele, una compu o lo que tenga pantalla ====================
// Un mueble con pantalla: { x, y, z, ancho } es una pantalla: el centro del vidrio, medido como las partes, y siempre 16 a 9 mirando a +z.
// Cada una tiene su video, por su clave: { v, t, en, on, vivo, dura, fin }. "t" es por dónde iba cuando se anotó, y "en" cuándo:
// así el video sigue corriendo aunque no haya nadie mirando, y todos ven lo mismo. El reproductor se arma solo en las que hay cerca.
const TELES = new Map(),
  TELE_N = MOBILE ? 1 : 2, // cuántas andan a la vez
  TELE_PX = MOBILE ? 640 : 960,
  TELE_LEJOS = 60,
  reproductores = [];
let volTele = clamp(+(leer('construir-vol') ?? 80) || 0, 0, 100),
  teleK = null, // la que maneja el teléfono
  grande = null, // el reproductor que se ve en toda la ventana
  dichoTele = '';
const manda = () => !NET.on || NET.host,
  prendida = m => prendidoDe(m),
  horaTele = r => Math.max(0, r.t + (r.on && r.luz !== false ? (performance.now() - r.en) / 1000 : 0)),
  fijarHora = (r, t) => Object.assign(r, { t, en: performance.now() }),
  esTele = m => !!(m && m.def && m.def.pantalla);
const valeTele = (k, q) =>
  /^m\|[a-z0-9]{4,24}$/.test(k) &&
  (q === null || (Array.isArray(q) && ID_YT.test(q[0]) && Number.isFinite(q[1]) && q[1] >= 0 && q[1] < 1e6 && Number.isFinite(q[4] || 0)));
const ficha = r => (r ? [r.v, Math.round(horaTele(r) * 10) / 10, r.on ? 1 : 0, r.vivo ? 1 : 0, Math.round(r.dura || 0), r.fin ? 1 : 0] : null);
function anotarTele(k, q) {
  if (!q) return void TELES.delete(k);
  const r = TELES.get(k) || {},
    m = MUE.get(k);
  if (r.v !== q[0]) r.titulo = '';
  TELES.set(k, Object.assign(r, { v: q[0], on: !!q[2], vivo: !!q[3], dura: q[4] || 0, fin: !!q[5], luz: m ? prendida(m) : true }));
  fijarHora(r, q[1]);
}
let guardaTele = 0;
function guardarTeles() {
  guardaTele = 0;
  if (deOtro) return;
  // las que ya no están se olvidan recién cuando son muchas: así deshacer también devuelve el video
  if (TELES.size > 60) for (const k of TELES.keys()) if (!DATOS.has(k)) TELES.delete(k);
  poner('construir-teles', JSON.stringify([...TELES].map(([k, r]) => [k, ficha(r)])));
}
function cargarTeles() {
  TELES.clear();
  try {
    for (const [k, q] of JSON.parse(leer('construir-teles') || '[]')) if (valeTele(k, q)) anotarTele(k, q);
  } catch (_) {}
}
// un cambio de alguien: queda anotado, y se lo cuento a todos
function cambiarTele(k) {
  const r = TELES.get(k);
  enviar(['construir-tele', k, ficha(r)]);
  guardaTele ||= 1;
  MOTOR.pintar('tele');
}
MOTOR.mensaje('construir-tele', m => {
  if (!valeTele(m[1], m[2])) return;
  anotarTele(m[1], m[2]);
  guardaTele ||= 1;
  MOTOR.pintar('tele');
});
MOTOR.cuando('bienvenida', mandarle => {
  for (const [k, r] of TELES) if (DATOS.has(k)) mandarle(['construir-tele', k, ficha(r)]);
});
let teleDeOtro = false;
MOTOR.cuando('red', () => {
  const o = NET.on && !NET.host;
  if (o === teleDeOtro) return;
  if (o && !deOtro) guardarTeles();
  teleDeOtro = o;
  o ? TELES.clear() : cargarTeles();
});

// ---------- lo que se puede hacer con una ----------
const decirTele = t => {
    dichoTele = t;
    MOTOR.pintar('tele');
  },
  quejaTele = t => {
    decirTele(t);
    aviso(t, 5000);
  };
function verEnTele(k, v) {
  const m = MUE.get(k);
  if (!esTele(m)) return;
  // dos sonidos a la vez no: la música se pausa
  if (hayMusica() && musicaMia() && suenaMus()) pausarMusica();
  if (!prendida(m)) cambiarEstado(k, 1);
  anotarTele(k, [v, 0, 1, 0, 0, 0]);
  TELES.get(k).luz = true;
  decirTele('');
  cambiarTele(k);
}
function mandarTele(k, que, n = 0) {
  const r = TELES.get(k),
    m = MUE.get(k);
  if (!esTele(m)) return;
  if (que === 'luz') prenderTele(m, false);
  else if (!r) return;
  else if (que === 'sigue') {
    fijarHora(r, r.fin ? 0 : horaTele(r));
    r.on = !r.on || r.fin;
    r.fin = false;
    r.toco = performance.now();
  } else if (que === 'ir') {
    fijarHora(r, clamp(horaTele(r) + n, 0, r.dura ? Math.max(0, r.dura - 1) : 1e6));
    r.fin = false;
    r.toco = performance.now();
    for (const p of reproductores) if (p.k === k && p.listo) p.yt.seekTo(r.t, true);
  } else if (que === 'sacar') TELES.delete(k);
  cambiarTele(k);
}
// con la E: prende y apaga. Si nunca se le eligió nada, el teléfono se abre para buscarle un video
function prenderTele(m, abrir = true) {
  const on = !prendida(m);
  cambiarEstado(m.k, on ? 1 : m.def.luz === undefined ? 0 : 2);
  if (on && abrir && !TELES.has(m.k)) {
    teleK = m.k;
    PANELES.tele.abrir(m.k);
  }
  MOTOR.pintar('tele');
}

// ---------- los reproductores ----------
MOTOR.estilo(`.cotv{position:fixed;left:0;top:0;overflow:hidden;transform-origin:0 0;visibility:hidden;pointer-events:none;background:#05070c}.cotv iframe,.cotv .yt{display:block;width:100%;height:100%;border:0}
.cotv p{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:8%;background:linear-gradient(160deg,#16243d,#0a0f1a);color:#dfe8f7;font:600 44px system-ui,sans-serif}.cotv p[hidden]{display:none}
.cotv.grande{inset:0;width:100%!important;height:100%!important;transform:none!important;visibility:visible!important;z-index:60!important;pointer-events:auto}
#cotvsalir{position:fixed;z-index:61;right:14px;top:calc(14px + env(safe-area-inset-top))}
#cotvf{display:flex;gap:8px}#cotvf input{flex:1;min-width:0;box-sizing:border-box;padding:9px 10px;border:0;border-radius:6px;background:#ffffff1f;color:#fff;font:500 14px system-ui,sans-serif}
.cotvr{display:flex;flex-wrap:wrap;gap:8px}.cotvr .b{flex:1}#cotvl{display:flex;flex-direction:column;gap:6px}#cotvl input{width:100%;margin:0;height:28px;touch-action:none;accent-color:#ffc56b}#cotvt{overflow-wrap:anywhere}`);
const salirTele = MOTOR.html('<button id="cotvsalir" class="b g" type="button" hidden>Volver al juego</button>');
function teleGrande(p) {
  if (grande) grande.el.classList.remove('grande');
  grande = p;
  salirTele.hidden = !p;
  if (p) {
    p.el.classList.add('grande');
    if (document.exitPointerLock) document.exitPointerLock();
  } else {
    if (document.activeElement) document.activeElement.blur();
    window.focus();
  }
}
salirTele.addEventListener('click', () => teleGrande(null));
MOTOR.tecla('Escape', () => (grande ? (teleGrande(null), 'alto') : undefined), 1);
function nuevoReproductor(k) {
  const el = MOTOR.html('<div class="cotv"><div class="yt"></div><p></p></div>');
  el.style.width = TELE_PX + 'px';
  el.style.height = (TELE_PX * 9) / 16 + 'px';
  el.style.zIndex = ALFA ? -1 : 0;
  const p = { k, el, cartel: el.lastChild, yt: null, listo: false, v: null, vol: -1, cambio: 0, salto: 0, demora: 0, trabado: false, turno: null };
  reproductores.push(p);
  return p;
}
function soltarVideo(p) {
  p.turno = null;
  try {
    p.yt && p.yt.destroy();
  } catch (_) {}
  p.el.firstChild.remove();
  p.el.prepend(Object.assign(document.createElement('div'), { className: 'yt' }));
  Object.assign(p, { yt: null, listo: false, v: null, vol: -1, trabado: false, salto: 0, demora: 0 });
}
function sacarReproductor(p) {
  if (grande === p) teleGrande(null);
  soltarVideo(p);
  p.el.remove();
  reproductores.splice(reproductores.indexOf(p), 1);
}
async function cargarVideo(p) {
  const r = TELES.get(p.k),
    v = r.v,
    no = sinYT().replace('la música anda', 'los videos andan');
  p.v = v;
  p.cambio = performance.now();
  p.salto = p.demora = 0;
  p.arranco = false;
  if (no) return decirTele(no);
  const seg = r.vivo ? 0 : Math.floor(horaTele(r));
  if (p.listo) return p.yt.loadVideoById({ videoId: v, startSeconds: seg });
  // todavía se está armando: cuando esté listo, pone el que toque
  if (p.turno) return;
  const turno = (p.turno = {});
  try {
    await traerYT();
  } catch (e) {
    if (p.turno === turno) {
      p.turno = null;
      quejaTele(e.message);
    }
    return;
  }
  if (p.turno !== turno) return;
  const caja = p.el.firstChild,
    adentro = caja.appendChild(document.createElement('div')),
    yt = (p.yt = new YT.Player(adentro, {
      width: '100%',
      height: '100%',
      videoId: v,
      playerVars: Object.assign({ autoplay: 1, playsinline: 1, rel: 0, disablekb: 1, iv_load_policy: 3, cc_lang_pref: 'es', hl: 'es', origin: location.origin }, seg > 1 ? { start: seg } : {}),
      events: {
        onReady: () => {
          if (p.yt !== yt) return;
          p.listo = true;
          p.vol = -1;
          p.cambio = performance.now();
          const f = yt.getIframe && yt.getIframe(),
            r = TELES.get(p.k);
          if (f) f.title = 'La tele, en YouTube';
          if (r && r.v !== v) cargarVideo(p);
          else if (r && r.on) yt.playVideo();
        },
        onStateChange: e => p.yt === yt && cambioVideo(p, e.data),
        onError: e => {
          if (p.yt !== yt) return;
          const r = TELES.get(p.k);
          if (r) r.on = false;
          quejaTele(ERRORES[e.data] || 'YouTube no pudo con ese video (' + e.data + ').');
        },
        onAutoplayBlocked: () => p.yt === yt && (p.trabado = true),
      },
    }));
}
function cambioVideo(p, e) {
  const r = TELES.get(p.k);
  if (!r) return;
  if (e === 1) {
    const d = (p.yt.getVideoData && p.yt.getVideoData()) || {};
    p.trabado = false;
    // YouTube también puede avisar del video anterior: ese no cuenta
    if (d.video_id && d.video_id !== r.v) return;
    p.arranco = true;
    if (d.title) r.titulo = d.title;
    if (d.isLive) r.vivo = true;
    r.dura = (!r.vivo && p.yt.getDuration()) || 0;
    if (!r.on || r.luz === false) p.yt.pauseVideo();
    if (dichoTele) dichoTele = '';
  } else if (e === 0 && p.arranco && manda() && r.on) {
    fijarHora(r, 0);
    r.on = false;
    r.fin = true;
    cambiarTele(p.k);
  } else if (e === 2 && grande === p && r.on && performance.now() - p.cambio > 1500) {
    // la pausó tocando el video, en grande
    fijarHora(r, horaTele(r));
    r.on = false;
    cambiarTele(p.k);
  }
  MOTOR.pintar('tele');
}
// el navegador pide un toque antes de dejar sonar algo
for (const ev of ['pointerup', 'keydown'])
  addEventListener(
    ev,
    () => {
      for (const p of reproductores) if (p.trabado && p.listo && TELES.get(p.k)?.on) p.yt.playVideo();
    },
    true,
  );

// dónde está el vidrio, en el mundo
function vidrioDe(m) {
  m = enMundoM(m);
  const q = m.def.pantalla,
    s = Math.sin(m.a),
    c = Math.cos(m.a);
  return { x: m.x + q.x * c + q.z * s, y: m.y + q.y, z: m.z - q.x * s + q.z * c, s, c, a: q.ancho / 2, h: (q.ancho * 9) / 32 };
}
let relojTele = 0,
  cuentaTele = 0;
MOTOR.cuando('cuadro', dt => {
  if ((relojTele += dt) < 0.25) return;
  cuentaTele += relojTele;
  relojTele = 0;
  const ya = performance.now(),
    j = JUG[0],
    x = j.P.x + j.WR.x,
    y = j.P.y + (j.P.g || 0) + 1.5,
    z = j.P.z + j.WR.z;
  // el reloj de cada una: frena si se apaga o se corta la luz, y termina cuando termina
  for (const [k, r] of TELES) {
    const m = MUE.get(k);
    if (!m) continue;
    const luz = prendida(m);
    if (luz !== r.luz) {
      fijarHora(r, horaTele(r));
      r.luz = luz;
    }
    if (manda() && r.on && r.dura && horaTele(r) > r.dura + 1) {
      fijarHora(r, 0);
      r.on = false;
      r.fin = true;
      cambiarTele(k);
    }
  }
  // las prendidas más cercanas. La que ya anda tiene un poco de ventaja, para que no salte de una a otra
  const l = [];
  for (const m of esTeles()) {
    if (!prendida(m)) continue;
    const q = vidrioDe(m),
      d = Math.hypot(q.x - x, (q.y - y) * 2, q.z - z);
    if (d < TELE_LEJOS) l.push({ m, q, d, orden: d * (reproductores.some(p => p.k === m.k) ? 0.85 : 1) });
  }
  l.sort((a, b) => a.orden - b.orden);
  l.length = Math.min(l.length, TELE_N);
  for (const p of [...reproductores]) if (!l.some(o => o.m.k === p.k)) sacarReproductor(p);
  l.forEach((o, i) => {
    const p = reproductores.find(p => p.k === o.m.k) || nuevoReproductor(o.m.k),
      r = TELES.get(p.k);
    if (ALFA && grande !== p) p.el.style.zIndex = -1 - i;
    const t = !r ? 'Elegí qué ver desde el teléfono' : r.fin ? 'Terminó' : '';
    if (p.cartel.textContent !== t) p.cartel.textContent = t;
    p.cartel.hidden = !t;
    if (!r) return p.v && soltarVideo(p);
    if (r.v !== p.v) return cargarVideo(p);
    if (!p.listo) return;
    const yt = p.yt,
      e = yt.getPlayerState(),
      va = r.on && r.luz !== false;
    // más bajito cuanto más lejos, y apagado si está en otro cuarto
    const alcance = 7 + o.m.def.pantalla.ancho * 5,
      misma = o.m.hab === habitacion(o.m.n, Math.floor(x), Math.floor(z)),
      v = grande === p ? volTele : Math.round(volTele * clamp(1 - (o.d - 2) / alcance, 0, 1) ** 1.5 * (misma ? 1 : 0.3));
    // YouTube recuerda si alguna vez se lo silenció en ese navegador, y arrancaría mudo
    if (v > 0 && yt.isMuted?.()) yt.unMute();
    if (v !== p.vol) yt.setVolume((p.vol = v));
    if (va && e === 2) yt.playVideo();
    else if (!va && (e === 1 || e === 3)) yt.pauseVideo();
    if (va && (e === -1 || e === 5) && ya - p.cambio > 5000) p.trabado = true;
    if (r.vivo || !p.arranco || !va || e !== 1) return;
    const aca = yt.getCurrentTime(),
      falta = horaTele(r) - aca;
    if (manda() && ya - (r.toco || 0) > 2500) {
      // para quien creó el mundo, la hora es la de lo que está viendo: si hubo una propaganda, se espera
      fijarHora(r, aca);
      if (NET.on && Math.abs(falta) > 1) cambiarTele(p.k);
    } else if (!manda() && ya - p.salto > 5000 && Math.abs(falta) > 0.8 && !(r.dura && horaTele(r) > r.dura - 4)) {
      // los demás lo alcanzan, y aprenden cuánto tarda en saltar
      if (p.salto && Math.abs(falta) < 5) p.demora = clamp(p.demora + falta, 0, 5);
      p.salto = ya;
      yt.seekTo(horaTele(r) + p.demora, true);
    }
  });
  if (cuentaTele > 5) {
    cuentaTele = 0;
    if (NET.on && NET.host) for (const p of reproductores) if (TELES.get(p.k)?.on) enviar(['construir-tele', p.k, ficha(TELES.get(p.k))]);
    if (guardaTele || [...TELES.values()].some(r => r.on)) guardarTeles();
  }
});
addEventListener('pagehide', guardarTeles);
// todas las que hay puestas: se vuelve a mirar solo cuando cambió algo
let listaTeles = [],
  listaV = -1;
function esTeles() {
  if (listaV !== version) {
    listaV = version;
    listaTeles = [...MUE.values()].filter(esTele);
  }
  return listaTeles;
}

// ---------- la imagen, adentro del mundo ----------
// el video va detrás del juego, y acá se le abre un agujero a la imagen justo donde está el vidrio
const TELE_V = gl.createVertexArray();
MOTOR.pase('', 951, v => {
  if (v.vi) return;
  for (const p of reproductores) {
    if (p === grande) continue;
    const m = MUE.get(p.k),
      no = () => p.el.style.visibility !== 'hidden' && (p.el.style.visibility = 'hidden');
    // el video se ve recién cuando arrancó de verdad: mientras tanto queda la pantalla como estaba
    if (!esTele(m) || !prendida(m) || (p.cartel.hidden && !p.arranco)) {
      no();
      continue;
    }
    const q = vidrioDe(m),
      x = q.x - WR.x,
      z = q.z - WR.z,
      { s, c, a, h } = q;
    if ((v.eye[0] - x) * s + (v.eye[2] - z) * c < 0) {
      no();
      continue;
    }
    const Q = [
        [x - a * c, q.y + h, z + a * s],
        [x + a * c, q.y + h, z - a * s],
        [x - a * c, q.y - h, z + a * s],
        [x + a * c, q.y - h, z - a * s],
      ],
      M = v.VP,
      W = TELE_PX,
      A = (TELE_PX * 9) / 16,
      // cada punto llevado a la ventana sin dividir: así, aunque una punta quede detrás de la cámara, se corta bien
      E = Q.map(q => {
        const X = M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12],
          Y = M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13],
          w = M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15],
          ax = (bw / cv.width) * innerWidth,
          ay = (bh / cv.height) * innerHeight,
          ox = (v.ox / cv.width) * innerWidth,
          oy = (v.oy / cv.height) * innerHeight;
        return [ax * 0.5 * X + (ax * 0.5 + ox) * w, -ay * 0.5 * Y + (innerHeight - ay * 0.5 - oy) * w, w];
      });
    if (E.every(q => q[2] < 0.05)) {
      no();
      continue;
    }
    const O = E[0],
      U = E[1].map((q, i) => (q - O[i]) / W),
      V = E[2].map((q, i) => (q - O[i]) / A),
      r = 1 / Math.max(...E.map(q => Math.abs(q[2])));
    p.el.style.transform = `matrix3d(${[U[0], U[1], 0, U[2], V[0], V[1], 0, V[2], 0, 0, 1 / r, 0, O[0], O[1], 0, O[2]].map(q => (q * r).toFixed(9))})`;
    p.el.style.visibility = 'visible';
    if (!ALFA) continue;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(v.ox, v.oy, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(CALADO.p);
    gl.uniformMatrix4fv(CALADO.u.uVP, false, v.VP);
    gl.uniform3fv(CALADO.u.uQ, [...Q[2], ...Q[3], ...Q[0], ...Q[1]]);
    gl.uniform1i(CALADO.u.uD, 6);
    gl.uniform2f(CALADO.u.uO, v.ox, v.oy);
    gl.bindVertexArray(TELE_V);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
});

// ---------- el control remoto: una app del teléfono ----------
// maneja la que se está mirando, o la más cercana
function teleCerca() {
  if (MIRA && esTele(MIRA.m)) return MIRA.m;
  const j = JUG[0],
    x = j.P.x + j.WR.x,
    y = j.P.y + (j.P.g || 0),
    z = j.P.z + j.WR.z;
  let r = null,
    d = 14;
  for (const m of esTeles()) {
    const w = enMundoM(m),
      e = Math.hypot(w.x - x, (w.y - y) * 2, w.z - z);
    if (e < d) [r, d] = [m, e];
  }
  return r;
}
MOTOR.panel('tele', {
  titulo: 'Tele',
  orden: 59,
  icono: ['...#...#...', '....#.#....', '###########', '#.........#', '#...#.....#', '#...###...#', '#...#.....#', '#.........#', '###########', '..#.....#..', '...........'],
  alAbrir: k => {
    teleK = typeof k === 'string' ? k : teleCerca()?.k || null;
    dichoTele = '';
  },
});
const secTele = MOTOR.seccion(
  'tele',
  10,
  `<p id="cotvt" role="status"></p>
<form id="cotvf"><input type="text" id="cotvi" inputmode="url" autocomplete="off" maxlength="300" placeholder="Pegá un link de YouTube" aria-label="Link de YouTube para la tele"><button class="b" type="submit">Ver</button></form>
<div class="cotvr" id="cotvb"><button class="b" type="button" data-t="ir" data-n="-10">−10 s</button><button class="b" type="button" data-t="sigue"></button><button class="b" type="button" data-t="ir" data-n="10">+10 s</button><button class="b" type="button" data-t="grande">Ver en grande</button><button class="b" type="button" data-t="sacar">Sacar</button></div>
<div class="cotvr" id="cotvp"><button class="b" type="button" data-t="luz"></button></div>
<label id="cotvl"><span></span><input type="range" min="0" max="100" step="5"></label>`,
  pintarTele,
);
function pintarTele() {
  const m = teleK && MUE.get(teleK),
    si = esTele(m),
    r = si && TELES.get(teleK),
    on = si && prendida(m);
  $('cotvt').textContent =
    dichoTele ||
    (!si
      ? 'Acercate a una tele, una compu o una pantalla. Se ponen desde Construir, en Muebles.'
      : m.def.nombre + ': ' + (!on ? 'apagada' : !r ? 'prendida, sin nada puesto' : r.fin ? 'terminó' : (r.titulo || 'cargando…') + (r.on ? '' : ' (en pausa)')));
  $('cotvf').hidden = $('cotvp').hidden = $('cotvl').hidden = !si;
  $('cotvb').hidden = !r || !on;
  $('cotvb').children[1].textContent = r && r.fin ? 'De nuevo' : r && r.on ? 'Pausar' : 'Seguir';
  $('cotvb').children[3].hidden = !reproductores.some(p => p.k === teleK && p.listo);
  $('cotvp').firstChild.textContent = on ? 'Apagar' : 'Prender';
  $('cotvl').firstChild.textContent = 'Volumen: ' + (volTele ? volTele + '%' : 'sin sonido');
  $('cotvl').lastChild.value = volTele;
}
$('cotvi').addEventListener('focus', e => e.target.select());
$('cotvf').addEventListener('submit', e => {
  e.preventDefault();
  if (document.activeElement) document.activeElement.blur();
  const q = leerLink($('cotvi').value);
  if (!q || !q.v) return decirTele(q ? 'Eso es una lista: pegá el link de un video.' : 'Eso no es un link de YouTube.');
  $('cotvi').value = '';
  if (teleK) verEnTele(teleK, q.v);
});
secTele.addEventListener('click', e => {
  const b = e.target.closest('button[data-t]');
  if (!b || !teleK) return;
  b.blur();
  if (b.dataset.t !== 'grande') return mandarTele(teleK, b.dataset.t, +b.dataset.n || 0);
  const p = reproductores.find(p => p.k === teleK);
  if (!p) return;
  if (MOTOR.menu) MOTOR.menu(true);
  teleGrande(p);
});
$('cotvl').lastChild.addEventListener('input', e => {
  volTele = +e.target.value;
  poner('construir-vol', volTele);
  pintarTele();
});
$('cotvl').lastChild.addEventListener('change', e => e.target.blur());
cargarTeles();
