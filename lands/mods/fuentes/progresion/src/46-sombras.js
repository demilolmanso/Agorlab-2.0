
// ==================== la sombra de abajo de las cosas ====================
// El motor la dibuja siempre a la altura del pasto. En la arena, que está más abajo, y en el agua quedaba flotando: una mancha negra en el aire.
// Donde el suelo no está a esa altura se apaga la del motor, y acá se dibuja una igual apoyada en la arena
{
  const SOMBRA = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uC,uL;uniform vec2 uG;out vec2 vP;
void main(){vP=aP*(uL.zw+.35);vec2 q=uL.xy+vP;gl_Position=uVP*vec4(uC.x+q.x*uG.y+q.y*uG.x,uC.y,uC.z-q.x*uG.x+q.y*uG.y,1.);}`,
      `#version 300 es
precision highp float;in vec2 vP;uniform vec4 uL,uC;out vec4 o;
void main(){vec2 d=max(abs(vP)-uL.zw*.8,0.);float a=1.-smoothstep(0.,.35+.2*min(uL.z,uL.w),length(d));o=vec4(0.,0.,0.,a*uC.w);}`,
      'sombra en la arena',
    ),
    CUADRADO = vao([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1], 2),
    MIAS = new WeakMap(); // cosa -> { x, z, g }: a las que se la apagó, y a qué altura está el suelo ahí
  MOTOR.pase('', 1, v => {
    if (v.vi) return;
    for (const c of COSAS) {
      let q = MIAS.get(c);
      if (!c.sombra && !q) continue;
      if (!q || Math.abs(q.x - c.x) > 0.3 || Math.abs(q.z - c.z) > 0.3) {
        const g = AGUA.piso(c.x, c.z);
        // si no está más abajo que el pasto, queda la de siempre
        if (Math.abs(g) < 0.08 && c.y > -0.08) {
          if (q) (MIAS.delete(c), (c.sombra = true));
          continue;
        }
        MIAS.set(c, (q = { x: c.x, z: c.z, g }));
      }
      c.sombra = false;
    }
  });
  MOTOR.pase('', 235.2, v => {
    let listo = false;
    for (const c of COSAS) {
      const q = MIAS.get(c);
      if (!q || !c.visible || q.g < AGUA.nivel + 0.15) continue;
      const x = c.x - WR.x,
        z = c.z - WR.z,
        alto = c.y - q.g;
      // apoyada en la arena, o apenas arriba. Sobre un piso construido no va
      if (alto > 2 || Math.hypot(x - v.eye[0], z - v.eye[2]) > 160 || C.suelo(c.x, c.z, c.y + 0.1) > q.g + 0.15) continue;
      const u = SOMBRA.u,
        b = c.malla.caja,
        e = c.escala;
      if (!listo) {
        listo = true;
        gl.useProgram(SOMBRA.p);
        gl.uniformMatrix4fv(u.uVP, false, v.VP);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.depthMask(false);
        gl.bindVertexArray(CUADRADO);
      }
      gl.uniform4f(u.uC, x, q.g + 0.03, z, 0.5 * clamp(1 - alto / 2, 0, 1));
      gl.uniform2f(u.uG, Math.sin(c.giro), Math.cos(c.giro));
      gl.uniform4f(u.uL, ((b.x0 + b.x1) / 2) * e, ((b.z0 + b.z1) / 2) * e, ((b.x1 - b.x0) / 2) * e, ((b.z1 - b.z0) / 2) * e);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    if (!listo) return;
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  });
}
// el redondel oscuro que el motor pone abajo de los pies de cada uno: a bordo caía en el fondo del mar
MOTOR.luz(u => {
  if (!u.uNJ || !BARCOS.size) return;
  let toca = false;
  SOM.forEach((j, i) => {
    if (j === casa ? !ESTOY : !ABORDO.has(j)) return;
    U_P[i * 3 + 2] = 0;
    toca = true;
  });
  if (toca) gl.uniform3fv(u.uPch, U_P);
});
