// MÚSICA: la app donde se pega un link de YouTube y suena mientras jugás.
// En una partida la pone el que la creó: a los demás les suena lo mismo, en el mismo punto. El volumen es de cada uno.
// El video se ve adentro de la app; con el celular guardado, o en otra app, queda solo el sonido.
MOTOR.pieza('musica', ['interfaz', 'jugadores']);

const MUS = {
  cual: null, // lo que hay puesto: { v: video, l: lista, i: cuál de la lista }
  pausa: false,
  jefe: null, // en lo de otro: lo que mandó el que creó la partida { v, t, on, vivo, en }
  yt: null, // el reproductor
  listo: false,
  trabado: false, // el navegador no lo deja sonar hasta que se toque
  dicho: '', // el último título avisado
  salto: 0, // cuándo fue el último salto para alcanzar al que creó la partida
  saltos: 0,
  demora: 0,
  cambio: 0,
  aviso: 0,
  vol: clamp(+(leer('musica-vol') ?? 50) || 0, 0, 100),
};
const LADO = 200, // lo mínimo que pide YouTube para su reproductor
  ID_YT = /^[\w-]{11}$/,
  musicaMia = () => !NET.on || NET.host, // solo, o el que creó la partida
  hayMusica = () => !!(musicaMia() ? MUS.cual : MUS.jefe),
  suenaMus = () => hayMusica() && (musicaMia() ? !MUS.pausa : MUS.jefe.on);

// ---------- entender el link ----------
function leerLink(t) {
  t = t.trim();
  if (ID_YT.test(t)) return { v: t, l: null, i: 0 };
  let u;
  try {
    u = new URL(/^https?:/i.test(t) ? t : 'https://' + t);
  } catch (_) {
    return null;
  }
  const casa = u.hostname.replace(/^(www|m|music)\./, ''),
    q = u.searchParams,
    tramo = u.pathname.split('/').filter(Boolean);
  let v = null;
  if (casa === 'youtu.be') v = tramo[0];
  else if (casa === 'youtube.com' || casa === 'youtube-nocookie.com')
    v = q.get('v') || (/^(shorts|live|embed|v)$/.test(tramo[0]) ? tramo[1] : null);
  else return null;
  if (!v || !ID_YT.test(v)) v = null;
  // las listas "mix" (RD...) las arma YouTube para cada persona y no se pueden compartir
  let l = q.get('list');
  if (!l || !/^(PL|OLAK5uy|UU|FL)[\w-]{8,60}$/.test(l)) l = null;
  return v || l ? { v, l, i: l ? clamp((parseInt(q.get('index')) || 1) - 1, 0, 199) : 0 } : null;
}

// ---------- el reproductor ----------
MOTOR.estilo(`#mv{position:absolute;z-index:0;left:0;top:0;width:${LADO}px;height:${LADO}px;background:#000;visibility:visible;opacity:0;pointer-events:none}#mv.ve{opacity:1;pointer-events:auto}body>#mv{position:fixed;z-index:4}#mv iframe{display:block;width:100%;height:100%;border:0}
#mf{display:flex;gap:8px}#mf input{flex:1;min-width:0;box-sizing:border-box;padding:9px 10px;border:0;border-radius:6px;background:#ffffff1f;color:#fff;font:500 14px system-ui,sans-serif}#mb{display:flex;flex-wrap:wrap;gap:8px}#mb .b{flex:1}
#ml{display:flex;flex-direction:column;gap:6px}#ml input{width:100%;margin:0;height:28px;touch-action:none;accent-color:#ffc56b}#tel #ml input{appearance:none;-webkit-appearance:none;background:linear-gradient(var(--hondo),var(--hondo)) center/100% 10px no-repeat}
#mn{overflow-wrap:anywhere}#mh{flex:none;height:${LADO}px;background:#000}
#tel.ancho #mus.con{display:grid;grid-template-columns:minmax(${LADO}px,min(50%,356px)) minmax(0,1fr);align-content:start;align-items:start;gap:12px 20px}#tel.ancho #mus.con header{grid-column:1/-1}#tel.ancho #mus.con .sec{display:contents}#tel.ancho #mus.con #mh{grid-column:1;grid-row:2/span 7}#tel.ancho #mus.con .sec>:not(#mh){grid-column:2}`);

let trayendo = null;
const traerYT = () =>
  (trayendo ||= new Promise((ok, no) => {
    if (window.YT && YT.Player) return ok();
    window.onYouTubeIframeAPIReady = () => ok();
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => {
      trayendo = null;
      no(new Error('No pude llegar a YouTube: revisá internet.'));
    };
    document.head.appendChild(s);
  }));
// hay lugares donde YouTube no anda nunca: mejor decirlo de entrada
const sinYT = () =>
  window.claude || /claude/i.test(location.hostname)
    ? 'Acá en Claude no se puede cargar YouTube: la música anda en tu página web.'
    : !/^https?:$/.test(location.protocol)
      ? 'Abierto como archivo, YouTube no deja reproducir: la música anda en tu página web.'
      : '';
const ERRORES = {
  2: 'Ese link no es de un video.',
  5: 'Este navegador no pudo reproducir ese video.',
  100: 'Ese video no existe más, o es privado.',
  101: 'Quien subió ese video no deja usarlo fuera de YouTube: probá con otro.',
  150: 'Quien subió ese video no deja usarlo fuera de YouTube: probá con otro.',
  153: 'YouTube no reconoce desde dónde se abre: entrá al juego desde tu página web.',
};
const quejaMus = t => {
  estadoMus(t);
  aviso(t, 6000);
};
function sacarYT() {
  try {
    MUS.yt && MUS.yt.destroy();
  } catch (_) {}
  const m = $('mv');
  if (m) m.remove();
  Object.assign(MUS, { yt: null, listo: false, trabado: false, dicho: '', salto: 0 });
}
// arma el reproductor, o le cambia lo que tiene puesto
async function ponerYT(que, seg = 0) {
  const no = sinYT();
  if (no) return quejaMus(no);
  MUS.cambio = performance.now();
  if (MUS.listo) return cargarYT(que, seg);
  sacarYT();
  const turno = (MUS.turno = {});
  try {
    await traerYT();
  } catch (e) {
    if (MUS.turno === turno) quejaMus(e.message);
    return;
  }
  if (MUS.turno !== turno) return;
  // adentro del celular, así acompaña a la pantalla del aparato. No se lo puede mudar después: se recargaría
  ($('ta') || document.body).append(MOTOR.html('<div id="mv"><div id="my"></div></div>'));
  lugarMus();
  const vars = { autoplay: 1, playsinline: 1, rel: 0, fs: 0, disablekb: 1, origin: location.origin };
  if (que.l) Object.assign(vars, { listType: 'playlist', list: que.l });
  const yt = (MUS.yt = new YT.Player('my', {
    width: LADO,
    height: LADO,
    videoId: que.l ? undefined : que.v,
    playerVars: Object.assign(vars, seg > 1 ? { start: Math.floor(seg) } : {}),
    events: {
      onReady: () => {
        if (MUS.yt !== yt) return;
        MUS.listo = true;
        MUS.cambio = performance.now();
        yt.setVolume(MUS.vol);
        if (que.l) {
          yt.setLoop(true);
          if (que.i) yt.playVideoAt(que.i);
        }
        if (suenaMus()) yt.playVideo();
        else yt.pauseVideo();
        const f = yt.getIframe && yt.getIframe();
        if (f) f.title = 'Música del juego, en YouTube';
      },
      onStateChange: e => MUS.yt === yt && cambioYT(e.data),
      onError: e => MUS.yt === yt && errorYT(e.data),
      onAutoplayBlocked: () => MUS.yt === yt && trabar(),
    },
  }));
}
function cargarYT(que, seg) {
  const y = MUS.yt;
  MUS.dicho = '';
  if (que.l) {
    y.loadPlaylist({ listType: 'playlist', list: que.l, index: que.i });
    y.setLoop(true);
  } else y.loadVideoById({ videoId: que.v, startSeconds: seg });
}
const datosYT = () => (MUS.listo && MUS.yt.getVideoData && MUS.yt.getVideoData()) || {};
function cambioYT(e) {
  if (e === 1) {
    MUS.trabado = false;
    if (!suenaMus()) return MUS.yt.pauseVideo();
    MUS.pausa = false;
    // recién ahora se sabe cómo se llama
    const t = datosYT().title;
    if (t && t !== MUS.dicho) {
      MUS.dicho = t;
      aviso('♪ ' + t, 4500);
    }
    estadoMus('');
  } else if (e === 2) {
    // pausado desde el mismo reproductor
    if (musicaMia() && MUS.cual && performance.now() - MUS.cambio > 1500) MUS.pausa = true;
  } else if (e === 0 && musicaMia() && MUS.cual && !MUS.cual.l) {
    MUS.yt.seekTo(0, true);
    MUS.yt.playVideo();
  }
  contarMus();
  MOTOR.pintar('mus');
}
function errorYT(n) {
  // en una lista, el que no se puede se saltea
  if (musicaMia() && MUS.cual && MUS.cual.l && n !== 153 && MUS.yt.getPlaylist) {
    const l = MUS.yt.getPlaylist() || [];
    if (l.length > 1 && (MUS.fallas = (MUS.fallas || 0) + 1) < Math.min(l.length, 8)) return MUS.yt.nextVideo();
  }
  quejaMus(ERRORES[n] || 'YouTube no pudo con ese video (' + n + ').');
}
// los navegadores no dejan sonar nada hasta que se toca la pantalla: se prueba otra vez con el primer toque
function trabar() {
  if (MUS.trabado || !suenaMus()) return;
  MUS.trabado = true;
  aviso('Tocá la pantalla para que suene la música', 5000);
  estadoMus('Si no suena, tocá el video.');
}
for (const ev of ['pointerup', 'keydown'])
  addEventListener(
    ev,
    () => {
      if (MUS.trabado && MUS.listo && suenaMus()) MUS.yt.playVideo();
    },
    true,
  );
// si se toca el video, el teclado se queda adentro de YouTube: se lo devuelve al juego
addEventListener('blur', () =>
  setTimeout(() => {
    const a = document.activeElement,
      m = $('mv');
    if (a && m && m.contains(a)) {
      a.blur();
      window.focus();
    }
  }, 60),
);

// ---------- ponerla, pausarla, sacarla ----------
function ponerMusica(t) {
  const q = leerLink(t);
  if (!q) return estadoMus('Eso no es un link de YouTube.');
  poner('musica', t.trim().slice(0, 300));
  const no = sinYT();
  if (no) return quejaMus(no);
  Object.assign(MUS, { cual: q, pausa: false, fallas: 0 });
  estadoMus('Cargando…');
  ponerYT(q);
  MOTOR.pintar('mus');
}
function pausarMusica() {
  MUS.pausa = !MUS.pausa;
  MUS.cambio = performance.now();
  if (MUS.listo) MUS.pausa ? MUS.yt.pauseVideo() : MUS.yt.playVideo();
  contarMus();
  MOTOR.pintar('mus');
}
function quitarMusica() {
  MUS.cual = MUS.jefe = MUS.turno = null;
  sacarYT();
  contarMus();
  estadoMus('');
  MOTOR.pintar('mus');
}

// ---------- la misma música para todos ----------
// el que creó la partida cuenta qué video es, por qué segundo va y si está sonando
function musicaAhora() {
  if (!MUS.cual) return ['mu', null];
  const d = datosYT(),
    v = ID_YT.test(d.video_id || '') ? d.video_id : MUS.cual.v;
  if (!v) return null;
  const t = MUS.listo && MUS.yt.getCurrentTime ? MUS.yt.getCurrentTime() || 0 : 0;
  return ['mu', v, Math.round(t * 10) / 10, MUS.pausa ? 0 : 1, d.isLive ? 1 : 0];
}
function contarMus() {
  if (!NET.on || !NET.host) return;
  const m = musicaAhora();
  if (m) enviar(m);
  MUS.aviso = 0;
}
MOTOR.mensaje(
  'mu',
  (m, de) => {
    if (NET.host || de !== 0) return;
    if (m[1] === null) {
      if (MUS.jefe) quitarMusica();
      return;
    }
    if (!ID_YT.test(m[1]) || !Number.isFinite(m[2]) || m[2] < 0) return;
    const a = MUS.jefe,
      j = (MUS.jefe = { v: m[1], t: m[2], on: !!m[3], vivo: !!m[4], en: performance.now() });
    if (!a || a.v !== j.v) {
      MUS.saltos = 0;
      estadoMus('Cargando…');
      ponerYT({ v: j.v }, j.vivo ? 0 : j.t);
    } else if (a.on !== j.on && MUS.listo) j.on ? MUS.yt.playVideo() : MUS.yt.pauseVideo();
    else if (j.on && MUS.listo && MUS.yt.getPlayerState() === 0 && j.t + 3 < MUS.yt.getDuration()) {
      // a mí ya me había terminado, y el que creó la partida la empezó de nuevo
      MUS.yt.seekTo(j.t + MUS.demora, true);
      MUS.yt.playVideo();
    }
    MOTOR.pintar('mus');
  },
  { permiso: () => false },
);
MOTOR.cuando('bienvenida', mandarle => {
  const m = musicaAhora();
  if (m && m[1]) mandarle(m);
});
// al entrar a lo de otro se saca la mía, y al irse, la de él
MOTOR.cuando('red', () => {
  if (musicaMia() ? MUS.jefe : MUS.cual) quitarMusica();
  MOTOR.pintar('mus');
});
// si me corrí del punto por donde va el que creó la partida (una propaganda, internet lento), lo alcanzo.
// Cada aparato demora distinto en saltar: con lo que faltó la vez anterior, la próxima apunta más adelante.
// Después de varios intentos se conforma con estar cerca, así la música no se corta a cada rato
function alcanzar() {
  const j = MUS.jefe;
  if (!j || !j.on || j.vivo || !MUS.listo || MUS.yt.getPlayerState() !== 1) return;
  const ya = performance.now(),
    va = j.t + (ya - j.en) / 1000,
    falta = va - MUS.yt.getCurrentTime(),
    dura = MUS.yt.getDuration();
  if (ya - MUS.salto < 5000 || Math.abs(falta) < (MUS.saltos < 5 ? 0.35 : 2.5)) return;
  if (dura && va > dura - 5) return;
  if (MUS.saltos && Math.abs(falta) < 5) MUS.demora = clamp(MUS.demora + falta, 0, 5);
  MUS.salto = ya;
  MUS.saltos++;
  MUS.yt.seekTo(va + MUS.demora, true);
}
let cadaMus = 0;
MOTOR.cuando('cuadro', dt => {
  if (!MUS.yt) return;
  lugarMus();
  if ((cadaMus += dt) < 1) return;
  MUS.aviso += cadaMus;
  cadaMus = 0;
  if (MUS.listo && suenaMus()) {
    const s = MUS.yt.getPlayerState();
    if ((s === -1 || s === 5) && performance.now() - MUS.cambio > 5000) trabar();
    if (musicaMia() && MUS.aviso > 6 && s === 1) contarMus();
  }
  alcanzar();
});

// ---------- dónde se ve: solo en la app ----------
function lugarMus() {
  const m = $('mv');
  if (!m) return;
  const { el, abierto } = PANELES.mus,
    h = $('mh'),
    // mientras el celular 3D baja, se sigue viendo
    baja = !abierto && el.classList.contains('ult') && !MOBILE && $('tel').style.visibility === 'visible';
  m.classList.toggle('ve', abierto || baja);
  if (!abierto || !h.offsetWidth) return;
  const fuera = m.parentNode === document.body,
    r = h.getBoundingClientRect();
  m.style.left = (fuera ? r.left : h.offsetLeft) + 'px';
  m.style.top = (fuera ? r.top : h.offsetTop - el.scrollTop) + 'px';
  m.style.width = h.offsetWidth + 'px';
}

// ---------- la app ----------
MOTOR.panel('mus', {
  titulo: 'Música',
  orden: 60,
  icono: [
    '...########',
    '...########',
    '...##....##',
    '...##....##',
    '...##....##',
    '...##....##',
    '...##....##',
    '.####..####',
    '#####.#####',
    '#####.#####',
    '.###...###.',
  ],
  alAbrir: () => setTimeout(lugarMus),
});
const secMus = MOTOR.seccion(
  'mus',
  10,
  `<div id="mh" hidden></div><p id="mn" role="status" hidden></p>
<form id="mf"><input type="text" id="mi" inputmode="url" autocomplete="off" maxlength="300" placeholder="Pegá un link de YouTube" aria-label="Link de YouTube"><button class="b" type="submit">Poner</button></form>
<div id="mb"><button class="b" type="button" id="mp"></button><button class="b" type="button" id="ms">Siguiente</button><button class="b" type="button" id="mq">Sacar</button></div>
<label id="ml"><span></span><input type="range" min="0" max="100" step="5"></label><p id="mt"></p>`,
  pintarMusica,
);
let textoMus = '';
function estadoMus(t) {
  textoMus = t;
  MOTOR.pintar('mus');
}
const volMus = $('ml').lastChild;
function pintarMusica() {
  const mia = musicaMia(),
    hay = hayMusica(),
    t = textoMus || (hay && MUS.dicho ? '♪ ' + MUS.dicho : '');
  PANELES.mus.el.classList.toggle('con', !!MUS.yt);
  $('mh').hidden = !MUS.yt;
  $('mn').textContent = t;
  $('mn').hidden = !t;
  $('mf').hidden = !mia;
  $('mb').hidden = !(mia && MUS.cual);
  $('mp').textContent = MUS.pausa ? 'Seguir' : 'Pausar';
  $('ms').hidden = !(MUS.cual && MUS.cual.l);
  $('ml').firstChild.textContent = 'Volumen: ' + (MUS.vol ? MUS.vol + '%' : 'sin sonido');
  volMus.value = MUS.vol;
  $('mt').textContent = !mia
    ? hay
      ? 'La música la pone quien creó la partida. El volumen es solo tuyo.'
      : 'La música la pone quien creó la partida. Todavía no puso nada.'
    : NET.on
      ? 'Suena para todos los que están en la partida.'
      : 'Sirve un video, un vivo o una lista. Al terminar, vuelve a empezar.';
}
$('mi').value = leer('musica') || '';
$('mi').addEventListener('focus', e => e.target.select());
$('mf').addEventListener('submit', e => {
  e.preventDefault();
  $('mi').blur();
  if (document.activeElement) document.activeElement.blur();
  ponerMusica($('mi').value);
});
for (const [id, f] of [
  ['mp', pausarMusica],
  ['mq', quitarMusica],
  ['ms', () => MUS.listo && MUS.yt.nextVideo()],
])
  $(id).addEventListener('click', e => {
    e.currentTarget.blur();
    f();
  });
volMus.addEventListener('input', () => {
  MUS.vol = +volMus.value;
  poner('musica-vol', MUS.vol);
  if (MUS.listo) MUS.yt.setVolume(MUS.vol);
  pintarMusica();
});
volMus.addEventListener('change', () => volMus.blur());
