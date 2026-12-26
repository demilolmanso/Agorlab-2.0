// NUBES: la textura con la forma de las nubes y la sombra que tiran sobre el suelo.
// Da: mo() (cómo se deforman con el tiempo), CSN, STEPS y la luz de GLSL.nubes.
MOTOR.pieza('nubes', ['graficos', 'hora']);

const CLH = 800; // altura de las nubes bajas (m)
const CSN = MOBILE ? 512 : 768,
  CSW = 16000,
  STEPS = 28; // resolución y ancho (m) del mapa de sombra, pasos de la bruma
const mo = () => [CT * 4, -CT * 2.5, 0, 0.055 * Math.sin(CT / 1900) + 0.045 * Math.sin(CT / 810 + 1.3)];
// forma: rojo, manchas grandes; verde, copetes. Unidad 8
{
  const N = 512,
    px = new Uint8Array(N * N * 4),
    A = new Float32Array(N * N),
    B = new Float32Array(N * N);
  let sd = 7;
  const rnd = () => {
    sd = (sd * 1664525 + 1013904223) >>> 0;
    return sd / 4294967296;
  };
  const perlin = (P, amp) => {
    const g = [];
    for (let i = 0; i < P * P; i++) {
      const a = rnd() * 6.2832;
      g.push(Math.cos(a), Math.sin(a));
    }
    for (let y = 0; y < N; y++) {
      const v = (y / N) * P,
        j = v | 0,
        f = v - j,
        fy = f * f * f * (f * (f * 6 - 15) + 10),
        j1 = (j + 1) % P;
      for (let x = 0; x < N; x++) {
        const u = (x / N) * P,
          i = u | 0,
          e = u - i,
          fx = e * e * e * (e * (e * 6 - 15) + 10),
          i1 = (i + 1) % P;
        const a = (j * P + i) * 2,
          b = (j * P + i1) * 2,
          c = (j1 * P + i) * 2,
          d = (j1 * P + i1) * 2,
          p = g[a] * e + g[a + 1] * f,
          q = g[b] * (e - 1) + g[b + 1] * f,
          r = g[c] * e + g[c + 1] * (f - 1),
          s = g[d] * (e - 1) + g[d + 1] * (f - 1),
          m = p + (q - p) * fx,
          n = r + (s - r) * fx;
        A[y * N + x] += (m + (n - m) * fy) * amp;
      }
    }
  };
  [
    [5, 1],
    [10, 0.55],
    [20, 0.3],
    [40, 0.17],
    [80, 0.09],
    [128, 0.05],
  ].forEach(a => perlin(...a));
  const cells = (P, amp) => {
    const g = [];
    for (let i = 0; i < P * P * 2; i++) g.push(rnd());
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const u = (x / N) * P,
          v = (y / N) * P,
          i = u | 0,
          j = v | 0;
        let m = 9;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const k = (((j + b + P) % P) * P + ((i + a + P) % P)) * 2,
              dx = i + a + g[k] - u,
              dy = j + b + g[k + 1] - v,
              d = dx * dx + dy * dy;
            if (d < m) m = d;
          }
        B[y * N + x] += (1 - Math.min(1, Math.sqrt(m))) * amp;
      }
  };
  [
    [9, 0.55],
    [19, 0.28],
    [41, 0.17],
  ].forEach(a => cells(...a));
  const eq = (F, o) => {
    let lo = F[0],
      hi = F[0];
    for (let i = 1; i < N * N; i++) {
      if (F[i] < lo) lo = F[i];
      if (F[i] > hi) hi = F[i];
    }
    // H[i]: qué parte de los valores queda por debajo del escalón i. Se cuentan por casillero, sin ordenarlos
    const v = i => lo + ((hi - lo) * i) / 4096,
      H = new Float32Array(4098);
    for (let i = 0; i < N * N; i++) {
      let k = Math.floor(((F[i] - lo) / (hi - lo)) * 4096) + 1;
      while (k > 0 && v(k - 1) > F[i]) k--;
      while (k <= 4096 && v(k) <= F[i]) k++;
      H[k]++;
    }
    for (let i = 0, n = 0; i <= 4096; i++) H[i] = (n += H[i]) / (N * N);
    for (let i = 0; i < N * N; i++) px[i * 4 + o] = H[Math.round(((F[i] - lo) / (hi - lo)) * 4096)] * 255;
  };
  eq(A, 0);
  eq(B, 1);
  tex(8, gl.RGBA, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}
// cuánto sol deja pasar el cielo para cada punto del suelo
const CS_FS = `#version 300 es
precision highp float;in vec2 vU;uniform vec4 uCM;uniform vec2 uOff,uOf2;uniform vec3 uSunK;out vec4 o;
uniform sampler2D uNb;
uniform vec4 uMo;float cBase(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,0.)).r*.34+uMo.w;}
float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}
void main(){vec2 w=(vU-.5)/uCM.z+uCM.xy+uOff,m=w+uSunK.xz*840.;float n=cBase(m,1.5)-(1.-cPuff(m,1.5))*.14-.605;
 vec2 r=(vU-.5)/uCM.z+uCM.xy+uOf2+uSunK.xz*2400.;float me=smoothstep(.42,.80,textureLod(uNb,r/3300.,2.).g)*smoothstep(.55,.85,textureLod(uNb,(r-uMo.xy*1.6)/31000.+.15,0.).r);
 o=vec4((1.-smoothstep(0.,.07,n))*(1.-.25*me));}`;
const PC = prog(VQ, CS_FS, 'sombra de nubes');
let CMw = [1e9, 1e9],
  CMt = 0, // CT de cuando se hizo
  CM = [0, 0, 1 / CSW, 0],
  CSB = null,
  CSM = null;
const CS_ = { t: -1, h: 0, b: 8 };
let BANDAS = 8, // en cuántos cuadros se rehace
  CADA = 250; // cada cuánto (ms)
// en Liviano, también en compu, el mapa es más chico y se rehace menos seguido. Es el mismo dibujo: no hay que preparar otro
MOTOR.cuando('medidas', () => {
  const lado = enLiviano() ? 256 : CSN;
  if (CSM && CSM.w === lado) return;
  borrarLienzo(CSM);
  borrarLienzo(CSB);
  [BANDAS, CADA] = enLiviano() ? [16, 900] : [24, 1200];
  CS_.t = -1;
  CS_.b = BANDAS;
  const m = () => {
    const q = target(4, lado, lado, gl.R8, gl.RED, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return q;
  };
  CSM = m();
  CSB = m();
});
MOTOR.luz(u => {
  // cuánta luz llega a la tierra entre las matas; en Liviano hay menos matas, y más cortado
  if (u.uPa) gl.uniform1f(u.uPa, enLiviano() ? 0.62 : 0.45);
  gl.uniform1i(u.uCS, 4);
  gl.uniform4fv(u.uCM, CM);
  gl.uniform3fv(u.uSunK, SUNK);
});

// el mapa de sombra se rehace de a franjas, así nunca pesa de golpe
MOTOR.pase('sombra de nubes', 100, ({ vi, eye }) => {
  // entre que se hizo y ahora, el mapa se corre con el viento: así la sombra avanza pareja y no hace falta rehacerlo a cada rato
  const corre = () => [CMw[0] - WR.x - (CT - CMt) * 3.6, CMw[1] - WR.z - (CT - CMt) * 1.4, 1 / CSW, 0];
  CM = corre();
  const lado = CSM.w,
    tq = CSW / lado,
    cN = performance.now(),
    cF = !vi && (CS_.t < 0 || Math.hypot(eye[0] - CM[0], eye[2] - CM[1]) > 400 || Math.abs(HOUR - CS_.h) > 0.05);
  if (cF || (!vi && CS_.b >= BANDAS && cN - CS_.t > CADA))
    Object.assign(CS_, {
      t: cN,
      w: [WR.x, WR.z],
      h: HOUR,
      b: 0,
      cm: [Math.round(eye[0] / tq) * tq, Math.round(eye[2] / tq) * tq, 1 / CSW, 0],
      k: SUNK.slice(),
      o: [WR.x + CT * 3.6, WR.z + CT * 1.4],
      o2: [WR.x + CT * 8, WR.z - CT * 1.5],
      m: mo(),
      ct: CT,
    });
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(VAO_PANTALLA);
  if (!vi && CS_.b < BANDAS) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, CSB.f);
    gl.viewport(0, 0, lado, lado);
    if (!cF) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, (CS_.b * lado) / BANDAS, lado, lado / BANDAS);
    }
    const q = PC.u;
    gl.useProgram(PC.p);
    gl.uniform4fv(q.uCM, CS_.cm);
    gl.uniform3fv(q.uSunK, CS_.k);
    gl.uniform2fv(q.uOff, CS_.o);
    gl.uniform2fv(q.uOf2, CS_.o2);
    gl.uniform4fv(q.uMo, CS_.m);
    gl.uniform1i(q.uNb, 8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    CS_.b = cF ? BANDAS : CS_.b + 1;
    if (CS_.b >= BANDAS) {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, CSB.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      [CSM, CSB] = [CSB, CSM];
      CMw = [CS_.cm[0] + CS_.w[0], CS_.cm[1] + CS_.w[1]];
      CMt = CS_.ct;
      CM = corre();
      CK = CS_.k;
    }
  }
});
