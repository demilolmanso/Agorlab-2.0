// RUIDOS: los sonidos grabados del juego. Son grabaciones de verdad, no cuentas (29/12/2026, pedido por él: los de antes sonaban "a juguete").
// Están en lands/sonidos/: banco.bin tiene todos los golpes en mp3, uno atrás del otro, y bucles/ los que se repiten. Se rehacen con sonidos/fuente/armar.py.
// MOTOR.ruido('hacha', 0.8, { x, y, z, alcance: 40, ritmo: 1, lp: 2000, cuando: 0.2 }): sin x, z suena en la cabeza de uno. Cada vez sale otra toma.
// const b = MOTOR.bucle('fuego'); b.poner(volumen, { x, z, alcance, ritmo, lp }): se llama seguido. Se baja y se prende solo cuando hace falta, y se apaga solo.
// Da también MOTOR.sono(): cuándo sonó lo último (performance.now()). Y MOTOR.adentro = { k: 0 a 1, que: 'casa' | 'auto' | '' }, que lo pone Progresión: tapa lo de afuera.
MOTOR.pieza('ruidos', ['sonido']);
MOTOR.ajuste({ id: 'ruiVol', orden: 94, texto: 'Volumen de los sonidos', tipo: 'rango', min: 0, max: 1, paso: 0.05, original: 0.7, mostrar: v => Math.round(v * 100) + '%' });
MOTOR.ajuste({ id: 'ambVol', orden: 95, texto: 'Sonido de la naturaleza', tipo: 'rango', min: 0, max: 1, paso: 0.05, original: 0.7, mostrar: v => Math.round(v * 100) + '%' });
MOTOR.adentro = { k: 0, que: '' };
{
  const DIR = 'sonidos/',
    MUDO = 0.024,
    HZ = MOBILE ? 22050 : 44100; // en el teléfono los que se repiten van a la mitad: ocupan la mitad de memoria
  let ind = null,
    todo = null,
    pide = null,
    ULT = -1e9,
    BUS = null;
  const TOMAS = new Map(), // nombre -> [{ b: sonido abierto } o null por toma]
    BUCLES = new Map();
  const abrir = (datos, hz) => new Promise((ok, no) => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, hz).decodeAudioData(datos, ok, no));
  // el índice primero y las grabaciones después, sin frenar la carga del juego
  const traer = () =>
    (pide ||= (async () => {
      const r = await fetch(DIR + 'banco.json?v=' + (JUEGO.sonidos || 1));
      ind = await r.json();
      todo = await (await fetch(DIR + 'banco.bin?v=' + (JUEGO.sonidos || 1))).arrayBuffer();
    })().catch(e => {
      console.warn('Sonidos:', e.message);
      setTimeout(() => (pide = null), 15000);
    }));
  MOTOR.cuando('listo', () => setTimeout(traer, 600));
  // por dónde sale todo: los golpes y la naturaleza por separado, y al final un freno para que muchos juntos no saturen
  function buses() {
    const C = MOTOR.audio();
    if (BUS?.C === C) return BUS;
    const g = () => C.createGain(),
      fin = C.createDynamicsCompressor(),
      f = C.createBiquadFilter();
    // solo toca lo que se pasaría. Este nodo sube un poco todo para compensar (1,22 veces, medido): "baja" lo deja como entró
    fin.threshold.value = -3;
    fin.knee.value = 0;
    fin.ratio.value = 20;
    fin.attack.value = 0.002;
    fin.release.value = 0.12;
    const baja = g();
    baja.gain.value = 0.82;
    f.type = 'lowpass';
    f.frequency.value = 18000;
    BUS = { C, golpes: g(), amb: g(), fuerte: g(), f };
    BUS.fuerte.connect(fin);
    BUS.golpes.connect(fin);
    BUS.amb.connect(f).connect(fin);
    fin.connect(baja).connect(C.destination);
    volumenes(true);
    return BUS;
  }
  // TAPA: después de un tiro, lo demás baja y vuelve de a poco
  let TAPA = 0;
  function volumenes(ya) {
    if (!BUS) return;
    const t = BUS.C.currentTime,
      k = MOTOR.adentro.k,
      p = (q, v) => (ya ? (q.value = v) : q.setTargetAtTime(v, t, TAPA > 0.5 ? 0.015 : 0.25)),
      m = 1 - 0.75 * TAPA;
    BUS.fuerte.gain.value = AJ.ruiVol;
    p(BUS.golpes.gain, AJ.ruiVol * m);
    p(BUS.amb.gain, AJ.ambVol * m * (1 - 0.55 * k));
    p(BUS.f.frequency, 18000 * (1 - k) ** 2 + 750);
  }
  MOTOR.cuando('ajuste', () => volumenes(true));
  // a qué distancia, de qué lado, y cuánto se apaga lo agudo con los metros
  function lugar(o) {
    if (o.x === undefined || o.x === null) return { v: 1, p: 0, lp: o.lp || 0 };
    const j = JUG[0],
      dx = o.x - j.P.x - j.WR.x,
      dz = o.z - j.P.z - j.WR.z,
      dy = o.y === undefined ? 0 : o.y - (j.P.g || 0) - j.P.y - 1.4,
      d = Math.hypot(dx, dz, dy),
      a = o.alcance || 30;
    return { v: clamp(1 - d / a, 0, 1) ** 1.7, p: d > 0.6 ? clamp(((dx * Math.cos(j.P.yaw) + dz * Math.sin(j.P.yaw)) / d) * Math.min(1, d / 4), -1, 1) * 0.75 : 0, lp: Math.min(o.lp || 2e4, d > a * 0.25 ? 14000 * (1 - d / a) + 600 : 2e4) };
  }
  // no se amontonan: el mismo sonido no se repite enseguida, y nunca hay más de ocho golpes juntos
  const RECIEN = new Map();
  let SUENAN = 0;
  function tocar(b, v, o, q, que) {
    const S = buses(),
      C = S.C,
      va = C.currentTime + (o.cuando || 0);
    if (C.state !== 'running') return;
    if (Math.abs(va - (RECIEN.get(que) ?? -9)) < 0.07 || (SUENAN >= 8 && v * q.v < 0.8)) return;
    RECIEN.set(que, va);
    SUENAN++;
    const s = C.createBufferSource(),
      g = C.createGain();
    s.buffer = b;
    s.playbackRate.value = (o.ritmo || 1) * (0.96 + Math.random() * 0.08);
    g.gain.value = Math.min(1.6, v * q.v * 0.8);
    let n = s;
    if (q.lp && q.lp < 15000) {
      const f = C.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = q.lp;
      n = n.connect(f);
    }
    if (q.p && C.createStereoPanner) {
      const p = C.createStereoPanner();
      p.pan.value = q.p;
      n = n.connect(p);
    }
    n.connect(g).connect(o.tapa ? S.fuerte : o.amb ? S.amb : S.golpes);
    if (o.tapa) {
      TAPA = Math.max(TAPA, o.tapa * q.v);
      volumenes();
    }
    s.onended = () => SUENAN--;
    // el mp3 agrega un silencio al principio: se saltea, así suena en el momento
    s.start(va, MUDO);
  }
  MOTOR.ruido = (que, v = 1, o = {}) => {
    try {
      if (!(v > 0.003)) return;
      if (!o.amb && !o.callado) ULT = performance.now();
      if (!todo) return void traer();
      const l = ind.golpes[que];
      if (!l) return void console.warn('No hay un sonido que se llame', que);
      const q = lugar(o);
      if (v * q.v < 0.004) return;
      const m = TOMAS.get(que) || TOMAS.set(que, { t: Array(l.length).fill(null), u: -1 }).get(que);
      // otra toma que la última
      let i = Math.floor(Math.random() * (l.length - 1));
      if (i >= m.u) i++;
      if (l.length === 1) i = 0;
      m.u = i;
      if (m.t[i]?.duration) return tocar(m.t[i], v, o, q, que);
      const t0 = performance.now();
      (m.t[i] ||= abrir(todo.slice(l[i][0], l[i][0] + l[i][1]), 44100)).then(
        b => {
          m.t[i] = b;
          // la primera vez tarda unos milisegundos en abrirse. Si tardó demasiado, ya no va
          if (performance.now() - t0 < (o.justo ? 60 : 350)) tocar(b, v, o, q, que);
        },
        () => (m.t[i] = null),
      );
    } catch (_) {}
  };
  MOTOR.sono = () => ULT;
  // abrir de antes las tomas de algo que tiene que sonar justo
  const preparar = que => {
    const l = todo && ind.golpes[que];
    if (!l || TOMAS.get(que)?.t.every(Boolean)) return;
    const m = TOMAS.get(que) || TOMAS.set(que, { t: Array(l.length).fill(null), u: -1 }).get(que);
    l.forEach((p, i) => (m.t[i] ||= abrir(todo.slice(p[0], p[0] + p[1]), 44100)).then?.(b => (m.t[i] = b), () => (m.t[i] = null)));
  };
  MOTOR.bucle = (que, { amb = false } = {}) => {
    const B = { que, v: 0, quieto: 0, poner };
    let datos = null,
      n = null;
    function poner(v, o = {}) {
      try {
        const q = lugar(o);
        v = (v || 0) * q.v;
        if (!(v > 0.004)) v = 0;
        B.v = v;
        if (!v && !n) return;
        if (!ind) return void traer();
        const S = buses(),
          C = S.C,
          t = C.currentTime;
        if (!n) {
          if (C.state !== 'running') return;
          if (!datos) {
            datos = fetch(DIR + 'bucles/' + que + '.mp3?v=' + (JUEGO.sonidos || 1)).then(r => r.arrayBuffer()).then(b => abrir(b, HZ));
            datos.then(b => (datos = b), () => setTimeout(() => (datos = null), 20000));
          }
          if (!datos.duration) return;
          const s = C.createBufferSource(),
            f = C.createBiquadFilter(),
            p = C.createStereoPanner ? C.createStereoPanner() : null,
            g = C.createGain();
          s.buffer = datos;
          s.loop = true;
          // el archivo trae un poquito del principio repetido al final: así da la vuelta justo, aunque el mp3 agregue silencio en las puntas
          s.loopStart = 0.12;
          s.loopEnd = 0.12 + ind.bucles[que];
          f.type = 'lowpass';
          f.frequency.value = q.lp || 18000;
          g.gain.value = 0;
          (p ? s.connect(f).connect(p) : s.connect(f)).connect(g).connect(amb ? S.amb : S.golpes);
          s.start(t, 0.12 + Math.random() * ind.bucles[que]);
          n = { s, f, p, g };
          BUCLES.set(B, 1);
        }
        const k = o.suave || 0.12;
        n.g.gain.setTargetAtTime(v * 1.6, t, k);
        n.s.playbackRate.setTargetAtTime(o.ritmo || 1, t, 0.08);
        n.f.frequency.setTargetAtTime(q.lp || 18000, t, 0.1);
        if (n.p) n.p.pan.setTargetAtTime(q.p, t, 0.1);
        B.quieto = 0;
      } catch (_) {}
    }
    B.parar = () => {
      if (!n) return;
      try {
        n.s.stop();
        n.g.disconnect();
      } catch (_) {}
      n = null;
      BUCLES.delete(B);
    };
    B.soltar = () => (B.parar(), datos?.duration && (datos = null));
    return B;
  };
  let vT = 0;
  MOTOR.cuando('cuadro', dt => {
    TAPA = TAPA > 0.02 ? TAPA * Math.exp(-dt * 3) : 0;
    if ((vT += dt) < 0.2) return;
    volumenes();
    for (const B of BUCLES.keys()) {
      B.quieto += vT;
      // nadie lo sostiene: se baja. Y callado un rato, se cierra y suelta la memoria
      if (B.quieto > 0.6 && B.v) B.poner(0, { suave: 0.4 });
      if (!B.v && (B.calla = (B.calla || 0) + vT) > 4) B.parar();
      if (B.v) B.calla = 0;
    }
    vT = 0;
  });
  window.RUIDOS = { preparar, listo: () => !!todo, nombres: () => ind && Object.keys(ind.golpes), bucles: () => [...BUCLES.keys()].filter(b => b.v).map(b => b.que + ' ' + b.v.toFixed(3)), tomas: TOMAS };
}
