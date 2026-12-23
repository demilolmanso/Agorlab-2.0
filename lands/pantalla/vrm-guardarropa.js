// GUARDARROPA VRM: los personajes VRM guardados, en la misma lista que las skins de Minecraft.
// Da: ponerVRM(jugador, id), sacarVRM(jugador), subirVRM(archivos, 0 o 1), window.VRM para los mods.
MOTOR.pieza('vrm-guardarropa', ['vrm-cuerpo', 'guardarropa']);

// ---------- dónde se guardan: en este navegador ----------
const enMemoria = new Map(); // por si el navegador no deja guardar (modo incógnito)
const cajon = (modo, fn) =>
  new Promise((ok, no) => {
    const r = indexedDB.open(JUEGO.clave + '-vrm', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('lista', { keyPath: 'id' });
      r.result.createObjectStore('datos');
    };
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const d = r.result;
      try {
        const t = d.transaction(['lista', 'datos'], modo),
          q = fn(t.objectStore('lista'), t.objectStore('datos'));
        t.oncomplete = () => {
          d.close();
          ok(q && q.result);
        };
        t.onabort = t.onerror = () => {
          d.close();
          no(t.error);
        };
      } catch (e) {
        d.close();
        no(e);
      }
    };
  });
let FICHAS = []; // {id, n, autor, foto, mia, uso, peso}
const MIOS = () => FICHAS.filter(f => f.mia).sort((a, b) => a.mia - b.mia);
const datosDe = async id => {
  if (enMemoria.has(id)) return enMemoria.get(id);
  try {
    const d = await cajon('readonly', (l, x) => x.get(id));
    return d ? new Uint8Array(d) : null;
  } catch (_) {
    return null;
  }
};
async function guardarFicha(f, datos) {
  FICHAS = [...FICHAS.filter(x => x.id !== f.id), f];
  try {
    await cajon('readwrite', (l, x) => {
      l.put(f);
      if (datos) x.put(datos.slice().buffer, f.id);
    });
    return true;
  } catch (_) {
    if (datos) enMemoria.set(f.id, datos);
    return false;
  }
}
async function borrarFicha(id) {
  FICHAS = FICHAS.filter(f => f.id !== id);
  enMemoria.delete(id);
  try {
    await cajon('readwrite', (l, x) => {
      l.delete(id);
      x.delete(id);
    });
  } catch (_) {}
}
const listas = cajon('readonly', l => l.getAll())
  .then(l => {
    FICHAS = (l || []).filter(f => f && typeof f.id === 'string');
    // los que llegaron de otros se guardan para no bajarlos de nuevo, pero no para siempre
    const o = FICHAS.filter(f => !f.mia).sort((a, b) => b.uso - a.uso);
    for (const f of o.slice(16)) borrarFicha(f.id);
  })
  .catch(() => {});
// huella del archivo: dos iguales son el mismo personaje, y sirve para saber si llegó entero
const huellaV = b => {
  let a = 0xdeadbeef ^ b.length,
    c = 0x41c6ce57 ^ b.length;
  for (let i = 0; i < b.length; i++) {
    a = Math.imul(a ^ b[i], 2654435761);
    c = Math.imul(c ^ b[i], 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(c ^ (c >>> 13), 3266489909);
  c = Math.imul(c ^ (c >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 'v' + (a >>> 0).toString(16).padStart(8, '0') + (c >>> 0).toString(16).padStart(8, '0');
};
const idBien = id => typeof id === 'string' && /^v[0-9a-f]{16}$/.test(id);

// ---------- ponérselo a alguien ----------
const MODELOS = new Map(); // id → promesa
function modelo(id) {
  if (!MODELOS.has(id)) {
    const p = (async () => {
      const d = await datosDe(id);
      if (!d) throw 'Ese personaje ya no está guardado';
      return armarModelo(id, d);
    })();
    MODELOS.set(id, p);
    p.catch(() => MODELOS.delete(id));
  }
  const p = MODELOS.get(id);
  MODELOS.delete(id);
  MODELOS.set(id, p);
  return p;
}
// saca de la placa los que ya no usa nadie, menos los últimos: por si se los vuelven a poner
function limpiarModelos() {
  const libres = [...MODELOS].filter(([id]) => !TODOS().some(j => j.vrmQ === id));
  for (const [id, p] of libres.slice(0, Math.max(0, libres.length - (MOBILE ? 1 : 3)))) {
    MODELOS.delete(id);
    p.then(soltarModelo, () => {});
  }
}
function sacarVRM(j) {
  j.vrmQ = '';
  if (j.vrm) {
    if (j.vrm.tx) gl.deleteTexture(j.vrm.tx);
    j.vrm = null;
    j.P.pj = j.P.pj.ax === PJ3.ax ? PJ3 : PJ4;
  }
}
async function ponerVRM(j, id) {
  j.vrmQ = id;
  const m = await modelo(id);
  if (j.vrmQ !== id) return;
  if (j.vrm && j.vrm.tx) gl.deleteTexture(j.vrm.tx);
  j.vrm = cuerpoDe(m);
  limpiarModelos();
  return m;
}
MOTOR.cuando('saleJugador', j => {
  sacarVRM(j);
  limpiarModelos();
});

// ---------- el guardarropa ----------
let PUESTOS = [null, null];
try {
  const l = JSON.parse(leer('vrm-puesto') || '[]');
  PUESTOS = [0, 1].map(i => (idBien(l[i]) ? l[i] : null));
} catch (_) {}
// se anota en los dos lados: hay navegadores que, si se recarga enseguida, pierden lo último de localStorage
const anotarPuestos = () => {
  poner('vrm-puesto', JSON.stringify(PUESTOS));
  cajon('readwrite', (l, x) => void x.put(PUESTOS.slice(), 'puestos')).catch(() => {});
};
async function recordarPuestos() {
  await listas;
  const l = await cajon('readonly', (l, x) => x.get('puestos')).catch(() => null);
  if (Array.isArray(l)) PUESTOS = [0, 1].map(i => (idBien(l[i]) ? l[i] : null));
}
async function vestirVRM(id, q, callado) {
  const f = FICHAS.find(x => x.id === id),
    j = JUG[q];
  PUESTOS[q] = id;
  anotarPuestos();
  if (!j || (q && !DIV)) return;
  try {
    await ponerVRM(j, id);
  } catch (e) {
    PUESTOS[q] = null;
    anotarPuestos();
    sacarVRM(j);
    aviso(typeof e === 'string' ? e : 'No pude abrir ese personaje', 5000);
    if (typeof e !== 'string') console.error(e);
    return;
  }
  if (!q) anunciar();
  if (callado) return;
  aviso((f ? f.n : 'Personaje') + (q ? ' en el jugador 2' : ': puesto'));
  if (!(MOTOR.menuAbierto && MOTOR.menuAbierto())) {
    j.CAM.fp = false;
    j.CAM.fr = true;
  }
}
// elegir una skin de Minecraft saca el VRM
MOTOR.reemplazar('vestir', antes => (id, q, callado) => {
  if (!callado) {
    PUESTOS[q] = null;
    anotarPuestos();
    if (JUG[q] && JUG[q].vrmQ) {
      sacarVRM(JUG[q]);
      limpiarModelos();
      if (!q) anunciar();
    }
  }
  return antes(id, q, callado);
});
let subiendo = false;
async function subirVRM(l, q) {
  if (subiendo) return aviso('Esperá: todavía estoy preparando el otro');
  subiendo = true;
  let ult = null;
  for (const f of l) {
    try {
      if (f.size > TOPE_MB * 1e6) throw `Pesa demasiado: hasta ${TOPE_MB} MB`;
      aviso('Preparando a ' + f.name.replace(/\.vrm$/i, '').slice(0, 30) + '… (puede tardar unos segundos)', 60000);
      await new Promise(r => setTimeout(r, 60));
      await listas;
      const { cab, datos } = await cocinar(await f.arrayBuffer(), f.name);
      if (datos.length > TOPE_COCIDO) throw 'Ese personaje es demasiado pesado, aun achicándolo';
      const id = huellaV(datos),
        ya = FICHAS.find(x => x.id === id);
      enMemoria.set(id, datos);
      const m = await modelo(id),
        ficha = {
          id,
          n: cab.n,
          autor: cab.autor,
          foto: retratoVRM(m),
          mia: (ya && ya.mia) || Date.now(),
          uso: Date.now(),
          peso: datos.length,
        };
      if (await guardarFicha(ficha, datos)) enMemoria.delete(id);
      else aviso('Se usa ahora, pero no hay lugar para guardarlo', 5000);
      ult = id;
    } catch (e) {
      if (typeof e !== 'string') console.error(e);
      aviso(typeof e === 'string' ? e : 'No pude abrir ese VRM', 6000);
      subiendo = false;
      pintarSk();
      return;
    }
  }
  subiendo = false;
  if (ult) await vestirVRM(ult, q);
  pintarSk();
}
const esVRM = f => /\.vrm$/i.test(f.name || '');
// el mismo botón de subir y el mismo arrastrar de las skins
MOTOR.reemplazar('subirSkins', antes => async (l, q) => {
  const v = [...l].filter(esVRM),
    o = [...l].filter(f => !esVRM(f));
  if (o.length) await antes(o, q);
  if (v.length) await subirVRM(v, q);
});
addEventListener(
  'drop',
  e => {
    const l = e.dataTransfer ? [...e.dataTransfer.files] : [];
    if (!l.some(esVRM)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const lado2 = cv.width >= cv.height ? e.clientX > innerWidth / 2 : e.clientY > innerHeight / 2;
    subirSkins(l, panelSk.abierto ? quienSk() : DIV && lado2 ? 1 : 0);
  },
  true,
);
$('fs').accept = 'image/png,.png,.vrm,model/gltf-binary,application/octet-stream';
$('su').textContent = 'Subir skin o personaje VRM';
secSk.querySelector('p').textContent = 'PNG de Minecraft o personaje .vrm. Se guardan en este navegador.';
// retrato: de frente, con los brazos colgando
function retratoVRM(m) {
  const C = cuerpoDe(m),
    W = 96,
    H = 192,
    quietoK = new Float32Array(156);
  for (let q = 0; q < 13; q++) {
    ponerHueso(quietoK, q, [0, 0, 0, 1], [0, 0, 0], 0, 0);
  }
  posarVRM({ BN: quietoK, P: { x: 0, y: 0, z: 0, pj: PJ4 }, WR: { x: 0, z: 0 }, AC: { lk: 0 } }, C, 0);
  const antes = gl.getParameter(gl.FRAMEBUFFER_BINDING),
    vp = gl.getParameter(gl.VIEWPORT),
    f = gl.createFramebuffer(),
    t = gl.createTexture(),
    z = gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE0 + U_EM);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W * 2, H * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.bindRenderbuffer(gl.RENDERBUFFER, z);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W * 2, H * 2);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
  gl.viewport(0, 0, W * 2, H * 2);
  const col = gl.getParameter(gl.COLOR_CLEAR_VALUE);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0 + U_EM);
  gl.bindTexture(gl.TEXTURE_2D, BLANCA);
  const { p, u } = PVR,
    h = m.alto * 1.3,
    s = 2 / h;
  gl.useProgram(p);
  // de frente y sin perspectiva: el personaje mira hacia +z
  gl.uniformMatrix4fv(u.uVP, false, [s * 2, 0, 0, 0, 0, s, 0, 0, 0, 0, -0.2, 0, 0, -0.98, 0, 1]);
  gl.uniform3f(u.uOf, 0, -Math.min(0, C.X[1] - m.pierna), 0);
  piezas(u, C, 0, false);
  const px = new Uint8Array(W * H * 16);
  gl.readPixels(0, 0, W * 2, H * 2, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, antes);
  gl.viewport(...vp);
  gl.clearColor(...col);
  gl.deleteFramebuffer(f);
  gl.deleteTexture(t);
  gl.deleteRenderbuffer(z);
  gl.deleteTexture(C.tx);
  const a = document.createElement('canvas'),
    b = document.createElement('canvas');
  a.width = W * 2;
  a.height = H * 2;
  const im = new ImageData(W * 2, H * 2);
  for (let y = 0; y < H * 2; y++) im.data.set(px.subarray((H * 2 - 1 - y) * W * 8, (H * 2 - y) * W * 8), y * W * 8);
  // el alfa solo dice si hay personaje o no
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] ? 255 : 0;
  a.getContext('2d').putImageData(im, 0, 0);
  b.width = W;
  b.height = H;
  const g = b.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(a, 0, 0, W, H);
  return b.toDataURL('image/png');
}
// en la misma grilla que las skins
let borraV = null;
{
  const s = PANELES.sk.secciones.find(x => x.el === secSk),
    antes = s.pintar;
  s.pintar = () => {
    antes();
    const q = quienSk(),
      G = $('sg');
    if (PUESTOS[q]) for (const b of G.querySelectorAll('.cb')) b.setAttribute('aria-pressed', 'false');
    for (const f of MIOS()) {
      const d = document.createElement('div'),
        b = document.createElement('button'),
        c = document.createElement('img'),
        n = document.createElement('span'),
        e = document.createElement('button');
      d.className = 'cs';
      b.type = e.type = 'button';
      b.className = 'cb';
      b.setAttribute('aria-pressed', String(PUESTOS[q] === f.id));
      if (f.autor) b.title = f.n + ', de ' + f.autor;
      c.src = f.foto;
      c.alt = '';
      c.style.cssText = 'width:48px;height:96px;flex:none';
      n.textContent = f.n;
      n.style.cssText = 'max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      b.append(c, n);
      b.onclick = () => {
        b.blur();
        borraV = null;
        vestirVRM(f.id, q).then(pintarSk);
      };
      e.className = 'cx';
      e.textContent = borraV === f.id ? '¿Borrar?' : '×';
      e.setAttribute('aria-label', 'Borrar ' + f.n);
      e.onclick = async () => {
        if (borraV !== f.id) {
          borraV = f.id;
          return pintarSk();
        }
        borraV = null;
        PUESTOS.forEach((id, i) => {
          if (id !== f.id) return;
          PUESTOS[i] = null;
          if (JUG[i] && !JUG[i].red) sacarVRM(JUG[i]);
          if (!i) anunciar();
        });
        anotarPuestos();
        await borrarFicha(f.id);
        limpiarModelos();
        pintarSk();
      };
      d.append(b, e);
      if (f.receta) {
        const a = document.createElement('button');
        a.type = 'button';
        a.className = 'ts';
        a.textContent = 'Editar';
        a.setAttribute('aria-label', 'Editar ' + f.n);
        a.onclick = () => abrirCreador(f, q);
        d.append(a);
      }
      G.append(d);
    }
  };
}
MOTOR.cuando(
  'listo',
  async () => {
    await recordarPuestos();
    if (PUESTOS[0] && FICHAS.some(f => f.id === PUESTOS[0])) vestirVRM(PUESTOS[0], 0, true);
    pintarSk();
  },
  30,
);
MOTOR.cuando('dividida', async () => {
  await listas;
  if (DIV && PUESTOS[1] && FICHAS.some(f => f.id === PUESTOS[1])) vestirVRM(PUESTOS[1], 1, true);
});

// ---------- para los mods ----------
// VRM.lista(), VRM.poner(jugador, id), VRM.sacar(jugador)
window.VRM = {
  lista: () => MIOS().map(f => ({ id: f.id, n: f.n, foto: f.foto })),
  poner: ponerVRM,
  sacar: j => {
    sacarVRM(j);
    limpiarModelos();
  },
  subir: subirVRM,
  crear: (f, q) => abrirCreador(f, q),
};
