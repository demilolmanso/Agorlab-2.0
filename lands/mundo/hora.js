// HORA: posición del sol y la luna, colores del día y reloj de las nubes. Se cambia con la barra del celular; T la hace correr.
// Un mod puede decir dónde quedan el sol y la luna según el lugar: MUNDO.astros(sol de siempre) => [sol, luna], y MUNDO.husos() => cuántas horas corre el reloj.
// Da: SUN, MOON, LD (de dónde viene la luz), SUNC, AMB, HOR... , NIGHT, HOUR, CT, setHour(h), cargarLuz(u, vista).
MOTOR.pieza('hora', ['graficos', 'interfaz']);

let SUN = [0, 1, 0],
  MOON = [0, -1, 0],
  LD = [0, 1, 0],
  SUNC,
  AMB,
  TOP,
  HOR,
  HORB,
  CLC,
  VB,
  VF,
  VS,
  NIGHT = 0;
let SUNK = [0, 0, 0]; // corrimiento horizontal de la sombra por metro de altura
const LV = 255; // cantidad de tonos por color
// cada fila: altura del sol y colores [cielo alto, horizonte del lado del sol, horizonte opuesto, nubes, luz directa, luz ambiente, aire al sol, aire hacia el sol, aire en sombra]
const PAL = [
  [
    -0.36,
    [0.02, 0.035, 0.09],
    [0.05, 0.07, 0.14],
    [0.05, 0.07, 0.14],
    [0.13, 0.16, 0.25],
    [0.17, 0.22, 0.34],
    [0.13, 0.17, 0.28],
    [0.09, 0.12, 0.2],
    [0.15, 0.19, 0.29],
    [0.06, 0.08, 0.14],
  ],
  [
    -0.06,
    [0.12, 0.16, 0.35],
    [0.54, 0.36, 0.38],
    [0.23, 0.25, 0.38],
    [0.5, 0.36, 0.44],
    [0, 0, 0],
    [0.3, 0.28, 0.4],
    [0.3, 0.25, 0.37],
    [0.3, 0.25, 0.37],
    [0.3, 0.25, 0.37],
  ],
  [
    0.04,
    [0.24, 0.32, 0.56],
    [0.94, 0.61, 0.42],
    [0.47, 0.46, 0.57],
    [0.9, 0.62, 0.52],
    [0.6, 0.33, 0.17],
    [0.37, 0.35, 0.42],
    [0.62, 0.48, 0.47],
    [1.22, 0.72, 0.42],
    [0.38, 0.33, 0.39],
  ],
  [
    0.22,
    [0.32, 0.47, 0.72],
    [0.9, 0.79, 0.64],
    [0.7, 0.72, 0.77],
    [1, 0.9, 0.77],
    [0.86, 0.62, 0.36],
    [0.52, 0.53, 0.6],
    [0.82, 0.74, 0.65],
    [1.2, 0.95, 0.68],
    [0.43, 0.42, 0.49],
  ],
  [
    0.5,
    [0.36, 0.55, 0.78],
    [0.76, 0.82, 0.82],
    [0.76, 0.82, 0.82],
    [1, 1, 1],
    [0.78, 0.737, 0.6],
    [0.608, 0.69, 0.743],
    [0.8, 0.86, 0.88],
    [1.02, 0.96, 0.81],
    [0.38, 0.48, 0.61],
  ],
];
let HOUR = JUEGO.hora ?? 17.2,
  RUN = false,
  CT = 300; // CT: reloj de las nubes (segundos de viento)

MOTOR.estilo(`#hv{font-variant-numeric:tabular-nums;font-size:15px}#hr{width:200px;min-width:60px;flex:1 1 200px;accent-color:#ffc56b;touch-action:none}#hr:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}
#hr:disabled,#hp:disabled{opacity:.45;cursor:not-allowed}@media (max-width:560px){#hr{flex-basis:55%}}
#ph2{display:flex;flex-direction:column;gap:6px;color:#c9d2de}#ph2 div{display:flex;gap:8px}#ph2 .b{flex:1}`);
const hv = MOTOR.enBarra(MOTOR.html('<span id="hv"></span>'), 10);
const hr = MOTOR.enBarra(MOTOR.html('<input id="hr" type="range" min="0" max="24" step="0.05" aria-label="Hora del día">'), 20);
const hp = MOTOR.enBarra(MOTOR.html('<button id="hp" class="b" type="button" aria-pressed="false">Que corra</button>'), 30);

// el sol de siempre, a cada hora
const solDe = h => {
  const a = ((h - 6) / 12) * Math.PI,
    c = Math.cos(a),
    n = Math.sin(a);
  return norm([-c * 0.35 + n * 0.45, n * 0.87, c * 0.94]);
};
function setHour(h) {
  CT += (h - HOUR) * 40;
  HOUR = ((h % 24) + 24) % 24;
  const s0 = solDe(HOUR);
  [SUN, MOON] = (typeof MUNDO !== 'undefined' && MUNDO.astros?.(s0)) || [s0, s0.map(v => -v)];
  const e = SUN[1];
  let i = 0;
  while (i < PAL.length - 2 && e > PAL[i + 1][0]) i++;
  const A = PAL[i],
    B = PAL[i + 1];
  let k = clamp((e - A[0]) / (B[0] - A[0]), 0, 1);
  const m = j => A[j].map((v, q) => v + (B[j][q] - v) * k);
  [TOP, HOR, HORB, CLC, SUNC, AMB, VB, VF, VS] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(m);
  NIGHT = clamp((-e - 0.03) / 0.2, 0, 1);
  LD = e > -0.06 ? SUN : MOON[1] < 0.06 ? norm([MOON[0], 0.06, MOON[2]]) : MOON; // de noche alumbra la luna
  const y = Math.max(LD[1], 0.13),
    l = Math.hypot(LD[0], LD[2]) || 1,
    w = Math.sqrt(1 - y * y);
  SUNK = [((LD[0] / l) * w) / y, 0, ((LD[2] / l) * w) / y];
  const M = Math.floor((((HOUR + ((typeof MUNDO !== 'undefined' && MUNDO.husos?.()) || 0)) % 24) + 24) * 60 + 1e-6) % 1440,
    tx = String((M / 60) | 0).padStart(2, '0') + ':' + String(M % 60).padStart(2, '0');
  // lejos de la Tierra no hay hora propia: es la de la Tierra, y solo para mirarla (MUNDO.fuera, de un mod)
  const lejos = typeof MUNDO !== 'undefined' && !!MUNDO.fuera?.();
  if (hv.classList.contains('deLaTierra') !== lejos) {
    hv.classList.toggle('deLaTierra', lejos);
    hr.disabled = lejos || !puedoHora();
  }
  if (hv.textContent !== tx) {
    hv.textContent = tx;
    if (document.activeElement !== hr || RUN) hr.value = M / 60;
    hr.setAttribute('aria-valuetext', tx);
  }
}

// ---------- quién puede tocarla: en línea, los invitados solo si el que creó la partida lo permite ----------
let FALTA = [0, 0], // de visita: cuánto le falta a la hora y al viento para ser los de quien creó la partida
  horaMia = 0,
  horaTodos = false,
  avH = 0,
  tw = 0;
const puedoHora = () => !NET.on || NET.host || horaTodos;
const sinHora = () => {
  const n = performance.now();
  if (n - avH > 2500) {
    avH = n;
    const j = porId(0);
    aviso('La hora la maneja ' + (j ? quien(j) : 'quien creó la partida'));
  }
};
const togg = q => {
  if (q !== true && !puedoHora()) {
    sinHora();
    return;
  }
  RUN = !RUN;
  if (q !== true) horaMia = performance.now();
  hp.textContent = RUN ? 'Pausar' : 'Que corra';
  hp.setAttribute('aria-pressed', RUN);
};
hr.addEventListener('input', () => {
  horaMia = performance.now();
  setHour(Math.min(+hr.value, 23.99) - ((typeof MUNDO !== 'undefined' && MUNDO.husos?.()) || 0));
});
hr.addEventListener('change', () => hr.blur());
hp.addEventListener('click', () => {
  togg();
  hp.blur();
});
MOTOR.tecla('KeyT', () => togg());
MOTOR.cuando(
  'paso',
  dt => {
    CT += dt;
    if (!RUN) return;
    const h = dt / 60;
    if (!(NET.on && !NET.host)) return setHour(HOUR + h);
    // de visita la hora también corre sola, y lo que diga quien creó la partida se corrige de a poco. Antes cambiaba solo cuando llegaba
    // el mensaje, una vez por segundo, y todo lo que se mueve según la hora se veía a los saltos
    const a = clamp(FALTA[0], -h / 2, h / 2),
      b = clamp(FALTA[1], -dt / 2, dt / 2);
    FALTA = [FALTA[0] - a, FALTA[1] - b];
    setHour(HOUR + h + a);
    CT += b - a * 40;
  },
  10,
);

// ---------- en línea ----------
MOTOR.cuando(
  'paso',
  () => {
    if (!NET.on) return;
    const n = performance.now();
    if (n - tw > (horaMia && n - horaMia < 400 ? 120 : 1000)) {
      tw = n;
      if (NET.host || n - horaMia < 400) enviar(['w', HOUR, CT, RUN ? 1 : 0]);
    }
  },
  60,
);
MOTOR.mensaje(
  'w',
  m => {
    if (m.length !== 4 || !m.slice(1).every(Number.isFinite) || performance.now() - horaMia < 700) return;
    const d = ((((m[1] - HOUR + 12) % 24) + 24) % 24) - 12,
      c = m[2] - CT;
    if (!NET.host && RUN && m[3] && Math.abs(d) < 0.06 && Math.abs(c) < 6) return void (FALTA = [d, c]);
    FALTA = [0, 0];
    setHour(clamp(m[1], 0, 24));
    if (!NET.host) CT = m[2];
    if (!!m[3] !== RUN) togg(true);
  },
  { permiso: () => horaTodos, directo: true },
);
MOTOR.mensaje(
  'h',
  m => {
    const v = !!m[1],
      c = v !== horaTodos;
    horaTodos = v;
    if (!v) horaMia = 0;
    MOTOR.avisar('red');
    if (c) aviso(v ? 'Ahora todos pueden cambiar la hora' : 'La hora la maneja ' + quien(porId(0) || { id: 0 }));
  },
  { permiso: () => false },
);
MOTOR.cuando('conectando', () => {
  horaTodos = NET.host && leer('hora') === 'todos';
});
MOTOR.cuando('bienvenida', mandarle => {
  mandarle(['h', horaTodos ? 1 : 0]);
  tw = 0;
});
MOTOR.cuando('red', () => {
  const n = !puedoHora();
  hp.disabled = n;
  hr.disabled = n || hv.classList.contains('deLaTierra');
  hr.title = hp.title = n ? 'La hora la maneja quien creó la partida' : '';
});
MOTOR.cuando(
  'listo',
  () => {
    if (!MOTOR.tiene('red')) return;
    const s = MOTOR.seccion(
      'p2',
      60,
      `<div id="ph2" hidden><span>La hora la maneja</span><div role="group" aria-label="Quién maneja la hora"><button class="b" type="button" data-h="0">Solo yo</button><button class="b" type="button" data-h="1">Todos</button></div></div>`,
      () => {
        s.firstChild.hidden = !(NET.host && NET.cod);
        for (const b of s.querySelectorAll('button')) b.setAttribute('aria-pressed', String((b.dataset.h === '1') === horaTodos));
      },
    );
    s.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      b.blur();
      horaTodos = b.dataset.h === '1';
      poner('hora', horaTodos ? 'todos' : 'yo');
      if (NET.host) enviar(['h', horaTodos ? 1 : 0]);
      tw = 0;
      MOTOR.pintar('p2');
    });
  },
  20,
);

// ---------- luz para los shaders ----------
MOTOR.luz(u => {
  const l = Math.hypot(SUN[0], SUN[2]) || 1;
  gl.uniform3fv(u.uHorB, HORB);
  gl.uniform2f(u.uSH, SUN[0] / l, SUN[2] / l);
});
// lo que casi todo shader de la escena pide: cámara, sol, ambiente, ojo y color del aire
function cargarLuz(u, v) {
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.uniform3fv(u.uSun, LD);
  gl.uniform3fv(u.uSunC, SUNC);
  gl.uniform3fv(u.uAmb, AMB);
  gl.uniform3fv(u.uEye, v.eye);
  gl.uniform3fv(u.uFogC, HOR);
  gl.uniform1f(u.uLv, LV);
  luz(u);
}
setHour(HOUR);
hr.value = HOUR;
