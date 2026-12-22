// VOZ: chat de voz por cercanía. El audio va directo de un aparato al otro (WebRTC), sin pasar por ningún servidor.
// El que prende el micrófono llama a todos los de la partida; el que escucha atiende sin mandar nada.
// Se oye entero hasta VCERCA metros, se va apagando y desde VLEJOS ya no se oye.
MOTOR.pieza('voz', ['red']);

const VCERCA = 3,
  VLEJOS = 30,
  VOZ = { mic: null, pide: false, oir: true, ctx: null, sal: new Map(), ent: new Map() };
const miPid = () => NET.peer && NET.peer.id;

// ---------- cada uno avisa cuál es su dirección para que lo puedan llamar ----------
MOTOR.mensaje(
  'p',
  (m, de) => {
    const j = entra(de);
    if (!j || typeof m[1] !== 'string' || m[1].length >= 100 || j.pid === m[1]) return;
    j.pid = m[1];
    llamar(j);
  },
  // el que creó la partida pone la dirección verdadera, así nadie se hace pasar por otro
  { revisar: (m, de) => ['p', NET.cs.get(de).peer] },
);
MOTOR.cuando('conectado', () => enviar(['p', miPid()]));
MOTOR.cuando('bienvenida', (mandarle, id) => {
  mandarle(['p', miPid()]);
  for (const j of JUG) if (j.red && j.id !== id && j.pid) mandarle(['@', j.id, ['p', j.pid]]);
});

// ---------- hablar ----------
function llamar(j) {
  if (!VOZ.mic || !NET.peer || !j.pid) return;
  const v = VOZ.sal.get(j.id);
  if (v) v.close();
  VOZ.sal.set(j.id, NET.peer.call(j.pid, VOZ.mic));
}
function apagarMic() {
  if (VOZ.mic) for (const t of VOZ.mic.getTracks()) t.stop();
  VOZ.mic = null;
  for (const c of VOZ.sal.values()) if (c) c.close();
  VOZ.sal.clear();
  pintarVoz();
}
// algunos teléfonos no pueden abrir el micrófono con los filtros de eco y ruido:
// si falla así se prueba de maneras más simples, y al final con cada micrófono que haya
const FILTROS = v => ({ echoCancellation: v, noiseSuppression: v, autoGainControl: v });
async function abrirMic() {
  const M = navigator.mediaDevices;
  if (!M || !M.getUserMedia) throw Object.assign(new Error(), { name: 'SinAcceso' });
  const formas = [FILTROS(true), true, FILTROS(false)];
  let falla = null;
  for (let i = 0; i < formas.length; i++) {
    try {
      return await M.getUserMedia({ audio: formas[i] });
    } catch (e) {
      // sin permiso, insistir no sirve
      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') throw e;
      falla = e;
    }
    if (i === 2) {
      const hay = await M.enumerateDevices().catch(() => []);
      for (const d of hay)
        if (d.kind === 'audioinput' && d.deviceId) formas.push({ deviceId: { exact: d.deviceId }, ...FILTROS(false) });
    }
    await new Promise(r => setTimeout(r, 250));
  }
  throw falla;
}
// cada falla tiene su arreglo: se dice cuál es en vez de culpar siempre al permiso
async function porQueNoHayMic(e) {
  const n = e && e.name,
    pol = document.permissionsPolicy || document.featurePolicy;
  if (/; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent) && n !== 'NotReadableError')
    return 'Esta app no presta el micrófono: abrí el link en Chrome.';
  if (self !== top && pol && !pol.allowsFeature('microphone'))
    return 'Acá adentro el micrófono está bloqueado: abrí el juego en su propia pestaña.';
  if (n === 'SinAcceso')
    return isSecureContext
      ? 'Este navegador no sabe usar el micrófono: probá con Chrome.'
      : 'Abierto así, el navegador no presta el micrófono: entrá desde la página web (https).';
  if (n === 'NotFoundError') return 'No encuentro ningún micrófono en este aparato.';
  if (n === 'NotAllowedError' || n === 'SecurityError') {
    if (/system/i.test(e.message))
      return 'Falta el permiso del teléfono: Ajustes, Aplicaciones, tu navegador, Permisos, Micrófono.';
    if (/dismiss/i.test(e.message)) return 'Se cerró el pedido de permiso: tocá el micrófono otra vez y elegí Permitir.';
    let da = '';
    try {
      da = (await navigator.permissions.query({ name: 'microphone' })).state;
    } catch (_) {}
    return da === 'granted'
      ? 'La página tiene permiso, pero el navegador no: Ajustes del teléfono, Aplicaciones, tu navegador, Permisos, Micrófono.'
      : 'El micrófono está bloqueado para esta página: tocá el icono al lado de la dirección, Permisos, Micrófono.';
  }
  if (n === 'NotReadableError' || n === 'AbortError')
    return 'El micrófono está ocupado: cerrá llamadas, grabadoras u otras pestañas que lo usen y probá otra vez.';
  return 'No pude prender el micrófono.';
}
async function voz() {
  if (!NET.on || VOZ.pide) return;
  if (VOZ.ctx) VOZ.ctx.resume();
  if (VOZ.mic) {
    apagarMic();
    aviso('Micrófono apagado');
    return;
  }
  VOZ.pide = true;
  const p = NET.peer;
  let m = null;
  try {
    m = await abrirMic();
  } catch (e) {
    const t = await porQueNoHayMic(e);
    aviso(t, 8000);
    estado(t + ' [' + ((e && e.name) || 'error') + ']');
  }
  VOZ.pide = false;
  if (!m) return;
  if (NET.peer !== p || !NET.on) {
    for (const t of m.getTracks()) t.stop();
    return;
  }
  VOZ.mic = m;
  estado('');
  pintarVoz();
  aviso('Micrófono prendido: te escuchan todos en la sala');
  for (const j of JUG) if (j.red) llamar(j);
}

// ---------- escuchar ----------
function atenderLlamada(c, veces = 0) {
  const j = JUG.find(x => x.red && x.pid === c.peer);
  if (!j) {
    if (veces < 20 && NET.peer) setTimeout(() => atenderLlamada(c, veces + 1), 250);
    else c.close();
    return;
  }
  c.on('stream', st => {
    const e = VOZ.ent.get(j.id);
    if (porId(j.id) === j && !(e && e.a.srcObject === st)) ponerVoz(j.id, st);
  });
  c.answer();
}
MOTOR.cuando('conexion', p => p.on('call', c => atenderLlamada(c)));
// los navegadores no dejan sonar nada hasta que se toca la pantalla o una tecla
function sonar(a) {
  const va = () => {
    a.play().catch(() => {});
    if (VOZ.ctx) VOZ.ctx.resume();
    removeEventListener('pointerdown', va, true);
    removeEventListener('keydown', va, true);
  };
  a.play().catch(() => {});
  addEventListener('pointerdown', va, true);
  addEventListener('keydown', va, true);
}
// en iPhone el volumen de un <audio> no se puede tocar: ahí pasa por WebAudio
function ponerVoz(id, st) {
  callarEntrada(id);
  const a = new Audio(),
    e = { a, g: null, src: null };
  a.srcObject = st;
  a.volume = 0.5;
  if (a.volume !== 0.5) {
    const C = (VOZ.ctx ||= new (window.AudioContext || window.webkitAudioContext)());
    a.muted = true;
    e.src = C.createMediaStreamSource(st);
    e.g = C.createGain();
    e.src.connect(e.g).connect(C.destination);
  }
  VOZ.ent.set(id, e);
  volumenes();
  sonar(a);
}
function volumenes() {
  const yo = JUG[0];
  for (const [id, e] of VOZ.ent) {
    const j = porId(id);
    let v = 0;
    if (j && VOZ.oir && !j.mudo) {
      const d = Math.hypot(j.P.x + j.WR.x - yo.P.x - yo.WR.x, j.P.z + j.WR.z - yo.P.z - yo.WR.z),
        k = clamp((VLEJOS - d) / (VLEJOS - VCERCA), 0, 1);
      v = k * k;
    }
    if (e.g) e.g.gain.value = v;
    else {
      e.a.volume = v;
      e.a.muted = !v;
    }
  }
}
MOTOR.cuando('cuadro', volumenes);
function callarEntrada(id) {
  const e = VOZ.ent.get(id);
  if (!e) return;
  e.a.pause();
  e.a.srcObject = null;
  if (e.src) {
    e.src.disconnect();
    e.g.disconnect();
  }
  VOZ.ent.delete(id);
}

// ---------- cuando alguien se va, o se corta todo ----------
MOTOR.cuando('saleJugador', j => {
  const c = VOZ.sal.get(j.id);
  if (c) c.close();
  VOZ.sal.delete(j.id);
  callarEntrada(j.id);
});
// sin nadie del otro lado el micrófono se apaga: no puede quedar prendido con el botón escondido
MOTOR.cuando('red', () => {
  if (!NET.on) {
    if (VOZ.mic) apagarMic();
    for (const id of [...VOZ.ent.keys()]) callarEntrada(id);
  }
  pintarVoz();
});

// ---------- botones ----------
MOTOR.estilo(`#bt #bmi[hidden]{display:none}#bmi{bottom:calc(26px + 96px*var(--tam,1) + env(safe-area-inset-bottom));right:calc(6px + env(safe-area-inset-right))}body.zurdo #bmi{right:auto;left:calc(6px + env(safe-area-inset-left))}body.ajustando #bmi{visibility:hidden}
#pj .mu{margin-left:8px;padding:2px 8px;font-size:12px}body.tactil #pj span{flex-basis:100%;display:flex;align-items:center;justify-content:space-between}body.tactil #pj .mu{min-height:44px;min-width:120px;font-size:14px}`);
MOTOR.tecla('KeyM', voz);
MOTOR.ayuda(115, 'M micrófono');
const secVoz = MOTOR.seccion(
  'p2',
  25,
  '<button class="b" type="button" hidden></button><button class="b" type="button" hidden></button>',
);
const [bMic, bOir] = secVoz.children;
bMic.id = 'pv';
bOir.id = 'po2';
bMic.addEventListener('click', () => {
  bMic.blur();
  voz();
});
bOir.addEventListener('click', () => {
  bOir.blur();
  VOZ.oir = !VOZ.oir;
  if (VOZ.ctx) VOZ.ctx.resume();
  pintarVoz();
  volumenes();
});
// en el celular, además, un icono: con el micrófono apagado sale tachado
const ICO_MIC = {
  si: [
    '....###....',
    '...#####...',
    '...#####...',
    '...#####...',
    '.#.#####.#.',
    '.#..###..#.',
    '..#.....#..',
    '...#####...',
    '.....#.....',
    '.....#.....',
    '...#####...',
  ],
  no: [
    '#...###....',
    '.#.#####...',
    '..#####....',
    '...#####...',
    '.#.###.##..',
    '.#..###..#.',
    '..#...#.#..',
    '...#####...',
    '.....#...#.',
    '.....#....#',
    '...#####...',
  ],
};
const bMicCelu = MOTOR.tiene('tactil') ? botonTactil('bmi', ICO_MIC.no, 'Prender el micrófono', () => voz()) : null;
function pintarVoz() {
  const on = !!VOZ.mic;
  bMic.hidden = bOir.hidden = !NET.on;
  bMic.textContent = on ? 'Apagar mi micrófono (M)' : 'Prender mi micrófono (M)';
  bMic.setAttribute('aria-pressed', String(on));
  bOir.textContent = VOZ.oir ? 'Dejar de escuchar' : 'Volver a escuchar';
  bOir.setAttribute('aria-pressed', String(VOZ.oir));
  if (!bMicCelu) return;
  bMicCelu.hidden = !NET.on;
  bMicCelu.setAttribute('aria-pressed', String(on));
  bMicCelu.setAttribute('aria-label', on ? 'Apagar el micrófono' : 'Prender el micrófono');
  bMicCelu.innerHTML = dibujarIcono(on ? ICO_MIC.si : ICO_MIC.no);
}
pintarVoz();
// al lado de cada nombre de la lista: silenciar solo a esa persona
MOTOR.cuando('ficha', (ficha, j) => {
  if (!j.red) return;
  const m = document.createElement('button');
  m.type = 'button';
  m.className = 'b mu';
  m.textContent = j.mudo ? 'Activar voz' : 'Silenciar';
  m.setAttribute('aria-pressed', String(!!j.mudo));
  m.setAttribute('aria-label', (j.mudo ? 'Volver a escuchar a ' : 'Silenciar a ') + quien(j));
  m.onclick = () => {
    j.mudo = !j.mudo;
    volumenes();
    MOTOR.pintar('p2');
  };
  ficha.append(' ', m);
});
