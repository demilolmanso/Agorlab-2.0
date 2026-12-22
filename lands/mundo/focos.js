// FOCOS: luces sueltas en el mundo (una fogata, un farol, el brillo de una pantalla). Iluminan suelo, ruta, pasto, personajes y cosas.
// const f = MOTOR.foco({ x, y, z, color: [1, .6, .3], alcance: 9, fuerza: 1 }); se cambia f.fuerza, f.x... ; f.quitar()
// Se ven las 4 más cercanas. Hasta que alguien pone la primera, los shaders no llevan nada de esto y no cuesta nada.
MOTOR.pieza('focos', ['graficos', 'jugadores']);

const FOCOS = [],
  FO_P = new Float32Array(16),
  FO_C = new Float32Array(12);
let FO_N = 0,
  foListo = false;
const FO_GLSL = `uniform highp vec4 uFoP[4];uniform highp vec3 uFoC[4];uniform int uFoN;
vec3 focosN(highp vec3 w,vec3 n){vec3 s=vec3(0.);for(int i=0;i<4;i++){if(i>=uFoN)break;highp vec3 d=uFoP[i].xyz-w;highp float q=dot(d,d)*uFoP[i].w;if(q<1.){float a=1.-sqrt(q);s+=uFoC[i]*a*a*(.3+.7*max(dot(n,d)*inversesqrt(dot(d,d)+1e-4),0.));}}return s;}
vec3 focos(highp vec3 w){return focosN(w,vec3(0.,1.,0.));}
`;
function prenderFocos() {
  foListo = true;
  const antes = MOTOR.actual;
  MOTOR.actual = 'focos';
  const meter = t =>
    t.includes('/*FOCO')
      ? t
          .replace(/\/\*FOCO (\w+);(.+?);(\w+)\*\//g, '$1+=($2)*focos($3);')
          .replace('/*FOCO-ANTES c*/', 'vec3 albF=c;')
          .replace('/*FOCO-DESPUES c;vW*/', 'c+=albF*focos(vW);')
          .replace('/*FOCO-N*/', 'o.rgb+=k.rgb*focosN(vW,n);')
          .replace(/void main\(\)/, FO_GLSL + 'void main()')
      : t;
  MOTOR.shader('*', ({ vs, fs }) => ({ vs: meter(vs), fs: meter(fs) }));
  MOTOR.luz(u => {
    if (!u.uFoN) return;
    gl.uniform1i(u.uFoN, FO_N);
    if (!FO_N) return;
    gl.uniform4fv(u.uFoP, FO_P);
    gl.uniform3fv(u.uFoC, FO_C);
  });
  MOTOR.actual = antes;
}
MOTOR.foco = o => {
  if (!foListo) prenderFocos();
  const f = Object.assign({ x: 0, y: 1, z: 0, color: [1, 0.62, 0.3], alcance: 9, fuerza: 1 }, o);
  f.quitar = () => {
    const i = FOCOS.indexOf(f);
    if (i >= 0) FOCOS.splice(i, 1);
  };
  FOCOS.push(f);
  return f;
};
MOTOR.cuando('cuadro', () => {
  if (!foListo) return;
  const j = JUG[0],
    l = FOCOS.filter(f => f.fuerza > 0)
      .map(f => [Math.hypot(f.x - j.P.x - j.WR.x, f.z - j.P.z - j.WR.z) - f.alcance, f])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 4);
  FO_N = l.length;
  l.forEach(([, f], i) => {
    FO_P.set([f.x - j.WR.x, f.y, f.z - j.WR.z, 1 / (f.alcance * f.alcance)], i * 4);
    FO_C.set(
      f.color.map(c => c * f.fuerza),
      i * 3,
    );
  });
});
