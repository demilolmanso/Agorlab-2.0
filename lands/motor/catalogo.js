// CATÁLOGO: los mods publicados, en Firebase (proyecto lands-f3fb5). Es una sección más de la app Mods.
// Verlos y descargarlos no pide cuenta. Subir y borrar, solo el administrador: lo que manda son las reglas de lands/firestore.rules,
// lo de acá solo decide qué botones mostrar.
// Firestore: mods/{id} tiene los datos y mods/{id}/partes/{huella}-{n} el código, en pedazos de menos de 1 MB.
// Se lee con pedidos comunes, sin librerías. El código de Google para entrar se baja solo si alguien toca "Administrar".
MOTOR.pieza('catalogo', ['mods']);

const CAT = {
  lista: null, // los publicados. null: todavía no se pidieron
  cargando: false,
  haciendo: '', // lo que está haciendo ahora, para mostrarlo
  dicho: '',
  admin: false, // se tocó "Administrar"
  auth: null,
  quien: null, // la cuenta que entró
  borra: null,
};
const CAT_ADMIN = 'cepedademian2005@gmail.com',
  CAT_CLAVE = 'AIzaSyDLyJ9dHWQ9KSVorBLD9NDy8Pdyu4W2-jQ', // es pública: identifica al proyecto, no da permisos
  CAT_URL = 'https://firestore.googleapis.com/v1/projects/lands-f3fb5/databases/(default)/documents/mods',
  CAT_SDK = 'https://www.gstatic.com/firebasejs/11.6.1/',
  CAT_TROZO = 300000; // letras por parte: como mucho 900 KB

// ---------- hablar con Firestore ----------
async function catPedir(camino, { metodo = 'GET', campos, busca = '' } = {}) {
  const corte = new AbortController(),
    reloj = setTimeout(() => corte.abort(), 45000),
    cabeza = {};
  if (campos) cabeza['Content-Type'] = 'application/json';
  try {
    if (metodo !== 'GET') cabeza.Authorization = 'Bearer ' + (await CAT.quien.getIdToken());
    const r = await fetch(CAT_URL + camino + '?key=' + CAT_CLAVE + busca, {
      method: metodo,
      headers: cabeza,
      body: campos && JSON.stringify({ fields: campos }),
      signal: corte.signal,
    });
    if (r.ok) return await r.json();
    throw new Error(
      r.status === 403
        ? 'Esta cuenta no tiene permiso para hacer eso.'
        : r.status === 404
          ? 'Ese mod cambió recién: actualizá el catálogo y probá de nuevo.'
          : r.status === 429
            ? 'El catálogo llegó al límite de uso de hoy.'
            : 'El catálogo no responde (error ' + r.status + ').',
    );
  } catch (e) {
    if (e.name === 'AbortError' || e instanceof TypeError)
      throw new Error('No pude conectarme al catálogo. Fijate si tenés internet.');
    throw e;
  } finally {
    clearTimeout(reloj);
  }
}
const catTexto = v => ({ stringValue: String(v) }),
  catNumero = v => ({ integerValue: String(v) });
// lo que llega, revisado. null si no sirve
function catLeer(d) {
  const f = d.fields || {},
    t = k => (f[k] && f[k].stringValue) || '',
    n = k => +((f[k] && f[k].integerValue) || 0),
    id = String(d.name).split('/').pop(),
    m = {
      id,
      nombre: corto(t('nombre') || id, 40),
      version: corto(t('version') || '1', 12),
      autor: corto(t('autor'), 30),
      descripcion: corto(t('descripcion'), 200),
      necesita: t('necesita').split(',').filter(Boolean).slice(0, 20),
      motor: n('motor') || 1,
      largo: n('largo'),
      partes: n('partes'),
      h: t('h'),
    };
  const bien =
    /^[a-z0-9][a-z0-9-]{1,39}$/.test(id) &&
    /^[0-9a-f]{64}$/.test(m.h) &&
    m.largo > 0 &&
    m.largo <= MOD_MAX &&
    m.partes > 0 &&
    m.partes <= 80;
  return bien ? m : null;
}
async function catTraer() {
  if (CAT.cargando) return;
  CAT.cargando = true;
  MOTOR.pintar('mods');
  try {
    const l = [];
    let sigue = '';
    do {
      const r = await catPedir('', { busca: '&pageSize=100' + (sigue && '&pageToken=' + encodeURIComponent(sigue)) });
      l.push(...(r.documents || []));
      sigue = r.nextPageToken || '';
    } while (sigue && l.length < 1000);
    CAT.lista = l
      .map(catLeer)
      .filter(m => m && !PARTES.has(m.id))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
    CAT.dicho = '';
  } catch (e) {
    CAT.dicho = e.message;
  }
  CAT.cargando = false;
  MOTOR.pintar('mods');
}
// una cosa por vez, contando cómo va
async function catHacer(que, fn) {
  if (CAT.haciendo) return;
  CAT.haciendo = que;
  CAT.dicho = '';
  CAT.borra = null;
  MOTOR.pintar('mods');
  try {
    await fn();
  } catch (e) {
    CAT.dicho = e.message || String(e);
  }
  CAT.haciendo = '';
  MOTOR.pintar('mods');
}
const catVa = t => {
  CAT.haciendo = t;
  MOTOR.pintar('mods');
};

// ---------- descargar ----------
async function catBajar(m) {
  const l = [];
  for (let i = 0; i < m.partes; i++) {
    catVa('Descargando ' + m.nombre + (m.partes > 1 ? '… ' + Math.round((i / m.partes) * 100) + '%' : '…'));
    const d = await catPedir('/' + m.id + '/partes/' + m.h + '-' + i);
    l.push((d.fields && d.fields.t && d.fields.t.stringValue) || '');
  }
  const t = l.join('');
  if (huellaDe(t) !== m.h) throw new Error('"' + m.nombre + '" llegó dañado: probá de nuevo.');
  return t;
}
const catMio = id => MODS.mios.map(x => ({ x, m: leerMod(x.t) })).find(q => q.m.id === id);
// el mod y los que necesita, si también están en el catálogo y faltan
function catConLosSuyos(m, ya = new Map()) {
  if (ya.has(m.id)) return ya;
  ya.set(m.id, m);
  for (const n of m.necesita) {
    const q = CAT.lista.find(x => x.id === n);
    if (q && !MOTOR.piezas.includes(n) && !catMio(n)) catConLosSuyos(q, ya);
  }
  return ya;
}
const catAgregar = m =>
  catHacer('Descargando ' + m.nombre + '…', async () => {
    if (m.motor > MOTOR.version) throw new Error('"' + m.nombre + '" necesita una versión más nueva del juego.');
    const textos = [];
    for (const q of catConLosSuyos(m).values()) textos.push(await catBajar(q));
    await agregarMods(textos);
  });

// ---------- administrar ----------
const catScript = url =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = ok;
    s.onerror = () => {
      s.remove();
      no(new Error('No pude cargar la entrada con Google.'));
    };
    document.head.append(s);
  });
const catAdministrar = () =>
  catHacer('Preparando…', async () => {
    if (!CAT.auth) {
      if (!window.firebase) await catScript(CAT_SDK + 'firebase-app-compat.js');
      if (!firebase.auth) await catScript(CAT_SDK + 'firebase-auth-compat.js');
      const app = firebase.initializeApp(
        { apiKey: CAT_CLAVE, authDomain: 'lands-f3fb5.firebaseapp.com', projectId: 'lands-f3fb5' },
        'lands-mods',
      );
      CAT.auth = app.auth();
      // espera a saber si ya había entrado antes
      await new Promise(ok =>
        CAT.auth.onAuthStateChanged(u => {
          CAT.quien = u && u.email === CAT_ADMIN ? u : null;
          ok();
          MOTOR.pintar('mods');
        }),
      );
    }
    CAT.admin = true;
  });
const catEntrar = () =>
  catHacer('Esperando a Google…', async () => {
    const g = new firebase.auth.GoogleAuthProvider();
    g.setCustomParameters({ prompt: 'select_account' });
    let r;
    try {
      r = await CAT.auth.signInWithPopup(g);
    } catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      throw new Error(
        /unauthorized-domain/.test(e.code)
          ? 'Falta autorizar esta página en Firebase: Authentication, Configuración, Dominios autorizados.'
          : /operation-not-supported/.test(e.code)
            ? 'Desde un archivo suelto no se puede entrar: abrí el juego desde su página web.'
            : /popup-blocked/.test(e.code)
              ? 'El navegador bloqueó la ventana de Google: permitila y probá de nuevo.'
              : 'No pude entrar con Google (' + (e.code || e.message) + ').',
      );
    }
    if (r.user.email !== CAT_ADMIN) {
      await CAT.auth.signOut();
      throw new Error('Esa cuenta no es la del administrador.');
    }
  });

// corta el código sin partir un emoji al medio
function catPartir(t) {
  const l = [];
  for (let i = 0; i < t.length;) {
    let f = Math.min(t.length, i + CAT_TROZO);
    if (f < t.length && /[\ud800-\udbff]/.test(t[f - 1])) f--;
    l.push(t.slice(i, f));
    i = f;
  }
  return l;
}
async function catBorrarPartes(m) {
  for (let i = 0; i < m.partes; i++) await catPedir('/' + m.id + '/partes/' + m.h + '-' + i, { metodo: 'DELETE' });
}
async function catSubirUno(t) {
  const m = leerMod(t);
  if (!m.id) throw new Error(m);
  try {
    compilar(m);
  } catch (e) {
    throw new Error('El código de "' + m.nombre + '" está mal escrito: ' + contarFalla(m, e));
  }
  // primero las partes nuevas y al final los datos: mientras tanto, los demás siguen viendo la versión anterior
  const l = catPartir(m.t),
    antes = CAT.lista.find(x => x.id === m.id);
  for (let i = 0; i < l.length; i++) {
    catVa('Subiendo ' + m.nombre + (l.length > 1 ? '… ' + Math.round((i / l.length) * 100) + '%' : '…'));
    await catPedir('/' + m.id + '/partes/' + m.h + '-' + i, { metodo: 'PATCH', campos: { t: catTexto(l[i]) } });
  }
  await catPedir('/' + m.id, {
    metodo: 'PATCH',
    campos: {
      nombre: catTexto(m.nombre),
      version: catTexto(m.version),
      autor: catTexto(m.autor),
      descripcion: catTexto(m.descripcion),
      necesita: catTexto(m.necesita.join(',')),
      motor: catNumero(m.motor),
      largo: catNumero(m.t.length),
      partes: catNumero(l.length),
      h: catTexto(m.h),
      subido: { timestampValue: new Date().toISOString() },
    },
  });
  // ya está publicado: si las partes viejas no se pueden borrar, solo ocupan lugar
  if (antes && antes.h !== m.h) await catBorrarPartes(antes).catch(() => {});
  return m.nombre;
}
const catSubir = textos =>
  catHacer('Subiendo…', async () => {
    const bien = [],
      mal = [];
    await catTraer(); // por si se publicó algo desde otro lado
    if (CAT.dicho) throw new Error(CAT.dicho);
    for (const t of textos)
      try {
        bien.push(await catSubirUno(t));
      } catch (e) {
        mal.push(e.message);
      }
    if (bien.length) await catTraer();
    CAT.dicho = [bien.length && 'Publicado: ' + bien.join(', ') + '.', ...mal].filter(Boolean).join(' ');
  });
const catBorrar = m =>
  catHacer('Borrando ' + m.nombre + '…', async () => {
    await catPedir('/' + m.id, { metodo: 'DELETE' });
    await catBorrarPartes(m).catch(() => {});
    await catTraer();
    CAT.dicho = 'Borrado del catálogo: ' + m.nombre + '.';
  });

// ---------- la sección ----------
MOTOR.estilo(
  '#cat{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid #ffffff26}#cat>div{display:flex;flex-direction:column;gap:8px}#cat .fi{display:flex;flex-direction:row;flex-wrap:wrap;gap:8px}#cat .mo b{font-size:14px}',
);
MOTOR.seccion(
  'mods',
  20,
  `<div id="cat"><b>Catálogo</b><p id="caw" role="status"></p><div id="cal"></div><div id="caa"></div><input id="caf" type="file" multiple hidden aria-label="Subir un archivo de mod al catálogo"></div>`,
  catPintar,
);
function catPintar() {
  // mientras se decide si usar los mods de una partida, no molestar
  $('cat').hidden = !!MODS.oferta;
  const l = $('cal'),
    a = $('caa'),
    ocupado = !!CAT.haciendo,
    dicho =
      CAT.haciendo ||
      CAT.dicho ||
      (CAT.cargando ? 'Buscando mods…' : CAT.lista && !CAT.lista.length ? 'Todavía no hay mods publicados.' : ''),
    tocar = (t, f, c) => {
      const b = boton(t, f, c);
      b.disabled = ocupado;
      return b;
    },
    fila = (...bs) => {
      const d = document.createElement('div');
      d.className = 'fi';
      d.append(...bs);
      return d;
    };
  $('caw').textContent = dicho;
  $('caw').hidden = !dicho;
  l.textContent = a.textContent = '';
  for (const m of CAT.lista || []) {
    const e = document.createElement('div'),
      n = document.createElement('b'),
      mio = catMio(m.id),
      b = document.createElement('div');
    e.className = 'mo';
    n.textContent = m.nombre;
    e.append(
      n,
      parrafo((m.descripcion ? m.descripcion + ' ' : '') + 'Versión ' + m.version + (m.autor ? ', de ' + m.autor : '') + '.'),
    );
    if (mio && mio.m.h === m.h) e.append(parrafo('Ya lo tenés.'));
    else b.append(tocar(mio ? 'Actualizar' : 'Agregar', () => catAgregar(m), 'b g'));
    if (CAT.admin && CAT.quien)
      b.append(
        tocar(CAT.borra === m.id ? '¿Borrar para todos?' : 'Borrar del catálogo', () => {
          if (CAT.borra === m.id) return catBorrar(m);
          CAT.borra = m.id;
          MOTOR.pintar('mods');
        }),
      );
    if (b.children.length) e.append(b);
    l.append(e);
  }
  const abajo = [tocar('Actualizar catálogo', catTraer)];
  if (!CAT.admin) abajo.push(tocar('Administrar', catAdministrar));
  else if (!CAT.quien) abajo.push(tocar('Entrar con Google', catEntrar, 'b g'));
  else {
    abajo.push(
      tocar('Subir archivo', () => $('caf').click(), 'b g'),
      tocar('Salir', () => CAT.auth.signOut()),
    );
    // los que ya están en este navegador se suben de un toque
    const faltan = MODS.mios.map(x => leerMod(x.t)).filter(m => m.id && !(CAT.lista || []).some(q => q.h === m.h));
    if (faltan.length) {
      a.append(parrafo('Tus mods que no están publicados, o que cambiaron:'));
      a.append(fila(...faltan.map(m => tocar('Subir ' + m.nombre, () => catSubir([m.t])))));
    }
  }
  a.append(fila(...abajo));
}
$('caf').addEventListener('change', async () => {
  const l = [...$('caf').files];
  $('caf').value = '';
  if (l.length) catSubir(await Promise.all(l.map(textoDe)));
});
// se busca recién al abrir la app: quien no la usa no gasta nada
MOTOR.cuando('panel', (id, abierto) => {
  if (id === 'mods' && abierto && !CAT.lista) catTraer();
});
