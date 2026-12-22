// RED: partidas de hasta 8 jugadores sin servidor propio. Los datos van directo de un aparato al otro (WebRTC, con PeerJS).
// El que crea la partida es el 0 y se conecta con todos; lo que manda uno se lo reparte a los demás como ['@', quién, mensaje].
// Cada pieza declara sus mensajes con MOTOR.mensaje; acá no hay que tocar nada para sumar uno.
MOTOR.pieza('red', ['multijugador', 'jugadores', 'piel']);

const PRE = JUEGO.sala,
  MAXJ = JUEGO.maxJugadores ?? 8,
  ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] };
Object.assign(NET, { c: null, cs: new Map(), peer: null, cerca: false });
const enClaude = () => !!window.claude || /claude/i.test(location.hostname);
const cargar = u =>
  new Promise((ok, no) => {
    const e = document.createElement('script');
    e.src = u;
    e.onload = ok;
    e.onerror = () => no(new Error('sin internet'));
    document.head.appendChild(e);
  });
const mandar = (c, m) => {
  try {
    c && c.open && c.send(typeof m === 'string' ? m : JSON.stringify(m));
  } catch (_) {}
};
// a todos (el centro) o al centro (los demás). menos: a quién no
enviar = (m, menos) => {
  const t = JSON.stringify(m);
  if (NET.host) {
    for (const [id, c] of NET.cs) if (id !== menos) mandar(c, t);
  } else mandar(NET.c, t);
};
const cambioRed = () => {
  MOTOR.avisar('red');
  MOTOR.pintar('p2');
};

// ---------- quién entra y quién sale ----------
const idOk = v => Number.isInteger(v) && v >= 0 && v < MAXJ && v !== NET.yo;
function entra(id) {
  let j = porId(id);
  if (!j && idOk(id) && JUG.length < MAXJ) {
    j = nuevoJug(true);
    j.id = id;
    usarSkin(SKINS[0].u, j);
    MOTOR.avisar('entraJugador', j);
  }
  return j;
}
function sale(id) {
  const j = porId(id);
  if (!j) return;
  aviso(quien(j) + ' se fue');
  sacarJug(j);
  cambioRed();
}

// ---------- lo que llega. de: quién usa esa conexión ----------
function recibir(d, de) {
  if (typeof d !== 'string' || d.length > 20000) return;
  let m;
  try {
    m = JSON.parse(d);
  } catch (_) {
    return;
  }
  if (!Array.isArray(m)) return;
  const tipo = typeof m[0] === 'string' && Object.hasOwn(MOTOR.mensajes, m[0]) ? MOTOR.mensajes[m[0]] : null;
  if (NET.host) {
    if (m[0] === 'hola') return recibirA(NET.cs.get(de), de);
    if (!tipo || (tipo.permiso && !tipo.permiso(de))) return;
    if (tipo.revisar) m = tipo.revisar(m, de);
    atender(tipo, m, de);
    if (tipo.soloCentro) return;
    enviar(tipo.directo ? m : ['@', de, m], de);
    return;
  }
  if (m[0] === '@') {
    const r = m[2];
    if (Array.isArray(r) && idOk(m[1]) && m[1] !== 0 && typeof r[0] === 'string' && Object.hasOwn(MOTOR.mensajes, r[0]))
      atender(MOTOR.mensajes[r[0]], r, m[1]);
  } else if (m[0] === 'id') {
    if (!idOk(m[1]) && m[1] !== NET.yo) return;
    NET.yo = m[1];
    JUG[0].id = m[1];
    NET.cerca = true;
    MOTOR.avisar('conectado');
    cambioRed();
  } else if (m[0] === '-') sale(m[1]);
  else if (m[0] === 'lleno') {
    cortar();
    PANELES.p2.abrir();
    estado('La partida está llena: entran hasta ' + MAXJ + ' jugadores.');
  } else if (tipo) atender(tipo, m, 0);
}
const atender = (tipo, m, de) => {
  try {
    tipo.recibir(m, de);
  } catch (e) {
    console.error(`Falló la pieza "${tipo.pieza}" con un mensaje de la red`, e);
    if (MOTOR.alFallar) MOTOR.alFallar(tipo.pieza, e);
  }
};

// ---------- conexiones ----------
const alCaer = (c, f) => {
  c.on('close', f);
  c.on('error', f);
  c.peerConnection &&
    c.peerConnection.addEventListener('iceconnectionstatechange', () => {
      if (['failed', 'closed'].includes(c.peerConnection.iceConnectionState)) f();
    });
};
// cada pieza le cuenta al nuevo cómo está todo
const recibirA = (c, id) => {
  mandar(c, ['id', id]);
  MOTOR.avisar('bienvenida', m => mandar(c, m), id);
};
// en el que creó: entra alguien
function sumar(c) {
  let id = 1;
  while (NET.cs.has(id)) id++;
  if (id >= MAXJ) {
    mandar(c, ['lleno']);
    setTimeout(() => {
      try {
        c.close();
      } catch (_) {}
    }, 800);
    return;
  }
  NET.cs.set(id, c);
  NET.on = true;
  c.on('data', d => {
    if (NET.cs.get(id) === c) recibir(d, id);
  });
  alCaer(c, () => {
    if (NET.cs.get(id) !== c) return;
    NET.cs.delete(id);
    try {
      c.close();
    } catch (_) {}
    enviar(['-', id]);
    sale(id);
    NET.on = NET.cs.size > 0;
    cambioRed();
  });
  recibirA(c, id);
  entra(id);
  cambioRed();
}
// en los demás: conectado con el que creó
function enlazar(c) {
  NET.c = c;
  NET.on = true;
  c.on('data', d => {
    if (NET.c === c) recibir(d, 0);
  });
  alCaer(c, () => {
    if (NET.c !== c) return;
    cortar();
    aviso('Se terminó la partida: se fue quien la creó');
  });
  // a veces el saludo se pierde justo al conectar: si no llegó mi número, lo vuelvo a pedir
  let veces = 0;
  const pedir = () => {
    if (NET.c !== c || NET.yo || veces++ > 8) return;
    if (veces > 1) mandar(c, ['hola']);
    setTimeout(pedir, 600);
  };
  pedir();
  entra(0);
  estado('');
  PANELES.p2.cerrar();
  limpiar(true);
  aviso('¡Conectado! Tecla G para ir con los demás');
  cambioRed();
}
function cortar() {
  const cs = [...NET.cs.values()];
  if (NET.c) cs.push(NET.c);
  NET.c = null;
  NET.cs.clear();
  NET.on = false;
  NET.yo = 0;
  JUG[0].id = 0;
  NET.cerca = false;
  for (const x of cs)
    try {
      x.close();
    } catch (_) {}
  if (NET.peer)
    try {
      NET.peer.destroy();
    } catch (_) {}
  NET.peer = null;
  NET.cod = null;
  if (JUG.some(j => j.red)) sacarJug();
  cambioRed();
}
async function abrirPeer(id) {
  if (!window.Peer) await cargar('https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js');
  const o = Object.assign({ debug: 0, config: ICE }, window.RUTA_PEER || {});
  return id ? new Peer(id, o) : new Peer(undefined, o);
}
async function crear() {
  cortar();
  NET.host = true;
  MOTOR.avisar('conectando');
  estado('Creando la partida…');
  try {
    const cod = String(1000 + Math.floor(Math.random() * 9000)),
      p = (NET.peer = await abrirPeer(PRE + cod));
    MOTOR.avisar('conexion', p);
    p.on('open', () => {
      NET.cod = cod;
      estado('');
      cambioRed();
    });
    p.on('connection', c =>
      c.on('open', () => {
        if (NET.peer !== p) {
          c.close();
          return;
        }
        sumar(c);
      }),
    );
    p.on('disconnected', () => {
      if (!p.destroyed) p.reconnect();
    });
    p.on('error', e => {
      if (e.type === 'unavailable-id') crear();
      else if (!NET.cod) estado('No se pudo crear: ' + (e.type === 'network' ? 'revisá internet' : e.type));
    });
  } catch (e) {
    estado('No se pudo crear: ' + e.message);
  }
}
async function unirse(cod) {
  if (!/^\d{4}$/.test(cod)) {
    estado('El código tiene 4 números');
    return;
  }
  cortar();
  NET.host = false;
  NET.sala = cod;
  MOTOR.avisar('conectando');
  estado('Conectando…');
  try {
    const p = (NET.peer = await abrirPeer());
    MOTOR.avisar('conexion', p);
    let ok = false;
    p.on('open', () => {
      const c = p.connect(PRE + cod, { reliable: true, serialization: 'raw' });
      c.on('open', () => {
        ok = true;
        enlazar(c);
      });
      setTimeout(() => {
        if (!ok && NET.peer === p) {
          estado('No pude conectar. Puede que una de las redes no permita la conexión directa: probá con el mismo wifi.');
          cortar();
        }
      }, 16000);
    });
    p.on('error', e => {
      if (!ok)
        estado(
          e.type === 'peer-unavailable'
            ? 'No hay ninguna partida con ese código'
            : 'No pude conectar: ' + (e.type === 'network' ? 'revisá internet' : e.type),
        );
    });
  } catch (e) {
    estado('No pude conectar: ' + e.message);
  }
}
MOTOR.cuando('dividir', cortar);
addEventListener('pagehide', () => {
  for (const c of NET.c ? [NET.c] : NET.cs.values())
    try {
      c.close();
    } catch (_) {}
});

// ---------- panel ----------
MOTOR.estilo(`#pj{display:flex;flex-wrap:wrap;gap:6px}#pj b{flex-basis:100%;font-weight:600}#pj span{background:#ffffff1a;border-radius:6px;padding:4px 8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pi{flex:1;min-width:0;font:600 16px system-ui,sans-serif;letter-spacing:.12em;padding:8px 10px;border-radius:6px;border:1px solid #ffffff40;background:#ffffff14;color:#fff}#pi:focus-visible{outline:2px solid #ffc56b}#pn{font-size:40px;letter-spacing:.14em;font-variant-numeric:tabular-nums;text-align:center}#pq{align-self:center;width:180px;height:180px;image-rendering:pixelated;border-radius:6px}#pe:empty{display:none}
.col{display:flex;flex-direction:column;gap:10px}#pf{display:flex;gap:8px;margin:0}`);
MOTOR.seccion(
  'p2',
  40,
  `<div id="po" class="col"><p>En varios aparatos, hasta ${MAXJ} jugadores:</p><button id="pk" class="b g" type="button">Crear partida</button><form id="pf"><input id="pi" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Código" aria-label="Código de la partida"><button class="b" type="submit">Unirme</button></form></div>
<div id="pc" class="col" hidden><div id="pn"></div><p id="ph"></p><canvas id="pq" aria-label="QR para entrar a la partida"></canvas><button id="pl" class="b" type="button">Copiar link</button></div>`,
  () => {
    $('po').hidden = NET.on || !!NET.cod || enClaude();
    $('pc').hidden = !NET.cod;
    if (!NET.cod || $('pn').textContent === NET.cod) return;
    $('pn').textContent = NET.cod;
    const web = /^https?:$/.test(location.protocol),
      l = location.href.split('#')[0] + '#' + NET.cod;
    $('pl').hidden = $('pq').hidden = !web;
    $('ph').textContent = web
      ? 'Escaneá el QR con los otros aparatos, o abrí el juego ahí y poné el código.'
      : 'Abrí el juego en los otros aparatos y poné este código.';
    $('pl').onclick = () =>
      navigator.clipboard.writeText(l).then(
        () => estado('Link copiado'),
        () => estado(l),
      );
    if (web) qr(l);
  },
);
MOTOR.seccion(
  'p2',
  70,
  '<div id="pj" hidden></div><p id="pe" role="status"></p><button id="px" class="b" type="button" hidden>Cortar la partida</button>',
  () => {
    const v = NET.on || !!NET.cod,
      L = $('pj');
    $('px').hidden = L.hidden = !v;
    $('px').textContent = NET.cod ? 'Terminar la partida' : 'Salir de la partida';
    if (!v) return;
    const N = JUG.map((j, i) => ({ t: quien(j) + (i ? '' : ' (vos)'), id: j.id, j })).sort((a, b) => a.id - b.id),
      h = document.createElement('b');
    h.textContent = N.length + ' de ' + MAXJ + (N.length < 2 ? ' · esperando a los demás' : '');
    L.textContent = '';
    L.append(h);
    for (const x of N) {
      const s = document.createElement('span');
      s.textContent = x.t;
      MOTOR.avisar('ficha', s, x.j); // otras piezas pueden sumar algo al lado del nombre
      L.append(s);
    }
  },
);
const estado = t => {
  $('pe').textContent = t || '';
};
async function qr(l) {
  try {
    if (!window.qrcode) await cargar('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js');
    const q = qrcode(0, 'M');
    q.addData(l);
    q.make();
    const n = q.getModuleCount(),
      c = $('pq'),
      g = c.getContext('2d'),
      z = 5;
    c.width = c.height = (n + 6) * z;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.width);
    g.fillStyle = '#000';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 3) * z, (y + 3) * z, z, z);
  } catch (_) {
    $('pq').hidden = true;
  }
}
MOTOR.cuando('panelMulti', v => {
  if (v) {
    if (enClaude())
      estado(
        'Para jugar en varios aparatos hay que abrir el juego desde una web o desde el archivo: acá adentro la conexión directa está bloqueada.',
      );
  } else if (!NET.on && !NET.cod) estado('');
});
$('pk').addEventListener('click', crear);
$('pf').addEventListener('submit', e => {
  e.preventDefault();
  unirse($('pi').value.trim());
});
$('px').addEventListener('click', () => {
  cortar();
  estado('');
});
// si se entró con el link de una partida: directo, o primero el nombre si todavía no tiene
MOTOR.cuando(
  'listo',
  () => {
    if (!/^#\d{4}$/.test(location.hash) || enClaude()) return;
    const c = location.hash.slice(1);
    PANELES.p2.abrir();
    $('pi').value = c;
    if (JUG[0].nom || !$('n1')) unirse(c);
    else {
      estado('Poné tu nombre y tocá Unirme.');
      $('n1').focus();
    }
  },
  80,
);
