// COSAS: objetos sueltos en el mundo, hechos de cajas de colores. Sirve para piezas y para mods.
// const c = MOTOR.cosa({ x, z, cajas, colores, solido }) la pone; después se mueve con c.x, c.y, c.z, c.giro, c.visible; c.quitar() la saca.
// c.cabeceo y c.vuelco la inclinan (adelante y de costado). Un color con un cuarto valor en 1, [r, g, b, 1], brilla solo.
MOTOR.pieza('cosas', ['jugadores', 'sostener', 'camara', 'piel']);

const COSAS = [];
// cajas: [centro x, y, z, ancho, alto, fondo, número de color], en metros y con y = 0 en el piso. colores: hasta 32, [r, g, b] de 0 a 255
// Para poner muchas iguales se arma una sola vez: const m = MOTOR.malla(cajas, colores) y después MOTOR.cosa({ malla: m, ... })
MOTOR.malla = (cajas, colores) => {
  const m = mallaCajas(cajas, null, colores, null),
    borde = (i, s) => Math.max(...cajas.map(c => s * c[i] + c[i + 3] / 2));
  m.caja = { x0: -borde(0, -1), x1: borde(0, 1), z0: -borde(2, -1), z1: borde(2, 1), y1: borde(1, 1) };
  return m;
};
// cualquier forma: triángulos de a tres puntos. MOTOR.modelo({ puntos: [x, y, z, ...], uv: [u, v, ...], imagen, color, brilla })
// normales es opcional (si no están, cada cara es plana). imagen: dirección data:... o un canvas, v = 0 arriba. Sin imagen, un color [r, g, b]
MOTOR.modelo = ({ puntos, normales, uv, imagen, color = [200, 200, 200], brilla }) => {
  const m = mallaCajas([], null, [[...color, brilla]], null),
    n = puntos.length / 3,
    V = [],
    c = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 };
  for (let i = 0; i < n; i++) {
    const p = puntos.slice(i * 3, i * 3 + 3),
      t = i - (i % 3),
      a = q => [0, 1, 2].map(k => puntos[(t + q) * 3 + k]);
    V.push(...p, ...(normales ? normales.slice(i * 3, i * 3 + 3) : norm(cruz(menos(a(1), a(0)), menos(a(2), a(0))))));
    V.push(...(uv && imagen ? uv.slice(i * 2, i * 2 + 2) : [0.5 / 32, 0.5 / 32]), 0, 0, 0);
    ['x', 'y', 'z'].forEach((e, k) => {
      c[e + '0'] = Math.min(c[e + '0'], p[k]);
      c[e + '1'] = Math.max(c[e + '1'], p[k]);
    });
  }
  gl.bindVertexArray(m.v);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
    [3, 3, 32],
  ].forEach(([i, k, o]) => gl.vertexAttribPointer(i, k, gl.FLOAT, false, 44, o));
  Object.assign(m, { n, caja: c });
  const poner = im => {
    gl.activeTexture(gl.TEXTURE14);
    gl.bindTexture(gl.TEXTURE_2D, m.tx);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  };
  if (typeof imagen === 'string') abrirIm(imagen).then(poner, () => console.error('No pude abrir la imagen de un modelo'));
  else if (imagen) poner(imagen);
  return m;
};
// x, z: lugar de verdad en el mundo (el de un jugador es j.P.x + j.WR.x, j.P.z + j.WR.z). giro: radianes
MOTOR.cosa = o => {
  const c = Object.assign(
    { x: 0, y: 0, z: 0, giro: 0, cabeceo: 0, vuelco: 0, escala: 1, visible: true, solido: false, sombra: true },
    o,
  );
  c.malla ||= MOTOR.malla(c.cajas, c.colores);
  c.quitar = () => {
    const i = COSAS.indexOf(c);
    if (i >= 0) COSAS.splice(i, 1);
  };
  COSAS.push(c);
  return c;
};

const VER_COSAS = 160; // metros
const aLaVista = v => {
  const l = [];
  for (const c of COSAS) {
    const x = c.x - WR.x,
      z = c.z - WR.z,
      dx = x - v.eye[0],
      dz = z - v.eye[2],
      r = 3 * c.escala;
    if (c.visible && dx * dx + dz * dz < VER_COSAS * VER_COSAS && dx * v.F[0] + dz * v.F[2] > -r - 2) l.push([c, x, z]);
  }
  return l;
};
const COM = new Float32Array(156);
MOTOR.pase('', 202, v => {
  const l = aLaVista(v);
  if (!l.length) return;
  const { p, u } = PJP();
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uSk, 14);
  for (const [c, x, z] of l) {
    const s = Math.sin(c.giro) * c.escala,
      k = Math.cos(c.giro) * c.escala;
    COM.set([k, 0, s, 0, 0, c.escala, 0, 0, -s, 0, k, 0]);
    if (c.cabeceo || c.vuelco) {
      const q = qmul(
        qmul([0, Math.sin(c.giro / 2), 0, Math.cos(c.giro / 2)], [Math.sin(c.cabeceo / 2), 0, 0, Math.cos(c.cabeceo / 2)]),
        [0, 0, Math.sin(c.vuelco / 2), Math.cos(c.vuelco / 2)],
      );
      [qrot(q, c.escala, 0, 0), qrot(q, 0, c.escala, 0), qrot(q, 0, 0, c.escala)].forEach((a, i) =>
        a.forEach((b, f) => (COM[f * 4 + i] = b)),
      );
    }
    gl.uniform3f(u.uOf, x, c.y, z);
    gl.uniform3f(u.uPp, x, c.y, z);
    dibujarObjeto(c, u, COM, false);
  }
});

// la sombra en el piso, alrededor de donde apoya
const COS = prog(
  `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uC,uL;uniform vec2 uG;out vec2 vP;
void main(){vP=aP*(uL.zw+.35);vec2 q=uL.xy+vP;gl_Position=uVP*vec4(uC.x+q.x*uG.y+q.y*uG.x,.02,uC.z-q.x*uG.x+q.y*uG.y,1.);}`,
  `#version 300 es
precision highp float;in vec2 vP;uniform vec4 uL,uC;out vec4 o;
void main(){vec2 d=max(abs(vP)-uL.zw*.8,0.);float a=1.-smoothstep(0.,.35+.2*min(uL.z,uL.w),length(d));o=vec4(0.,0.,0.,a*uC.w);}`,
  'sombra de cosas',
);
const COV = vao([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1], 2);
MOTOR.pase('', 235, v => {
  const l = aLaVista(v).filter(q => q[0].sombra && q[0].y < 2);
  if (!l.length) return;
  const { p, u } = COS;
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(COV);
  for (const [c, x, z] of l) {
    const b = c.malla.caja,
      e = c.escala;
    gl.uniform4f(u.uC, x, 0, z, 0.5 * clamp(1 - c.y / 2, 0, 1));
    gl.uniform2f(u.uG, Math.sin(c.giro), Math.cos(c.giro));
    gl.uniform4f(u.uL, ((b.x0 + b.x1) / 2) * e, ((b.z0 + b.z1) / 2) * e, ((b.x1 - b.x0) / 2) * e, ((b.z1 - b.z0) / 2) * e);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});

// las sólidas no se atraviesan
MOTOR.cuando(
  'paso',
  () => {
    if (!COSAS.some(c => c.solido)) return;
    for (const j of JUG) {
      if (j.red) continue;
      const q = j.P;
      for (const c of COSAS) {
        const b = c.malla.caja,
          e = c.escala,
          g = 0.28; // medio cuerpo
        if (!c.solido || !c.visible || q.y >= c.y + b.y1 * e || q.y + 1.8 < c.y) continue;
        const dx = q.x + j.WR.x - c.x,
          dz = q.z + j.WR.z - c.z,
          s = Math.sin(c.giro),
          k = Math.cos(c.giro),
          lx = dx * k - dz * s,
          lz = dx * s + dz * k,
          a = [lx - b.x0 * e + g, b.x1 * e + g - lx, lz - b.z0 * e + g, b.z1 * e + g - lz],
          m = Math.min(...a);
        if (m <= 0) continue;
        const i = a.indexOf(m),
          ex = i === 0 ? -m : i === 1 ? m : 0,
          ez = i === 2 ? -m : i === 3 ? m : 0;
        q.x += ex * k + ez * s;
        q.z += -ex * s + ez * k;
      }
    }
  },
  30,
);
