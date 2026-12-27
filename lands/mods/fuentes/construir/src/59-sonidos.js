// ==================== 5d. cómo suenan las cosas ====================
// Nada de pitidos: cada material vibra a su manera. Un golpe es un chasquido corto que hace sonar los tonos propios de la madera,
// la loza o la chapa, cada uno apagándose a su ritmo. CONSTRUIR.suena('loza', 1). Cada vez sale apenas distinto.
const TAU = Math.PI * 2;
function tallerDeSonido(sr) {
  const az = () => Math.random() * 2 - 1,
    nada = s => new Float32Array(Math.ceil(sr * s)),
    // tonos: [frecuencia, fuerza, cuánto dura]. t0: cuándo. duro: qué tan seco es el toque
    vibra = (d, t0, tonos, v = 1, duro = 0.0012) => {
      const i0 = Math.floor(t0 * sr),
        des = 1 + az() * 0.025;
      for (const [f, a, dura] of tonos) {
        const w = (TAU * f * des * (1 + az() * 0.006)) / sr,
          k = Math.exp(-1 / (dura * sr)),
          sube = duro * sr;
        let e = a * v * (0.85 + Math.random() * 0.3);
        for (let i = 0; i + i0 < d.length && e > 1e-5; i++, e *= k) d[i + i0] += Math.sin(w * i) * e * Math.min(1, i / sube);
      }
    },
    // soplido filtrado: forma(t de 0 a 1) da la fuerza, y [grave, agudo] pueden cambiar con el tiempo
    soplo = (d, t0, dura, forma, grave, agudo, v = 1) => {
      const i0 = Math.floor(t0 * sr),
        n = Math.floor(dura * sr);
      let a = 0,
        a2 = 0,
        b = 0;
      for (let i = 0; i < n && i + i0 < d.length; i++) {
        const t = i / n,
          g = typeof grave === 'function' ? grave(t) : grave,
          h = typeof agudo === 'function' ? agudo(t) : agudo,
          ka = 1 - Math.exp((-TAU * h) / sr),
          kb = 1 - Math.exp((-TAU * g) / sr);
        a += (az() - a) * ka;
        a2 += (a - a2) * ka;
        b += (a2 - b) * kb;
        d[i + i0] += (a2 - b) * forma(t) * v;
      }
    },
    cae = p => t => (1 - t) ** p * Math.min(1, t * 60),
    joroba = t => Math.sin(Math.PI * t) ** 1.5,
    // una burbuja: sube de tono mientras se apaga
    burbuja = (d, t0, f, dura, v) => {
      const i0 = Math.floor(t0 * sr);
      let p = 0;
      for (let i = 0; i < dura * 5 * sr && i + i0 < d.length; i++) {
        const t = i / sr;
        p += (TAU * f * (1 + (t / dura) * 0.22)) / sr;
        d[i + i0] += Math.sin(p) * Math.exp(-t / dura) * Math.min(1, i / (0.0015 * sr)) * v;
      }
    },
    // granitos secos, uno atrás de otro: lo que cruje o raspa
    granos = (d, t0, dura, cuantos, f, v) => {
      for (let i = 0; i < cuantos; i++) {
        const t = t0 + Math.random() ** 1.3 * dura;
        soplo(d, t, 0.004 + Math.random() * 0.01, cae(2), f * 0.5, f * (1 + Math.random()), v * (0.3 + Math.random()));
      }
    },
    MADERA = [[128, 0.5, 0.045], [205, 0.9, 0.05], [337, 0.6, 0.038], [521, 0.36, 0.028], [806, 0.2, 0.02], [1240, 0.1, 0.012], [1890, 0.05, 0.008]],
    LOZA = [[1420, 0.2, 0.09], [2310, 0.42, 0.075], [3170, 0.3, 0.06], [4480, 0.22, 0.045], [5930, 0.13, 0.03], [7600, 0.07, 0.02]],
    HIERRO = [[318, 0.35, 0.09], [742, 0.4, 0.15], [1295, 0.3, 0.13], [2040, 0.2, 0.09], [2915, 0.13, 0.065], [4100, 0.08, 0.04]],
    CHAPA = [[212, 0.5, 0.08], [388, 0.45, 0.14], [634, 0.34, 0.16], [971, 0.25, 0.13], [1467, 0.17, 0.1], [2210, 0.1, 0.07], [3380, 0.05, 0.04]],
    toque = (d, t0, f, v) => soplo(d, t0, 0.012, cae(3), f * 0.35, f, v),
    madera = (d, t0, v = 1, r = 1) => (vibra(d, t0, MADERA.map(([f, a, k]) => [f * r, a, k]), v * 0.5), toque(d, t0, 2600, v * 0.9)),
    carne = (d, t0, v = 1) => {
      vibra(d, t0, [[82, 0.7, 0.035], [131, 0.4, 0.025]], v * 0.7, 0.004);
      soplo(d, t0, 0.075, cae(2.2), 180, 1500, v * 2.2);
      soplo(d, t0 + 0.02, 0.09, t => cae(1.5)(t) * (0.4 + 0.6 * Math.random()), 700, 3600, v * 0.45);
    },
    clic = (d, t0, v = 1, r = 1) => (vibra(d, t0, [[1180 * r, 0.3, 0.004], [2350 * r, 0.35, 0.003], [410, 0.25, 0.009]], v, 0.0003), soplo(d, t0, 0.006, cae(3), 1500, 7000, v * 1.4));
  return {
    madera: () => { const d = nada(0.4); madera(d, 0.002); madera(d, 0.034 + Math.random() * 0.012, 0.22, 1.08); return d; },
    // algo grande: una mesa, un mueble que se apoya
    pesado: () => { const d = nada(0.5); vibra(d, 0.002, [[58, 0.8, 0.07], [94, 0.7, 0.06]], 0.5, 0.003); madera(d, 0.002, 0.8, 0.72); madera(d, 0.05, 0.35, 0.8); return d; },
    // la impresora: un motorcito que va y viene, y el material que sale. Lo último, el golpe al apoyarse, se toca aparte
    imprime: () => {
      const d = nada(0.62);
      soplo(d, 0, 0.58, t => joroba(t) * (0.55 + 0.45 * Math.abs(Math.sin(t * 34))), 700, t => 2600 + 1600 * t, 0.55);
      soplo(d, 0, 0.58, t => joroba(t) * 0.8, 90, 340, 0.8);
      for (let i = 0; i < 9; i++) clic(d, 0.02 + i * 0.06 + az() * 0.004, 0.07, 0.8 + (i % 2) * 0.12);
      return d;
    },
    sordo: () => { const d = nada(0.25); vibra(d, 0.002, [[96, 0.8, 0.03], [171, 0.4, 0.022]], 0.6, 0.003); soplo(d, 0.002, 0.04, cae(2), 120, 700, 1.4); return d; },
    loza: () => { const d = nada(0.6); vibra(d, 0.002, LOZA, 0.4, 0.0004); toque(d, 0.002, 6000, 0.5); vibra(d, 0.03 + Math.random() * 0.01, LOZA, 0.1, 0.0004); madera(d, 0.003, 0.28, 1.2); return d; },
    hierro: () => { const d = nada(0.8); vibra(d, 0.002, HIERRO, 0.42, 0.0006); toque(d, 0.002, 3800, 0.8); vibra(d, 0.041, HIERRO, 0.13, 0.0006); vibra(d, 0.002, [[118, 0.5, 0.05]], 0.6, 0.002); return d; },
    chapa: () => {
      const d = nada(0.9);
      vibra(d, 0.002, CHAPA, 0.4, 0.0008);
      toque(d, 0.002, 3000, 0.7);
      // la manija que cae
      for (const [t, v] of [[0.09, 0.3], [0.15, 0.16], [0.185, 0.08]]) vibra(d, t + az() * 0.008, [[1730, 0.3, 0.05], [2890, 0.3, 0.04], [4620, 0.15, 0.025]], v * 0.5, 0.0004);
      return d;
    },
    // un balde o una batea de plástico: hueco y corto
    plastico: () => { const d = nada(0.4); vibra(d, 0.002, [[176, 0.6, 0.035], [312, 0.5, 0.03], [505, 0.3, 0.022], [890, 0.14, 0.012]], 0.5, 0.002); toque(d, 0.002, 1900, 0.7); vibra(d, 0.055 + az() * 0.008, [[240, 0.4, 0.022], [430, 0.25, 0.016]], 0.16, 0.002); return d; },
    // la rueda de goma sobre la tierra
    rueda: () => { const d = nada(0.6); soplo(d, 0, 0.5, t => joroba(t) * (0.7 + 0.3 * Math.random()), 90, 520, 0.9); granos(d, 0.05, 0.35, 6, 900, 0.16); return d; },
    cuchillo: () => { const d = nada(0.5); vibra(d, 0.002, [[2860, 0.2, 0.08], [4730, 0.25, 0.06], [7350, 0.14, 0.04], [1540, 0.1, 0.03]], 0.3, 0.0004); madera(d, 0.004, 0.45, 1.25); return d; },
    carne: () => { const d = nada(0.3); carne(d, 0.002); return d; },
    // agarrar algo: la mano y la ropa
    mano: () => { const d = nada(0.25); soplo(d, 0, 0.16, joroba, 500, 2600, 0.75); vibra(d, 0.07, [[140, 0.4, 0.015]], 0.2, 0.003); return d; },
    tela: () => { const d = nada(0.45); soplo(d, 0, 0.32, t => joroba(t) * (0.7 + 0.3 * Math.random()), 250, 1500, 1.1); vibra(d, 0.12, [[74, 0.6, 0.05]], 0.35, 0.01); return d; },
    agua: () => {
      const d = nada(0.8);
      soplo(d, 0, 0.16, cae(2), 500, 4200, 0.8);
      burbuja(d, 0.02, 430 + az() * 40, 0.035, 0.42);
      for (let i = 0; i < 7; i++) burbuja(d, 0.07 + Math.random() * 0.34, 700 + Math.random() * 1500, 0.008 + Math.random() * 0.014, 0.1 * Math.random() + 0.03);
      soplo(d, 0.08, 0.5, cae(2.4), 1300, 6000, 0.16);
      return d;
    },
    // un pescado que sale: el agua que se abre y los coletazos
    saca: () => {
      const d = nada(1.5);
      soplo(d, 0, 0.55, cae(1.7), t => 350 + t * 500, 5200, 1.1);
      for (let i = 0; i < 16; i++) burbuja(d, 0.04 + Math.random() * 0.7, 500 + Math.random() * 1900, 0.008 + Math.random() * 0.02, 0.13 * Math.random() + 0.03);
      for (const t of [0.52, 0.66, 0.77, 0.96, 1.05]) carne(d, t + az() * 0.015, 0.34 + Math.random() * 0.2);
      return d;
    },
    // el pique: tirones en la línea, que hacen girar el reel de a poquito, y la boya que se hunde
    pique: () => {
      const d = nada(0.8);
      burbuja(d, 0.02, 380, 0.045, 0.4);
      burbuja(d, 0.13, 520, 0.03, 0.22);
      for (const [t, n] of [[0, 5], [0.24, 7]]) for (let i = 0; i < n; i++) clic(d, t + i * 0.021 + az() * 0.002, 0.2, 1.5);
      soplo(d, 0.02, 0.14, cae(2), 700, 4000, 0.35);
      return d;
    },
    // tirar la caña: el latigazo y la línea que sale
    tira: () => {
      const d = nada(1.2);
      soplo(d, 0, 0.26, t => Math.sin(Math.PI * t) ** 3, t => 300 + 900 * Math.sin(Math.PI * t), t => 900 + 3600 * Math.sin(Math.PI * t), 1.5);
      soplo(d, 0.17, 0.95, t => (1 - t) ** 1.6 * Math.min(1, t * 12) * (0.6 + 0.4 * Math.sin(t * 420 * (1 - t * 0.45))), 1800, 6500, 0.4);
      return d;
    },
    tijera: () => { const d = nada(0.25); soplo(d, 0, 0.05, joroba, 2500, 9000, 0.5); clic(d, 0.05, 0.4, 1.7); return d; },
    corte: () => { const d = nada(0.4); granos(d, 0, 0.03, 7, 2600, 0.8); madera(d, 0.02, 0.95, 1.12); vibra(d, 0.021, [[3100, 0.16, 0.05], [5200, 0.1, 0.035]], 0.2, 0.0004); return d; },
    hueso: () => { const d = nada(0.2); granos(d, 0, 0.09, 12, 1900, 0.75); return d; },
    hoja: () => { const d = nada(0.22); soplo(d, 0, 0.19, t => joroba(t) * (0.6 + 0.4 * Math.sin(t * 95)), 1500, 5600, 0.42); return d; },
    mastica: () => {
      const d = nada(0.75);
      for (const t of [0.01, 0.3]) {
        granos(d, t, 0.07, 9, 1500 + Math.random() * 700, 0.42);
        soplo(d, t, 0.11, cae(1.4), 160, 1000, 0.95);
        vibra(d, t, [[118, 0.4, 0.02]], 0.3, 0.004);
      }
      return d;
    },
    puertaAbre: () => { const d = nada(0.5); clic(d, 0.002, 0.28, 0.6); soplo(d, 0.02, 0.3, joroba, 220, 1100, 0.32); vibra(d, 0.004, [[190, 0.5, 0.03], [330, 0.25, 0.02]], 0.3, 0.002); return d; },
    puertaCierra: () => { const d = nada(0.45); madera(d, 0.002, 0.7, 0.88); madera(d, 0.046, 0.26, 0.95); clic(d, 0.05, 0.14, 0.6); return d; },
    cajonAbre: () => { const d = nada(0.6); soplo(d, 0, 0.36, t => joroba(t) * (0.55 + 0.45 * Math.random()), 260, 1900, 0.85); vibra(d, 0, [[152, 0.4, 0.03]], 0.25, 0.004); madera(d, 0.34, 0.4, 0.95); return d; },
    cajonCierra: () => { const d = nada(0.6); soplo(d, 0, 0.27, t => Math.sin(Math.PI * t * 0.8) * (0.55 + 0.45 * Math.random()), 260, 1900, 0.8); madera(d, 0.25, 0.85, 0.85); return d; },
    // el burlete que se despega, y las cosas de la puerta
    heladeraAbre: () => { const d = nada(0.7); soplo(d, 0, 0.09, cae(1.2), 140, 1300, 1.4); vibra(d, 0.004, [[87, 0.7, 0.05]], 0.4, 0.004); for (const t of [0.13, 0.19, 0.27]) vibra(d, t + az() * 0.02, [[2480, 0.2, 0.05], [3910, 0.16, 0.04], [5600, 0.08, 0.025]], 0.11, 0.0005); return d; },
    heladeraCierra: () => { const d = nada(0.6); vibra(d, 0.002, [[71, 0.9, 0.06], [118, 0.6, 0.045]], 0.6, 0.004); soplo(d, 0.002, 0.08, cae(2), 120, 900, 1.5); for (const t of [0.03, 0.08]) vibra(d, t + az() * 0.01, [[2480, 0.2, 0.05], [3910, 0.16, 0.04]], 0.13, 0.0005); return d; },
    interruptor: () => { const d = nada(0.12); clic(d, 0.001, 0.7); clic(d, 0.017 + Math.random() * 0.004, 0.38, 0.82); return d; },
    // la hornalla: la perilla, el chispero y el gas que agarra
    hornalla: () => {
      const d = nada(1.3);
      clic(d, 0.001, 0.35, 0.7);
      soplo(d, 0.06, 0.4, t => Math.min(1, t * 6), 1800, 5200, 0.14);
      for (const t of [0.13, 0.23, 0.33]) (soplo(d, t, 0.004, cae(3), 2500, 11000, 1.5), vibra(d, t, [[3300, 0.3, 0.004]], 0.4, 0.0002));
      soplo(d, 0.36, 0.3, cae(1.6), 60, t => 1500 - 900 * t, 2.2);
      soplo(d, 0.4, 0.85, t => (1 - t) ** 1.4, 220, 1500, 0.3);
      return d;
    },
    apagaGas: () => { const d = nada(0.4); soplo(d, 0, 0.12, cae(1.6), 90, 900, 1); clic(d, 0.06, 0.4, 0.7); return d; },
  };
}
const GRABADAS = new Map();
let TALLER_S = null;
function suena(que, v = 1, cuando = 0) {
  try {
    const a = MOTOR.audio && MOTOR.audio();
    if (!a) return;
    TALLER_S ||= tallerDeSonido(a.sampleRate);
    if (!TALLER_S[que]) return;
    // tres tomas de cada uno, para que no suenen todas iguales
    const l = GRABADAS.get(que) || GRABADAS.set(que, []).get(que),
      i = Math.floor(Math.random() * 3);
    if (!l[i]) {
      const d = TALLER_S[que]();
      // un final suave, sin corte
      for (let k = 0, n = Math.min(400, d.length); k < n; k++) d[d.length - 1 - k] *= k / n;
      l[i] = a.createBuffer(1, d.length, a.sampleRate);
      l[i].copyToChannel(d, 0);
    }
    const s = a.createBufferSource(),
      g = a.createGain();
    s.buffer = l[i];
    s.playbackRate.value = 0.95 + Math.random() * 0.1;
    g.gain.value = Math.min(1, v * 0.42);
    s.connect(g).connect(a.destination);
    s.start(a.currentTime + cuando);
  } catch (_) {}
}
