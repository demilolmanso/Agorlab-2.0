// ==================== el universo de todos ====================
// (31/12/2026, pedido de Demián: traer de No Small Sky, su otro juego, el universo compartido y el vuelo. "Esto mejora el multijugador".)
// Cada uno que pone su mundo público es una estrella de color en el cielo de los demás. Se la fija, se vuela hasta ahí y se entra a su planeta sin
// pantallas de carga. El código de cuatro números sigue estando para quien lo quiera.
//
// Cómo anda:
//  - la galaxia: cada uno le cuenta a unos pocos quién es, dónde queda su sistema y el código de su partida, y de mano en mano les llega a todos.
//    Es la de No Small Sky, sin la parte de compartir posiciones: de eso se ocupa la partida de siempre (red.js), donde entra el que llega
//  - los lugares: cada sistema tiene su sol y su planeta de siempre, a miles de km de los demás. El universo se cuenta con los ejes de ejesU(): el
//    primero mira al sol y el segundo va a los polos. Así todos ven las mismas estrellas aunque en cada mundo sea otra hora
//  - el viaje: a mitad de camino las dos Tierras son un puntito. Ahí se entra a la partida del otro y se cambia de planeta, y la nave sigue en el mismo
//    lugar del universo, mirando para el mismo lado. Si el mundo tarda en llegar, la frena el borde del sistema
//  - lo propio queda en la memoria como estaba al irse (la foto), y al volver se pone igual, sin recargar. En progresión, lo del día no se pierde
const UNI_ = { publico: leer('universo') === 'si' };
{
  const NAVE = window.NAVE, // la de volar: afuera de acá, NAVE es el dibujo
    CASILLA = 6e6, // cada cuánto hay un lugar para un sistema
    BORDE_S = 7e5, // hasta acá se llega sin estar adentro de la partida
    CRUCE = 2.6e6, // y desde acá se empieza a entrar
    CUPO_S = JUEGO.maxJugadores ?? 8,
    PALETA_U = ['#ff5a4f', '#ff9d4a', '#ffd65c', '#8be06a', '#4fd8cf', '#6fa8ff', '#b78bff', '#ff8fcf'].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)),
    limpiarN = t => String(t || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16),
    restar = (a, b) => a.map((v, i) => v - b[i]),
    largo = a => Math.hypot(...a);
  // números al azar que siempre son los mismos para el mismo texto
  function azarDe(texto) {
    let h = 2166136261;
    for (const c of texto.toLowerCase()) {
      h ^= c.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // del nombre sale dónde queda. Si el lugar está ocupado se prueba el siguiente (salto), y la grilla se agranda: la galaxia crece con la gente
  function lugarU(nombre, salto = 0) {
    const a = azarDe('lugar ' + nombre + (salto ? '#' + salto : '')),
      [x, y] = salto < 4 ? [7, 3] : salto < 10 ? [15, 5] : [61, 15],
      celda = n => Math.floor(a() * n) - (n - 1) / 2,
      corre = () => (a() - 0.5) * CASILLA * 0.25,
      fila = t => (azarDe('fila ' + t)() - 0.5) * CASILLA,
      i = celda(x), j = celda(y), k = celda(x);
    return [i * CASILLA + fila(j + ' ' + k) + corre(), j * CASILLA + fila(k) + corre(), k * CASILLA + corre()];
  }

  // ---------- la galaxia: quiénes están ----------
  // vecinos: unos pocos al azar, que se pasan de mano en mano la lista de quiénes están (las fichas). El primero que consigue el nombre fijo de la
  // sala hace de portero: recibe a los nuevos y les dice con quiénes conectarse. Si se va, otro toma su lugar y los demás ni se enteran
  function crearGalaxia(op) {
    const ahora = () => performance.now(), VECINOS = 5, MAX_PARES = 30, MAX_FICHAS = 3000, POR_MENSAJE = 60,
      azar = Math.random, letras = 'abcdefghijkmnpqrstuvwxyz23456789',
      idG = n => Array.from({ length: n }, () => letras[(azar() * letras.length) | 0]).join(''),
      g = { fichas: new Map(), pares: new Map(), idos: new Map(), portero: null, tocando: null, peer: null, yo: null, listo: false, activa: false };
    let vez = 0, relojes = new Set(), latidos = [], faro = { v: 0, visto: 0 }, pedidas = new Map(), fallos = new Map(), reservas = [], ultimoLatido = 0, antes = 0, ultimaBusqueda = -1e9;
    const luego = (f, ms) => { const v = vez, t = setTimeout(() => { relojes.delete(t); if (v === vez) f(); }, ms); relojes.add(t); },
      si = f => { const v = vez; return (...a) => { if (v === vez) f(...a); }; },
      cerrar = x => { try { if (x) x.destroy ? x.destroy() : x.close(); } catch (_) {} },
      decir = (con, m) => { try { if (con && con.open) con.send(m); } catch (_) {} },
      conDe = par => { for (const c of par.cons) if (c.open) return c; return null; },
      abierto = par => !!par && !!conDe(par),
      entero = (x, a, b) => Number.isInteger(x) && x >= a && x <= b,
      esId = x => typeof x === 'string' && /^[a-z0-9]{6,16}$/.test(x),
      cadaLatido = () => Math.max(8000, g.fichas.size * 40), // cuantos más hay, más espaciado
      enTandas = (l, n) => { const s = []; for (let i = 0; i < l.length; i += n) s.push(l.slice(i, i + n)); return s; },
      // cada uno escribe solo la suya: [id, latido, versión, nombre, salto, color, código de su partida o '', en lo de quién está o '', cuántos hay en su mundo]
      aRed = f => [f.id, f.l, f.c, f.nombre, f.salto, f.color, f.cod, f.donde, f.n],
      deRed = a =>
        Array.isArray(a) && a.length === 9 && esId(a[0]) && entero(a[1], 0, 1e9) && entero(a[2], 0, 1e9) && limpiarN(a[3]) && entero(a[4], 0, 60) && entero(a[5], 0, 7) && /^(\d{4})?$/.test(a[6]) && (a[7] === '' || esId(a[7])) && entero(a[8], 0, 99)
          ? { id: a[0], l: a[1], c: a[2], nombre: limpiarN(a[3]), salto: a[4], color: a[5], cod: a[6], donde: a[7], n: a[8], visto: ahora() }
          : null,
      contar = (id, menos, entera) => { for (const p of g.pares.values()) if (p !== menos && abierto(p) && (entera || !p.cola.has(id))) p.cola.set(id, entera ? 1 : 0); };
    g.cambiar = datos => {
      if (!g.yo) return;
      let hay = false;
      for (const k in datos) if (g.yo[k] !== datos[k]) ((g.yo[k] = datos[k]), (hay = true));
      if (hay && g.listo) (g.yo.c++, g.yo.l++, contar(g.yo.id, null, true));
    };
    // llegó una ficha entera
    function anotarF(f, par) {
      if (!g.yo || f.id === g.yo.id || (g.idos.has(f.id) && g.idos.get(f.id) >= f.l)) return;
      const v = g.fichas.get(f.id);
      if (v && v.c >= f.c) return latido(f.id, f.l, f.c, par);
      if (!v && g.fichas.size >= MAX_FICHAS) return;
      pedidas.delete(f.id);
      g.idos.delete(f.id);
      if (v) f.l = Math.max(f.l, v.l);
      f.lugar = lugarU(f.nombre, f.salto);
      g.fichas.set(f.id, f);
      contar(f.id, par, true);
      op.cambio();
      if (f.nombre.toLowerCase() === g.yo.nombre.toLowerCase() && f.id < g.yo.id && g.listo) llamarme(); // dos que se llamaban igual y recién se encuentran: cambia uno solo
    }
    function latido(id, l, c, par) {
      if (!esId(id) || !entero(l, 0, 1e9) || !g.yo || id === g.yo.id || (g.idos.has(id) && g.idos.get(id) >= l)) return;
      const f = g.fichas.get(id);
      if (f && l > f.l) ((f.l = l), (f.visto = ahora()), contar(id, par, false));
      if (f && c <= f.c) return;
      const t = pedidas.get(id);
      if (t && ahora() - t < 4000) return;
      pedidas.set(id, ahora());
      par.pido.push(id);
    }
    // avisó que se iba, o hace rato que nadie sabe nada
    function seFue(id, l, par) {
      if ((g.yo && id === g.yo.id) || (g.idos.get(id) || 0) >= l) return;
      g.idos.set(id, l);
      if (!g.fichas.delete(id)) return;
      if (l >= 1e9) for (const p of g.pares.values()) if (p !== par) p.adios.push(id);
      soltar(id);
      op.cambio();
    }
    // una vez cada tanto, a cada conexión le cuenta de una lo que cambió
    function vaciar() {
      for (const p of g.pares.values()) {
        const con = conDe(p);
        if (!con) {
          p.cola.clear();
          p.pido.length = p.adios.length = 0;
          continue;
        }
        for (const l of enTandas(p.pido.splice(0), 300)) decir(con, ['q', l]);
        if (p.adios.length) decir(con, ['x', p.adios.splice(0, 300)]);
        if (p.cola.size) {
          const enteras = [], solas = [];
          for (const [id, t] of p.cola) {
            const f = id === g.yo.id ? g.yo : g.fichas.get(id);
            if (f) t ? enteras.push(aRed(f)) : solas.push([f.id, f.l, f.c]);
          }
          p.cola.clear();
          for (const l of enTandas(enteras, POR_MENSAJE)) decir(con, ['f', l]);
          for (const l of enTandas(solas, 300)) decir(con, ['l', l]);
        }
        if (p.faro < faro.v) ((p.faro = faro.v), decir(con, ['s', faro.v]));
      }
    }
    // Entre dos puede haber dos conexiones a la vez, si se llamaron juntos: sirven las dos
    function sumarG(con, mia) {
      const id = String(con.peer).slice(op.prefijo.length);
      if (!esId(id)) return void cerrar(con);
      let p = g.pares.get(id);
      if (!p) {
        if (!mia && g.pares.size >= MAX_PARES) return void con.on('open', () => (decir(con, ['no']), luego(() => cerrar(con), 800)));
        g.pares.set(id, (p = { id, cons: new Set(), cola: new Map(), pido: [], adios: [], faro: 0, vecino: false, quiere: 1, ultimo: ahora(), sobra: 0 }));
      }
      p.cons.add(con);
      con.on('open', si(() => {
        p.ultimo = ahora();
        decir(con, ['f', [aRed(g.yo)]]);
        for (const t of enTandas([...g.fichas.values()].map(f => [f.id, f.l, f.c]), 300)) decir(con, ['l', t]);
      }));
      con.on('error', () => {});
      con.on('close', si(() => quitarC(p, con)));
      con.on('data', si(m => g.pares.get(id) === p && llegaG(p, m)));
      luego(() => !con.open && p.cons.has(con) && (fallos.set(id, ahora()), quitarC(p, con)), 14000);
      return p;
    }
    function quitarC(p, con) {
      p.cons.delete(con);
      cerrar(con);
      if (!p.cons.size && g.pares.get(p.id) === p) g.pares.delete(p.id);
    }
    function soltar(id) {
      const p = g.pares.get(id);
      if (!p) return;
      g.pares.delete(id);
      const cs = [...p.cons];
      p.cons.clear();
      luego(() => cs.forEach(cerrar), 300);
    }
    function conectarG(id) {
      if (!g.yo || id === g.yo.id || !g.peer || g.peer.destroyed || g.peer.disconnected) return;
      let p = g.pares.get(id);
      if (!p) {
        if (ahora() - (fallos.get(id) ?? -1e9) < 25000) return;
        const con = g.peer.connect(op.prefijo + id, { serialization: 'json', reliable: true });
        if (con) p = sumarG(con, true);
      }
      if (p) p.vecino = true;
    }
    function llegaG(p, m) {
      if (!Array.isArray(m)) return;
      p.ultimo = ahora();
      const t = m[0], l = m[1];
      if (t === 'p') p.quiere = l ? 1 : 0;
      else if (t === 'f' && Array.isArray(l)) for (const a of l.slice(0, 100)) { const f = deRed(a); if (f) anotarF(f, p); }
      else if (t === 'l' && Array.isArray(l)) for (const a of l.slice(0, 400)) Array.isArray(a) && latido(a[0], a[1], a[2], p);
      else if (t === 'q' && Array.isArray(l)) for (const id of l.slice(0, 400)) (id === g.yo.id || g.fichas.has(id)) && p.cola.set(id, 1);
      else if (t === 'x' && Array.isArray(l)) for (const id of l.slice(0, 400)) esId(id) && seFue(id, 1e9, p);
      else if (t === 's' && entero(l, 0, 1e12) && l > faro.v) ((faro = { v: l, visto: ahora() }), (p.faro = l));
      else if (t === 'v' && g.listo && !g.portero) ((faro.visto = ahora() - 23000), luego(() => ahora() - faro.visto > 20000 && tocar(), 400 + azar() * 2500)); // el portero avisó que se va
      else if (t === 'no') (fallos.set(p.id, ahora()), soltar(p.id));
    }
    // cada 3 segundos: a quién tener conectado
    function pasoPares() {
      const t = ahora(), dormi = t - antes > 9000;
      antes = t;
      // este aparato estuvo dormido: eso no quiere decir que se hayan ido los demás
      if (dormi) (g.fichas.forEach(f => (f.visto = t)), (faro.visto = t));
      for (const p of [...g.pares.values()]) {
        if (dormi) p.ultimo = t;
        const c = conDe(p);
        if (!c) continue;
        decir(c, ['p', p.vecino ? 1 : 0]);
        if (t - p.ultimo > 20000) {
          fallos.set(p.id, t);
          soltar(p.id);
          continue;
        }
        p.sobra = !p.vecino && !p.quiere ? p.sobra + 1 : 0;
        if (p.sobra > 3) soltar(p.id);
      }
      const buenos = [...g.pares.values()].filter(p => p.vecino || p.quiere), mios = buenos.filter(p => p.vecino);
      if (buenos.length < VECINOS && g.fichas.size > g.pares.size) {
        const l = [...g.fichas.keys()].filter(id => !g.pares.has(id) && t - (fallos.get(id) ?? -1e9) > 25000);
        for (let i = buenos.length; i < VECINOS && l.length; i++) conectarG(l.splice((azar() * l.length) | 0, 1)[0]);
      } else if (mios.length > VECINOS || (buenos.length > VECINOS * 2 && mios.length > 2)) mios[(azar() * mios.length) | 0].vecino = false;
      if (g.listo && t - ultimoLatido > cadaLatido()) ((ultimoLatido = t), g.yo.l++, contar(g.yo.id, null, false));
      const limite = cadaLatido() * 3.5 + 4000;
      for (const f of [...g.fichas.values()]) if (t - f.visto > limite && t - (g.pares.get(f.id)?.ultimo ?? -1e9) > 12000) seFue(f.id, f.l);
      if (g.idos.size > 3000) g.idos = new Map([...g.idos].slice(-1500));
      if (pedidas.size > 3000) pedidas.clear();
      if (g.portero?.listo) t - faro.visto >= 5000 && (faro = { v: faro.v + 1, visto: t });
      else if (g.listo && !g.tocando && !g.portero && t - faro.visto > 24000 && !g.relevo) {
        g.relevo = true;
        luego(() => ((g.relevo = false), ahora() - faro.visto > 20000 && tocar()), azar() * Math.max(5000, g.fichas.size * 60));
      }
      if (g.listo && !g.portero && !g.tocando && ![...g.pares.values()].some(abierto) && t - ultimaBusqueda > 20000) tocar(); // se quedó sin nadie: vuelve a la puerta
    }
    // la dirección sale del nombre; si ahí ya hay alguien, la siguiente
    const otrosY = menos => [...g.fichas.values(), ...reservas, g.yo].filter(f => f.id !== menos);
    function lugarLibre(nombre, menos) {
      const l = otrosY(menos).map(f => lugarU(f.nombre, f.salto));
      for (let s = 0; s < 60; s++) {
        const a = lugarU(nombre, s);
        if (!l.some(b => largo(restar(a, b)) < CASILLA * 0.8)) return s;
      }
      return 60;
    }
    function nombreLibre(base, menos) {
      const usados = new Set(otrosY(menos).map(f => f.nombre.toLowerCase()));
      let n = base;
      for (let i = 2; usados.has(n.toLowerCase()) && i < 9999; i++) n = base.slice(0, 15 - String(i).length) + ' ' + i;
      return n;
    }
    const llamarme = () => { const n = nombreLibre(g.yo.base, g.yo.id); ponerNombre(n, lugarLibre(n, g.yo.id)); };
    function ponerNombre(nombre, salto) {
      if (g.yo.nombre === nombre && g.yo.salto === salto) return;
      g.cambiar({ nombre, salto });
      op.nombre(nombre, salto);
    }
    function yaEstoy() {
      if (!g.listo) ((g.listo = true), (faro.visto = ultimoLatido = ahora()));
      op.cambio();
    }
    function tocar() {
      if (g.tocando || g.portero || !g.peer || g.peer.destroyed) return;
      ultimaBusqueda = ahora();
      if (g.peer.disconnected) return (g.revivir(), luego(tocar, 3000));
      const con = g.peer.connect(op.sala, { serialization: 'json', reliable: true });
      if (!con) return luego(tocar, 3000);
      const yo = (g.tocando = { con }), mia = f => si((...a) => g.tocando === yo && f(...a)),
        otra = ms => {
          g.tocando = null;
          cerrar(con);
          luego(() => (!g.listo || ahora() - faro.visto > 20000 || !g.pares.size) && tocar(), ms);
        };
      luego(mia(() => otra(500 + azar() * 1500)), 10000);
      con.on('open', mia(() => decir(con, ['hola', g.yo.id, g.yo.base])));
      con.on('error', () => {});
      con.on('close', mia(() => otra(300 + azar() * 2200)));
      con.on('data', mia(m => {
        if (!Array.isArray(m) || m[0] !== 'lista' || !Array.isArray(m[3])) return;
        g.tocando = null;
        const nombre = limpiarN(m[1]);
        if (nombre && entero(m[2], 0, 60) && !g.listo) ponerNombre(nombre, m[2]);
        yaEstoy();
        faro.visto = ahora();
        if (entero(m[4], 0, 1e12) && m[4] > faro.v) faro.v = m[4];
        for (const id of m[3].slice(0, 8)) if (esId(id)) (fallos.delete(id), conectarG(id));
        luego(() => cerrar(con), 500);
      }));
    }
    function serPortero() {
      if (g.portero) return;
      if (g.tocando) {
        const c = g.tocando.con;
        g.tocando = null;
        cerrar(c);
      }
      const peer = op.peer(op.sala), yo = (g.portero = { peer, listo: false }), mia = f => si((...a) => g.portero === yo && f(...a)),
        dejar = ms => ((g.portero = null), cerrar(peer), luego(tocar, ms));
      luego(mia(() => yo.listo || dejar(500)), 10000);
      peer.on('open', mia(() => ((yo.listo = true), yaEstoy(), (faro = { v: faro.v + 3, visto: ahora() }))));
      peer.on('error', mia(e => (e.type === 'unavailable-id' || peer.destroyed) && dejar(1200 + azar() * 2500)));
      peer.on('disconnected', mia(() => luego(g.revivir, 2000)));
      peer.on('connection', mia(con => {
        con.on('error', () => {});
        luego(() => cerrar(con), 20000);
        con.on('data', mia(m => {
          if (!Array.isArray(m) || m[0] !== 'hola' || !esId(m[1])) return;
          const id = m[1], t = ahora();
          reservas = reservas.filter(r => t - r.t < 25000 && r.id !== id);
          const nombre = nombreLibre(limpiarN(m[2]) || 'Piloto', id), salto = lugarLibre(nombre, id);
          reservas.push({ id, nombre, salto, t });
          const l = [...g.fichas.keys()].filter(f => f !== id && t - (fallos.get(f) ?? -1e9) > 25000), c = l.length < VECINOS || g.pares.size < 12 ? [g.yo.id] : [];
          while (c.length < VECINOS + 1 && l.length) c.push(l.splice((azar() * l.length) | 0, 1)[0]);
          decir(con, ['lista', nombre, salto, c, faro.v]);
        }));
      }));
    }
    g.empezar = yo => {
      g.activa = true;
      vez++;
      const id = idG(11);
      g.yo = { id, l: 1, c: 1, base: yo.nombre, nombre: yo.nombre, salto: 0, color: yo.color, cod: '', donde: '', n: 1 };
      antes = ahora();
      faro = { v: 0, visto: ahora() };
      const peer = (g.peer = op.peer(op.prefijo + id));
      peer.on('open', si(() => g.listo || tocar()));
      peer.on('connection', si(con => sumarG(con, false)));
      peer.on('disconnected', si(() => luego(g.revivir, 2000)));
      peer.on('error', si(e => {
        if (e.type === 'peer-unavailable') {
          const t = String(e.message);
          if (t.includes(op.sala)) return serPortero();
          for (const p of [...g.pares.values()]) if (!abierto(p) && t.includes(p.id)) (fallos.set(p.id, ahora()), soltar(p.id));
        } else if (peer.destroyed || ['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) {
          if (!peer.destroyed && [...g.pares.values()].some(abierto)) return;
          g.terminar();
          op.cayo();
        }
      }));
      latidos = [setInterval(si(pasoPares), 3000), setInterval(si(vaciar), 600)];
    };
    g.despedirse = () => { for (const p of g.pares.values()) (decir(conDe(p), ['x', [g.yo.id]]), g.portero && decir(conDe(p), ['v'])); };
    g.terminar = () => {
      if (!g.activa) return;
      g.despedirse();
      vez++;
      g.activa = g.listo = g.relevo = false;
      latidos.forEach(clearInterval);
      relojes.forEach(clearTimeout);
      relojes.clear();
      const viejos = [g.peer, g.portero?.peer];
      for (const m of [g.pares, g.fichas, g.idos, pedidas, fallos]) m.clear();
      reservas = [];
      g.peer = g.portero = g.tocando = g.yo = null;
      ultimaBusqueda = -1e9;
      setTimeout(() => viejos.forEach(cerrar), 200);
      op.cambio();
    };
    g.revivir = () => {
      for (const p of [g.peer, g.portero?.peer]) if (p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (_) {}
    };
    return g;
  }

  // ---------- los sistemas ----------
  const CASA_S = { id: 'casa', nombre: '', lugar: [0, 0, 0], color: 5 };
  let sis = CASA_S, // en cuál estoy: de ahí se cuenta todo
    viaje = null, // entrando a lo de alguien: { a: su ficha, t }
    llevado = null, // voy de acompañante a otro mundo: { a, cod, clave, silla, abre, t }
    foto = null, // lo mío, como estaba al irme volando
    salio = 9, // hace cuántos segundos salí de una partida. Antes de entrar a otra, cada parte del juego tiene que terminar de abrir lo suyo
    abierto = false,
    dice = '';
  const G_ = crearGalaxia({
      sala: 'lands-universo-1',
      prefijo: 'lands-universo-1-',
      peer: id => new Peer(id, Object.assign({ debug: 0, config: ICE }, window.RUTA_PEER || {})),
      cambio: () => {
        if (G_.fichas.size) abierto = true;
        MOTOR.pintar('p2');
      },
      nombre: (nombre, salto) => {
        CASA_S.nombre = nombre;
        CASA_S.lugar = lugarU(nombre, salto);
        CASA_S.color = colorDe(nombre);
      },
      cayo: () => (dice = 'Sin conexión. Podés jugar igual.'),
    }),
    colorDe = n => Math.floor(azarDe('color ' + n)() * 8),
    // las demás estrellas: todos menos el sistema donde estoy, y mi casa si estoy afuera
    otros = () => {
      const l = [...G_.fichas.values()].filter(f => f.id !== sis.id);
      if (sis !== CASA_S) l.push(CASA_S);
      return l;
    },
    deId = n => (n === '*casa' ? CASA_S : G_.fichas.get(n.slice(1))),
    nombreS = f => (f === CASA_S ? 'Tu mundo' : f.nombre),
    // del universo a los metros de este planeta, y al revés. E: ejesU() a la hora que corresponda
    // los ejes del universo: como los de la luna, pero parejos. El sol del juego no da la vuelta siempre a la misma velocidad, y a miles de km se notaba
    ejesU = (h = HOUR) => {
      const a = ((h - 6) * Math.PI) / 12, C0 = marcoCampo(), A = alPlaneta(C0, SEIS.map((v, i) => v * Math.cos(a) + DOCE[i] * Math.sin(a))), B_ = alPlaneta(C0, EJE);
      return [A, B_, cruz(A, B_)];
    },
    aAca = (u, E = ejesU()) => { const r = restar(u, sis.lugar); return [0, 1, 2].map(i => E[0][i] * r[0] + E[1][i] * r[1] + E[2][i] * r[2]); },
    aUni = (p, E = ejesU()) => E.map((e, i) => dot(e, p) + sis.lugar[i]);
  // quién mira, y desde dónde
  function ojoU() {
    const [x, z] = aca(), H = altoAca(), G = enL(x) ? marcoLuna(x, z) : marcoEn(x, z);
    return { G, p: enL(x) ? deLuna(G, H, x) : lugarEnPlaneta(G, H) };
  }
  // la que manejo, o la que me lleva mientras cambiamos de mundo
  const miNaveU = () => { const N = window.NAVE?.mia() || ((llevado || viaje?.llevado) && window.NAVE?.conmigo()); return N && N.vuela ? N : null; };

  window.UNIVERSO = {
    get abierto() { return (abierto ||= G_.fichas.size > 0); },
    get sistema() { return sis; },
    galaxia: G_,
    pedir: (...a) => pedir(...a), // para las pruebas
    ver: () => ({ publico: UNI_.publico, sis: sis.id, viaje: viaje?.a.nombre ?? null, foto: !!foto, casa: CASA_S, dice, fichas: [...G_.fichas.values()] }),
    lista: () => {
      if (!MUNDO_P) return [];
      const u = aUni(ojoU().p);
      return otros().map(f => [largo(restar(f.lugar, u)), f]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(([, f]) => '*' + f.id);
    },
    hacia(n) {
      const f = deId(n);
      if (!f || f === sis || !MUNDO_P) return null;
      const { G, p } = ojoU(), d = deAca(G, restar(aAca(f.lugar), p));
      return { d, l: Math.max(0, largo(d) - PL.R) };
    },
    // para el mapa: todos los mundos, el mío primero; dónde estoy; y el color de cada uno
    todos: () => [{ ...CASA_S, nombre: CASA_S.nombre || JUG[0].nom || '', cod: 'mio' }, ...otros().filter(f => f.id !== CASA_S.id), ...(sis !== CASA_S && sis.id !== CASA_S.id && !otros().some(f => f.id === sis.id) ? [sis] : [])],
    yo: () => aUni(ojoU().p),
    color: f => 'rgb(' + (PALETA_U[f.color] || PALETA_U[5]).map(v => Math.round(Math.min(1, v) * 255)).join() + ')',
    nombre: n => { const f = deId(n); return f ? nombreS(f) + (f === CASA_S || f.cod ? '' : ' (no está en su mundo)') : ''; },
    // en qué mundo estoy, si no es el mío
    aca: () => (sis === CASA_S ? '' : 'Mundo de ' + (sis.nombre || 'otro')),
    dePaso: () => !!foto?.volando && visita(),
    ausente: () => K && { cuantos: K.cs.size, diario: K.diario.length },
    // la nave que me lleva, mientras cada uno entra por su lado: sigue sola hasta el borde y ahí espera al que maneja
    llevar(N, dt) {
      const a = llevado?.a || viaje?.a || (sis !== CASA_S && sis);
      if (!MUNDO_P || !a) return;
      const F = marcoEn(N.x, N.z), d = restar(aAca(a.lugar), lugarEnPlaneta(F, N.y)), l = largo(d), v = clamp((l - BORDE_S - 1e5) * 0.3, 0, 6e5);
      [N.vx, N.vy, N.vz] = deAca(F, d).map(q => (q / l) * v);
      N.vuela = 1;
      moverEnEspacio(N, dt, NAVE.girar);
    },
    // cuánto falta para el borde del sistema más cercano. p: en metros de este planeta
    cerca(p) {
      let l = 1e9;
      if (G_.fichas.size || sis !== CASA_S) {
        const u = aUni(p);
        for (const f of otros()) l = Math.min(l, Math.max(0, largo(restar(f.lugar, u)) - BORDE_S));
      }
      return l;
    },
    // al borde de un sistema se espera: adentro hay que estar en su partida
    borde(p) {
      if (largo(p) < 1e6 || !(G_.fichas.size || sis !== CASA_S)) return p;
      const E = ejesU(), u = aUni(p, E);
      for (const f of otros()) {
        const r = restar(u, f.lugar), l = largo(r);
        if (l < BORDE_S) return aAca(r.map((v, i) => f.lugar[i] + (v / l) * BORDE_S), E);
      }
      return p;
    },
    // van a cambiar el planeta de abajo. Lo que devuelve se llama después: la nave queda en el mismo lugar del universo y mirando para el mismo lado
    cambia() {
      const N = miNaveU(), va = MUNDO_P && N && !enL(N.x) && N.y > 20000;
      let u, X;
      if (va) {
        const F = marcoEn(N.x, N.z), E = ejesU(N.hora ?? HOUR);
        u = aUni(lugarEnPlaneta(F, N.y), E);
        X = F.map(f => E.map(e => dot(f, e)));
      }
      const nuevo = visita() ? viaje?.a || [...G_.fichas.values()].find(f => f.cod === NET.sala) || { id: 'otro', nombre: '', color: 5, lugar: CASA_S.lugar.map((v, i) => v + [0, CASILLA, 0][i]) } : CASA_S;
      return () => {
        const era = sis;
        sis = nuevo === CASA_S ? CASA_S : { ...nuevo };
        if (era.id !== sis.id) {
          const f = window.NAVE?.fijo();
          if (f === '*' + sis.id) NAVE.fijar('planeta');
          else if (f && f[0] !== '*') NAVE.fijar(null);
        }
        if (!va || !MUNDO_P) return;
        const E = ejesU();
        let p = aAca(u, E);
        // el que se quedó sin el mundo donde estaba (se fue el dueño) ya está arriba del suyo
        if (sis === CASA_S && era !== CASA_S && !volviendo) p = aAca(aUni([0, 0, 0], E).map((v, i) => v + restar(u, era.lugar)[i]), E);
        Object.assign(N, deEspacio(p));
        const G = marcoEn(N.x, N.z), q = deMatriz(X.map(f => deAca(G, [0, 1, 2].map(i => E[0][i] * f[0] + E[1][i] * f[1] + E[2][i] * f[2]))));
        [N.vx, N.vy, N.vz] = qrot(q, N.vx, N.vy, N.vz);
        N.hora = HOUR;
        NAVE.girar(N, q);
        NAVE.sentar(N);
      };
    },
  };

  // ---------- irse y volver ----------
  let volviendo = false,
    llamando = false,
    visitando = false,
    bloqueo = { id: '', t: 0 },
    cayoT = -1e9;
  // Lo mío queda acá, en la memoria. No toca lo guardado: en progresión se sigue guardando solo al dormir
  // volando: me fui en una nave. Si no, entré con un código, y al volver aparezco donde estaba
  function sacarFoto(volando) {
    if (MAPA.cambio && MAPA.visto) ((MAPA.cambio = false), poner('mapa', apretar(MAPA.visto)));
    if (ACTUAL) poner('construir-mundo', C.exportar());
    const N = volando && NAVE.mia();
    foto = {
      volando,
      cuenta: JSON.stringify(CUENTA),
      dia: { ...DIA },
      tala: JSON.stringify(guardarTala()),
      hora: HOUR,
      delDia,
      cielo: window.CLIMA?.cielo,
      nave: N && N.clave,
      pos: volando ? null : [P.x + WR.x, P.z + WR.z, P.yaw, P.y + (P.g || 0)],
    };
  }
  // el que entró con un link no llegó a jugar lo suyo: lo que vale es lo guardado
  function fotoGuardada() {
    let d = {}, c = {};
    try {
      d = JSON.parse(leer('progresion-mundo') || '{}') || {};
      c = ACTUAL?.modo === 'libre' ? JSON.parse(leer('progresion-libre') || '{}') : d.cuenta || {};
    } catch (_) {}
    const cama = typeof d.cama === 'string' ? d.cama : 'm|carpa';
    foto = { volando: true, entro: true, cuenta: JSON.stringify(c), dia: { n: Math.max(1, d.dia | 0), cama, base: typeof d.base === 'string' ? d.base : cama, gente: Math.max(1, d.gente | 0), nave: false }, tala: JSON.stringify(d.tala || []), hora: Number.isFinite(d.hora) ? d.hora : HOUR, delDia: Number.isFinite(d.va) ? d.va : null };
  }
  let jugado = 0; // desde cuándo estoy jugando lo mío
  MOTOR.cuando('conectando', () => {
    // entrando con un código, desde lo mío
    if (!NET.host && !foto && !viaje && jugado && performance.now() - jugado > 2500 && ACTUAL && !PRESTADO && !DIV && !NAVE.conmigo()) sacarFoto(false);
  });
  function reponer() {
    const f = foto;
    foto = null;
    REMOTO = null; // con esto no se recarga (30-dias.js)
    abreElDia = true;
    leerCuenta(JSON.parse(f.cuenta));
    Object.assign(DIA, f.dia);
    leerTala(JSON.parse(f.tala));
    setHour(f.hora);
    antesH = HOUR;
    delDia = f.delDia;
    paso_ = 0;
    DUERMEN.clear();
    oscuro(0);
    DE_PASO.clear();
    document.body.classList.toggle('progre', progresion());
    if (window.CLIMA && f.cielo) {
      const suyo = leer('clima');
      CLIMA.elegir(f.cielo);
      pasarTormenta();
      poner('clima', suyo);
    }
    AUSENTE.lejos = false;
    if (llevado) return; // sigo sentado: voy a otro lado
    const L = NAVE.conmigo();
    if (L && L !== NAVE.mia()) NAVE.soltar(L);
    const N = NAVE.mia();
    if (N && f.nave && N.clave.startsWith('m|v')) {
      N.callada = false;
      NAVE.renombrar(N, f.nave);
      // volando bajo, en lo de otro que se fue: arriba de lo mío puede haber una montaña
      if (N.vuela && !enL(N.x) && N.y < 20000) N.y = Math.max(N.y, 1500);
      if (N.vuela) return;
      NAVE.bajarse(1);
    }
    // estaba a pie, o estacionado: aparece en su base, y la camioneta donde la había dejado
    let t = 0;
    const poner_ = dt => {
      const m = camaBase();
      if (!m && (t += dt) < 6) return;
      MOTOR.eventos.cuadro.splice(MOTOR.eventos.cuadro.findIndex(h => h.fn === poner_), 1);
      if (f.pos) {
        const [x, z, yaw, y] = f.pos;
        Object.assign(P, { x: x - WR.x, z: z - WR.z, y: 0, vx: 0, vy: 0, vz: 0, yaw });
        envolver();
        C.apoyar(Math.max(AGUA.piso(x, z), C.algo() ? C.suelo(x, z, y + 0.7) : -99));
      } else if (m) pararEn(m);
      else MOTOR.eventos && Object.assign(P, { x: ANCLA[0] + 6 - WR.x, z: ANCLA[1] - WR.z, y: 0, vx: 0, vy: 0, vz: 0 });
    };
    MOTOR.cuando('cuadro', poner_);
  }
  MOTOR.cuando('red', () => {
    if (NET.on || llamando) return;
    if (visitando) ((visitando = false), (salio = 0));
    if (!NET.cs.size) AUSENTE.lejos = false;
    if (!foto) return;
    // el código no era, o no hubo conexión: no llegué a irme
    if (!foto.entro && !foto.volando) return void (foto = null);
    const a = viaje;
    viaje = null;
    cayoT = performance.now();
    const llego = sis !== CASA_S;
    reponer();
    if (a && !llego && !llevado) fallo(a.a);
  }, 0);
  function fallo(f, t = 'No pude entrar al mundo de ' + f.nombre) {
    bloqueo = { id: f.id, t: performance.now() };
    pacto = null;
    setTimeout(() => aviso(t, 5000), 60);
  }
  const claveV = () => 'm|v' + Math.random().toString(36).slice(2, 12).padEnd(10, '0');
  function llamar() {
    // lo primero que hace es cortar lo que había: eso no es volver
    llamando = true;
    viaje.falla = 0;
    unirse(viaje.cod);
    llamando = false;
  }
  // con acompañantes, quien maneja les dice a dónde van, con qué código y cómo se va a llamar la nave. Después cada uno cambia de mundo por su lado
  function entrarA(f, cod, ll) {
    sacarFoto(true);
    viaje = { a: f, cod, t: performance.now(), llevado: ll };
    if (!ll) {
      const N = NAVE.mia();
      N.callada = true;
      NAVE.renombrar(N, pacto?.id === f.id ? pacto.clave : claveV());
    }
    aviso('Llegando al mundo de ' + f.nombre + '…', 6000);
    dejarAbierto();
    llamar();
  }
  MOTOR.cuando('conexion', p => p.on('error', () => viaje && NET.peer === p && (viaje.falla = performance.now())));
  MOTOR.cuando('conectado', () => {
    if (foto) foto.entro = true;
    if (!viaje) return;
    // en su nave, y no al lado del que creó la partida
    NET.cerca = false;
    const N = NAVE.conmigo();
    if (viaje.llevado) {
      if (N) NAVE.renombrar(N, viaje.llevado.clave);
      enviar(['universo-nave', 0]);
    } else if (N) enviar(['universo-nave', N.clave]);
  });

  // ---------- con acompañantes ----------
  let pacto = null, // lo que se acordó con ellos: { id, cod, clave, t }
    sentado = null; // recién llegado de acompañante: { clave, silla, t, dije }
  // cada uno dice quién es en el universo: así se puede llevar a alguien a su propio mundo
  MOTOR.mensaje('universo-soy', (m, de) => { const j = porId(de); if (j && typeof m[1] === 'string' && m[1].length < 20) ((j.uniId = m[1]), (j.uniCod = /^\d{4}$/.test(m[2]) ? m[2] : null)); });
  MOTOR.cuando('conectado', () => G_.yo && enviar(['universo-soy', G_.yo.id, K?.cod || 0])); // con el código de lo mío, si lo dejé abierto
  MOTOR.cuando('bienvenida', mandarle => {
    if (G_.yo) mandarle(['universo-soy', G_.yo.id]);
    for (const j of JUG) if (j.uniId) mandarle(['@', j.id, ['universo-soy', j.uniId, j.uniCod || 0]]);
  });
  // la partida con el código que se acordó. crear() lo elige al azar: se le dice cuál
  function crearCon(cod) {
    const de = Math.random;
    Math.random = () => (cod - 1000 + 0.5) / 9000;
    try {
      crear();
    } finally {
      Math.random = de;
    }
  }
  const sinCod = f => ({ id: f === CASA_S ? G_.yo?.id || 'casa-de-otro' : f.id, nombre: f === CASA_S ? CASA_S.nombre || JUG[0].nom || 'otro' : f.nombre, color: f.color, lugar: f.lugar });
  // les avisa, una vez. Devuelve si ya se puede ir
  function avisarles(N, f) {
    const l = NAVE.sillas(N).filter(([j]) => j.red);
    if (!l.length) return true;
    const t = performance.now();
    if (pacto?.id === f.id && t - pacto.t < 60000) return t - pacto.t > 900;
    const dueno = l.find(([j]) => j.uniId && j.uniId === f.id)?.[0];
    if (f !== CASA_S && !f.cod && !dueno) return true;
    pacto = {
      id: f.id,
      t,
      cod: f === CASA_S ? K?.cod || nuevoCod() : f.cod || dueno?.uniCod || nuevoCod(),
      clave: f === CASA_S ? foto?.nave || N.clave : claveV(),
    };
    enviar(['universo-vamos', sinCod(f), pacto.cod, pacto.clave, sinCod(sis), l.map(([j, i]) => [j.id, i]), dueno ? dueno.id : -1]);
    return false;
  }
  const nuevoCod = () => String(1000 + Math.floor(Math.random() * 9000)),
    esSis = s => s && typeof s === 'object' && typeof s.id === 'string' && Array.isArray(s.lugar) && s.lugar.length === 3 && s.lugar.every(v => Number.isFinite(v) && Math.abs(v) < 1e10);
  MOTOR.mensaje('universo-vamos', (m, de) => {
    const N = NAVE.conmigo(), yo = NAVE.silla(N || {}), q = Array.isArray(m[5]) && m[5].find(q => Array.isArray(q) && q[0] === NET.yo);
    if (!N || !yo || !q || N.piloto !== porId(de) || !esSis(m[1]) || !esSis(m[4]) || !/^\d{4}$/.test(m[2]) || !/^m\|[a-z0-9]{4,24}$/.test(m[3]) || viaje || llevado) return;
    const s = v => ({ ...v, nombre: limpiarN(v.nombre) || 'otro', color: v.color | 0 });
    // desde dónde se cuenta: el que entró con un código no sabe dónde queda este mundo
    if (sis !== CASA_S) sis = s(m[4]);
    else if (!G_.yo) CASA_S.lugar = m[4].lugar;
    llevado = { a: m[6] === NET.yo ? CASA_S : s(m[1]), cod: m[2], clave: m[3], silla: q[1], abre: m[6] === NET.yo, t: performance.now() };
    Object.assign(N, { piloto: null, R: null, auto: true, callada: true });
    NAVE.renombrar(N, claveV());
    aviso(llevado.abre ? 'Volviendo a tu mundo' : 'Van al mundo de ' + llevado.a.nombre + '…', 5000);
    if (visita()) {
      foto ||= (fotoGuardada(), foto);
      volviendo = true;
      cortar();
      volviendo = false;
    }
  });
  // de acompañante: ya en lo mío, de ahí al otro mundo
  function seguirViaje(t) {
    const l = llevado, N = NAVE.conmigo();
    if (!N || t - l.t > 40000) {
      llevado = null;
      if (N) NAVE.soltar(N);
      return fallo(l.a);
    }
    if (visita() || salio < (l.abre ? 2.2 : 3.6)) return;
    if (l.abre) {
      // me trajeron a mi mundo: lo abro para el que maneja
      NAVE.renombrar(N, l.clave);
      sentado = { clave: l.clave, silla: l.silla, t, dije: 0 };
      llevado = null;
      if (K) return;
      abreT = t;
      suya = UNI_.publico;
      return crearCon(l.cod);
    }
    llevado = null;
    entrarA(l.a, l.cod, l);
  }
  // recién llegado: se lo dice a los demás hasta que la nave ya esté para todos. Si el que manejaba no llega, se vuelve
  function sentarse(t) {
    const s = sentado, N = NAVE.conmigo();
    if (!N || N.clave !== s.clave || (N.piloto && t - s.t > 12000)) return void (sentado = null);
    if (N.piloto && t - s.dije > 1000) ((s.dije = t), enviar(['progresion-nave-lado', s.clave, s.silla]));
    if (!N.piloto && t - s.t > 45000) {
      sentado = null;
      NAVE.soltar(N);
      if (visita()) cortar();
      else camaBase() && pararEn(camaBase());
      setTimeout(() => aviso('El que manejaba no llegó', 5000), 60);
    }
  }

  // ---------- el mundo de uno sigue abierto mientras uno viaja ----------
  // Las conexiones de los que se quedaron quedan aparte. Este aparato les pasa los mensajes de uno a otro, y anota los que cambian el mundo (el diario):
  // al volver se aplican, en orden, y todo sigue. El reloj queda quieto, igual que lo mío en la foto: ni días, ni ventas, ni drones
  let K = null;
  const QUEDA = /^(construir|progresion-pide|progresion-nave-sube|progresion-timon|pesca-(tabla|suelto|cajon|balde)|cocina-(fuego|plato)|electrical)$/,
    IDENTIDAD = /^(n|k|p|ll|vrm|h|icaro|universo-soy|construir-soy|pesca-manos)$/;
  function dejarAbierto() {
    if (K || !NET.host || !NET.on || !NET.cs.size) return;
    const k = (K = { peer: NET.peer, cod: NET.cod, cs: NET.cs, diario: [], suya, hora: HOUR, paso: [...DE_PASO].map(([j, c]) => [j.id, c]), quien: new Map(JUG.filter(j => j.red).map(j => [j.id, j.uniId])) }),
      a = (m, menos) => { const t = JSON.stringify(m); for (const [id, c] of k.cs) if (id !== menos) mandar(c, t); };
    k.a = a;
    for (const [id, c] of k.cs) {
      const fuera = () => {
        if (K !== k || k.cs.get(id) !== c) return;
        k.cs.delete(id);
        a(['-', id]);
      };
      c.on('close', fuera);
      c.on('error', fuera);
      c.on('data', d => {
        if (K !== k || k.cs.get(id) !== c || typeof d !== 'string' || d.length > 20000) return;
        let m;
        try { m = JSON.parse(d); } catch (_) { return; }
        const T_ = Array.isArray(m) && typeof m[0] === 'string' && Object.hasOwn(MOTOR.mensajes, m[0]) ? MOTOR.mensajes[m[0]] : null;
        if (!T_ || (T_.permiso && !T_.permiso(id))) return;
        if (QUEDA.test(m[0]) && k.diario.length < 60000) k.diario.push([id, d]);
        if (m[0] === 'progresion-pide') a(['@', id, ['progresion-eco', ...m.slice(1)]], id);
        else if (!T_.soloCentro) a(T_.directo ? m : ['@', id, m], id);
      });
    }
    a(['-', 0]);
    if (foto?.nave) a(['construir', [[foto.nave, null]]]);
    a(['universo-lejos', 1, JUG[0].nom || '']);
    k.reloj = setInterval(() => a(['w', k.hora, CT, 0]), 1000);
    NET.peer = NET.cod = null;
    NET.cs = new Map();
    NET.on = false;
  }
  function reabrir() {
    const k = K;
    K = null;
    clearInterval(k.reloj);
    if (!k.peer || k.peer.destroyed) {
      for (const c of k.cs.values()) try { c.close(); } catch (_) {}
      return;
    }
    Object.assign(NET, { host: true, yo: 0, peer: k.peer, cod: k.cod, cs: k.cs, on: k.cs.size > 0 });
    suya = k.suya;
    for (const id of k.cs.keys()) { const j = entra(id); if (j) j.uniId = k.quien.get(id); }
    for (const [id, c] of k.paso) porId(id) && DE_PASO.set(porId(id), c);
    // lo que pasó mientras no estaba
    AUSENTE.repaso = true;
    for (const [id, d] of k.diario) {
      const m = JSON.parse(d);
      atender(MOTOR.mensajes[m[0]], m, id);
    }
    AUSENTE.repaso = false;
    enviar(['universo-lejos', 0, JUG[0].nom || '']);
    const N = NAVE.mia(), v = C.muebles().find(m => N && m.clave === N.clave);
    if (v) enviar(['construir', [[N.clave, NAVE.dato(N).map((q, i) => (i > 1 && i < 5 ? clamp(q, -1.9e6, 1.9e6) : q))]]]);
    for (const [id, c] of k.cs) MOTOR.avisar('bienvenida', m => IDENTIDAD.test(m[0] === '@' ? m[2]?.[0] : m[0]) && mandar(c, m), id);
    if (progresion()) contarCuenta();
    MOTOR.avisar('red');
    MOTOR.pintar('p2');
    if (k.cs.size) aviso('Volviste: siguen ' + k.cs.size + ' en tu mundo', 4000);
  }
  // en los que se quedaron
  MOTOR.mensaje('universo-lejos', (m, de) => {
    if (!visita() || de !== 0) return;
    AUSENTE.lejos = !!m[1];
    const q = limpiarN(m[2]) || 'El dueño';
    aviso(m[1] ? q + ' salió de viaje. Su mundo sigue abierto, con el reloj quieto hasta que vuelva' : q + ' volvió', 6000);
    // el dueño me vuelve a conocer
    if (!m[1]) MOTOR.avisar('conectado');
  }, { permiso: () => false });
  MOTOR.mensaje('progresion-eco', m => {
    if (visita() && AUSENTE.lejos && progresion() && Object.hasOwn(PEDIDOS, m[1])) (PEDIDOS[m[1]](...m.slice(2)), MOTOR.pintar('tienda'));
  }, { permiso: () => false });
  // si estaba lleno, el motor abre el panel: volando no hace falta
  MOTOR.cuando('listo', () => {
    const p = PANELES.p2, abrir = p?.abrir;
    if (!abrir) return;
    p.abrir = (...a) => (performance.now() - cayoT < 300 ? undefined : abrir.apply(p, a));
  }, 140);

  // ---- en el mundo al que llega alguien: se anota su nave, y cuando se va se la lleva ----
  MOTOR.mensaje('universo-nave', (m, de) => {
    const j = porId(de);
    if (j && m[1] === 0) return void DE_PASO.set(j, 0); // de acompañante
    if (!j || typeof m[1] !== 'string' || !/^m\|v[a-z0-9]{4,20}$/.test(m[1])) return;
    DE_PASO.set(j, m[1]);
    if (visita()) return;
    // recién aparece donde está cuando manda su primer dato
    C.cambiar([[m[1], ['progresion:nave', 0, 0, 11000, 0, 0, 0, 0, 0]]]);
  });
  MOTOR.cuando('bienvenida', mandarle => {
    for (const [j, k] of DE_PASO) mandarle(['@', j.id, ['universo-nave', k]]);
  });
  MOTOR.cuando('saleJugador', j => {
    const k = DE_PASO.get(j);
    if (!DE_PASO.delete(j) || !k || visita() || foto) return;
    C.cambiar([[k, null]]);
  }, 70);
  // las que quedaron de alguien que ya no está (se guardó el mundo con él adentro)
  let barreT = 4;
  function barrer(dt) {
    if ((barreT -= dt) > 0) return;
    barreT = 4;
    if (visita() || viaje || foto || llevado || K || sentado) return;
    const hay = new Set(DE_PASO.values()),
      l = C.muebles().filter(m => m.mueble === 'progresion:nave' && m.clave.startsWith('m|v') && !hay.has(m.clave));
    if (l.length) C.cambiar(l.map(m => [m.clave, null]));
  }

  // ---------- volando entre sistemas ----------
  let sigoT = -1e9; // de lo de uno a lo de otro se pasa un momento por lo propio
  function cruzar() {
    const N = miNaveU();
    if (!N || !MUNDO_P || enL(N.x) || N.y < 1.2e6 || viaje || llevado || N !== NAVE.mia()) return;
    // la que se maneja en lo de otro, entrando por código, es de ese mundo
    if (visita() && !foto?.nave) return;
    const p = lugarEnPlaneta(marcoEn(N.x, N.z), N.y), E = ejesU(), u = aUni(p, E), F = alPlaneta(marcoEn(N.x, N.z), NAVE.frente(N));
    let f = null, d = Math.min(CRUCE, largo(p));
    for (const o of otros()) {
      const l = largo(restar(o.lugar, u));
      if (l < d) [f, d] = [o, l];
    }
    if (!f) return;
    // solo si va para ahí
    if (NAVE.fijo() !== '*' + f.id && dot(norm(restar(aAca(f.lugar, E), p)), F) < 0.9) return;
    if (f === CASA_S) {
      if (!avisarles(N, f)) return;
      aviso('Volviendo a tu mundo', 4000);
      volviendo = true;
      cortar();
      volviendo = false;
      return;
    }
    if (bloqueo.id === f.id && performance.now() - bloqueo.t < 25000) return;
    const van = NAVE.sillas(N).filter(([j]) => j.red),
      cod = f.cod || (pacto?.id === f.id && performance.now() - pacto.t < 60000 && pacto.cod);
    if (!cod && !van.some(([j]) => j.uniId === f.id)) return fallo(f, f.nombre + ' no está en su mundo ahora');
    if (f.n + van.length >= CUPO_S) return fallo(f, 'El mundo de ' + f.nombre + ' está lleno: entran hasta ' + CUPO_S);
    if (!avisarles(N, f)) return;
    if (visita()) {
      volviendo = true;
      sigoT = performance.now();
      cortar();
      volviendo = false;
      return;
    }
    if (salio > 3 && JUGANDO && cod) entrarA(f, cod);
  }

  // ---------- estar en el universo ----------
  let miraT = 0,
    abreT = -1e9,
    conectaT = -1e9,
    nombreEra = '';
  async function conectarseU() {
    conectaT = performance.now();
    dice = 'Buscando a los demás…';
    const nombre = limpiarN(JUG[0].nom) || 'Piloto';
    nombreEra = JUG[0].nom;
    try {
      if (!window.Peer) await cargar('https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js');
    } catch (_) {
      dice = 'Sin conexión. Podés jugar igual.';
      return;
    }
    if (!UNI_.publico || G_.activa) return;
    if (sis === CASA_S) ((CASA_S.nombre = nombre), (CASA_S.lugar = lugarU(nombre)), (CASA_S.color = colorDe(nombre)));
    G_.empezar({ nombre, color: colorDe(nombre) });
    dice = '';
    MOTOR.pintar('p2');
  }
  const puedoU = () => !PRESTADO && !enClaude() && UNI_.publico && !!MI_PLANETA && !!ACTUAL;
  MOTOR.cuando('cuadro', dt => {
    salio += dt;
    jugado = JUGANDO && !visita() ? jugado || performance.now() : 0;
    if (visita()) visitando = true;
    barrer(dt);
    if ((miraT += dt) < 0.25) return;
    miraT = 0;
    const t = performance.now();
    if (viaje) {
      // llegó su planeta: ya estoy
      if (visita() && sis.id === viaje.a.id) {
        const N = NAVE.mia(), a = viaje.a, ll = viaje.llevado;
        viaje = null;
        pacto = null;
        if (ll) sentado = { clave: ll.clave, silla: ll.silla, t, dije: 0 };
        else if (N) {
          N.callada = false;
          enviar(['progresion-nave-sube', N.clave, 1]);
          NAVE.contar(N);
        }
        aviso('Entraste al sistema de ' + a.nombre, 4000);
      } else if (t - viaje.t > (viaje.llevado || pacto ? 40000 : 25000)) cortar();
      // el que abre puede no haber llegado todavía
      else if (!NET.on && viaje.falla && t - viaje.falla > 2000 && (viaje.llevado || pacto)) llamar();
    } else if (llevado) seguirViaje(t);
    else cruzar();
    if (sentado) sentarse(t);
    if (!viaje && !llevado && !foto && !visita() && salio > 2.2 && sis === CASA_S && t - sigoT > 9000) {
      if (K) reabrir();
      // llegué a casa con acompañantes: los espero con el código que les di
      else if (pacto?.id === 'casa' && !NET.cod && t - pacto.t < 30000) ((abreT = t), (suya = UNI_.publico), crearCon(pacto.cod));
      if (pacto?.id === 'casa') pacto = null;
    }
    if (!puedoU()) {
      if (G_.activa && !UNI_.publico) G_.terminar();
      return;
    }
    if (!G_.activa) {
      if (JUGANDO && t - conectaT > 12000) conectarseU();
      return;
    }
    if (JUG[0].nom !== nombreEra && sis === CASA_S && !NET.on) return void (G_.terminar(), (conectaT = -1e9));
    // mi mundo, abierto para el que venga
    if (JUGANDO && !viaje && !llevado && !K && !pacto && !foto && !visita() && !NET.cod && !DIV && salio > 3 && t - abreT > 25000) {
      abreT = t;
      suya = true;
      crear();
    }
    G_.cambiar({ cod: NET.host && NET.cod && JUGANDO ? NET.cod : '', donde: visita() && G_.fichas.has(sis.id) ? sis.id : '', n: NET.host ? JUG.length : 1 });
  }, 62);
  let suya = false; // la partida la abrió el universo, y no él con el botón
  function ponerPublico(v) {
    UNI_.publico = v;
    poner('universo', v ? 'si' : 'no');
    conectaT = abreT = -1e9;
    if (!v) {
      G_.terminar();
      dice = '';
      if (suya && NET.host && NET.cod && !NET.on) (cortar(), estado(''));
      suya = false;
    }
    MOTOR.pintar('p2');
  }
  addEventListener('pagehide', () => {
    if (K) for (const c of K.cs.values()) try { c.close(); } catch (_) {}
    if (!G_.activa) return;
    G_.despedirse();
    for (const p of [K?.peer, G_.portero?.peer, G_.peer]) try { p && p.destroy(); } catch (_) {}
  });
  document.addEventListener('visibilitychange', () => G_.activa && !document.hidden && G_.revivir());

  // ---------- en el panel de siempre ----------
  MOTOR.seccion('p2', 30, '<div class="col"><p id="unQ"></p><button id="unB" class="b" type="button"></button></div>', () => {
    const l = [...G_.fichas.values()].map(f => f.nombre), va = !PRESTADO && !enClaude() && !!ACTUAL;
    $('unB').hidden = !va || !MI_PLANETA;
    $('unB').textContent = UNI_.publico ? 'Tu mundo es público. Hacerlo privado' : 'Hacer público tu mundo';
    $('unQ').textContent = !va
      ? ''
      : !MI_PLANETA
        ? 'Este mundo es de antes de los planetas: no puede ser una estrella. Uno nuevo, sí.'
        : !UNI_.publico
          ? 'Tu mundo es privado: nadie lo ve en el cielo, y vos no ves los de los demás. Si lo hacés público, cualquiera puede venir volando y tocar lo que hay.'
          : dice || (!G_.listo ? 'Buscando a los demás…' : 'Sos ' + CASA_S.nombre + ', una estrella en el cielo de los demás. ' + (!l.length ? 'Por ahora no hay nadie más.' : l.length <= 6 ? 'Están: ' + l.join(', ') + '.' : 'Hay ' + (l.length + 1) + ' en la galaxia.'));
  });
  $('unB').addEventListener('click', () => ponerPublico(!UNI_.publico));
  // con la partida abierta sola, igual se puede entrar a otra con un código
  MOTOR.seccion('p2', 75, '<i hidden></i>', () => {
    if (!UNI_.publico || !suya || NET.on || !NET.cod) return void ($('pk').hidden = false);
    $('po').hidden = false;
    $('pk').hidden = $('px').hidden = $('pj').hidden = true;
  });

  // ---------- cómo se ven ----------
  // un punto del color de cada uno, más grande cuanto más cerca. A mitad de camino aparece además su sol, que es como el nuestro
  const PUNTOS_U = prog(
      `#version 300 es
precision highp float;/*SIN_CURVA*/layout(location=0) in vec4 aD;layout(location=1) in vec4 aC;uniform mat4 uVP;uniform vec3 uE;uniform float uZ;out vec4 vC;
void main(){vec4 p=uVP*vec4(uE+aD.xyz*900.,1.);gl_Position=p.w<0.?vec4(2.,2.,2.,1.):vec4(p.xy,p.w*uZ,p.w);gl_PointSize=aD.w;vC=aC;}`,
      `#version 300 es
precision mediump float;in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4((vC.rgb*exp(-r*r*3.)+vec3(vC.a<0.?0.:.9)*exp(-r*r*14.))*(1.-smoothstep(.75,1.,r))*abs(vC.a),0.);}`,
      'universo',
    ),
    MAX_U = 400,
    DATO_U = new Float32Array(MAX_U * 8),
    BUF_U = gl.createBuffer(),
    VAO_U = gl.createVertexArray();
  gl.bindVertexArray(VAO_U);
  gl.bindBuffer(gl.ARRAY_BUFFER, BUF_U);
  gl.bufferData(gl.ARRAY_BUFFER, DATO_U.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16));
  gl.bindVertexArray(null);
  MOTOR.pase('universo', 303.1, v => {
    if (!MUNDO_P || !BOLA.ojo || !(G_.fichas.size || sis !== CASA_S)) return;
    const L = !!BOLA.luna, k = L ? 1 : Math.max(sube_(...BOLA.vacio, BOLA.H), NIGHT * NIGHT * 0.9);
    if (k <= 0.02) return;
    const F = L ? BOLA.luna.G : marcoEn(...BOLA.ojo), p = L ? BOLA.luna.p : lugarEnPlaneta(F, BOLA.H), E = ejesU(),
      bolas = [[[0, 0, 0], PL.R - 4], [lugarDe_('luna'), LUNA_M.R - 4], [lugarDe_('domus'), LUNA_M.R - 4], [lugarDe_('sol'), ASTROS.sol.R]].map(([c, r]) => [restar(c, p), r]);
    let n = 0;
    const poner_ = (c, tam, col, a, halo) => {
      if (n >= MAX_U || a <= 0.01) return;
      const l = largo(c), u = c.map(q => q / l);
      for (const [q, r] of bolas) {
        const t = dot(q, u);
        if (t > 0 && t < l && dot(q, q) - t * t < r * r) return;
      }
      const w = F.map(e => dot(e, u));
      DATO_U.set([...w, tam, ...col, halo ? -a * k : a * k], n++ * 8);
    };
    // 1: un punto de los de una pantalla de 240 renglones
    const px = bh / 240;
    for (const f of [...otros(), sis]) {
      const c = restar(aAca(f.lugar, E), p), l = largo(c), va = f === CASA_S || f.cod || f === sis;
      poner_(c, clamp(13 - 2 * Math.log2(l / 2e6), 7, 12) * px, PALETA_U[f.color] || PALETA_U[5], sube_(7e5, 2e6, l) * (va ? 1 : 0.35));
      if (f === sis || l > 9e6) continue;
      const s = c.map((q, i) => q + E[0][i] * ASTROS.sol.D), m = largo(s);
      const a = sube_(9e6, 4e6, l), t = Math.max(3, (ASTROS.sol.R / m / v.ty) * bh * 2.2);
      poner_(s, t, [1, 0.97, 0.9], a);
      // su resplandor, para que al cruzar no aparezca de golpe
      poner_(s, 62 * px, [0.17, 0.15, 0.11], a * sube_(5e6, 2.8e6, l), 1);
    }
    if (!n) return;
    const { p: pr, u } = PUNTOS_U;
    gl.useProgram(pr);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform3fv(u.uE, v.eye);
    gl.uniform1f(u.uZ, (v.f + v.n) / (v.f - v.n) - (2 * v.f * v.n) / ((v.f - v.n) * 1100));
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF_U);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, DATO_U, 0, n * 8);
    gl.bindVertexArray(VAO_U);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE, gl.ZERO, gl.ONE); // las nubes las tapan, como a las otras
    gl.drawArrays(gl.POINTS, 0, n);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);
  });
}
