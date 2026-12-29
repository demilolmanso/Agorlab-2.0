// PSX STYLE: la imagen del juego, como en una PlayStation 1 o 2. Va después de todo lo que dibuja el mundo.
// Nació como mod (28/12/2026, "que todo sea más fácil de correr y que pase a ser un estilo más PlayStation 1, PlayStation 2") y Demián lo hizo parte
// del motor el 29/12/2026: "que sea el estilo a partir de ahora para el juego, está mejor optimizado y me gusta". No tiene ajustes, a pedido suyo.
// El tamaño (240 líneas) y los dibujos livianos están en motor/graficos.js. Acá: a los shaders que más pesan (arena, mar, suelo, cielo) les cambia las
// cuentas por unas de juguete, sobre el texto ya terminado: así vale también para lo que les suman los mods. Y los rayos falsos y la pasada final.
// El temblor de los dibujos se probó y lo hizo sacar del todo: no volver a ponerlo.
MOTOR.pieza('psx', ['graficos', 'hora', 'nubes', 'cielo', 'suelo', 'rayos', 'cine', 'interfaz']);
{
// ==================== 1. los shaders ====================
// /*FOCO …*/ es donde entran las luces sueltas (mundo/focos.js): sin eso, ni la fogata ni un tiro iluminan el piso, como pasó hasta el 29/12/2026
// psT: una textura de cuadraditos, sin suavizar. psNi: la bruma de siempre
const PS_RUIDO = `float psT(highp vec2 p,float k){return texelFetch(uNz,ivec2(floor(p*k))&63,0).r;}
`,
  PS_NIEBLA = `c=mix(c,hz(vW-uEye)*mix(1.,.86,clamp((dist-24.)/196.,0.,1.)),clamp((dist-24.)/196.,0.,1.)*`,
  PS_ALTO = (f, c, op) => `if(uEye.y>8.){float k=smoothstep(480.*uGk,1130.*uGk,length(vW.xz-uEye.xz))*smoothstep(8.,60.,uEye.y)${f.includes('uKb') ? '*(1.-uKb)' : ''};${c}=mix(${c},hz(vW-uEye),k);${op ? op + '=mix(' + op + ',1.,k);' : ''}}`;
// el piso de una casa y los sótanos recortan la arena y la tierra: eso queda
const recortes = f => (f.includes('float coSombra') || /coTapa\(vec3\(vW\.x,0\.,vW\.z\)\)\.g>\.75/.test(f) ? 'if(coTapa(vec3(vW.x,0.,vW.z)).g>.75||coCuarto(vW))discard;' : '');
const conMain = (f, main) => {
  const i = f.search(/void\s+main\s*\(\s*\)(?![\s\S]*void\s+main\s*\(\s*\))/);
  return f.slice(0, i) + f.slice(i).replace(/void\s+main\s*\(\s*\)/, 'void mainViejo()') + '\n' + main;
};
const PS_ARENA = f =>
  conMain(
    f,
    `${PS_RUIDO}void main(){float dist=length(vW-uEye),d=vD;if(uCi.w>.5||dist>900.)d=plCosta(vW.xz);else{plP=vW.xz;plAn=uMr.z;}${recortes(f)}if(d<-plAn-6.)discard;
 highp vec2 bp=mod(vW.xz,4096.);float y=vW.y,f1=mix(psT(bp,8.),.5,smoothstep(7.,24.,dist)),f2=mix(psT(bp,1.25),.5,smoothstep(40.,140.,dist)),n=vn(bp*.109375);
 vec3 ar=mix(vec3(.73,.62,.43),vec3(.63,.52,.35),n)*(.86+.20*f1+.05*f2);
 float mo=1.-smoothstep(vO.y-.5,vO.y+2.6,-d+(n-.5)*3.+(f1-.5));ar*=mix(vec3(1.),vec3(.64,.62,.62),mo);
 float m=1.;vec3 b=ar;if(d<-plAn+33.){m=1.-smoothstep(-.05,.02,plMata(bp,d)+(f1-.5)*.14);float dry=smoothstep(.42,.74,vn(bp*.046875)*.65+vn(bp*.171875+9.)*.35);b=mix(mix(vec3(.27,.38,.15),vec3(.50,.46,.24),dry*.8)*(.80+.32*f1+.08*f2),ar,m);}
 if(uHc.z>.5&&dist<16.){highp vec2 k=abs(vW.xz-uHc.xy);if(max(k.x,k.y)<15.)b*=1.-.38*textureLod(uHu,vec3(vW.xz/32.,0.),0.).r;}
 b*=chAo(vW);highp vec2 pD=plDir(vW.xz);vec3 nn=normalize(vec3(-vP.x*pD.x,1.,-(vP.x*pD.y+vP.y)));
 float so=chSh(vW)*mix(.3,1.,cloudSun(vW)),l=mix(.55,1.,smoothstep(0.,.5,uSun.y))*clamp(dot(nn,uSun)/max(uSun.y,.12),0.,1.5);vec3 lu=uAmb+uSunC*so*l,c=b*lu*.96;
 float x=vO.x+d;if(x>0.&&d<4.){c=mix(c,hz(vec3(0.,1.,0.)),.16);c=mix(c,vec3(.93,.95,.95)*lu*.86,step(x,.30+.5*f1)*.85*smoothstep(.2,1.2,vO.x));}
 /*FOCO c;b;vW*/c=plHondo(c,vW,uEye);${PS_NIEBLA}mix(.74,.5,smoothstep(-6.,30.,d)));${PS_ALTO(f, 'c')}o=vec4(c,1.);}`,
  );
const PS_MAR = f =>
  conMain(
    f,
    `${PS_RUIDO}void main(){float dist=length(vW-uEye),d=vD.x,te=vD.y;if(uCi.w>.5||dist>900.){d=plCosta(vW.xz);te=plTerr(d,vW.z);}if(d<-20.)discard;
 float e,y=plAgua(d,vW.xz,e),co=y-te;if(co<.004||(uSn>.5&&plSeco(vW)>0.))discard;${/coTapa\(vec3\(vW\.x,0\.,vW\.z\)\)\.g>\.4/.test(f) ? 'if(vW.y>-.22&&coTapa(vec3(vW.x,0.,vW.z)).g>.4)discard;' : ''}
 highp vec2 w=mod(vW.xz,4096.);float t=floor(uMt.z*8.)/8.,q1=1.-smoothstep(14.,70.,dist),q2=1.-smoothstep(60.,320.,dist);
 float a=mix(.5,psT(w+vec2(t*.55,t*.2),2.),q1),b=mix(.5,psT(w-vec2(t*.3,-t*.45),.55),q2),g=vn(w*.07+t*.05);
 vec3 v=(uEye-vW)/dist,n=normalize(vec3(-vI.x-(a-.5)*.30-(b-.5)*.22,1.,-vI.y-(b-.5)*.30-(g-.5)*.2));
 float so=chSh(vW)*mix(.3,1.,cloudSun(vW));vec3 lu=uAmb+uSunC*so*mix(.55,1.,smoothstep(0.,.5,uSun.y));
 if(uMt.w>.5){vec3 c=uMd*1.3+hz(vec3(0.,1.,0.))*.35*(.6+.5*a);o=vec4(c,1.);return;}
 float nv=max(mix(dot(n,v),v.y,.3),.02),F=(.03+.75*pow(1.-nv,4.))*smoothstep(0.,.3,co),op=clamp(1.-exp(-co*.55),.0,.93);vec3 lm=lu*min(1.,.98/max(lu.r,max(lu.g,lu.b)));
 vec3 ag=uMd*(1.55+.5*(b-.5)+.35*(g-.5))*lm*1.25+vec3(.0,.05,.045)*clamp((vW.y-uMr.w)*1.4,0.,1.)*lu,c=ag*op;
 vec3 R=reflect(-v,n);R.y=abs(R.y)+.03;vec3 re=mix(hz(R),uTop,clamp(pow(R.y,.45)-.06,0.,1.));c=c*(1.-F)+re*F;op=op*(1.-F)+F;
 float sp=step(.55,pow(max(dot(normalize(v+uSun),n),0.),90.)*(.55+.9*a))*so*step(0.,uSun.y)*smoothstep(25.,60.,dist);c+=uSunC*sp*.75; // de cerca no va: era una mancha blanca con forma de círculo cortado, y todo lo demás es a cuadraditos (28/12/2026)
 vec3 la=vec3(0.);/*FOCO la;vec3(1.);vW*/c+=la*(uMd*1.5+.12*a*a)*op;
 float es=clamp(step(.62,e*.95+(a-.5)*.55+(b-.5)*.35)+step(co,.10+.10*a)*step(1.5,d+3.)*.8,0.,1.)*mix(1.,.6,smoothstep(80.,300.,dist));c=mix(c,vec3(.94,.97,.97)*lu*.84,es*.9);op=mix(op,1.,es*.9);
 float f=clamp((dist-24.)/196.,0.,1.),nb=f*.42+.40*smoothstep(260.,1300.*uGk,dist);c=c*(1.-nb)+hz(-v)*mix(1.,.9,f)*nb*op;${PS_ALTO(f, 'c', 'op')}o=vec4(c,op);}`,
  );
const PS_SUELO = f => {
  const re = f.includes('in highp vec3 vNr'),
    playa = f.includes('float plCosta(');
  return conMain(
    f,
    `${PS_RUIDO}void main(){float dist=length(vW-uEye);${recortes(f)}${playa ? 'if(plCosta(vW.xz)>-plAn+1.)discard;' : ''}${f.includes('uSr') ? 'if(abs(vW.x)+uSr<6.97&&dist>25.)discard;' : 'if(abs(vW.x)<6.97&&dist>25.)discard;'}
 highp vec2 bp=mod(vW.xz,4096.);float f1=mix(psT(bp,6.),.5,smoothstep(7.,26.,dist)),f2=mix(psT(bp,1.25),.5,smoothstep(40.,140.,dist)),dry=smoothstep(.42,.74,vn(bp*.046875)*.65+vn(bp*.171875+9.)*.35);
 vec3 b=mix(vec3(.27,.38,.15),vec3(.50,.46,.24),dry*.8)*(.80+.32*f1+.08*f2);float lz=1.;
 ${
   re
     ? `vec3 nR=normalize(vNr);b=mix(b,vec3(.12,.17,.09)*(.7+.6*vn(bp*.21)),vRe.y*smoothstep(120.,230.,dist)*.9);b*=1.+(vRe.w-.5)*.5;
 float g=vn(bp*.11),ro=smoothstep(.40,.58,vRe.z+(g-.5)*.6+(f2-.5)*.5)*step(.02,vRe.z);b=mix(b,mix(vec3(.38,.36,.34),vec3(.60,.57,.52),floor(vn(vec2(vW.y*.35,g*3.))*5.)/5.)*(.75+.35*f1+.15*f2),ro);
 float ni=smoothstep(-.05,.25,(vW.y-200.)/95.+(vn(bp*.05)-.5)*.8+(g-.5)*.8+(f2-.5)*.3)*smoothstep(.45,.70,nR.y+(g-.5)*.2);b=mix(b,vec3(.88,.92,.97)*(.9+.12*f1),ni);
 lz=mix(1.,clamp(dot(nR,uSun)/max(uSun.y,.2),.16,1.7),smoothstep(1.,.985,nR.y)*.9);`
     : ''
 }
 b*=chAo(vW);vec3 c=b*(uAmb+uSunC*lz*chSh(vW)*mix(.55,1.,smoothstep(0.,.5,uSun.y))*mix(.3,1.,cloudSun(vW))*mix(uPa,.80,smoothstep(12.,34.,dist)))*.93;/*FOCO c;b;vW*/
 ${
   re
     ? `float f=clamp((dist-24.)/196.,0.,1.),aR=smoothstep(15.,80.,vW.y)*smoothstep(260.,700.,dist);vec3 hR=hz(vW-uEye);c=mix(c,hR*mix(1.,.86,f),f*mix(.74,.10,aR)*(1.-.62*vAi));c=mix(c,hR*vec3(.80,.87,.98),(1.-exp(-max(dist-220.,0.)/2100.))*mix(.7,.15,aR)*(1.-.3*vAi));c=mix(c,hR,smoothstep(psFin*.8,psFin*.98,dist));`
     : `${PS_NIEBLA}.74);if(uEye.y>8.)c=mix(c,hz(vW-uEye),smoothstep(480.,1130.,length(vW.xz-uEye.xz))*smoothstep(8.,60.,uEye.y));`
 }o=vec4(c,1.);}`.replaceAll('psFin', (f.match(/c=mix\(c,hR,smoothstep\(([\d.]+),([\d.]+),dist\)\)/)?.[2] / 0.98 || 5000).toFixed(1)),
  );
};
const PS_COPETE = 'float cPuff(vec2 m,float l){return textureLod(uNb,m/1700.,l+1.8).g*.62+textureLod(uNb,mat2(.6,.8,-.8,.6)*(m+uMo.yx*.25)/640.+.21,l+3.2).g*.38;}';
const PS_CIELO = f => {
  const vol = /uniform float [^;]*\buVol\b/.test(f);
  return conMain(
    f,
    `${/\buAl\b/.test(f) ? '' : 'uniform float uAl;'}${f.includes('float cPuff(') ? '' : PS_COPETE}void main(){vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y),hr=mix(uHorB,uHor,smoothstep(-.7,1.,dot(d.xz/max(length(d.xz),1e-4),uSH)));float CL=1.,h=max(d.y,0.);
 // el azul pasa de a poco: en franjas, mirando para arriba se veían círculos (28/12/2026)
 vec3 c=mix(hr,uTop,clamp(pow(h,.45)-.06,0.,1.));
 float sv=smoothstep(-.06,.04,uSun.y)*(1.-uCld*.95),sd=dot(d,uSun),sa=acos(clamp(sd,-1.,1.));vec3 sw=mix(vec3(1.,.62,.38),vec3(1.,.95,.82),smoothstep(0.,.25,uSun.y));
 c=mix(c,sw,clamp(exp(-sa*sa/.015)*.42+exp(-sa/.16)*.30,0.,1.)*sv);c=mix(c,vec3(1.,.97,.86),step(sa,.045)*sv);
 float md=dot(d,uMoon),mk=0.;if(md>.9&&uNight>.01){float r=acos(min(md,1.))/.034;mk=step(r,1.)*uNight*smoothstep(-.02,.05,uMoon.y);c+=vec3(.30,.36,.50)*exp(-r*.5)*.4*uNight;vec3 e1=normalize(cross(uMoon,vec3(1e-4,1.,1e-4))),e2=cross(e1,uMoon);vec2 p=floor(vec2(dot(d,e1),dot(d,e2))/.034*5.)/5.;c=mix(c,vec3(.96,.95,.88)*(.82+.18*step(.45,fract(sin(dot(p,vec2(12.7,31.1)))*437.5))),mk);}
 if(uNight>.05&&d.y>0.)c+=lactea(d*uGi)*uNight*(1.-uCld)*(1.-mk)*smoothstep(.02,.45,d.y);
 // las nubes (esponjosas, a pedido suyo: los copos se marcan con luz y sombra): el mismo lugar y la misma forma que las de volumen, y se acercan al subir. Antes quedaban pintadas y, al llegar, la que se iba a buscar no estaba
 if(d.y>.012${vol ? '&&uVol<.999' : ''}){float k=max(d.y,.004)+.04*(1.-smoothstep(.03,.13,d.y)),fd=smoothstep(.012,.12,d.y),A=0.,H0=max(800.-uAl,60.),l=clamp(log2(.35*uTan.y/(120.*k*k)*H0/5400.*512.),0.,4.5);vec2 b=d.xz/k;vec3 C=vec3(0.);float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<5;i++){float t=(float(i)+jt)*.19,H=800.*(1.+t*.29);if(H-uAl<8.)continue;vec2 m=b*(H-uAl)+uCO;float n=cBase(m,l),th=.60+.17*t*t+.05*pow(1.-t,8.);if(n<=th)continue;
   float pf=cPuff(m+vec2(t*260.,-t*190.),l),x=n-th-(1.-pf)*(.13+.13*t);if(x<=0.)continue;
   float su=clamp((n-cBase(m+uLt*420.,l))*3.2+(pf-cPuff(m+uLt*110.,l))*1.7,-.55,.6),li=clamp(.46+.46*t+su*.85+(pf-.5)*.35-clamp(n-.66,0.,.4)*.9*(1.-t),0.,1.),a=smoothstep(0.,.075,x)*(1.-A);li=floor(li*7.+jt)/7.;C+=mix(uClD,uClC,li)*a;A+=a;if(A>.96)break;}
  if(A>0.){float a=min(A*1.03,1.)*fd${vol ? '*(1.-uVol)' : ''};c=mix(c,mix(C/A,hr,.34*(1.-smoothstep(.02,.35,d.y))),a);CL=1.-a;}}
 if(d.y<0.)c=hr;oC=vec4(c,CL);}`,
  );
};
// ---------- el pasto ----------
// Las puntas, finas como en el juego: las truncadas se probaron y no gustaron ("se ve horrible así", 28/12/2026)
// al caminar queda un caminito pisado, que se levanta solo en unos segundos. El del juego casi no se veía
const PISO = new WeakMap();
MOTOR.cuando(
  'paso',
  () => {
    for (const { P: q } of TODOS()) {
      const a = PISO.get(q),
        d = a ? Math.hypot(q.x - a[0], q.z - a[1]) : 0;
      if (a && d < 0.2) continue;
      PISO.set(q, [q.x, q.z]);
      // de un salto grande (aparecer en otro lado) no queda marca
      if (q.y < 0.5 && d && d < 4) for (let i = 0; i <= d; i += 0.4) MOTOR.aplastar(q.x + ((a[0] - q.x) * i) / d, q.z + ((a[1] - q.z) * i) / d, 1.25, 1);
    }
  },
  41,
);
// y sigue vivo ("el pasto debería seguir siendo reactivo y dinámico"): el viento es el de siempre; lo que uno abre al pasar y lo que queda pisado se notan más
const VIVO = [
  ['*tr*.55*h*t;p.y-=tr*.6*h*t*t;', '*tr*.7*h*t;p.y-=tr*.86*h*t*t;'],
  ['if(dl<1.15&&uPl.y<1.2){float pr=1.-dl/1.15;', 'if(dl<1.5&&uPl.y<1.2){float pr=1.-dl/1.5;'],
];
const avivar = v => VIVO.reduce((t, [de, a]) => t.replaceAll(de, a), v);
// lo que cae entero en la playa (la tierra) o tierra adentro (la arena y el mar) no se manda: se descartaba punto por punto
const recortar = v => {
  const sacar = c => v.replace(/\}\s*$/, c + 'gl_Position=vec4(2.,2.,2.,1.);}');
  if (v.includes('out vec2 vP;out vec3 vO;') && v.includes('float r;vec2 w=lugar(r);')) return sacar('plCosta(w);if(r<900.&&vD<-plAn-6.-r*.25)');
  if (v.includes('out float vR;out highp vec2 vD;')) return sacar('if(vR<900.&&(vD.x<-21.-vR*.25||(vD.x<-7.-vR*.15&&vW.y<vD.y-.35)))');
  if (v.includes('out highp vec3 vNr;') && window.AGUA?.glsl && !v.includes('plCosta')) return sacar('if(uGr.z<20.&&plCosta(vW.xz)>-plAn+1.+uGr.z*2.2)').replace(/void\s+main/, m => AGUA.glsl.forma + m);
  return v;
};
// y la arena va antes que la tierra, así lo tapado no se calcula
{
  const a = MOTOR.pases.find(q => q.nombre === 'playa arena');
  if (a) ((a.orden = 229), MOTOR.pases.sort((x, y) => x.orden - y.orden));
}
// las luces sueltas y las de las casas, en los dibujos rehechos: se ponen acá, porque esto corre después de que focos.js y Construir las reparten
const conLuces = f =>
  f.replace(/\/\*FOCO (\w+);(.+?);(\w+)\*\//g, (_, c, b, w) => ['focos', 'coAfuera'].map(n => (new RegExp('vec3 ' + n + '\\(').test(f) ? `${c}+=(${b})*${n}(${w});` : '')).join(''));
const cambiarFs = f => (f.includes('mainViejo') ? f : conLuces(rehacerFs(f)));
const rehacerFs = f => {
  if (f.includes('in highp float vD;in vec2 vP;in vec3 vO;')) return PS_ARENA(f);
  if (f.includes('in vec2 vI;in float vR;') && f.includes('in highp vec2 vD;')) return PS_MAR(f);
  if (f.includes('float grassSh(') && f.includes('in vec3 vW;') && /\bgc=mix/.test(f)) return PS_SUELO(f);
  if (f.includes('uMoon') && f.includes('out vec4 oC;') && f.includes('uTop')) return PS_CIELO(f);
  return f;
};
const avisados = new Set();
MOTOR.reemplazar('armarProg', antes => (v, f) => {
  let v2 = v,
    f2 = f;
  try {
    v2 = avivar(recortar(v));
    f2 = cambiarFs(f);
    return antes(v2, f2);
  } catch (e) {
    // si algo no entra, ese dibujo queda como el del juego
    const k = String(e.message).slice(0, 160);
    if (!avisados.has(k)) (avisados.add(k), console.warn('PSX Style: un dibujo queda como siempre.', k));
    return antes(v, f);
  }
});
// el cielo se calcula directo: el mapa de nubes no hace falta
MOTOR.reemplazar('mapa del cielo', () => () => {});

// ==================== 2. los rayos falsos ====================
// En vez de recorrer el aire punto por punto, se mira hacia cada lado en una imagen chiquita: cuánto sol hay para ese lado. No sabe qué hay adelante,
// y por eso sale parejo y sin cuadraditos; qué tan lejos está cada cosa lo pone la pasada final. Las manchas de sol son las mismas del piso
const P_LADOS = prog(
  VQ,
  `#version 300 es
precision highp float;in vec2 vU;uniform vec3 uR,uU,uF,uEye;uniform vec2 uTan;uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;out vec4 o;
float cloudSun(vec3 w){return textureLod(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,1.).r;}
void main(){vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);float L=1600.;if(d.y>.001)L=min(L,max(780.-uEye.y,1.)/d.y);if(d.y<-.001)L=min(L,max(uEye.y,2.)/-d.y);
 float s=0.,W=0.;for(int i=0;i<8;i++){float a=(float(i)+.5)/8.,t=L*a*a,k=exp(-t/900.)*a;vec3 w=uEye+d*t;s+=k*textureLod(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,1.6).r;W+=k;}
 // cerca: el sol que se cuela entre los árboles
 float g=0.,b=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<7;i++){float t=1.5+(float(i)+j)*4.5;vec3 w=uEye+d*t;w.y=max(w.y,.1);float r=clamp(cloudSun(w)/max(textureLod(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,1.).r,.05),0.,1.);g+=r;b+=1.-r;}
 o=vec4(s/W,g/7.,b/7.,1.);}`,
  'psx lados',
);
const P_LISO = prog(
  VQ,
  `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uX;uniform vec2 uP;out vec4 o;void main(){o=(textureLod(uX,vU,0.)*2.+textureLod(uX,vU+uP,0.)+textureLod(uX,vU-uP,0.)+textureLod(uX,vU+uP*vec2(1.,-1.),0.)+textureLod(uX,vU-uP*vec2(1.,-1.),0.))/6.;}`,
  'psx liso',
);
let LADOS = null;
const U_LADOS = 14;
MOTOR.cuando('medidas', (w, h) => {
  if (LADOS) for (const q of LADOS) borrarLienzo(q);
  LADOS = [0, 1].map(() => target(U_LADOS, Math.ceil(w / 4), Math.ceil(h / 4), gl.RGBA8, gl.RGBA, gl.LINEAR));
  gl.activeTexture(gl.TEXTURE0 + U_LADOS);
  gl.bindTexture(gl.TEXTURE_2D, null);
});
const atarLados = q => {
  gl.activeTexture(gl.TEXTURE0 + U_LADOS);
  gl.bindTexture(gl.TEXTURE_2D, q);
};
MOTOR.reemplazar('rayos', () => ({ eye, R, U, F, ty, asp }) => {
  if (!LADOS || eye[1] > 1950) return;
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.viewport(0, 0, LADOS[0].w, LADOS[0].h);
  atarLados(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, LADOS[1].f);
  let { p, u } = P_LADOS;
  gl.useProgram(p);
  luz(u);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uEye, eye);
  gl.uniform2f(u.uTan, ty * asp, ty);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, LADOS[0].f);
  atarLados(LADOS[1].t);
  ({ p, u } = P_LISO);
  gl.useProgram(p);
  gl.uniform1i(u.uX, U_LADOS);
  gl.uniform2f(u.uP, 1.4 / LADOS[0].w, 1.4 / LADOS[0].h);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  atarLados(null);
  gl.activeTexture(gl.TEXTURE0);
});

// ==================== 3. la pasada final ====================
// el aire, los rayos y los pocos colores con punteado: 32 tonos de cada uno, como en la consola
const P_FINAL = prog(
  VQ,
  `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD,uX,uNube;uniform vec3 uR,uU,uF,uEye,uSun,uVB,uVF,uVS,uAg;uniform vec2 uTan,uNF;uniform float uDn,uAi,uVol,uNo;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=textureLod(uC,vU,0.).rgb;float z=textureLod(uD,vU,0.).r;vec2 q=vU*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r),L=z>=1.?1e5:uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl;vec3 d=r/rl;
 if(uAg.r>=0.)c=mix(c,uAg,1.-exp(-min(L,200.)*.055));
 else if(uAi>0.){vec4 x=textureLod(uX,vU,0.);float M=L;if(d.y>.001)M=min(M,max(780.-uEye.y,0.)/d.y);M=min(M,2600.);if(uEye.y>8.&&d.y<-.001)M=min(M,uEye.y/-d.y);
  float mu=dot(d,uSun),ph=.6156/pow(1.3844-1.24*mu,1.5),v=clamp((x.r-.62)*1.9+.55,0.,1.);
  float a=(1.-exp(-M*.00070*uDn))*uAi;vec3 li=mix(uVB,uVF,clamp(ph*.45,0.,1.))*(.84+.16*min(ph,1.6));c=mix(c,mix(uVS*.74,li,v),a);
  // en el bosque
  float bo=smoothstep(.06,.40,x.b)*(1.-exp(-min(L,45.)*.045))*smoothstep(.02,.25,uSun.y)*uAi*(1.-uNo);float ra=smoothstep(.45,.85,x.g);c=mix(c,uVF,bo*(.05+.30*ra*ra)*(.55+.45*clamp(ph*.4,0.,1.)));
  if(z>=1.){float sa=acos(clamp(mu,-1.,1.));c+=uVF*(.14*exp(-sa*sa/.012)+.07*exp(-sa*sa/.07))*(1.-uNo)*step(0.,uSun.y);}}
 if(uVol>.004){vec4 nb=textureLod(uNube,vU,0.);c=c*(1.-nb.a)+nb.rgb;}
 vec3 h=max(c-.82,0.);c=min(c,.82)+.18*(1.-exp(-h/.18));
 // los colores, suaves: pidió "un poquito más suave" (28/12/2026). Antes eran 32 tonos, con más color y contraste
 float Y=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(Y),c,1.0),0.);c*=.96;c=mix(c,c*c*(3.-2.*c),.08);
 int x4=p.x&3,y4=p.y&3,k=x4^y4;float by=(float(((k&1)<<3)|((y4&1)<<2)|(k&2)|((y4&2)>>1))+.5)/16.;
 o=vec4(floor(clamp(c,0.,1.)*44.+by)/44.,1.);}`,
  'psx final',
);
MOTOR.reemplazar('cine', () => v => {
  const { ox, oy, R, U, F, ty, asp, n, f, eye } = v,
    { p, u } = P_FINAL;
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(ox, oy, bw, bh);
  atarLados(LADOS ? LADOS[0].t : null);
  gl.useProgram(p);
  luz(u);
  gl.uniform1i(u.uC, v.imagen);
  gl.uniform1i(u.uD, 6);
  gl.uniform1i(u.uX, U_LADOS);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uEye, eye);
  gl.uniform3fv(u.uSun, LD);
  gl.uniform3fv(u.uVB, VB);
  gl.uniform3fv(u.uVF, VF);
  gl.uniform3fv(u.uVS, VS);
  gl.uniform2f(u.uTan, ty * asp, ty);
  gl.uniform2f(u.uNF, n, f);
  gl.uniform1f(u.uNo, NIGHT);
  gl.uniform1f(u.uDn, (1 - 0.4 * NIGHT) * (1 - 0.62 * (window.CLIMA?.tormenta || 0)));
  // ni en el espacio ni en la luna hay aire que se ilumine
  const [b0, b1] = MUNDO.bola?.()?.bruma || [1800, 2300];
  gl.uniform1f(u.uAi, MUNDO.sinAire?.() ? 0 : clamp((b1 - eye[1]) / (b1 - b0), 0, 1));
  const l = AMB[1] * 0.75 + SUNC[1] * 0.3;
  window.AGUA?.ojoAbajo ? gl.uniform3f(u.uAg, 0.03 * l, 0.3 * l, 0.36 * l) : gl.uniform3f(u.uAg, -1, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  atarLados(null);
  gl.activeTexture(gl.TEXTURE0);
  v.mostrado = true;
});
}
