// CIELO: color, nubes en capas, sol, luna y estrellas.
MOTOR.pieza('cielo', ['graficos', 'hora', 'nubes']);

const VS_SKY = `#version 300 es
in vec3 aP; out vec2 vU; void main(){ vU = aP.xy * .5 + .5; gl_Position = vec4(aP.xy, 0., 1.); }`;
// la Vía Láctea, una banda que da la vuelta entera sin costuras. La misma se ve desde el suelo y desde el espacio (las estrellas van aparte)
const VIA_LACTEA = `const vec3 VL=vec3(.4204,.5505,-.7212),VX=vec3(.7947,-.6070,0.),VY=vec3(-.4378,-.5731,-.6927);
vec3 lactea(vec3 d){float l=dot(d,VL);vec2 v=vec2(atan(dot(d,VY),dot(d,VX))*.31831,l*.8);float bz=exp(-l*l*16.),n=textureLod(uNb,v,2.).r*.6+textureLod(uNb,v*3.+.3,2.).g*.4,os=smoothstep(.45,.75,textureLod(uNb,v*2.+.6,1.5).r)*exp(-l*l*90.);
 return mix(vec3(.16,.18,.34),vec3(.42,.36,.40),exp(-l*l*50.))*bz*n*n*(1.-os*.7)*.62;}`;
// las estrellas giran con las horas, alrededor del mismo eje que el sol: salen, cruzan el cielo y se esconden
const GIRO_H = 20.5,
  GIRO = new Float32Array(9);
MOTOR.luz(u => {
  if (!u.uGi) return;
  const a = ((HOUR - GIRO_H) / 12) * Math.PI,
    [x, y, z] = [-0.843, 0.436, -0.314],
    c = Math.cos(a),
    s = Math.sin(a),
    k = 1 - c;
  GIRO.set([c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]);
  // en otro lado del planeta, el cielo está girado
  const m = MUNDO.marco?.();
  if (m) {
    const g = GIRO.slice();
    for (let q = 0; q < 3; q++) for (let i = 0; i < 3; i++) GIRO[q * 3 + i] = m[i][0] * g[q * 3] + m[i][1] * g[q * 3 + 1] + m[i][2] * g[q * 3 + 2];
  }
  gl.uniformMatrix3fv(u.uGi, false, GIRO);
});
const FS_SKY = `#version 300 es
precision highp float;
uniform vec3 uR,uU,uF,uSun,uMoon,uTop,uHor;uniform vec2 uTan;uniform vec2 uCO,uC2,uC3;uniform float uT,uNight,uCld,uPh;uniform sampler2D uNb;
uniform vec4 uMo;float cBase(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,0.)).r*.34+uMo.w;}
float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}
uniform vec4 uMA,uMB;in vec2 vU;out vec4 oC;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
uniform vec3 uHorB,uClC,uClD;uniform vec2 uLt;uniform vec2 uSH;uniform mat3 uGi;
${VIA_LACTEA}
void main(){float CL=1.;vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);
 vec3 hr=mix(uHorB,uHor,smoothstep(-.7,1.,dot(d.xz/max(length(d.xz),1e-4),uSH)));float h=max(d.y,0.),hb=pow(h,.45)-.06;vec3 c=mix(hr,uTop,hb);
 float sv=smoothstep(-.06,.04,uSun.y)*(1.-uCld*.95),sd=dot(d,uSun);vec3 sw=mix(vec3(1.,.62,.38),vec3(1.,.95,.82),smoothstep(0.,.25,uSun.y));float sa=acos(clamp(sd,-1.,1.)),SR=.1;float gl=exp(-sa*sa/.012)*.55+exp(-sa/.16)*.45;c=mix(c,sw*vec3(1.,.985,.95)+.03,clamp(gl,0.,1.)*sv);
 float md=dot(d,uMoon),mk=0.;if(md>.9&&uNight>.01){float mv=smoothstep(-.02,.05,uMoon.y)*uNight;
  vec3 e1=normalize(cross(uMoon,vec3(0.,1.,0.)+vec3(1e-4))),e2=cross(e1,uMoon);vec2 pd=vec2(dot(d,e1),dot(d,e2))/.023;float r=length(pd);
  mk=1.-smoothstep(.86,1.12,r);float w=sqrt(max(0.,1.-min(r*r,1.))),lit=smoothstep(-.25,.35,dot(vec3(pd,w),normalize(vec3(-.55,.2,.8))));
  float mar=smoothstep(.42,.68,vn(pd*1.5+vec2(3.7,8.2))*.7+vn(pd*3.6+vec2(11.,2.))*.3);
  vec3 mc=mix(vec3(1.,.985,.94),vec3(.70,.71,.74),mar*.75)*(.80+.20*w);
  c+=vec3(.30,.36,.50)*(exp(-r*.55)*.55+exp(-r*.13)*.16)*mv;c=mix(c,mix(c,mc*1.15,lit),mk*mv);mk*=mv;}
 if(uNight>.05&&d.y>0.){c+=lactea(d*uGi)*uNight*(1.-uCld)*(1.-mk)*smoothstep(.02,.45,d.y)*1.;}
 if(uMB.w>0.&&d.y>.02){float p=uMA.w;vec3 H=normalize(mix(uMA.xyz,uMB.xyz,p)),T0=normalize(mix(uMA.xyz,uMB.xyz,max(p-.3,0.))),s=H-T0;float tt=clamp(dot(d-T0,s)/max(dot(s,s),1e-7),0.,1.),e=length(d-(T0+s*tt));c+=vec3(.92,.95,1.)*(1.-smoothstep(.0025,.007,e))*tt*tt*uMB.w*uNight*(1.-uCld);}
 {vec2 b=d.xz/(max(d.y,.004)+.04*(1.-smoothstep(.03,.13,d.y)));float ft=max(length(dFdx(b)),length(dFdy(b)))*.35;
 if(d.y>.012){float fd=smoothstep(.012,.12,d.y),sg=pow(max(dot(d,uSun),0.),8.)*(1.-uNight);
  vec3 hi=mix(hr,uClC,.92);vec2 E=uCO,sx=uLt;
  // cirros: hebras finas
  vec2 q=mat2(.83,.56,-.56,.83)*(b*7000.+uC3);float l=clamp(log2(ft*7000./9000.*512.),0.,5.);
  q.y+=sin(q.x/14000.+sin(q.y/23000.)*1.4)*2600.+sin(q.x/5200.+q.y/19000.)*600.;float ci=textureLod(uNb,q*vec2(1./70000.,1./16000.),max(l,2.5)).r*.6+textureLod(uNb,q*vec2(1./42000.,1./6000.)+.4,max(l,2.5)).r*.4;
  ci=smoothstep(.42,.90,ci)*smoothstep(.35,.75,textureLod(uNb,(q+uMo.yx*2.)/52000.+.6,0.).r);c=mix(c,hi,ci*.55*fd);CL-=ci*.4;
  // medias: rebañito
  q=b*2400.+uC2;l=clamp(log2(ft*2400./3000.*512.),0.,5.);float mk2=smoothstep(.55,.85,textureLod(uNb,(q-uMo.xy*1.6)/31000.+.15,0.).r);
  float me=textureLod(uNb,q/3300.,l+1.).g*.7+textureLod(uNb,q/1250.+.3,l+2.).g*.3;me=smoothstep(.42,.80,me)*mk2;c=mix(c,mix(hi,mix(hr,uClC,.6),me*.35),me*.6*fd);CL*=1.-me*.8;
  // bajas: rebanadas de abajo hacia arriba
  l=clamp(log2(ft*800./5400.*512.),0.,4.5);float A=0.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 C=vec3(0.);
  for(int i=0;i<${MOBILE ? 10 : 12};i++){float t=(float(i)+.35+jt*.3)/float(${MOBILE ? 10 : 12}),H=800.*(1.+t*.29);vec2 m=b*H+E;
   float n=cBase(m,l),th=.60+.17*t*t+.05*pow(1.-t,8.);if(n<=th){if(n<th-.12&&b.x*b.x+b.y*b.y<30.)i++;continue;}float pf=cPuff(m+vec2(t*260.,-t*190.),l),er=(1.-pf)*(.13+.13*t),x=n-th-er;if(x<=0.)continue;
   float a=(1.-exp(-x*${MOBILE ? 11 : 7}.))*(1.-A);
   float su=clamp((n-cBase(m+sx*420.,l))*3.2+(pf-cPuff(m+sx*110.,l))*.75,-.5,.6);
   float L=clamp(.44+.50*t+su*.75-clamp(n-.66,0.,.4)*.9*(1.-t),0.,1.);
   C+=a*mix(uClD,uClC*1.04+sg*.12,L);A+=a;if(A>.97)break;}
  c=mix(c,A>0.?mix(C/A,hr,.34*(1.-smoothstep(.02,.35,d.y))):c,min(A*1.03,1.)*fd);CL*=1.-min(A*1.2,1.);}}
 if(d.y<0.)c=hr;
 oC=vec4(c,CL);}`; // en la transparencia va cuánto cielo queda despejado: las estrellas (icaro.js) se suman según eso

// ---------- liviano ----------
// Las nubes se dibujan de a franjas en un mapa de todo el cielo y se mezclan de a poco con el mapa anterior.
// Guarda luz, bajas, medias y altas, sin color: así el color cambia al instante con la hora.
const CIE = { w: 1024, h: 256, franjas: 32, b: 0, t: 0, dur: 1000, m: null };
const FS_MAPA = `#version 300 es
precision highp float;uniform vec2 uCO,uC2,uC3,uLt;uniform sampler2D uNb;in vec2 vU;out vec4 oC;
uniform vec4 uMo;float cBase(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,0.)).r*.34+uMo.w;}
float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}
void main(){float az=vU.x*6.2831853,el=pow(vU.y,1./.6)*1.5707963;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));oC=vec4(0.);
 vec2 b=d.xz/(max(d.y,.004)+.04*(1.-smoothstep(.03,.13,d.y)));float ft=max(length(dFdx(b)),length(dFdy(b)))*.35;if(d.y<.012)return;
 vec2 E=uCO,sx=uLt,q=mat2(.83,.56,-.56,.83)*(b*7000.+uC3);float l=clamp(log2(ft*7000./9000.*512.),0.,5.);
 q.y+=sin(q.x/14000.+sin(q.y/23000.)*1.4)*2600.+sin(q.x/5200.+q.y/19000.)*600.;float ci=textureLod(uNb,q*vec2(1./70000.,1./16000.),max(l,2.5)).r*.6+textureLod(uNb,q*vec2(1./42000.,1./6000.)+.4,max(l,2.5)).r*.4;
 oC.a=smoothstep(.42,.90,ci)*smoothstep(.35,.75,textureLod(uNb,(q+uMo.yx*2.)/52000.+.6,0.).r);
 q=b*2400.+uC2;l=clamp(log2(ft*2400./3000.*512.),0.,5.);float mk2=smoothstep(.55,.85,textureLod(uNb,(q-uMo.xy*1.6)/31000.+.15,0.).r);
 oC.b=smoothstep(.42,.80,textureLod(uNb,q/3300.,l+1.).g*.7+textureLod(uNb,q/1250.+.3,l+2.).g*.3)*mk2;
 l=clamp(log2(ft*800./5400.*512.),0.,4.5);float A=0.,S=0.;
 for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,H=800.*(1.+t*.29);vec2 m=b*H+E;
  float n=cBase(m,l),th=.60+.17*t*t+.05*pow(1.-t,8.);if(n<=th){if(n<th-.12&&b.x*b.x+b.y*b.y<30.)i++;continue;}float pf=cPuff(m+vec2(t*260.,-t*190.),l),er=(1.-pf)*(.13+.13*t),x=n-th-er;if(x<=0.)continue;
  float a=(1.-exp(-x*11.))*(1.-A),su=clamp((n-cBase(m+sx*420.,l))*3.2+(pf-cPuff(m+sx*110.,l))*.75,-.5,.6);
  S+=a*clamp(.44+.50*t+su*.75-clamp(n-.66,0.,.4)*.9*(1.-t),0.,1.);A+=a;if(A>.97)break;}
 oC.r=A>0.?S/A:.6;oC.g=min(A*1.03,1.);}`;
const FS_CIELO_LIV =
  FS_SKY.slice(0, FS_SKY.indexOf(' {vec2 b=d.xz/(max(d.y,.004)')).replace(
    'in vec2 vU;',
    'uniform sampler2D uMp,uMq;uniform float uMz;in vec2 vU;',
  ) +
  ` if(d.y>.012){float fd=smoothstep(.012,.12,d.y),sg=pow(max(dot(d,uSun),0.),8.)*(1.-uNight);vec2 k=vec2(atan(d.z,d.x)/6.2831853,pow(asin(min(d.y,1.))/1.5707963,.6));
  vec4 m=mix(textureLod(uMq,k,0.),textureLod(uMp,k,0.),uMz);vec3 hi=mix(hr,uClC,.92);
  c=mix(c,hi,m.a*.55*fd);c=mix(c,mix(hi,mix(hr,uClC,.6),m.b*.35),m.b*.6*fd);c=mix(c,mix(mix(uClD,uClC*1.04+sg*.12,m.r),hr,.34*(1.-smoothstep(.02,.35,d.y))),m.g*fd);CL=(1.-m.a*.4)*(1.-m.b*.8)*(1.-min(m.g*1.2,1.));}
 else if(d.y<0.)c=hr;
 oC=vec4(c,CL);}`;
let P_MAPA = null;
const vientos = u => {
  gl.uniform4fv(u.uMo, mo());
  gl.uniform1i(u.uNb, 8);
  const l = Math.hypot(LD[0], LD[2]) || 1,
    w = 1 - Math.max(0, LD[1]) * 0.5;
  gl.uniform2f(u.uLt, (LD[0] / l) * w, (LD[2] / l) * w);
};
MOTOR.pase('mapa del cielo', 120, ({ vi, eye }) => {
  if (!liviano() || vi) return;
  P_MAPA ||= prog(VQ, FS_MAPA, 'mapa del cielo');
  const nuevo = !CIE.m,
    ahora = performance.now();
  // tres mapas que se turnan: el que se dibuja, el actual y el anterior
  if (nuevo)
    CIE.m = [0, 1, 2].map(() => {
      const q = target(15, CIE.w, CIE.h, gl.RGBA8, gl.RGBA, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      return q;
    });
  const u = P_MAPA.u,
    alto = CIE.h / CIE.franjas;
  if (nuevo || !CIE.b)
    CIE.v = [
      eye[0] + WR.x + CT * 3.6,
      eye[2] + WR.z + CT * 1.4,
      eye[0] + WR.x + CT * 8,
      eye[2] + WR.z - CT * 1.5,
      eye[0] + WR.x + CT * 18,
      eye[2] + WR.z + CT * 9,
    ];
  gl.useProgram(P_MAPA.p);
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(VAO_PANTALLA);
  // el viento y la luz quedan fijos mientras se completa un mapa: si no, se verían las uniones
  if (nuevo || !CIE.b || CIE.prog !== P_MAPA.p) vientos(u);
  CIE.prog = P_MAPA.p;
  const V = CIE.v;
  gl.uniform2f(u.uCO, V[0], V[1]);
  gl.uniform2f(u.uC2, V[2], V[3]);
  gl.uniform2f(u.uC3, V[4], V[5]);
  gl.viewport(0, 0, CIE.w, CIE.h);
  if (!nuevo) {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, CIE.b * alto, CIE.w, alto);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, CIE.m[2].f);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);
  if (nuevo || ++CIE.b >= CIE.franjas) {
    CIE.b = 0;
    CIE.m.unshift(CIE.m.pop());
    CIE.dur = nuevo ? 1 : clamp(ahora - CIE.t, 200, 4000);
    CIE.t = ahora;
    if (nuevo) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, CIE.m[1].f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    for (const [n, q] of [
      [9, CIE.m[0]],
      [10, CIE.m[1]],
    ]) {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, q.t);
    }
  }
});

const PS = segunModo(
  () => prog(VS_SKY, FS_SKY, 'cielo'),
  () => prog(VS_SKY, FS_CIELO_LIV, 'cielo liviano'),
);
MOTOR.memoria('cielo', {
  globales: 'highp float mmF;',
  antes: '{vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);vec2 b=d.xz/(max(d.y,.004)+.04*(1.-smoothstep(.03,.13,d.y)));mmF=max(length(dFdx(b)),length(dFdy(b)))*.35;}',
  cambios: [['float ft=max(length(dFdx(b)),length(dFdy(b)))*.35;', 'float ft=mmF;']],
});
MOTOR.pase('cielo', 300, ({ t, eye, R, U, F, ty, asp }) => {
  const { p, u } = PS();
  gl.useProgram(p);
  luz(u);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uSun, SUN);
  gl.uniform3fv(u.uMoon, MOON);
  gl.uniform1f(u.uNight, NIGHT);
  gl.uniform1f(u.uPh, 0.45);
  gl.uniform3fv(u.uClC, CLC);
  gl.uniform3fv(u.uTop, TOP);
  gl.uniform3fv(u.uHor, HOR);
  gl.uniform2f(u.uTan, ty * asp, ty);
  gl.uniform1f(u.uT, t % 2000);
  gl.uniform1f(u.uCld, 0);
  gl.uniform2f(u.uCO, eye[0] + WR.x + CT * 3.6, eye[2] + WR.z + CT * 1.4);
  gl.uniform2f(u.uC2, eye[0] + WR.x + CT * 8, eye[2] + WR.z - CT * 1.5);
  gl.uniform2f(u.uC3, eye[0] + WR.x + CT * 18, eye[2] + WR.z + CT * 9);
  vientos(u);
  gl.uniform3fv(
    u.uClD,
    CLC.map((v, i) => v * [0.6, 0.645, 0.7][i] * 0.72 + HORB[i] * 0.24),
  );
  if (liviano()) {
    gl.uniform1i(u.uMp, 9);
    gl.uniform1i(u.uMq, 10);
    gl.uniform1f(u.uMz, clamp((performance.now() - CIE.t) / CIE.dur, 0, 1));
  }
  gl.bindVertexArray(VAO_PANTALLA);
  gl.depthMask(false);
  gl.depthFunc(gl.LEQUAL);
  gl.depthRange(1, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.depthRange(0, 1);
  gl.depthFunc(gl.LESS);
  gl.depthMask(true);
});
