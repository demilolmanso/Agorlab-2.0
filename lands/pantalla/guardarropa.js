// GUARDARROPA: elegir skin entre las del juego y las que subas, que quedan guardadas en este navegador. Tecla K.
MOTOR.pieza('guardarropa', ['piel', 'interfaz']);

MOTOR.estilo(`#sj{display:flex;gap:8px}#sj .b{flex:1}
#sg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow:auto;min-height:120px;padding:2px}.cs{position:relative}.cb{width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px 8px;border:0;border-radius:8px;background:#ffffff14;color:#fff;font:600 12px system-ui,sans-serif;cursor:pointer}.cb:hover{background:#ffffff24}.cb[aria-pressed=true]{outline:2px solid #ffc56b}.cb canvas{width:48px;height:96px;flex:none;image-rendering:pixelated}.cb span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cb:focus-visible,.cx:focus-visible{outline:2px solid #fff}
.cx{position:absolute;right:4px;top:4px;min-width:24px;height:24px;padding:0 6px;border:0;border-radius:6px;background:#0b0f16d0;color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer}`);
const FIJAS = SKINS;
let MIAS = [];
try {
  MIAS = JSON.parse(leer('skins') || '[]').filter(x => x && typeof x.u === 'string' && /^data:image\/png/.test(x.u) && x.id);
} catch (_) {
  MIAS = [];
}
// quien ya tenía una skin puesta de versiones viejas la conserva
{
  const v = leer('skin');
  if (v && v.startsWith('data:')) {
    let x = MIAS.find(q => q.u === v);
    if (!x) {
      x = { id: 's' + Date.now(), n: 'Mi skin', u: v };
      MIAS.push(x);
      poner('skins', JSON.stringify(MIAS));
    }
    poner('skin', x.id);
  }
}
const TODAS = () => [...FIJAS, ...MIAS],
  busca = id => TODAS().find(x => x.id === id);
const PUESTA = ['skin', 'skin2'].map((k, i) => (busca(leer(k)) ? leer(k) : FIJAS[Math.min(i, FIJAS.length - 1)].id));
skinDe = q => (busca(PUESTA[q]) || FIJAS[0]).u;

let skP = 0,
  borra = null;
const quienSk = () => (DIV && skP === 1 ? 1 : 0);
function vestir(id, q, callado) {
  const x = busca(id) || FIJAS[0];
  PUESTA[q] = x.id;
  poner(q ? 'skin2' : 'skin', x.id);
  const j = JUG[q];
  if (!j || (q && !DIV)) return Promise.resolve();
  return usarSkin(x.u, j).then(
    () => {
      if (!callado) {
        aviso(x.n + ' puesta' + (q ? ' en el jugador 2' : ''));
        // de frente, para verla. Con el celular en la mano no: ya se ve en los brazos
        if (!(MOTOR.menuAbierto && MOTOR.menuAbierto())) {
          j.CAM.fp = false;
          j.CAM.fr = true;
        }
      }
    },
    e => {
      aviso(e);
      if (x !== FIJAS[0]) return vestir(FIJAS[0].id, q, true);
    },
  );
}
const leerArch = f =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = () => no('No pude leer ' + f.name);
    r.onload = () => ok(r.result);
    r.readAsDataURL(f);
  });
async function subirSkins(l, q) {
  let ult = null,
    err = null;
  for (const f of l) {
    try {
      let u = await leerArch(f);
      const im = await abrirIm(u);
      if (!prepararSkin(im)) throw 'Eso no parece una skin: tiene que medir 64x64 o 64x32';
      if (!/^data:image\/png/.test(u)) {
        const c = document.createElement('canvas');
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        c.getContext('2d').drawImage(im, 0, 0);
        u = c.toDataURL('image/png');
      }
      let x = TODAS().find(v => v.u === u);
      if (!x) {
        x = {
          id: 's' + Date.now() + ((Math.random() * 1e4) | 0),
          n:
            (f.name || 'Skin')
              .replace(/\.[a-z]+$/i, '')
              .replace(/^[\d_\- ]+(?=[a-z])/i, '')
              .replace(/[-_ ]+\d{4,}$/, '')
              .replace(/[-_]+/g, ' ')
              .trim()
              .slice(0, 24) || 'Skin',
          u,
        };
        MIAS.push(x);
        if (!poner('skins', JSON.stringify(MIAS))) err = 'Se usa ahora, pero no hay lugar para guardarla: borrá alguna';
      }
      ult = x;
    } catch (e) {
      err = typeof e === 'string' ? e : 'No pude abrir esa imagen';
    }
  }
  if (ult) await vestir(ult.id, q);
  if (err) aviso(err);
  pintarSk();
}
// retrato: el muñeco de frente, armado con las piezas de la skin
function retrato(c, x) {
  abrirIm(x.u)
    .then(im => {
      const q = prepararSkin(im);
      if (!q) return;
      const k = q.k,
        A = q.fina ? 3 : 4,
        g = c.getContext('2d');
      c.width = 16 * k;
      c.height = 32 * k;
      const p = (sx, sy, w, h, dx, dy) => g.drawImage(q.c, sx * k, sy * k, w * k, h * k, dx * k, dy * k, w * k, h * k);
      for (const o of [0, 1]) {
        p(o ? 4 : 4, o ? 36 : 20, 4, 12, 4, 20);
        p(o ? 4 : 20, 52, 4, 12, 8, 20);
        p(20, o ? 36 : 20, 8, 12, 4, 8);
        p(44, o ? 36 : 20, A, 12, 4 - A, 8);
        p(o ? 52 : 36, 52, A, 12, 12, 8);
        p(o ? 40 : 8, 8, 8, 8, 4, 0);
      }
    })
    .catch(() => {});
}

const panelSk = MOTOR.panel('sk', {
  titulo: 'Skins',
  tecla: 'KeyK',
  boton: 'hs',
  orden: 50,
  icono: [
    '..##...##..',
    '.####.####.',
    '###########',
    '###########',
    '##.#####.##',
    '...#####...',
    '...#####...',
    '...#####...',
    '...#####...',
    '...#####...',
    '...........',
  ],
  alTocarAfuera: true,
  alAbrir: q => {
    skP = q === 1 ? 1 : 0;
    borra = null;
  },
});
MOTOR.ayuda(100, 'K abre tus skins');
const pintarSk = () => panelSk.abierto && panelSk.pintar();
const secSk = MOTOR.seccion(
  'sk',
  10,
  `<div id="sj" hidden><button class="b" type="button" data-j="0">Jugador 1</button><button class="b" type="button" data-j="1">Jugador 2</button></div>
<div id="sg"></div><button id="su" class="b g" type="button">Subir skin</button><p>PNG de Minecraft. Se guardan en este navegador.</p><input id="fs" type="file" accept="image/png,.png" multiple hidden aria-label="Subir una skin">`,
  () => {
    const q = quienSk(),
      G = document.getElementById('sg');
    document.getElementById('sj').hidden = !DIV;
    for (const b of document.querySelectorAll('#sj button')) b.setAttribute('aria-pressed', String(+b.dataset.j === q));
    G.textContent = '';
    for (const x of TODAS()) {
      const d = document.createElement('div'),
        b = document.createElement('button'),
        c = document.createElement('canvas'),
        n = document.createElement('span');
      d.className = 'cs';
      b.type = 'button';
      b.className = 'cb';
      b.setAttribute('aria-pressed', String(PUESTA[q] === x.id));
      n.textContent = x.n;
      b.append(c, n);
      b.onclick = () => {
        b.blur();
        borra = null;
        vestir(x.id, q).then(pintarSk);
      };
      retrato(c, x);
      d.append(b);
      if (MIAS.includes(x)) {
        const e = document.createElement('button');
        e.type = 'button';
        e.className = 'cx';
        e.textContent = borra === x.id ? '¿Borrar?' : '×';
        e.setAttribute('aria-label', 'Borrar ' + x.n);
        e.onclick = () => {
          if (borra !== x.id) {
            borra = x.id;
            return pintarSk();
          }
          borra = null;
          MIAS = MIAS.filter(v => v !== x);
          poner('skins', JSON.stringify(MIAS));
          PUESTA.forEach((id, i) => {
            if (id === x.id) vestir(FIJAS[Math.min(i, FIJAS.length - 1)].id, i, true);
          });
          pintarSk();
        };
        d.append(e);
      }
      G.append(d);
    }
  },
);
const fs = $('fs');
$('su').addEventListener('click', e => {
  e.currentTarget.blur();
  fs.click();
});
document.getElementById('sj').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) {
    skP = +b.dataset.j;
    b.blur();
    pintarSk();
  }
});
fs.addEventListener('change', () => {
  const l = [...fs.files];
  fs.value = '';
  subirSkins(l, quienSk());
});
// también se pueden arrastrar a la ventana: en pantalla dividida, a la mitad de cada uno
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  const l = e.dataTransfer ? [...e.dataTransfer.files].filter(f => /^image\//.test(f.type)) : [],
    lado2 = cv.width >= cv.height ? e.clientX > innerWidth / 2 : e.clientY > innerHeight / 2;
  if (l.length) subirSkins(l, panelSk.abierto ? quienSk() : DIV && lado2 ? 1 : 0);
});
MOTOR.cuando('dividida', pintarSk);
// botón en el panel de multijugador
MOTOR.cuando(
  'listo',
  () => {
    if (!PANELES.p2) return;
    const s = MOTOR.seccion(
      'p2',
      20,
      '<button id="pw" class="b" type="button">Elegir skin</button>',
      () => (s.firstChild.textContent = DIV ? 'Skin del jugador 1' : 'Elegir skin'),
    );
    s.firstChild.addEventListener('click', () => panelSk.abrir(0));
  },
  20,
);
