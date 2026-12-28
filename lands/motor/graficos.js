// GRÁFICOS: compilar shaders, texturas, y el bucle que dibuja cada cuadro pase por pase.
// Da: prog, tex, vao, target, luz(u), GLSL (pedazos de shader para compartir), draw(t).
MOTOR.pieza('graficos', ['nucleo']);

function sh(t, s) {
  const x = gl.createShader(t);
  gl.shaderSource(x, s);
  gl.compileShader(x);
  if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
  return x;
}
// ---------- un mundo que se ve redondo ----------
// Todo se arma en un mapa plano. Con MOTOR.curva({ v, R, libre }) lo que se dibuje desde ahí baja con la distancia, como si estuviera sobre una
// bola de radio R: el suelo, las casas y las cosas por igual. libre: hasta cuántos metros queda plano. MOTOR.curva(null) lo saca.
// Vale para todo shader que ponga las cosas con uVP; los que no tienen que bajar (las estrellas) llevan escrito SIN_CURVA
const CURVA = { n: 0, q: new Float32Array(3), b: new Float32Array(9), v: new Float32Array(16) }, // q: radio (0: plano), hasta dónde es plano, y la altura del ojo
  CURVOS = new WeakMap(); // programa -> sus uniforms y con qué curva quedó
const conCurva = vs =>
  !vs.includes('uVP') || vs.includes('SIN_CURVA') || !/void\s+main\s*\(\s*\)/.test(vs)
    ? vs
    : vs.replace(/void\s+main\s*\(\s*\)/, 'void mainPlano()') +
      `
uniform highp vec3 uCuq;uniform highp mat3 uCub;uniform highp mat4 uCuv;
// de dónde quedó en la pantalla sale el punto, visto desde el ojo; se lo apoya en la bola, a la misma distancia por el suelo y a la misma altura (lo que está bien arriba, a la distancia que hay ahí: si no, se agrandaría)
void main(){mainPlano();if(uCuq.x>0.){highp vec3 r=uCub*gl_Position.xyw;highp float d=length(r.xz),e=d-uCuq.y;if(e>0.){highp float y=r.y+uCuq.z,h=uCuq.x+y,A=e/(uCuq.x+y*smoothstep(80.,200.,y));gl_Position+=uCuv*vec4(vec3(r.xz/d*(uCuq.y+h*sin(A)),h*cos(A)-uCuq.x-uCuq.z).xzy-r,0.);}}}`;
MOTOR.curva = q => {
  if (!q && !CURVA.q[0]) return;
  CURVA.n++;
  CURVA.q[0] = 0;
  if (!q) return;
  const { R, U, F, ty, asp, VP, eye } = q.v;
  CURVA.q.set([q.R, q.libre, eye[1]]);
  CURVA.b.set([...R.map(e => e * ty * asp), ...U.map(e => e * ty), ...F]);
  CURVA.v.set(VP);
};
{
  const usar = gl.useProgram;
  gl.useProgram = function (p) {
    usar.call(gl, p);
    if (MEM.dentro && p) {
      const m = MEM.progs.get(p);
      // el segundo lienzo solo lo tocan los que tienen memoria
      if (!!m !== MEM.dos) gl.drawBuffers((MEM.dos = !!m) ? [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1] : [gl.COLOR_ATTACHMENT0]);
      if (m && m.n !== MEM.n) {
        m.n = MEM.n;
        gl.uniform4fv(m.k, MEM.k);
        gl.uniform1i(m.c, U_MC);
        gl.uniform1i(m.z, U_MZ);
        if (MEM.k[3]) gl.uniformMatrix4fv(m.M, false, MEM.M);
      }
    }
    const c = p && CURVOS.get(p);
    if (!c || c.n === CURVA.n) return;
    c.n = CURVA.n;
    gl.uniform3fv(c.q, CURVA.q);
    if (!CURVA.q[0]) return;
    gl.uniformMatrix3fv(c.b, false, CURVA.b);
    gl.uniformMatrix4fv(c.v, false, CURVA.v);
  };
}
// ---------- la memoria: no volver a calcular el color de lo que ya se vio ----------
// (28/12/2026, pedido de Demián: Detallado en un celular muy flojo, sin que cambie cómo se ve.) De un cuadro al otro, casi todo lo que se ve es lo
// mismo, corrido un poco. Cada punto del suelo, la arena, el cielo... se fija dónde estaba en el cuadro anterior: si ahí había lo mismo (la misma
// profundidad), copia el color, y si no, lo calcula. Además, por turnos, uno de cada cuatro cuadraditos (ocho en celular) se calcula igual, así nada queda viejo.
// La forma, los bordes y la profundidad son siempre los de ahora: lo único que se reusa es el color.
// MOTOR.memoria('nombre del shader', { antes, cambios, fresco }): antes, cuentas para hacer siempre; cambios, [de, a] (adentro no puede haber dFdx ni
// texture: en Windows la placa calcularía siempre todo); fresco, cuándo no se puede reusar (lo que se mueve). Solo para lo que no se dibuja con transparencia
const MEM = { de: new Map(), progs: new WeakMap(), turnos: MOBILE ? [0, 7, 1, 6, 2, 5, 3, 4] : [0, 3, 1, 2], dentro: false, dos: false, n: 0, M: new Float32Array(16), k: new Float32Array(4), VP: null, luz: '' },
  U_MC = 26,
  U_MZ = 27,
  U_MR = 28; // la de los rayos
MOTOR.memoria = (nombre, q = {}) => MEM.de.set(nombre, q);
const conMemoria = (fs, nombre) => {
  const q = MEM.de.get(nombre),
    m = q && fs.match(/\bout vec4 (\w+);/);
  if (!m || !/void\s+main\s*\(\s*\)/.test(fs)) return fs;
  for (const [de, a] of q.cambios || []) fs = fs.replaceAll(de, () => a);
  return (
    fs
      .replace(m[0], `layout(location=0) out vec4 ${m[1]};layout(location=1) out vec4 oMm;uniform highp sampler2D uMmC,uMmZ;uniform highp mat4 uMmM;uniform highp vec4 uMmK;${q.globales || ''}`)
      .replace(/void\s+main\s*\(\s*\)/, 'void mainEntero()') +
    `
${q.funciones || ''}
void main(){${q.antes || ''}
 if(uMmK.w>0.){highp vec2 p=gl_FragCoord.xy;ivec2 b=ivec2(p)>>${q.lado || 3};
  if(((b.x&1)|((b.y&1)<<1)${MOBILE ? '|((((b.x>>1)^(b.y>>1))&1)<<2)' : ''})!=int(uMmK.z)&&!(${q.fresco || 'false'})){highp vec4 a=uMmM*vec4(p*uMmK.xy-1.,${q.fondo || 'gl_FragCoord.z'}*2.-1.,1.);highp vec3 e=a.xyz/a.w*.5+.5;
   if(e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.){highp float z=textureLod(uMmZ,e.xy,0.).r;
    // 1-z va como 1 sobre la distancia: se compara en proporción
    if(abs(z-e.z)<(1.00007-e.z)*.02+1.2e-6){oMm=textureLod(uMmC,e.xy,0.);${m[1]}=oMm;return;}}}}
 mainEntero();oMm=${m[1]};}`
  );
};
// lo que usan casi todos: el tamaño de un punto en el suelo, calculado antes, y si se está cerca de un personaje o de su sombra
const MEM_SUELO = {
  globales: 'highp vec2 mmX,mmY;',
  antes: 'mmX=dFdx(vW.xz);mmY=dFdy(vW.xz);',
  cambios: [
    ['gX=dFdx(vW.xz),gY=dFdy(vW.xz)', 'gX=mmX,gY=mmY'],
    ['texture(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5)', 'textureGrad(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,mmX*uCM.z,mmY*uCM.z)'],
  ],
  funciones: `bool mmPj(highp vec3 w){highp vec2 s=-uSunK.xz*1.9;highp float q=max(dot(s,s),1e-4);for(int i=0;i<4;i++){if(i>=uNJ)break;highp vec2 d=w.xz-uPch[i].xy;d-=s*clamp(dot(d,s)/q,0.,1.);if(dot(d,d)<1.3)return true;}return false;}`,
  fresco: 'mmPj(vW)',
};
MOTOR.memoria('suelo', MEM_SUELO);
const invertir = m => {
    const a = [];
    for (let i = 0; i < 4; i++) a.push([m[i], m[4 + i], m[8 + i], m[12 + i], +(i === 0), +(i === 1), +(i === 2), +(i === 3)]);
    for (let c = 0; c < 4; c++) {
      let p = c;
      for (let i = c + 1; i < 4; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
      [a[c], a[p]] = [a[p], a[c]];
      const d = a[c][c];
      for (let k = 0; k < 8; k++) a[c][k] /= d;
      for (let i = 0; i < 4; i++) {
        if (i === c) continue;
        const f = a[i][c];
        for (let k = 0; k < 8; k++) a[i][k] -= f * a[c][k];
      }
    }
    return Float64Array.from({ length: 16 }, (_, i) => a[i % 4][4 + (i >> 2)]);
  },
  multiplicar = (a, b) => Float64Array.from({ length: 16 }, (_, i) => a[i % 4] * b[i & ~3] + a[(i % 4) + 4] * b[(i & ~3) + 1] + a[(i % 4) + 8] * b[(i & ~3) + 2] + a[(i % 4) + 12] * b[(i & ~3) + 3]);
// la matriz de la vista, otra vez pero sin redondear: con la de la placa, lo lejano no caía justo
const vistaFina = ({ eye, R, U, F, a, b, n, f }) => {
  const c = (f + n) / (n - f),
    d = (2 * f * n) / (n - f),
    // desde el ojo: el lugar va aparte
    m = [R[0] * a, U[0] * b, -F[0] * c, F[0], R[1] * a, U[1] * b, -F[1] * c, F[1], R[2] * a, U[2] * b, -F[2] * c, F[2], 0, 0, d, 0];
  return { m, ojo: [eye[0] + WR.x, eye[1], eye[2] + WR.z] };
};
function armarProg(v, f, nombre) {
  const m = conMemoria(f, nombre);
  if (m !== f)
    try {
      return enlazarProg(v, m, nombre);
    } catch (e) {
      // esa placa no puede con la memoria: se dibuja como siempre
      console.warn(`"${nombre}" va sin memoria`, e);
    }
  return enlazarProg(v, f, nombre);
}
function enlazarProg(v, f, nombre) {
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, conCurva(v)));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
  gl.bindAttribLocation(p, 0, 'aP');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const a = gl.getActiveUniform(p, i);
    u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
  }
  if (u.uMmK && MEM.de.get(nombre).fondo === undefined) MEM.progs.set(p, { n: -1, k: u.uMmK, M: u.uMmM, c: u.uMmC, z: u.uMmZ });
  if (u.uCuq) CURVOS.set(p, { n: 0, q: u.uCuq, b: u.uCub, v: u.uCuv });
  return { p, u };
}
// un shader: { p: programa, u: uniforms }. Se compila recién cuando se usa, con los cambios que hayan pedido (MOTOR.shader)
function prog(vs, fs, nombre = '') {
  let hecho = null;
  const armar = () => {
    let texto = { vs, fs },
      q = null;
    for (const s of MOTOR.shaders) {
      if (s.nombre !== '*' && s.nombre !== nombre) continue;
      try {
        const r = Object.assign({}, texto, s.fn(Object.assign({ nombre }, texto)));
        if (r.vs === texto.vs && r.fs === texto.fs) continue;
        q = armarProg(r.vs, r.fs, nombre);
        texto = r;
      } catch (e) {
        if (s.fallo) continue;
        s.fallo = true;
        console.error(`"${s.pieza}" no pudo cambiar el shader "${nombre}"`, e);
        if (MOTOR.alFallar) MOTOR.alFallar(s.pieza, new Error(`Shader "${nombre}": ${e.message}`));
      }
    }
    return q || armarProg(vs, fs, nombre);
  };
  const o = {
    nombre,
    get p() {
      return (hecho ||= armar()).p;
    },
    get u() {
      return (hecho ||= armar()).u;
    },
    rehacer() {
      if (hecho) gl.deleteProgram(hecho.p);
      hecho = null;
    },
  };
  PROGS.push(o);
  return o;
}
function tex(unit, ifmt, w, h, fmt, type, data, filter) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
  return t;
}
function vao(data, size) {
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
  return v;
}
function target(unit, w, h, ifmt, fmt, filter) {
  const t = tex(unit, ifmt, w, h, fmt, gl.UNSIGNED_BYTE, null, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h };
}
const VAO_PANTALLA = vao([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3); // un triángulo que tapa toda la pantalla

// ---------- pedazos de shader que se incluyen con ${GLSL.nombre} ----------
const VQ = `#version 300 es
precision highp float;layout(location=0) in vec3 aP;out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,0.,1.);}`;
const GLSL = {
  // Adentro de un "if" o de un "for" van textureLod o textureGrad, nunca texture: en Windows, con texture, la placa no puede
  // saltearse esa parte y hace siempre todas las cuentas
  // color del horizonte según para dónde se mire: hz(dirección). Pide el uniform uFogC
  aire: `uniform vec3 uHorB;uniform vec2 uSH;vec3 hz(vec3 d){float a=dot(d.xz/max(length(d.xz),1e-4),uSH);return mix(uHorB,uFogC,smoothstep(-.7,1.,a));}
`,
  // sombra de los personajes: chSh(punto) y oscurecido bajo los pies: chAo(punto)
  sombras: `uniform highp sampler2DShadow uShD;uniform mat4 uLD[4];uniform vec3 uPch[4],uDf[4];uniform int uNJ;
float chS1(vec3 w,int i){vec3 u=(uLD[i]*vec4(w-uDf[i],1.)).xyz*.5+.5;if(u.x<.01||u.y<.01||u.z<0.||u.x>.99||u.y>.99||u.z>1.)return 1.;u.z-=.0007;u.x=(u.x+float(i))*.25;const float r=1.6/256.;
 return mix(.05,1.,(textureLod(uShD,u,0.)*2.+textureLod(uShD,u+vec3(r*.25,r*.4,0.),0.)+textureLod(uShD,u+vec3(-r*.1,r,0.),0.)+textureLod(uShD,u-vec3(r*.25,r*.4,0.),0.)+textureLod(uShD,u+vec3(r*.1,-r,0.),0.))/6.);}
float chSh(vec3 w){float s=chS1(w,0);for(int i=1;i<4;i++){if(i>=uNJ)break;s=min(s,chS1(w,i));}return s;}
float chAo(vec3 w){float a=1.;for(int i=0;i<4;i++){if(i>=uNJ)break;vec2 d=w.xz-uPch[i].xy;a*=1.-.45*exp(-dot(d,d)*8.)*uPch[i].z;}return a;}
`,
  // lo mismo para el modo liviano: una sola muestra por personaje
  sombrasLiv: `uniform highp sampler2DShadow uShD;uniform highp mat4 uLD[4];uniform highp vec3 uPch[4],uDf[4];uniform int uNJ;
float chSh(highp vec3 w){float s=1.;for(int i=0;i<4;i++){if(i>=uNJ)break;highp vec3 u=(uLD[i]*vec4(w-uDf[i],1.)).xyz*.5+.5;
 if(u.x>.01&&u.y>.01&&u.z>0.&&u.x<.99&&u.y<.99&&u.z<1.)s=min(s,mix(.05,1.,textureLod(uShD,vec3((u.x+float(i))*.25,u.y,u.z-.001),0.)));}return s;}
float chAo(highp vec3 w){float a=1.;for(int i=0;i<4;i++){if(i>=uNJ)break;highp vec2 d=w.xz-uPch[i].xy;a*=1.-.45*max(0.,1.-dot(d,d)*4.)*uPch[i].z;}return a;}
`,
  // sombra de las nubes: cloudSun(punto)
  nubes: `uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;float cloudSun(vec3 w){return texture(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5).r;}
`,
  // ruido suave de 0 a 1. Pide el uniform uNz en la unidad 2
  ruido: `uniform sampler2D uNz;float vn(vec2 p){return textureLod(uNz,p/64.,0.).r;}
`,
};
// carga en un shader todo lo que piden GLSL.aire, GLSL.sombras y GLSL.nubes
const luz = u => {
  const l = MOTOR.luces;
  for (let i = 0; i < l.length; i++) MOTOR._correr(l, i, [u]);
};

const nz = new Uint8Array(4096);
{
  let q = 11;
  for (let i = 0; i < 4096; i++) {
    q = (q * 48271) % 2147483647;
    nz[i] = q % 256;
  }
}
tex(2, gl.R8, 64, 64, gl.RED, gl.UNSIGNED_BYTE, nz, gl.LINEAR);
tex(3, gl.RGBA, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4), gl.NEAREST);

// ---------- tamaño de la imagen: dibujada chica y agrandada en píxeles ----------
// El camino liviano (shaders aparte) es solo para celulares. En compu, Liviano es lo mismo que Rápido con menos píxeles y menos pasto:
// compilar los otros shaders de golpe podía voltear la placa de una compu floja
const CALIDAD = [MOBILE ? [3.1, 0.48, true] : [3.8, 0.4], [3.1, 0.55], [2.2, 1], [1.6, 1.35]]; // [tamaño del píxel, cantidad de detalle, liviano]
// celulares con placa muy chica o 2 GB de memoria (Moto E6 Play y parecidos): arrancan en liviano
const FLOJO = (() => {
  if (!MOBILE) return false;
  const e = gl.getExtension('WEBGL_debug_renderer_info'),
    r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return navigator.deviceMemory <= 2 || /GE8[0-3]\d\d|Mali-(4\d\d|T\d|G31)|Adreno[^\d]*(3\d\d|4\d\d|50\d)\b/i.test(r);
})();
// el ajuste se llamaba "cal" y no tenía liviano: se respeta lo que cada uno había elegido, salvo en los celulares flojos
if (AJG.gra === undefined && AJG.cal !== undefined && !FLOJO) AJG.gra = AJG.cal + 1;
MOTOR.ajuste({
  id: 'gra',
  orden: 40,
  texto: 'Gráficos',
  tipo: 'opciones',
  opciones: ['Liviano', 'Rápido', 'Normal', 'Detallado'],
  original: FLOJO ? 0 : 2,
  alCambiar: () => fit(),
});
// si al cambiar los gráficos la placa se cae, la próxima vez se vuelve a los de antes (ver sinPlaca en nucleo.js)
let graAhora = AJ.gra,
  graT = 0;
const graBien = () => {
  if (!gl.isContextLost()) poner('gra-antes', null);
};
MOTOR.cuando('ajuste', (id, v) => {
  if (id !== 'gra' || v === graAhora) return;
  if (!graT) poner('gra-antes', String(graAhora));
  graAhora = v;
  graT = 8;
});
MOTOR.cuando('cuadro', dt => {
  if (graT && (graT = Math.max(0, graT - dt)) === 0) graBien();
});
addEventListener('pagehide', graBien);
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  let hace = 1e9;
  try {
    const k = JUEGO.clave + '-cayo';
    hace = Date.now() - (+sessionStorage.getItem(k) || 0);
    sessionStorage.setItem(k, Date.now());
  } catch (_) {}
  sinPlaca(
    'Se cayó la placa de video',
    hace > 60000 ? 'Vuelvo a abrir el juego…' : 'Se cayó dos veces seguidas. ' + VOLVER_PLACA,
  );
  // la primera vez vuelve solo; si se repite, espera a que lo pida
  if (hace > 60000) setTimeout(() => location.reload(), 1500);
});
const liviano = () => !!CALIDAD[AJ.gra][2];
// Liviano elegido, en celular o en compu. Para achicar lo que no necesita preparar otro shader: en compu, prepararlos todos juntos trababa el navegador
const enLiviano = () => liviano() || AJ.gra === 0;
// dos versiones de lo mismo, la normal y la liviana. Cada una se prepara recién cuando hace falta
const segunModo = (normal, simple) => {
  const h = [];
  return () => {
    const i = +liviano();
    return h[i] || (h[i] = (i ? simple : normal)());
  };
};
let bw = 2,
  bh = 2,
  SC = null,
  AFINE = 1; // en liviano, la pieza "fluidez" agranda o achica el píxel según cómo venga el aparato
function fit() {
  const d = Math.min(devicePixelRatio || 1, 3) / (CALIDAD[AJ.gra][0] * (liviano() ? AFINE : 1));
  cv.width = Math.max(2, Math.ceil(innerWidth * d));
  cv.height = Math.max(2, Math.ceil(innerHeight * d));
}
addEventListener('resize', fit);
fit();

// lienzo de la escena: color en la unidad 5, profundidad en la 6. Las piezas arman los suyos en el evento "medidas"
const borrarLienzo = q => {
  if (q) {
    gl.deleteTexture(q.t);
    if (q.d) gl.deleteTexture(q.d);
    gl.deleteFramebuffer(q.f);
  }
};
function lienzos() {
  const mem = !liviano() && !DIV;
  if (SC && SC.w === bw && SC.h === bh && SC.liv === liviano() && !!SC.par === mem) return;
  borrarLienzo(SC);
  if (SC?.par) (borrarLienzo(SC.par), gl.deleteTexture(SC.m), gl.deleteTexture(SC.par.m));
  const profundidad = q => {
    q.d = tex(6, gl.DEPTH_COMPONENT24, bw, bh, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, q.d, 0);
  };
  SC = target(5, bw, bh, gl.RGBA8, gl.RGBA, gl.NEAREST);
  SC.liv = liviano();
  profundidad(SC);
  MEM.VP = null;
  if (mem) {
    // dos lienzos que se turnan: el de ahora y el de recién. El color es el mismo; cambian la profundidad y lo que se guarda para reusar
    const recordar = q => {
      q.m = tex(U_MC, gl.RGBA8, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, q.m, 0);
    };
    recordar(SC);
    SC.par = { t: SC.t, w: bw, h: bh, f: gl.createFramebuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, SC.par.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, SC.t, 0);
    profundidad(SC.par);
    recordar(SC.par);
  }
  MOTOR.avisar('medidas', bw, bh);
}

// ---------- un cuadro ----------
// la pieza "camara" arma la vista (v) y acá se corren los pases en orden:
// v = { t, vi, ox, oy, eye, R, U, F, ty, asp, a, b, n, f, VP, imagen, mostrado }
let VI = 0;
function draw(t) {
  const n = DIV ? 2 : 1,
    lado = cv.width >= cv.height;
  bw = n > 1 && lado ? (cv.width - 1) >> 1 : cv.width;
  bh = n > 1 && !lado ? (cv.height - 1) >> 1 : cv.height;
  lienzos();
  VI = 0;
  tick('personajes');
  MOTOR.avisar('sombras');
  for (VI = 0; VI < n; VI++) {
    con(JUG[VI]);
    const v = armarVista(t, VI, VI && lado ? cv.width - bw : 0, n > 1 && !lado && !VI ? cv.height - bh : 0),
      l = MOTOR.pases;
    if (!VI) MOTOR.ojo = v; // la última vista del jugador 1
    for (const h of l.slice()) {
      if (h.nombre) tick(h.nombre);
      MOTOR._correr(l, l.indexOf(h), [v]);
    }
  }
  VI = 0;
  con(JUG[0]);
  gl.enable(gl.DEPTH_TEST);
  tick();
}
// 150: a partir de acá se dibuja la escena
MOTOR.pase('', 150, v => {
  if (SC.par) {
    const o = SC.par;
    for (const k of ['f', 'd', 'm']) [SC[k], o[k]] = [o[k], SC[k]];
    for (const [n, t] of [
      [6, SC.d],
      [U_MC, o.m],
      [U_MZ, o.d],
    ]) {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, t);
    }
    const V = vistaFina(v),
      A = MEM.VP,
      // si la luz pegó un salto (un relámpago, cambiar la hora), lo de antes no sirve
      luz = [...SUNC, ...AMB, ...LD],
      salto = !MEM.luz || luz.some((q, i) => Math.abs(q - MEM.luz[i]) > 0.012);
    MEM.n++;
    MEM.k.set([2 / bw, 2 / bh, MEM.turnos[MEM.n % MEM.turnos.length], A && !salto && !CURVA.q[0] && !MEM.fuera ? 1 : 0]);
    if (MEM.k[3]) {
      const d = V.ojo.map((q, i) => q - A.ojo[i]),
        T = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...d, 1];
      MEM.M.set(multiplicar(multiplicar(A.m, T), invertir(V.m)));
    }
    MEM.VP = V;
    MEM.luz = luz;
    MEM.dentro = MEM.dos = true;
  } else MEM.k[3] = 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, SC.f);
  if (SC.par) gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.viewport(0, 0, bw, bh);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
});
// desde acá ya no se dibuja la escena: el lienzo queda con una sola salida
MOTOR.pase('', 398.9, () => {
  if (!MEM.dentro) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, SC.f);
  if (MEM.dos) gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
  MEM.dentro = false;
});
// 900: si ninguna pieza mostró la imagen final (como "cine"), se muestra tal cual
const P_COPIA = prog(
  VQ,
  `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC;out vec4 o;void main(){o=vec4(texture(uC,vU).rgb,1.);}`,
  'copia',
);
MOTOR.pase('', 900, v => {
  if (v.mostrado) return;
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(v.ox, v.oy, bw, bh);
  gl.useProgram(P_COPIA.p);
  gl.uniform1i(P_COPIA.u.uC, v.imagen);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
});
