// ==================== las partidas, en la cuenta de Google de cada uno ====================
// Pedido el 27/12/2026. Es opcional: sin entrar, todo sigue igual, en el navegador. Entrando, cada partida se copia a Firebase (proyecto lands-f3fb5):
// jugadores/{uid}/partidas/{id} tiene los datos y .../partes/{huella}-{n} el contenido, comprimido y en pedazos. Lo que manda son las reglas de lands/firestore.rules:
// cada uno lee y escribe solo lo suyo. Lo del navegador sigue siendo lo primero, así se juega sin internet.
// Nunca se pierde nada: si la misma partida cambió en dos aparatos, quedan las dos.
const NUBE = { corriendo: null, dicho: '', mal: false, listo: false, yo: null, espera: null };
{
  const CLAVE = 'AIzaSyDLyJ9dHWQ9KSVorBLD9NDy8Pdyu4W2-jQ', // es pública: identifica al proyecto, no da permisos
    DOCS = 'https://firestore.googleapis.com/v1/projects/lands-f3fb5/databases/(default)/documents/jugadores/',
    SDK = 'https://www.gstatic.com/firebasejs/11.6.1/',
    TROZO = 900000, // letras por pedazo, múltiplo de 4: 675 KB. El límite es 1 MB
    CADA = 180; // en modo libre, cada cuántos segundos se sube si cambió
  let auth = null,
    cargando = null,
    turno = 0;
  // lo que se sabe de cada cuenta: { on, uid, c: { uid: { v: { partida: { h, m, t } }, b: [borradas acá que falta avisar] } } }
  // h y m: cómo era la última vez que acá y allá había lo mismo. t: se jugó acá desde entonces
  const nota = () => {
      try {
        const q = JSON.parse(leer('nube') || '{}');
        return q && typeof q === 'object' ? { on: !!q.on, uid: q.uid, c: q.c || {} } : { c: {} };
      } catch (_) {
        return { c: {} };
      }
    },
    anotarN = fn => {
      const q = nota();
      fn(q, (q.c[q.uid] ||= { v: {}, b: [] }));
      poner('nube', JSON.stringify(q));
    },
    mia = () => nota().c[nota().uid] || { v: {}, b: [] },
    decir = (t, mal = false) => {
      NUBE.dicho = t;
      NUBE.mal = mal;
      if (['lista', 'nube'].includes(INICIO.ver)) INICIO.pintar();
      MOTOR.pintar('partidas');
    },
    puede = typeof CompressionStream !== 'undefined' && !!globalThis.crypto?.subtle && /^https?:$/.test(location.protocol);
  // ---------- hablar con Firebase ----------
  const script = url =>
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = url;
      s.onload = ok;
      s.onerror = () => (s.remove(), no(new Error('No me pude conectar con Google.')));
      document.head.append(s);
    });
  const cargar = () =>
    (cargando ||= (async () => {
      if (!window.firebase) await script(SDK + 'firebase-app-compat.js');
      if (!firebase.auth) await script(SDK + 'firebase-auth-compat.js');
      auth = firebase.initializeApp({ apiKey: CLAVE, authDomain: 'lands-f3fb5.firebaseapp.com', projectId: 'lands-f3fb5' }, 'lands-partidas').auth();
      // espera a saber si ya había entrado antes
      await new Promise(ok => auth.onAuthStateChanged(u => ((NUBE.yo = u), ok())));
      NUBE.listo = true;
    })().catch(e => {
      cargando = null;
      throw e;
    }));
  async function pedir_(camino, { metodo = 'GET', campos, busca = '', falta } = {}) {
    const corte = new AbortController(),
      reloj = setTimeout(() => corte.abort(), 45000);
    try {
      const r = await fetch(DOCS + NUBE.yo.uid + '/partidas' + camino + '?key=' + CLAVE + busca, {
        method: metodo,
        headers: { Authorization: 'Bearer ' + (await NUBE.yo.getIdToken()), ...(campos ? { 'Content-Type': 'application/json' } : {}) },
        body: campos && JSON.stringify({ fields: campos }),
        signal: corte.signal,
      });
      if (r.ok) return await r.json();
      if (r.status === 404 && falta) return null;
      const t = await r.text().catch(() => '');
      if (/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(t) || r.status === 409) throw Object.assign(new Error('Se estaba guardando desde otro lado.'), { choque: true });
      throw new Error(
        r.status === 403 || r.status === 401
          ? 'Tu cuenta todavía no tiene permiso para guardar.'
          : r.status === 429
            ? 'Se llegó al límite de uso de hoy. Mañana sigue solo.'
            : 'La cuenta no responde (error ' + r.status + ').',
      );
    } catch (e) {
      if (e.name === 'AbortError' || e instanceof TypeError || /network-request-failed/.test(e.code)) throw new Error('No hay conexión con tu cuenta.');
      throw e;
    } finally {
      clearTimeout(reloj);
    }
  }
  const T_ = v => ({ stringValue: String(v ?? '') }),
    N_ = v => ({ integerValue: String(Math.round(+v || 0)) });
  // lo que llega, revisado
  const leerDoc = d => {
    const f = d.fields || {},
      t = k => f[k]?.stringValue || '',
      n = k => +(f[k]?.integerValue || 0),
      q = {
        id: String(d.name).split('/').pop(),
        ut: d.updateTime,
        nombre: t('nombre').slice(0, 30) || 'Partida',
        modo: t('modo'),
        dia: n('dia') || 1,
        jugada: n('jugada'),
        mini: t('mini'),
        h: t('h'),
        partes: n('partes'),
        mundo: !!n('mundo'),
        borrada: !!n('borrada'),
      };
    q.m = q.nombre + '|' + q.modo;
    return /^[a-z0-9]{4,40}$/.test(q.id) && (q.borrada || (['libre', 'progresion'].includes(q.modo) && /^[0-9a-f]{64}$/.test(q.h) && q.partes > 0 && q.partes <= 40)) ? q : null;
  };
  async function listar() {
    const l = [];
    let sigue = '';
    do {
      const r = await pedir_('', { busca: '&pageSize=100' + (sigue && '&pageToken=' + encodeURIComponent(sigue)) });
      l.push(...(r.documents || []));
      sigue = r.nextPageToken || '';
    } while (sigue && l.length < 500);
    return new Map(
      l
        .map(leerDoc)
        .filter(Boolean)
        .map(q => [q.id, q]),
    );
  }
  // ---------- el contenido ----------
  const texto = d => JSON.stringify(Object.keys(d).sort().map(k => [k, d[k]])),
    huella_ = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join(''),
    pasarPor = (b, s) => new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer();
  async function comprimir(t) {
    const b = new Uint8Array(await pasarPor(new TextEncoder().encode(t), new CompressionStream('gzip'))),
      l = [];
    for (let i = 0; i < b.length; i += 32766) l.push(btoa(String.fromCharCode(...b.subarray(i, i + 32766))));
    return l.join('').match(new RegExp('.{1,' + TROZO + '}', 'g'));
  }
  async function descomprimir(l) {
    const b = Uint8Array.from(atob(l.join('')), c => c.charCodeAt(0));
    return new TextDecoder().decode(await pasarPor(b, new DecompressionStream('gzip')));
  }
  const borrarPartes = async n => {
    for (let i = 0; i < n.partes; i++) await pedir_('/' + n.id + '/partes/' + n.h + '-' + i, { metodo: 'DELETE' });
  };
  // primero los pedazos y al final los datos: si se corta por la mitad, allá sigue lo anterior.
  // Y los datos solo entran si nadie los cambió desde que se miró
  async function subir(p, t, h, n, mundo) {
    if (n?.h !== h) {
      const l = await comprimir(t);
      for (let i = 0; i < l.length; i++) await pedir_('/' + p.id + '/partes/' + h + '-' + i, { metodo: 'PATCH', campos: { t: { bytesValue: l[i] } } });
      p = { ...p, partes: l.length };
    } else p = { ...p, partes: n.partes };
    await pedir_('/' + p.id, {
      metodo: 'PATCH',
      busca: n ? '&currentDocument.updateTime=' + encodeURIComponent(n.ut) : '&currentDocument.exists=false',
      campos: {
        nombre: T_(p.nombre),
        modo: T_(p.modo),
        dia: N_(p.dia || 1),
        jugada: N_(p.jugada || Date.now()),
        mini: T_(typeof p.mini === 'string' && p.mini.length < 60000 ? p.mini : ''),
        h: T_(h),
        partes: N_(p.partes),
        mundo: N_(mundo ? 1 : 0),
        borrada: N_(0),
      },
    });
    if (n && !n.borrada && n.h !== h) await borrarPartes(n).catch(() => {});
    quedo(p.id, h, p.nombre + '|' + p.modo);
  }
  // acá y allá hay lo mismo
  function quedo(id, h, m) {
    anotarN((_, c) => (c.v[id] = { h, m, ...(JUGANDO && id === ACTUAL?.id && c.v[id]?.t ? { t: 1 } : {}) }));
    marcarCuenta(id, { cuenta: nota().uid });
  }
  function marcarCuenta(id, q) {
    guardarLista(leerLista().map(p => (p.id === id ? { ...p, ...q } : p)));
    if (ACTUAL?.id === id) Object.assign(ACTUAL, q);
  }
  async function bajar(n, sigo) {
    const l = [];
    for (let i = 0; i < n.partes; i++) l.push((await pedir_('/' + n.id + '/partes/' + n.h + '-' + i)).fields?.t?.bytesValue || '');
    const t = await descomprimir(l);
    if ((await huella_(t)) !== n.h) throw new Error('"' + n.nombre + '" llegó dañada. Lo que tenías sigue igual.');
    const datos = Object.fromEntries(JSON.parse(t).filter(([k, v]) => ES_MUNDO.test(k) && typeof v === 'string')),
      p = { id: n.id, nombre: n.nombre, modo: n.modo, dia: n.dia, jugada: n.jugada, sinRuta: true, cuenta: nota().uid, ...(n.mini.startsWith('data:image/png') ? { mini: n.mini } : {}) };
    if (!sigo()) return;
    await archivar(n.id, datos);
    if (!sigo()) return;
    const l2 = leerLista();
    if (n.id === ACTUAL?.id) {
      // la que está puesta: se cambia y se abre todo de nuevo. Si se corta justo acá, el cambio se termina al volver a abrir
      trabado = true;
      poner('partida-cambio', n.id);
      guardarLista(l2.map(q => (q.id === n.id ? p : q)));
      ponerMundo(datos);
      quedo(n.id, n.h, n.m);
      poner('partida-cambio', null);
      if (NUBE.espera === n.id) sessionStorage.setItem(PRE + 'partida-entra', n.id);
      location.reload();
      await new Promise(() => {});
    }
    guardarLista(l2.some(q => q.id === n.id) ? l2.map(q => (q.id === n.id ? p : q)) : [...l2, p]);
    quedo(n.id, n.h, n.m);
  }
  // ---------- ponerse de acuerdo ----------
  // jugando solo se sube la que se juega. En la pantalla de inicio, todo
  async function acordar(sigo) {
    const jugando = JUGANDO,
      N = await listar();
    if (!sigo()) return;
    for (const id of mia().b.slice()) {
      const n = N.get(id);
      if (n && !n.borrada && !leerLista().some(p => p.id === id)) {
        await pedir_('/' + id, {
          metodo: 'PATCH',
          busca: '&currentDocument.updateTime=' + encodeURIComponent(n.ut),
          campos: { nombre: T_(n.nombre), modo: T_(n.modo), dia: N_(n.dia), jugada: N_(n.jugada), mini: T_(''), h: T_(n.h), partes: N_(n.partes), mundo: N_(0), borrada: N_(1) },
        });
        await borrarPartes(n).catch(() => {});
      }
      N.delete(id);
      anotarN((_, c) => ((c.b = c.b.filter(q => q !== id)), delete c.v[id]));
    }
    for (const { id } of leerLista()) {
      if (!sigo()) return;
      if (jugando && id !== ACTUAL?.id) continue;
      const p = leerLista().find(q => q.id === id);
      // la de otra cuenta que se usó en este navegador no se mezcla
      if (!p || (p.cuenta && p.cuenta !== nota().uid)) continue;
      const datos = id === ACTUAL?.id ? juntar() : (await traer(id).catch(() => null))?.datos;
      if (!datos) continue;
      const t = texto(datos),
        h = await huella_(t),
        m = p.nombre + '|' + p.modo,
        n = N.get(id),
        b = mia().v[id],
        mundo = conMundo(datos),
        cambio = !b || (b.t && b.h !== h) || b.m !== m;
      // la que aparece sola en un navegador nuevo, sin nada
      if (!b && !n && (p.sola || (!mundo && p.modo === 'libre'))) continue;
      if (!n) await subir(p, t, h, null, mundo);
      else if (n.borrada) {
        if (cambio) await subir(p, t, h, n, mundo);
        else if (!jugando) {
          // se borró en otro aparato y acá no se tocó. Igual queda una copia escondida
          await base('readwrite', q => q.put({ datos, cuando: Date.now() }, 'borrada~' + id)).catch(() => {});
          if (!sigo()) return;
          anotarN((_, c) => delete c.v[id]);
          await borrarPartida(id);
        }
      } else if (n.h === h && n.m === m) quedo(id, h, m);
      else if (n.mundo && !mundo) !jugando && (await bajar(n, sigo));
      else if (b && b.h === n.h && b.m === n.m) cambio && (await subir(p, t, h, n, mundo));
      else if (jugando) continue; // cambió en los dos lados: se resuelve al volver a la pantalla de inicio
      else {
        if (cambio && n.h !== h) {
          // cambió acá y allá: la de acá queda aparte, como copia
          const c = { ...p, id: idNuevo(), nombre: p.nombre.slice(0, 22) + ' (copia)' };
          delete c.cuenta;
          await archivar(c.id, datos);
          guardarLista([...leerLista(), c]);
        }
        await bajar(n, sigo);
      }
    }
    if (jugando) return;
    for (const n of N.values()) {
      if (!sigo()) return;
      if (!n.borrada && !leerLista().some(p => p.id === n.id) && !mia().b.includes(n.id)) await bajar(n, sigo);
    }
    // las copias que se hicieron recién
    for (const p of leerLista())
      if (!p.cuenta && !p.sola && !N.has(p.id) && !mia().v[p.id]) {
        const d = (await traer(p.id).catch(() => null))?.datos;
        if (conMundo(d) && p.id !== ACTUAL?.id && sigo()) await subir(p, texto(d), await huella_(texto(d)), null, true);
      }
  }
  // ---------- el nombre, fijo ----------
  // (31/12/2026, pedido por Demián: "como ya tenemos logueo con Google, que el nombre de usuario pase a ser fijo".) Con la cuenta puesta se elige una
  // sola vez y es el mismo en todos los aparatos. Va al lado de las partidas, en 'minombre': las reglas de Firebase ya lo dejan, y como no es una
  // partida, listar() lo saltea. Sin cuenta sigue como siempre
  const MI_N = '/minombre',
    miNombre = () => (NUBE.on() && mia().nom) || '';
  let ofreci = false;
  function ponerNombreFijo() {
    const n = miNombre(),
      e = $('n1');
    if (n && JUG[0].nom !== n) {
      NOM[0] = JUG[0].nom = n;
      poner('nombre', n);
      if (NET.on) enviar(['n', n]);
      MOTOR.pintar('p2');
    }
    if (!e) return;
    if (n) e.value = n;
    e.disabled = !!n;
    e.style.opacity = n ? 0.65 : '';
    e.title = n ? 'Es el de tu cuenta de Google: no se cambia' : '';
  }
  MOTOR.cuando('listo', ponerNombreFijo, 20);
  const recordarNombre = n => (anotarN((_, c) => (c.nom = n)), ponerNombreFijo());
  // el de la cuenta, si ya lo eligió. Si no, se le ofrece en la pantalla de inicio
  async function traerNombre() {
    if (mia().nom) return ponerNombreFijo();
    const d = await pedir_(MI_N, { falta: true }),
      n = nombre(d?.fields?.nombre?.stringValue);
    if (n) return recordarNombre(n);
    if (ofreci || INI.hidden || entrando || !['lista', 'nube'].includes(INICIO.ver)) return;
    ofreci = true;
    INICIO.ir('tuNombre');
  }
  VISTAS.tuNombre = () => {
    const n = nodo('input'),
      e = nodo('p'),
      f = nodo('div', 'prF');
    const listo = nodo('button', 'prG', 'Es mi nombre', async () => {
      const v = nombre(n.value);
      if (!v) return void (e.textContent = 'Escribí un nombre.');
      listo.disabled = true;
      e.textContent = 'Guardando…';
      try {
        await pedir_(MI_N, { metodo: 'PATCH', busca: '&currentDocument.exists=false', campos: { nombre: T_(v), mini: T_(''), partes: N_(0) } });
        recordarNombre(v);
      } catch (q) {
        // lo eligió recién en otro aparato: vale ese
        const d = q.choque && (await pedir_(MI_N, { falta: true }).catch(() => null)),
          otro = nombre(d?.fields?.nombre?.stringValue);
        if (!otro) {
          listo.disabled = false;
          return void (e.textContent = q.message);
        }
        recordarNombre(otro);
      }
      if (INICIO.ver === 'tuNombre') INICIO.ir('lista');
    });
    n.type = 'text';
    n.maxLength = 16;
    n.placeholder = 'Tu nombre';
    n.setAttribute('aria-label', 'Tu nombre');
    n.value = NOM[0];
    n.addEventListener('keydown', k => k.key === 'Enter' && listo.click());
    f.append(nodo('button', '', 'Más tarde', () => INICIO.ir('lista')), listo);
    return [nodo('h2', '', 'Elegí tu nombre'), nodo('p', '', 'Es el que ven los demás. Queda en tu cuenta, igual en todos tus aparatos, y después no se puede cambiar.'), n, e, f];
  };
  NUBE.on = () => puede && !PRESTADO && nota().on;
  NUBE.puede = puede && !PRESTADO;
  NUBE.sincronizar = () => {
    if (!NUBE.on() || visita()) return Promise.resolve();
    if (NUBE.corriendo) {
      NUBE.otra = true;
      return NUBE.corriendo;
    }
    const yo = ++turno,
      inicio = !JUGANDO,
      // si se empezó a jugar, no se cambia nada de abajo de los pies
      sigo = () => yo === turno && nota().on && (!inicio || (!INI.hidden && !entrando));
    NUBE.corriendo = (async () => {
      try {
        decir('Guardando en tu cuenta…');
        await cargar();
        if (!NUBE.yo || NUBE.yo.uid !== nota().uid) {
          anotarN(q => (q.on = false));
          return decir('Hay que volver a entrar en tu cuenta.', true);
        }
        await traerNombre().catch(e => console.warn('Nombre:', e.message));
        await acordar(sigo);
        NUBE.cuando = Date.now();
        decir('Guardado en tu cuenta de Google.');
      } catch (e) {
        if (!e.choque) console.warn('Cuenta:', e.message);
        decir(e.message + ' En este navegador está todo guardado.', true);
      } finally {
        NUBE.corriendo = null;
        if (NUBE.otra) {
          NUBE.otra = false;
          setTimeout(NUBE.sincronizar, 1500);
        }
      }
    })();
    return NUBE.corriendo;
  };
  NUBE.cortar = () => turno++;
  // se jugó acá: lo de este aparato es lo nuevo
  NUBE.tocada = () => NUBE.on() && ACTUAL && anotarN((_, c) => c.v[ACTUAL.id] && (c.v[ACTUAL.id].t = 1));
  NUBE.borrada = id => {
    const q = nota();
    for (const u in q.c) if (q.c[u].v[id]) q.c[u].b.push(id);
    poner('nube', JSON.stringify(q));
  };
  NUBE.preparar = () =>
    cargar().then(
      () => INICIO.ver === 'nube' && INICIO.pintar(),
      e => decir(e.message, true),
    );
  NUBE.entrar = async () => {
    const g = new firebase.auth.GoogleAuthProvider();
    g.setCustomParameters({ prompt: 'select_account' });
    try {
      const r = await auth.signInWithPopup(g);
      NUBE.yo = r.user;
    } catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      return decir(
        /unauthorized-domain/.test(e.code)
          ? 'Falta autorizar esta página en Firebase.'
          : /popup-blocked/.test(e.code)
            ? 'El navegador bloqueó la ventana de Google: permitila y probá de nuevo.'
            : 'No se pudo entrar con Google (' + (e.code || e.message) + ').',
        true,
      );
    }
    anotarN(q => ((q.on = true), (q.uid = NUBE.yo.uid)));
    INICIO.ir('lista');
    NUBE.sincronizar();
  };
  NUBE.salir = async () => {
    NUBE.cortar();
    anotarN(q => (q.on = false));
    NUBE.dicho = '';
    await auth?.signOut().catch(() => {});
    NUBE.yo = null;
    ponerNombreFijo();
    INICIO.ir('lista');
  };
  VISTAS.nube = () => {
    const f = nodo('div', 'prF'),
      r = [];
    if (NUBE.on()) {
      const s = nodo('button', 'prG', 'Guardar ahora', () => NUBE.sincronizar());
      s.disabled = !!NUBE.corriendo;
      f.append(nodo('button', '', 'Volver', () => INICIO.ir('lista')), s);
      r.push(nodo('h2', '', 'Tu cuenta'), nodo('p', '', NUBE.yo?.email ? 'Entraste como ' + NUBE.yo.email + '.' : 'Ya entraste.'));
      r.push(miNombre() ? nodo('p', '', 'Tu nombre en el juego es ' + miNombre() + '.') : nodo('button', '', 'Elegir tu nombre', () => INICIO.ir('tuNombre')));
      if (NUBE.dicho) r.push(nodo('p', '', NUBE.dicho));
      r.push(f, nodo('button', 'prL', 'Salir de la cuenta', NUBE.salir));
      return r;
    }
    const b = nodo('button', 'prG', NUBE.listo ? 'Entrar con Google' : 'Preparando…', NUBE.entrar);
    b.disabled = !NUBE.listo;
    if (!NUBE.listo && !NUBE.mal) NUBE.preparar();
    f.append(nodo('button', '', 'Volver', () => ((NUBE.dicho = ''), (NUBE.mal = false), INICIO.ir('lista'))), b);
    r.push(nodo('h2', '', 'Guardar en tu cuenta'), nodo('p', '', 'Entrás con Google y tus partidas quedan guardadas en tu cuenta. Las abrís desde cualquier compu o celular, y no se pierden si se borra el navegador. Solo vos podés verlas.'));
    if (NUBE.dicho) r.push(nodo('p', '', NUBE.dicho));
    r.push(f);
    return r;
  };
  // en modo libre se sube cada tanto, y al dejar la pestaña. En progresión, al dormir (guardarDia)
  let va = 0;
  MOTOR.cuando('cuadro', dt => {
    if (!JUGANDO || ACTUAL?.modo !== 'libre' || !NUBE.on() || (va += dt) < CADA) return;
    va = 0;
    NUBE.sincronizar();
  });
  document.addEventListener('visibilitychange', () => document.hidden && JUGANDO && ACTUAL?.modo === 'libre' && NUBE.sincronizar());
}
