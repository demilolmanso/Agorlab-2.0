// NOMBRES: el cartelito sobre la cabeza de los demás y dónde se escribe el propio.
MOTOR.pieza('nombres', ['jugadores', 'camara', 'interfaz']);

MOTOR.estilo(`.nv{position:fixed;left:0;top:0;overflow:hidden;pointer-events:none;z-index:1}.nt{position:absolute;left:0;top:0;padding:.12em .42em .16em;background:#00000066;color:#fff;font:600 16px/1.2 system-ui,sans-serif;white-space:nowrap;will-change:transform}
.nm{display:flex;flex-direction:column;gap:5px;color:#c9d2de}.nm input{font:600 16px system-ui,sans-serif;padding:8px 10px;border-radius:6px;border:1px solid #ffffff40;background:#ffffff14;color:#fff;min-width:0}.nm input:focus-visible{outline:2px solid #ffc56b}`);
const nombre = v =>
  String(v || '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
const NOM = [nombre(leer('nombre')), nombre(leer('nombre2'))];

// ---------- carteles: una capa por pantalla ----------
const NV = [0, 1].map(() => MOTOR.html('<div class="nv"></div>'));
function cartel(vi, VP, ox, oy) {
  const L = NV[vi],
    ex = innerWidth / cv.width,
    ey = innerHeight / cv.height,
    w = bw * ex,
    h = bh * ey,
    v = L.style;
  const L_ = TODOS();
  if (L_.length < 2) {
    if (L.firstChild) L.textContent = '';
    return;
  }
  v.left = ox * ex + 'px';
  v.top = (cv.height - oy - bh) * ey + 'px';
  v.width = w + 'px';
  v.height = h + 'px';
  while (L.children.length < L_.length) {
    const b = document.createElement('b');
    b.className = 'nt';
    b.hidden = true;
    L.append(b);
  }
  for (let i = 0; i < L.children.length; i++) {
    const n = L.children[i],
      o = L_[i];
    if (!o || i === vi || !o.P.sk || (o.pnj && !o.nom)) {
      n.hidden = true;
      continue;
    }
    const B = o.BN,
      x = B[25] * 1.9 + B[27] + dx_(o),
      y = Math.max(B[29] * 1.9 + B[31], o.P.y + (o.P.g || 0) + 0.9) + 0.14,
      z = B[33] * 1.9 + B[35] + dz_(o),
      q = k => VP[k] * x + VP[4 + k] * y + VP[8 + k] * z + VP[12 + k],
      W = q(3);
    if (!(W > 0.6) || W > 120) {
      n.hidden = true;
      continue;
    }
    const t = DIV && !o.pnj ? NOM[i] || 'Jugador ' + (i + 1) : quien(o);
    if (n.textContent !== t) n.textContent = t;
    n.hidden = false;
    n.style.zIndex = 1000 - ((W * 8) | 0);
    n.style.fontSize = clamp((h * 0.105) / W, 11, 24).toFixed(1) + 'px';
    n.style.opacity = o.AC.cro ? 0.45 : 1;
    n.style.transform = `translate(${(((q(0) / W) * 0.5 + 0.5) * w).toFixed(1)}px,${((0.5 - (q(1) / W) * 0.5) * h).toFixed(1)}px) translate(-50%,-100%)`;
  }
}
MOTOR.pase('', 110, v => cartel(v.vi, v.VP, v.ox, v.oy));
MOTOR.cuando('saleJugador', () => {
  for (const n of document.querySelectorAll('.nt')) n.hidden = true;
});

// ---------- escribirlo: en el panel de multijugador ----------
MOTOR.cuando(
  'listo',
  () => {
    if (!PANELES.p2) return;
    const s = MOTOR.seccion(
      'p2',
      10,
      '<label class="nm">Tu nombre<input id="n1" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Jugador 1"></label><label class="nm" id="nl" hidden>Nombre del jugador 2<input id="n2" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Jugador 2"></label>',
      () => ($('nl').hidden = !DIV),
    );
    [...s.querySelectorAll('input')].forEach((e, i) => {
      e.value = NOM[i];
      e.addEventListener('keydown', v => {
        if (v.key === 'Enter') e.blur();
      });
      e.addEventListener('input', () => {
        NOM[i] = nombre(e.value);
        poner(i ? 'nombre2' : 'nombre', NOM[i]);
        if (!i) {
          JUG[0].nom = NOM[0];
          if (NET.on) enviar(['n', NOM[0]]);
          MOTOR.pintar('p2');
        }
      });
    });
  },
  10,
);
JUG[0].nom = NOM[0];

// ---------- en línea ----------
MOTOR.cuando('conectado', () => enviar(['n', NOM[0]]));
MOTOR.cuando(
  'bienvenida',
  (mandarle, id) => {
    mandarle(['n', NOM[0]]);
    for (const j of JUG) if (j.red && j.id !== id) mandarle(['@', j.id, ['n', j.nom]]);
  },
  10,
);
MOTOR.mensaje('n', (m, de) => {
  const j = entra(de);
  if (!j) return;
  const antes = j.nom,
    ya = j.visto;
  j.nom = nombre(m[1]);
  j.visto = true;
  if (!ya) aviso(NET.host || de > NET.yo ? quien(j) + ' entró a la partida' : 'Estás con ' + JUG.slice(1).map(quien).join(', '));
  if (antes !== j.nom || !ya) MOTOR.pintar('p2');
});
