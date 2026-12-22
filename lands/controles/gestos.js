// GESTOS: teclas 1 a 4 en la compu y la rueda en el celular. La lista está en personaje/animaciones.js (GESTOS).
MOTOR.pieza('gestos', ['animar', 'tactil']);

const hacerGesto = (j, id) => (j.AC.emo = j.AC.emo === id ? null : id);
for (const g of GESTOS) {
  if (g.tecla) MOTOR.tecla(g.tecla, () => hacerGesto(JUG[0], g.id));
  if (g.tecla2)
    MOTOR.tecla(g.tecla2, () => {
      if (DIV) hacerGesto(JUG[1], g.id);
    }); // jugador 2 en pantalla dividida
}
MOTOR.ayuda(70, `1 a ${GESTOS.length} gestos`);

MOTOR.estilo(`#bg{bottom:calc(20px + 48px*var(--tam,1) + env(safe-area-inset-bottom));right:calc(6px + env(safe-area-inset-right))}#ru svg{width:26px;height:26px;display:block;shape-rendering:crispEdges;overflow:visible}
#ru{position:fixed;z-index:3;width:232px;height:232px;right:calc(62px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));border-radius:50%;background:radial-gradient(circle,#0b0f1600 26%,#0b0f16b8 27%);touch-action:none}
#ru button{position:absolute;width:76px;height:64px;margin:-32px 0 0 -38px;padding:0;border:0;background:none;color:#fff;font:600 12px/1.15 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;touch-action:none;-webkit-tap-highlight-color:transparent}#ru button.so,#ru button[aria-checked=true]{color:#ffc56b}
@media (max-width:330px),(max-height:260px){#ru{transform:scale(.8);transform-origin:right bottom}}
#ru{right:calc(14px + 48px*var(--tam,1) + env(safe-area-inset-right))}
body.zurdo #bg{right:auto;left:calc(6px + env(safe-area-inset-left))}body.zurdo #ru{right:auto;left:calc(14px + 48px*var(--tam,1) + env(safe-area-inset-left))}
body.ajustando #bg{visibility:hidden}`);
const ICO_GESTO = {
  cara: [
    '...#####...',
    '..#.....#..',
    '.#.......#.',
    '#..##.##..#',
    '#..##.##..#',
    '#.........#',
    '#..#...#..#',
    '#...###...#',
    '.#.......#.',
    '..#.....#..',
    '...#####...',
  ],
  dance: [
    '....#######',
    '....#######',
    '....#.....#',
    '....#.....#',
    '....#.....#',
    '....#.....#',
    '..###...###',
    '.####..####',
    '.####..####',
    '..##....##.',
    '',
  ],
  yes: [
    '',
    '..........#',
    '.........##',
    '........##.',
    '.......##..',
    '#.....##...',
    '##...##....',
    '.##.##.....',
    '..###......',
    '...#.......',
    '',
  ],
  arms: [
    '....###....',
    '....###....',
    '....###....',
    '',
    '.#########.',
    '##.......##',
    '#.#######.#',
    '#########.#',
    '.#.######..',
    '...#####...',
    '...#####...',
  ],
  call: [
    '.##........',
    '####.......',
    '####.......',
    '.###.......',
    '.###.......',
    '..###......',
    '...###.##..',
    '....######.',
    '.....######',
    '......####.',
    '.......##..',
  ],
  roll: [
    '...#####...',
    '..##...##..',
    '.##.....##.',
    '.#.......#.',
    '.#.........',
    '.#.......#.',
    '.#......###',
    '.##....#####',
    '..##....#..',
    '...####.#..',
    '',
  ],
};
const RUEDA = [
  ...GESTOS.map(g => ({
    id: g.id,
    texto: g.texto,
    tocar: j => {
      hacerGesto(j, g.id);
      if (j.AC.emo && j.CAM.fp) {
        j.CAM.fp = false;
        j.CAM.d = Math.max(2.4, j.CAM.d);
      }
    },
  })),
  {
    id: 'roll',
    texto: 'Rodar',
    tocar: j => {
      con(j);
      rodar();
    },
  },
];
{
  const ro = MOTOR.html('<div id="ru" role="menu" aria-label="Gestos" hidden></div>'),
    bg = botonTactil('bg', ICO_GESTO.cara, 'Gestos');
  bg.setAttribute('aria-expanded', 'false');
  RUEDA.forEach((g, i) => {
    const b = document.createElement('button'),
      a = -Math.PI / 2 + (i * Math.PI * 2) / RUEDA.length;
    b.type = 'button';
    b.dataset.g = g.id;
    b.setAttribute('role', 'menuitemradio');
    b.innerHTML = dibujarIcono(ICO_GESTO[g.id] || ICO_GESTO.cara) + `<span>${g.texto}</span>`;
    b.style.left = 50 + Math.cos(a) * 34.5 + '%';
    b.style.top = 50 + Math.sin(a) * 34.5 + '%';
    ro.append(b);
  });
  const abrir = v => {
    ro.hidden = !v;
    bg.setAttribute('aria-expanded', String(v));
    if (v) {
      limpiar(true);
      for (const b of ro.children) {
        b.classList.remove('so');
        b.setAttribute('aria-checked', String(JUG[0].AC.emo === b.dataset.g));
      }
    }
  };
  const hacer = id => {
      abrir(false);
      RUEDA.find(g => g.id === id).tocar(JUG[0]);
    },
    en = e => {
      const b = document.elementFromPoint(e.clientX, e.clientY);
      return b && b.closest && b.closest('#ru button');
    };
  const soltar = e => {
    try {
      e.target.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };
  // tocar y elegir, o apoyar, deslizar hasta un gesto y soltar
  let ar = null;
  bg.addEventListener('pointerdown', e => {
    e.preventDefault();
    const ab = !ro.hidden;
    abrir(!ab);
    ar = ab ? null : e.pointerId;
    soltar(e);
  });
  ro.addEventListener('pointerdown', e => {
    e.preventDefault();
    ar = e.pointerId;
    const b = en(e);
    if (b) b.classList.add('so');
    soltar(e);
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== ar) return;
    const b = en(e);
    for (const x of ro.children) x.classList.toggle('so', x === b);
  });
  addEventListener('pointerup', e => {
    if (e.pointerId !== ar) return;
    ar = null;
    if (ro.hidden) return;
    const b = en(e);
    if (b) hacer(b.dataset.g);
  });
  addEventListener('pointercancel', e => {
    if (e.pointerId === ar) ar = null;
  });
  bg.addEventListener('click', e => {
    if (!e.detail) abrir(ro.hidden);
  }); // con teclado o lector de pantalla
  ro.addEventListener('click', e => {
    if (!e.detail) {
      const b = e.target.closest('button');
      if (b) hacer(b.dataset.g);
    }
  });
  cv.addEventListener('pointerdown', () => abrir(false), true);
  MOTOR.cuando('limpio', on => {
    if (!on) abrir(false);
  });
}
