// SONIDO: hacer sonar un archivo, acá o en un lugar del mundo (más lejos, más bajito, y de qué lado viene).
// const s = MOTOR.sonido('data:audio/mpeg;base64,...', { volumen, repetir, velocidad, x, z, alcance }); s.volumen = .5; s.parar()
MOTOR.pieza('sonido', ['jugadores']);

let AUD = null;
const SONES = [],
  GRABADOS = new Map();
// el parlante de todos. Los navegadores no dejan sonar nada hasta que se toca la pantalla o una tecla
MOTOR.audio = () => {
  if (!AUD) {
    AUD = new (window.AudioContext || window.webkitAudioContext)();
    const abrir = () => AUD.state === 'suspended' && AUD.resume();
    for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, abrir, true);
  }
  if (AUD.state === 'suspended') AUD.resume();
  return AUD;
};
const grabado = src => {
  if (!GRABADOS.has(src))
    GRABADOS.set(
      src,
      fetch(src)
        .then(r => r.arrayBuffer())
        .then(b => new Promise((ok, no) => MOTOR.audio().decodeAudioData(b, ok, no))),
    );
  return GRABADOS.get(src);
};
MOTOR.sonido = (src, o = {}) => {
  const C = MOTOR.audio(),
    s = Object.assign({ volumen: 1, repetir: false, velocidad: 1, x: null, z: null, alcance: 30, termino: false }, o),
    g = C.createGain(),
    lado = C.createStereoPanner ? C.createStereoPanner() : null;
  let f = null;
  g.gain.value = 0;
  lado ? g.connect(lado).connect(C.destination) : g.connect(C.destination);
  s.parar = () => {
    if (s.termino) return;
    s.termino = true;
    try {
      if (f) f.stop();
    } catch (_) {}
    const i = SONES.indexOf(s);
    if (i >= 0) SONES.splice(i, 1);
    g.disconnect();
    if (s.alTerminar) s.alTerminar();
  };
  s.poner = ya => {
    const j = JUG[0];
    let v = s.volumen,
      p = 0;
    if (s.x !== null) {
      const dx = s.x - j.P.x - j.WR.x,
        dz = s.z - j.P.z - j.WR.z,
        d = Math.hypot(dx, dz);
      v *= clamp(1 - d / s.alcance, 0, 1) ** 2;
      p = d > 0.5 ? clamp(((dx * Math.cos(j.P.yaw) + dz * Math.sin(j.P.yaw)) / d) * Math.min(1, d / 4), -1, 1) * 0.8 : 0;
    }
    g.gain.setTargetAtTime(v, C.currentTime, ya ? 0.001 : 0.05);
    if (lado) lado.pan.setTargetAtTime(p, C.currentTime, ya ? 0.001 : 0.05);
  };
  grabado(src).then(
    b => {
      if (s.termino) return;
      f = C.createBufferSource();
      f.buffer = b;
      f.loop = s.repetir;
      f.playbackRate.value = s.velocidad;
      f.connect(g);
      f.onended = s.parar;
      s.poner(true);
      f.start();
    },
    e => {
      console.error('No pude abrir un sonido', e);
      s.parar();
    },
  );
  SONES.push(s);
  return s;
};
MOTOR.cuando('cuadro', () => {
  for (const s of SONES) s.poner();
});
