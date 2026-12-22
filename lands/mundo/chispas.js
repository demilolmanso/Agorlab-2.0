// CHISPAS: cuadraditos que saltan, caen o flotan: polvo, fuego, golpes, magia.
// MOTOR.chispas({ x, y, z, cuantas, color, color2, vel, dir, abre, vida, tam, peso, roce, brilla })
MOTOR.pieza('chispas', ['graficos', 'hora', 'jugadores']);

const CHI = [],
  CHI_MAX = MOBILE ? 350 : 900,
  CHI_D = new Float32Array(CHI_MAX * 8);
// x, y, z: lugar de verdad. dir: hacia dónde salen; abre: de 0 (todas derecho) a 1 (para todos lados). peso: cuánto caen (negativo: suben).
// roce: cuánto se frenan. vida en segundos, tam en metros. color2: hacia qué color van cambiando
MOTOR.chispas = o => {
  const c = Object.assign(
      {
        x: 0,
        y: 1,
        z: 0,
        cuantas: 12,
        color: [255, 190, 90],
        vel: 3,
        dir: [0, 1, 0],
        abre: 0.6,
        vida: 0.8,
        tam: 0.07,
        peso: 9,
        roce: 1,
      },
      o,
    ),
    d = norm(c.dir),
    a = (c.color || [255, 255, 255]).map(v => v / 255),
    b = (c.color2 || c.color).map(v => v / 255);
  for (let i = 0; i < c.cuantas && CHI.length < CHI_MAX; i++) {
    const r = norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]),
      q = norm(d.map((v, k) => v * (1 - c.abre) + r[k] * c.abre)),
      v = c.vel * (0.5 + Math.random() * 0.8),
      s = (c.disperso || 0) * (Math.random() - 0.5);
    CHI.push({
      x: c.x + r[0] * (c.disperso || 0) * 0.5,
      y: c.y + r[1] * Math.abs(s) * 0.5,
      z: c.z + r[2] * (c.disperso || 0) * 0.5,
      vx: q[0] * v,
      vy: q[1] * v,
      vz: q[2] * v,
      t: 0,
      vida: c.vida * (0.6 + Math.random() * 0.7),
      tam: c.tam * (0.6 + Math.random() * 0.8),
      peso: c.peso,
      roce: c.roce,
      brilla: c.brilla === false ? 0 : 1,
      a,
      b,
    });
  }
};
MOTOR.cuando('cuadro', dt => {
  for (let i = CHI.length - 1; i >= 0; i--) {
    const c = CHI[i],
      f = Math.exp(-c.roce * dt);
    if ((c.t += dt) >= c.vida) {
      CHI[i] = CHI[CHI.length - 1];
      CHI.pop();
      continue;
    }
    c.vx *= f;
    c.vz *= f;
    c.vy = c.vy * f - c.peso * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.z += c.vz * dt;
    if (c.y < 0.03) {
      c.y = 0.03;
      c.vy *= -0.3;
    }
  }
});
const CHP = prog(
  `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 aI;layout(location=2) in vec4 aC;uniform mat4 uVP;uniform vec3 uR,uU,uLz;out vec3 vC;
void main(){vC=aC.rgb*mix(uLz,vec3(1.),aC.a);gl_Position=uVP*vec4(aI.xyz+(uR*aP.x+uU*aP.y)*aI.w*.5,1.);}`,
  `#version 300 es
precision mediump float;in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`,
  'chispas',
);
const CHV = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2),
  CHB = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, CHB);
gl.bufferData(gl.ARRAY_BUFFER, CHI_D.byteLength, gl.DYNAMIC_DRAW);
for (const [i, o] of [
  [1, 0],
  [2, 16],
]) {
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o);
  gl.vertexAttribDivisor(i, 1);
}
MOTOR.pase('chispas', 204, v => {
  if (!CHI.length) return;
  CHI.forEach((c, i) => {
    const k = c.t / c.vida,
      e = i * 8;
    CHI_D[e] = c.x - WR.x;
    CHI_D[e + 1] = c.y;
    CHI_D[e + 2] = c.z - WR.z;
    CHI_D[e + 3] = c.tam * Math.min(1, (1 - k) * 2);
    for (let n = 0; n < 3; n++) CHI_D[e + 4 + n] = c.a[n] + (c.b[n] - c.a[n]) * k;
    CHI_D[e + 7] = c.brilla;
  });
  const { p, u } = CHP;
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.uniform3fv(u.uR, v.R);
  gl.uniform3fv(u.uU, v.U);
  gl.uniform3fv(
    u.uLz,
    AMB.map((a, i) => a + SUNC[i] * 0.6),
  );
  gl.bindVertexArray(CHV);
  gl.bindBuffer(gl.ARRAY_BUFFER, CHB);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, CHI_D, 0, CHI.length * 8);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, CHI.length);
});
