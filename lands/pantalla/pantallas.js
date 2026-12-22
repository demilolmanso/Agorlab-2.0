// PANTALLAS: HTML adentro del mundo (un video, un cartel, un tablero), y saber qué se está mirando o tocando.
// Da: pegarHTML, MOTOR.enPantalla, MOTOR.pantalla, MOTOR.mirando, MOTOR.bajo.
MOTOR.pieza('pantallas', ['graficos', 'interfaz', 'jugadores']);

// deforma un elemento para que sus cuatro puntas caigan en q: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda (px)
function pegarHTML(el, q) {
  const W = el.offsetWidth,
    H = el.offsetHeight;
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q,
    sx = x0 - x1 + x2 - x3,
    sy = y0 - y1 + y2 - y3,
    dx1 = x1 - x2,
    dx2 = x3 - x2,
    dy1 = y1 - y2,
    dy2 = y3 - y2,
    den = dx1 * dy2 - dx2 * dy1,
    g = (sx * dy2 - dx2 * sy) / den,
    h = (dx1 * sy - sx * dy1) / den;
  el.style.transform = `matrix3d(${[
    (x1 - x0 + g * x1) / W,
    (y1 - y0 + g * y1) / W,
    0,
    g / W,
    (x3 - x0 + h * x3) / H,
    (y3 - y0 + h * y3) / H,
    0,
    h / H,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ].map(n => n.toFixed(8))})`;
}

// dónde se ve en la ventana un punto del mundo (lugar de verdad). null si queda atrás
const proyecto = (v, x, y, z) => {
  const m = v.VP,
    w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w < 0.05) return null;
  return [
    ((v.ox + (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5) * bw) / cv.width) * innerWidth,
    (1 - (v.oy + (((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5 + 0.5) * bh) / cv.height) * innerHeight,
    w,
  ];
};
MOTOR.enPantalla = (x, y, z) => {
  const q = MOTOR.ojo && proyecto(MOTOR.ojo, x - JUG[0].WR.x, y, z - JUG[0].WR.z);
  return q ? { x: q[0], y: q[1], lejos: q[2] } : null;
};

// ---------- un rectángulo con HTML, parado en el mundo ----------
// MOTOR.pantalla({ html, x, y, z, giro, ancho, alto, px }): y es la altura del centro; ancho y alto en metros; px, el ancho del HTML.
// Devuelve { el, x, y, z, giro, visible, quitar() }. Lo 3D lo tapa bien solo si el mod pide "// @pantalla si"; si no, queda por encima de todo
const PANT_L = [];
MOTOR.pantalla = o => {
  const c = Object.assign({ x: 0, y: 1.5, z: 0, giro: 0, ancho: 4, alto: 2.25, px: 960, visible: true }, o),
    e = (c.el = MOTOR.html('<div class="pantalla3d"></div>'));
  if (typeof c.html === 'string') e.innerHTML = c.html;
  else if (c.html) e.append(c.html);
  e.style.width = c.px + 'px';
  e.style.height = Math.round((c.px * c.alto) / c.ancho) + 'px';
  c.quitar = () => {
    e.remove();
    const i = PANT_L.indexOf(c);
    if (i >= 0) PANT_L.splice(i, 1);
  };
  PANT_L.push(c);
  return c;
};
MOTOR.estilo(
  `.pantalla3d{position:fixed;left:0;top:0;overflow:hidden;transform-origin:0 0;background:#000;color:#fff;z-index:${ALFA ? -1 : 0};pointer-events:none}`,
);
if (ALFA) {
  document.body.style.background = 'none';
  document.documentElement.style.background = '#000';
} // lo de atrás va entre el fondo de la página y el juego
const CALADO = prog(
  `#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uQ[4];void main(){gl_Position=uVP*vec4(uQ[gl_VertexID],1.);}`,
  `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uD;uniform vec2 uO;out vec4 o;
void main(){if(texelFetch(uD,ivec2(gl_FragCoord.xy-uO),0).r<gl_FragCoord.z-.00002)discard;o=vec4(0.);}`,
  'calado',
);
const CAV = gl.createVertexArray();
MOTOR.pase('pantallas', 950, v => {
  if (!PANT_L.length) return;
  for (const c of PANT_L) {
    const x = c.x - WR.x,
      z = c.z - WR.z,
      s = Math.sin(c.giro) * 0.5 * c.ancho,
      k = Math.cos(c.giro) * 0.5 * c.ancho,
      h = c.alto / 2,
      // de frente mira hacia donde mira un personaje con ese giro. Mirándola, la izquierda es -k
      P4 = [
        [x + k, c.y + h, z + s],
        [x - k, c.y + h, z - s],
        [x - k, c.y - h, z - s],
        [x + k, c.y - h, z + s],
      ],
      frente = (v.eye[0] - x) * Math.sin(c.giro) - (v.eye[2] - z) * Math.cos(c.giro) > 0,
      q = c.visible && frente && P4.map(p => proyecto(v, ...p)),
      se = q && q.every(Boolean);
    if (!v.vi) {
      c.el.style.visibility = se ? 'visible' : 'hidden';
      if (se) pegarHTML(c.el, q);
    }
    if (!ALFA || !se || v.vi) continue;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(v.ox, v.oy, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(CALADO.p);
    gl.uniformMatrix4fv(CALADO.u.uVP, false, v.VP);
    gl.uniform3fv(CALADO.u.uQ, [...P4[3], ...P4[2], ...P4[0], ...P4[1]]);
    gl.uniform1i(CALADO.u.uD, 6);
    gl.uniform2f(CALADO.u.uO, v.ox, v.oy);
    gl.bindVertexArray(CAV);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
});

// ---------- qué cosa se está mirando (el centro de la vista) o hay bajo un punto de la ventana ----------
// devuelven { cosa, x, y, z, lejos } o null. lejos: metros desde el jugador. hasta: a cuántos metros llega. cual: para elegir (c => ...)
function rayoCosas(nx, ny, hasta, cual) {
  const v = MOTOR.ojo;
  if (!v || typeof COSAS === 'undefined') return null;
  const j = JUG[0],
    d = norm(v.F.map((f, i) => f + v.R[i] * nx * v.ty * v.asp + v.U[i] * ny * v.ty)),
    o = [v.eye[0] + j.WR.x, v.eye[1], v.eye[2] + j.WR.z];
  let mejor = null;
  for (const c of COSAS) {
    if (!c.visible || (cual && !cual(c))) continue;
    const s = Math.sin(c.giro),
      k = Math.cos(c.giro),
      b = c.malla.caja,
      e = c.escala,
      px = o[0] - c.x,
      pz = o[2] - c.z,
      O = [px * k - pz * s, o[1] - c.y, px * s + pz * k],
      D = [d[0] * k - d[2] * s, d[1], d[0] * s + d[2] * k];
    let t0 = 0,
      t1 = 1e9;
    [
      [b.x0, b.x1],
      [b.y0 ?? 0, b.y1],
      [b.z0, b.z1],
    ].forEach(([m, M], i) => {
      const a = (m * e - O[i]) / (D[i] || 1e-9),
        z = (M * e - O[i]) / (D[i] || 1e-9);
      t0 = Math.max(t0, Math.min(a, z));
      t1 = Math.min(t1, Math.max(a, z));
    });
    if (t0 > t1 || (mejor && t0 >= mejor.t)) continue;
    const x = o[0] + d[0] * t0,
      y = o[1] + d[1] * t0,
      z = o[2] + d[2] * t0,
      lejos = Math.hypot(x - j.P.x - j.WR.x, y - j.P.y - 1.2, z - j.P.z - j.WR.z);
    if (lejos <= hasta) mejor = { cosa: c, x, y, z, lejos, t: t0 };
  }
  return mejor;
}
MOTOR.mirando = (hasta = 4, cual) => rayoCosas(0, 0, hasta, cual);
MOTOR.bajo = (px, py, hasta = 20, cual) => rayoCosas((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2, hasta, cual);
