// CIELO: color, nubes en capas, sol, luna y estrellas.
MOTOR.pieza('cielo', ['graficos', 'hora', 'nubes']);

const VS_SKY = `#version 300 es
in vec3 aP; out vec2 vU; void main(){ vU = aP.xy * .5 + .5; gl_Position = vec4(aP.xy, 0., 1.); }`;
const FS_SKY = `#version 300 es
precision highp float;
uniform vec3 uR,uU,uF,uSun,uMoon,uTop,uHor;uniform vec2 uTan;uniform vec2 uCO,uC2,uC3;uniform float uT,uNight,uCld,uPh;uniform sampler2D uNb;
uniform vec4 uMo;float cBase(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,0.)).r*.34+uMo.w;}
float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}
uniform vec4 uMA,uMB;uniform sampler2D uStar;uniform vec3 uSP,uSQ;uniform float uLst,uStOn;in vec2 vU;out vec4 oC;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
uniform vec3 uHorB,uClC,uClD;uniform vec2 uLt;uniform vec2 uSH;
void main(){vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);
 vec3 hr=mix(uHorB,uHor,smoothstep(-.7,1.,dot(d.xz/max(length(d.xz),1e-4),uSH)));float h=max(d.y,0.),hb=pow(h,.45)-.06;vec3 c=mix(hr,uTop,hb);
 float sv=smoothstep(-.06,.04,uSun.y)*(1.-uCld*.95),sd=dot(d,uSun);vec3 sw=mix(vec3(1.,.62,.38),vec3(1.,.95,.82),smoothstep(0.,.25,uSun.y));float sa=acos(clamp(sd,-1.,1.)),SR=.1;float gl=exp(-sa*sa/.012)*.55+exp(-sa/.16)*.45;c=mix(c,sw*vec3(1.,.985,.95)+.03,clamp(gl,0.,1.)*sv);
 float md=dot(d,uMoon),mk=0.;if(md>.9&&uNight>.01){float mv=smoothstep(-.02,.05,uMoon.y)*uNight;
  vec3 e1=normalize(cross(uMoon,vec3(0.,1.,0.)+vec3(1e-4))),e2=cross(e1,uMoon);vec2 pd=vec2(dot(d,e1),dot(d,e2))/.023;float r=length(pd);
  mk=1.-smoothstep(.86,1.12,r);float w=sqrt(max(0.,1.-min(r*r,1.))),lit=smoothstep(-.25,.35,dot(vec3(pd,w),normalize(vec3(-.55,.2,.8))));
  float mar=smoothstep(.42,.68,vn(pd*1.5+vec2(3.7,8.2))*.7+vn(pd*3.6+vec2(11.,2.))*.3);
  vec3 mc=mix(vec3(1.,.985,.94),vec3(.70,.71,.74),mar*.75)*(.80+.20*w);
  c+=vec3(.30,.36,.50)*(exp(-r*.55)*.55+exp(-r*.13)*.16)*mv;c=mix(c,mix(c,mc*1.15,lit),mk*mv);mk*=mv;}
 if(uNight>.05&&d.y>0.){if(uStOn>.5){float Hh=atan(-d.x,dot(d,uSQ)),ra=uLst-Hh,dc=asin(clamp(dot(d,uSP),-1.,1.));vec2 tc=vec2(fract(ra/6.2831853),(dc+1.5707963)/3.1415927);vec3 tx=texture(uStar,tc).rgb;
  float vis=uNight*(1.-uCld)*smoothstep(.03,.09,d.y),tw=.78+.22*sin(uT*2.6+tc.x*911.+tc.y*613.);c+=mix(vec3(.74,.84,1.),vec3(1.,.8,.6),tx.g)*min(1.,sqrt(tx.r)*1.5)*tw*vis*1.2;c+=vec3(.36,.46,.72)*tx.b*.07*uNight*vis;}
  else{vec2 sp=floor(d.xz/(d.y+.25)*110.);float st=step(.9965,h2(sp))*(1.-mk);c+=st*uNight*(1.-uCld)*.85*(.6+.4*sin(uT*3.+h2(sp+3.)*40.))*step(.04,d.y);}}
 if(uMB.w>0.&&d.y>.02){float p=uMA.w;vec3 H=normalize(mix(uMA.xyz,uMB.xyz,p)),T0=normalize(mix(uMA.xyz,uMB.xyz,max(p-.3,0.))),s=H-T0;float tt=clamp(dot(d-T0,s)/max(dot(s,s),1e-7),0.,1.),e=length(d-(T0+s*tt));c+=vec3(.92,.95,1.)*(1.-smoothstep(.0025,.007,e))*tt*tt*uMB.w*uNight*(1.-uCld);}
 {vec2 b=d.xz/(max(d.y,.004)+.04*(1.-smoothstep(.03,.13,d.y)));float ft=max(length(dFdx(b)),length(dFdy(b)))*.35;
 if(d.y>.012){float fd=smoothstep(.012,.12,d.y),sg=pow(max(dot(d,uSun),0.),8.)*(1.-uNight);
  vec3 hi=mix(hr,uClC,.92);vec2 E=uCO,sx=uLt;
  // cirros: hebras finas
  vec2 q=mat2(.83,.56,-.56,.83)*(b*7000.+uC3);float l=clamp(log2(ft*7000./9000.*512.),0.,5.);
  q.y+=sin(q.x/14000.+sin(q.y/23000.)*1.4)*2600.+sin(q.x/5200.+q.y/19000.)*600.;float ci=textureLod(uNb,q*vec2(1./70000.,1./16000.),max(l,2.5)).r*.6+textureLod(uNb,q*vec2(1./42000.,1./6000.)+.4,max(l,2.5)).r*.4;
  ci=smoothstep(.42,.90,ci)*smoothstep(.35,.75,textureLod(uNb,(q+uMo.yx*2.)/52000.+.6,0.).r);c=mix(c,hi,ci*.55*fd);
  // medias: rebañito
  q=b*2400.+uC2;l=clamp(log2(ft*2400./3000.*512.),0.,5.);float mk2=smoothstep(.55,.85,textureLod(uNb,(q-uMo.xy*1.6)/31000.+.15,0.).r);
  float me=textureLod(uNb,q/3300.,l+1.).g*.7+textureLod(uNb,q/1250.+.3,l+2.).g*.3;me=smoothstep(.42,.80,me)*mk2;c=mix(c,mix(hi,mix(hr,uClC,.6),me*.35),me*.6*fd);
  // bajas: rebanadas de abajo hacia arriba
  l=clamp(log2(ft*800./5400.*512.),0.,4.5);float A=0.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 C=vec3(0.);
  for(int i=0;i<${MOBILE ? 10 : 18};i++){float t=(float(i)+.35+jt*.3)/float(${MOBILE ? 10 : 18}),H=800.*(1.+t*.29);vec2 m=b*H+E;
   float n=cBase(m,l),th=.60+.17*t*t+.05*pow(1.-t,8.);if(n<=th){if(n<th-.12&&b.x*b.x+b.y*b.y<30.)i++;continue;}float pf=cPuff(m+vec2(t*260.,-t*190.),l),er=(1.-pf)*(.13+.13*t),x=n-th-er;if(x<=0.)continue;
   float a=(1.-exp(-x*${MOBILE ? 11 : 7}.))*(1.-A);
   float su=clamp((n-cBase(m+sx*420.,l))*3.2+(pf-cPuff(m+sx*110.,l))*.75,-.5,.6);
   float L=clamp(.44+.50*t+su*.75-clamp(n-.66,0.,.4)*.9*(1.-t),0.,1.);
   C+=a*mix(uClD,uClC*1.04+sg*.12,L);A+=a;if(A>.97)break;}
  c=mix(c,A>0.?mix(C/A,hr,.34*(1.-smoothstep(.02,.35,d.y))):c,min(A*1.03,1.)*fd);}}
 if(d.y<0.)c=hr;
 oC=vec4(c,1.);}`;

const PS = prog(VS_SKY, FS_SKY);
MOTOR.pase('cielo', 300, ({ t, eye, R, U, F, ty, asp }) => {
  const u = PS.u;
  gl.useProgram(PS.p);
  luz(u);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uSun, SUN);
  gl.uniform3f(u.uMoon, -SUN[0], -SUN[1], -SUN[2]);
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
  gl.uniform4fv(u.uMo, mo());
  gl.uniform1i(u.uNb, 8);
  gl.uniform3fv(
    u.uClD,
    CLC.map((v, i) => v * [0.6, 0.645, 0.7][i] * 0.72 + HORB[i] * 0.24),
  );
  {
    const l = Math.hypot(LD[0], LD[2]) || 1,
      w = 1 - Math.max(0, LD[1]) * 0.5;
    gl.uniform2f(u.uLt, (LD[0] / l) * w, (LD[2] / l) * w);
  }
  if (u.uStar) gl.uniform1i(u.uStar, 3);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.depthMask(false);
  gl.depthFunc(gl.LEQUAL);
  gl.depthRange(1, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.depthRange(0, 1);
  gl.depthFunc(gl.LESS);
  gl.depthMask(true);
});
