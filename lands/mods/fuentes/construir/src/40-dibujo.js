// ==================== 4. dibujar ====================
const U_SOM = 30, // del 0 al 24 son del motor: Ícaro usa 16 a 21 recién al llegar a las nubes. El 26 a 29, de otros mods
  U_TAPA = 31;
// lo que se le suma a los demás shaders del juego: la sombra de la casa, y qué hay techado
// lo que está más abajo del pasto es un sótano, salvo la arena, el mar y las piletas (en TAPA van con 200): eso está al aire libre
const GLSL_AIRE = MAR
  ? MAR.glsl.forma + 'bool coPl(highp vec3 w){highp float d=plCosta(w.xz);return d>-uMr.z&&w.y>plTerr(d,w.z)-.35;}'
  : 'bool coPl(highp vec3 w){return false;}';
const GLSL_CASA = `${GLSL_AIRE}uniform highp sampler2DShadow uCoS;uniform highp sampler2D uCoT;uniform sampler2D uCoZ;uniform highp mat4 uCoL;uniform highp vec4 uCoC;
highp vec2 coTapa(highp vec3 w){if(uCoC.w<.5||max(abs(w.x-uCoC.x),abs(w.z-uCoC.y))>63.)return vec2(0.);return texelFetch(uCoT,ivec2(floor(w.xz*2.))&255,0).rg*vec2(25.5,1.);}
// adentro de un cuarto, contando el piso y el techo: ahí no entran ni la montaña ni el pasto
bool coCuarto(highp vec3 w){if(uCoC.w<.5||max(abs(w.x-uCoC.x),abs(w.z-uCoC.y))>63.)return false;highp vec2 t=texelFetch(uCoT,ivec2(floor(w.xz*2.))&255,0).ba*25.5;return t.x>.1&&w.y<t.x+.1&&w.y>t.y+.02;}
bool coAb(highp vec3 w){return abs(coTapa(w).g-.784)<.1||coPl(w);}
// adentro es adentro de un cuarto: abajo de un alero o de un balcón se sigue estando afuera
float coAdentro(highp vec3 w){if(w.y<-.02&&coAb(w)){${MAR ? 'float s=uSn>.5?plSeco(w):0.;if(s>0.)return mix(1.,.3,s-1.);' : ''}return 0.;}if(w.y<-.25)return 1.;if(uCoC.w<.5||max(abs(w.x-uCoC.x),abs(w.z-uCoC.y))>63.)return 0.;vec2 t=texelFetch(uCoT,ivec2(floor(w.xz*2.))&255,0).ba*25.5;return smoothstep(.04,.10,t.x-w.y)*step(t.y-.3,w.y);}
// bajo tierra, sin lámparas, casi no se ve
// bajando por una escalera que sale afuera, la claridad se va perdiendo de a poco
float coHondo(highp vec3 w){float a=mix(1.,.27,smoothstep(-.02,-.2,w.y));if(a<.99&&coAb(w))return 1.;return a>.99||coTapa(w).g<.99?a:mix(1.,.27,smoothstep(.0,-2.1,w.y));}
// abajo el sol llega únicamente si entra por el hueco de la escalera
float coSombra(highp vec3 w){if(uCoC.w<.5)return 1.;if(w.y<-.05&&!coAb(w)){highp vec3 L=vec3(uCoL[0].z,uCoL[1].z,uCoL[2].z);if(w.y<-3.3||coTapa(w-L/L.y*w.y).g<.99)return 0.;}highp vec3 u=(uCoL*vec4(w,1.)).xyz*.5+.5;vec2 b=min(u.xy,1.-u.xy);if(min(b.x,b.y)<.004||u.z>1.||u.z<0.)return 1.;u.z-=.0007;
 COTOMAS return mix(1.,s,smoothstep(.004,.05,min(b.x,b.y)));}
vec3 coAfuera(highp vec3 w){if(uCoC.z<.5||(w.y<-.3&&!coAb(w)))return vec3(0.);highp vec2 d=abs(w.xz-uCoC.xy);float b=max(d.x,d.y);if(b>62.)return vec3(0.);vec3 t=textureLod(uCoZ,w.xz/128.,0.).rgb;return t*t*2.*(1.-smoothstep(.7,2.9,w.y))*(1.-smoothstep(50.,62.,b));}
`;
const conTomas = liv =>
  GLSL_CASA.replace(
    'COTOMAS',
    liv
      ? 'float s=textureLod(uCoS,u,0.);'
      : 'highp float r=1./float(textureSize(uCoS,0).x);float s=(textureLod(uCoS,u,0.)*2.+textureLod(uCoS,u+vec3(r*.9,r*.4,0.),0.)+textureLod(uCoS,u+vec3(-r*.4,r*.9,0.),0.)+textureLod(uCoS,u-vec3(r*.9,r*.4,0.),0.)+textureLod(uCoS,u-vec3(-r*.4,r*.9,0.),0.))/6.;',
  );
const CO = { recien: 90, L: new Float32Array(16), C: new Float32Array(4), listo: false, luzPJ: [0, 0, 0] };

// ---------- los demás shaders: recién cuando hay algo construido, así si no se usa no cuesta nada ----------
function engancharShaders() {
  if (CO.listo) return;
  CO.listo = true;
  const era = MOTOR.actual;
  MOTOR.actual = 'construir';
  MOTOR.shader('*', ({ nombre, vs, fs }) => {
    if (/sombra a lapiz|^construir/.test(nombre)) return {};
    const meter = t => {
      if (!/float chSh\(/.test(t)) return t;
      return t
        .replace(/float chSh\((highp )?vec3 w\)/, (_, h = '') => conTomas(/liviano/.test(nombre)) + `float chShP(${h}vec3 w)`)
        .replace(/float chAo\((highp )?vec3 w\)/, (_, h = '') => `float chSh(${h}vec3 w){return chShP(w)*coSombra(w);}\nfloat chAoP(${h}vec3 w)`)
        .replace(/(float chAoP\([\s\S]*?return a;\})/, '$1\nfloat chAo(highp vec3 w){return chAoP(w)*mix(1.,.55,coAdentro(w));}')
        .replace('vec3 a=uAmb*', 'vec3 a=uCoPJ*(.8+.2*n.y)+uAmb*mix(1.,.68,coAdentro(vW))*coHondo(vW)*')
        .replace(/uniform highp sampler2DShadow uCoS;/, 'uniform highp vec3 uCoPJ;$&');
    };
    // la luz que cae afuera se suma donde el motor suma las luces sueltas, ya estén puestas o no
    const alumbrar = t =>
      !/coAfuera/.test(t)
        ? t
        : t
            .replace(/\/\*FOCO (\w+);(.+?);(\w+)\*\/|(\w+)\+=\(([^;]+?)\)\*focos\((\w+)\);/g, (q, a, b, c, d, e, f) => q + `${a || d}+=(${b || e})*coAfuera(${c || f});`)
            .replace('/*FOCO-ANTES c*/', 'vec3 albC=c;$&')
            .replace('vec3 albF=c;', 'vec3 albC=c;$&')
            .replace('/*FOCO-DESPUES c;vW*/', '$&c+=albC*coAfuera(vW);')
            .replace('c+=albF*focos(vW);', '$&c+=albC*coAfuera(vW);')
            .replace('/*FOCO-N*/', '$&o.rgb+=k.rgb*coAfuera(vW)*(.75+.25*n.y);')
            .replace('o.rgb+=k.rgb*focosN(vW,n);', '$&o.rgb+=k.rgb*coAfuera(vW)*(.75+.25*n.y);');
    // la arena y el mar ya son la playa: no hace falta calcular su forma otra vez, en cada punto, para saber que están al aire libre
    const enPlaya = t => (/^playa (arena|mar)/.test(nombre) ? t.replace(/bool coPl\(highp vec3 w\)\{[^}]*\}/, 'bool coPl(highp vec3 w){return true;}') : t);
    // la forma de la playa puede venir ya en el shader: va una sola vez
    const una = t => {
      if (!MAR) return t;
      const g = MAR.glsl.forma,
        i = t.indexOf(g);
      return i < 0 ? t : t.slice(0, i + g.length) + t.slice(i + g.length).split(g).join('');
    };
    let f = una(alumbrar(meter(fs))),
      v = una(alumbrar(meter(vs)));
    // el pasto no crece adentro de las casas
    if (nombre === 'pasto' || nombre === 'pasto liviano') {
      if (!v.includes('coTapa')) v = una(v.replace(/void main\(\)/, conTomas(true).replace(/float coSombra[\s\S]*$/, '') + 'void main()'));
      v = v.replace(/(vec2 bp ?= ?uO ?\+[^;]*;)/, '$1if(coTapa(vec3(bp.x,0.,bp.y)).g>.4){gl_Position=vec4(2.,2.,2.,1.);return;}')
        .replace(/highp vec4 reG=[^;]+;/, '$&if(uCoC.w>.5&&coCuarto(vec3(bp.x,reN(bp).x+.05,bp.y))){gl_Position=vec4(2.,2.,2.,1.);return;}');
    }
    // adentro, el polvo que flota se ilumina donde entra el sol: rayos por las ventanas
    if (nombre === 'rayos') {
      f = f
        .replace(/void main\(\)/, conTomas(true) + 'void main()')
        .replace('float k=exp(-dt*(.00115*uDn)*(.55+.45*exp(-w.y/277.)));S+=T*(1.-k)*mix(shd,lit*(.84+.16*min(ph,1.6)),v);', `float ad=t<45.?coAdentro(w):0.;if(ad>0.&&w.y>-.25)v*=coSombra(w);
  float k=exp(-dt*(.00115*uDn)*(.55+.45*exp(-w.y/277.))*(1.+ad*26.));S+=T*(1.-k)*mix(shd*(1.-ad*.93),lit*(.84+.16*min(ph,1.6)),v);`)
        .replace('float ad=t<45.?coAdentro(w):0.;', 'if(w.y<-.25&&!coAb(w))continue;float ad=t<45.?coAdentro(w):0.;');
    }
    // por el hueco de una escalera se baja: ahí no hay suelo
    if (/^(suelo|ruta|carretera|playa arena)/.test(nombre) && f.includes('coTapa')) f = f.replace(/void main\(\)\s*\{/, '$&if(coTapa(vec3(vW.x,0.,vW.z)).g>.75||coCuarto(vW))discard;');
    // una ola grande no se mete por arriba de un muelle ni adentro de una casa
    if (/^playa mar/.test(nombre) && f.includes('coTapa')) f = f.replace(/void main\(\)\s*\{/, '$&if(vW.y>-.22&&coTapa(vec3(vW.x,0.,vW.z)).g>.4)discard;');
    // adentro no llueve
    if (nombre === 'lluvia') v = una(v.replace(/void main\(\)/, conTomas(true).replace(/float coSombra[\s\S]*$/, '') + 'void main()')).replace('gl_Position=uVP*vec4(p,1.);', 'if(coTapa(p).r>p.y+.1)vG.z=0.;gl_Position=uVP*vec4(p,1.);');
    return { vs: v, fs: enPlaya(f) };
  });
  MOTOR.luz(u => {
    if (!u.uCoC) return;
    gl.uniform1i(u.uCoS, U_SOM);
    gl.uniform1i(u.uCoT, U_TAPA);
    if (u.uCoZ) gl.uniform1i(u.uCoZ, U_AFUERA);
    gl.uniformMatrix4fv(u.uCoL, false, CO.L);
    gl.uniform4fv(u.uCoC, CO.C);
    if (u.uCoPJ) gl.uniform3fv(u.uCoPJ, CO.luzPJ);
  });
  MOTOR.actual = era;
  lienzoSombra();
}

// la lluvia no pide la luz común: se le avisa aparte dónde hay techo
for (const orden of [411.4, 503.9])
  MOTOR.pase('', orden, () => {
    if (!CO.listo || !CLIMA.lluvia) return;
    const p = PROGS.find(q => q.nombre === 'lluvia');
    if (!p || !p.u.uCoC) return;
    gl.useProgram(p.p);
    gl.uniform1i(p.u.uCoT, U_TAPA);
    gl.uniform4fv(p.u.uCoC, CO.C);
  });

// ---------- el shader de la casa ----------
const VS_CO = cab => `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aE;layout(location=4) in vec2 aT;layout(location=5) in float aK;layout(location=6) in vec4 aL;layout(location=7) in vec4 iP;layout(location=8) in vec4 iC;layout(location=9) in vec4 iL;
uniform mat4 uVP;uniform vec3 uOf;uniform vec3 uCam;uniform float uCorte;${cab}
// ¿esta pared está cortada? uCorte: 0 ninguna, 1 las que tapan un cuarto, 2 todas
bool corta(int m){if((m&1)==0||uCorte<.5)return false;if(uCorte>1.5)return true;float d=(m&16)!=0?uCam.x:uCam.y;return d>.02?(m&8)!=0:d<-.02?(m&4)!=0:false;}
vec3 lugar(out vec3 n){vec3 p=aP,m=aN;if((int(aL.a*255.+.5)&64)!=0&&iL.a>0.){float b=floor(iL.a*255.+.5),t=(b>127.5?128.-b:b)*.0123684,c=cos(t),s=sin(t);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);m.yz=vec2(m.y*c-m.z*s,m.y*s+m.z*c);} // acostada: el portón que se pliega
 float c=cos(iP.w),s=sin(iP.w);n=vec3(c*m.x+s*m.z,m.y,c*m.z-s*m.x);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+iP.xyz;}`;
// La luz es la del mundo, pero calculada como en la realidad: cada material tiene su aspereza, su relieve y su brillo, y nada se quema a blanco
// Adentro de un cuarto, en sombra y arriba del suelo, de toda la cuenta queda esto: la misma, sin lo que da cero. Es casi todo lo que se ve metido en una casa
const DENTRO_CO = `if(!sol&&!aire&&dist<24.&&vW.y>${MAR ? 'max(uMr.w,0.)' : '0.'}&&(vM.y&8)==0){
  mediump vec3 am=uAmb,su=uSunC,al=k,lu=vL;mediump float ny=n.y,ao6=ao,ru6=ru,me=M.y,vn=dot(n,v),nv=clamp(vn,.03,1.);
  mediump vec3 l=liM((mix(am,vec3(dot(am,vec3(.3,.59,.11)))*vec3(1.08,1.,.92),.6)*.86+su*.08)*(.86+.26*ny+.05*n.x)+lu),c=liM(al),f0=mix(vec3(.04),c,me);
  mediump vec4 r4=ru6*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);mediump float a4=min(r4.x*r4.x,exp2(-9.28*nv))*r4.x+r4.y;
  c=(c*(1.-me)*.94+mix(.35,.8,smoothstep(-.2,.7,2.*vn*ny-v.y))*(f0*(a4*-1.04+r4.z)+a4*1.04+r4.w))*l*(ao6*sqrt(max(ao6,0.)));
  o=vec4(tono(c),1.);
/*IMP*/o.rgb=mix(o.rgb,vec3(1.,.93,.80),min(im,1.)*.9);
  if(uFan.a>0.)o.rgb=mix(o.rgb,uFan.rgb,uFan.a);return;}`;
const FS_CO = (liv, vidrio) => `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW,vN,vP;in vec2 vT;in vec3 vC,vL;in float vA;flat in ivec4 vM;flat in vec2 vI;out vec4 o;
uniform sampler2DArray uTx;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC,uOf,uCie;uniform vec4 uFan,uMa[96];uniform float uBase,uT,uHondo;
/*IMP*/uniform int uImN;uniform highp vec4 uImA[8],uImB[8];
${GLSL.aire}${liv ? GLSL.sombrasLiv : GLSL.sombras}${GLSL.nubes.replace(/texture\(uCS,(.+?\+\.5)\)/, 'textureLod(uCS,$1,0.)')}${liv ? '' : GLSL.ruido}
// una casa girada se dibuja en su grilla. Lo que es del mundo (nubes, copas, sombras de la gente, la playa, el horizonte) se busca girando el punto. uGi: coseno - 1, seno, y de cuánto se corre. En cero no hace nada
uniform highp vec4 uGi;highp vec3 gW(highp vec3 w){return w+vec3(uGi.x*w.x+uGi.y*w.z+uGi.z,0.,uGi.x*w.z-uGi.y*w.x+uGi.w);}vec3 gD(vec3 d){return d+vec3(uGi.x*d.x+uGi.y*d.z,0.,uGi.x*d.z-uGi.y*d.x);}
${conTomas(liv).replace('bool coPl(highp vec3 w){', 'bool coPl(highp vec3 w){w=gW(w);')}${MAR ? MAR.glsl.hondo + 'uniform sampler2DArray uOl;' : ''}
// en liviano, de 0 a 2 da lo mismo que elevar a 2,2 (se aparta un 1%) y le cuesta mucho menos a la placa de un teléfono
${liv ? 'vec3 li(vec3 c){c=max(c,0.);return c*c*(.4358+3.1862*c)/(1.+2.5295*c);}mediump vec3 liM(mediump vec3 c){c=max(c,0.);return c*c*(.4358+3.1862*c)/(1.+2.5295*c);}' : 'vec3 li(vec3 c){return pow(max(c,0.),vec3(2.2));}'}
// el cielo, el horizonte y el piso reflejados, más borrosos cuanto más áspero
vec3 entorno(vec3 r,float ru){float b=.04+ru*.7;vec3 h=hz(r),c=mix(h,uCie,smoothstep(-b*.3,.5+b,r.y)),p=mix(uAmb*vec3(.34,.35,.24),h*.5,smoothstep(-.5-b,0.,r.y));return li(mix(p,c,smoothstep(-b,b,r.y)));}
float golpe(float nh,float nl,float nv,float ru){float a=ru*ru,a2=a*a,d=nh*nh*(a2-1.)+1.,k=(ru+1.)*(ru+1.)/8.;return a2/(d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 tono(vec3 x){float m=max(x.r,max(x.g,x.b));x*=m>.5?(.5+.5*(1.-exp(-(m-.5)/.5)))/m:1.;x=pow(max(x,0.),vec3(1./2.2));return mix(x,x*x*(3.-2.*x),.22);}
void main(){int m=vM.x;float im=0.;
 /*IMP*/for(int i=0;i<uImN;i++){highp vec4 a=uImA[i],b=uImB[i];if(vW.x>a.x&&vW.x<a.z&&vW.z>a.y&&vW.z<a.w&&vW.y>b.x&&vW.y<b.y){float q=b.z-vW.y;if(q<0.)discard;im=max(im,b.z>9e3?.16*b.w*b.w:exp(-q*42.)+.38*exp(-q*5.)+.16);}}
 if(vI.x>.5&&(m&2)==0&&vW.y>uBase+${CORTE_Y.toFixed(2)})discard;
 vec3 n=normalize(vN),v=-vP;float dist=length(v);v/=dist;if(dot(n,v)<0.)n=-n;
 vec3 k=vC,np=n;vec4 M=(vM.y&2)!=0?vec4(.3,.45,0.,0.):vec4(.5,0.,0.,.25);float h=1.;
 ${liv ? '' : 'vec3 dx=dFdx(vP),dy=dFdy(vP);'}
 // adentro de un "if" va textureGrad, nunca texture: con texture, en Windows la placa hace siempre las dos ramas
 ${
   // en un teléfono textureGrad cuesta varias veces lo que texture: se lee afuera del "if", siempre, y da lo mismo
   liv ? 'vec4 t=texture(uTx,vec3(vT,float(vM.z)));' : 'vec2 tx=dFdx(vT),ty=dFdy(vT);'
 }
 if(vM.z<255){${liv ? '' : 'float c=float(vM.z);vec4 t=textureGrad(uTx,vec3(vT,c),tx,ty);'}k*=t.rgb;h=t.a;M=vM.z<96?uMa[vM.z]:vec4(.75,0.,.35,.6);
  ${
    liv
      ? ''
      : `if(M.z>0.&&dist<26.){const float e=1./64.;vec2 g=vec2(textureGrad(uTx,vec3(vT+vec2(e,0.),c),tx,ty).a-textureGrad(uTx,vec3(vT-vec2(e,0.),c),tx,ty).a,textureGrad(uTx,vec3(vT+vec2(0.,e),c),tx,ty).a-textureGrad(uTx,vec3(vT-vec2(0.,e),c),tx,ty).a)*M.z*smoothstep(26.,9.,dist);
   vec3 p2=cross(dy,n),p1=cross(n,dx),T=p2*tx.x+p1*ty.x,B=p2*tx.y+p1*ty.y;np=normalize(n-(T*g.x+B*g.y)*inversesqrt(max(dot(T,T),dot(B,B))+1e-20));}`
  }}
 if((m&64)!=0){vec3 e=k*1.35;if((m&128)!=0){vec2 q=vec2(vW.x+vW.z,vW.y);float t=uT*.55,a=sin(q.x*3.1+t)+sin(q.y*4.3-t*1.3)+sin((q.x-q.y)*2.3+t*.7),b=sin(q.x*1.7-t*.9)+sin(q.y*2.9+t*.6);e=mix(vec3(.16,.27,.55),vec3(.80,.68,.58),smoothstep(-1.6,2.2,a))*(.62+.2*b);}
  o=vec4(vI.y>.5?e:k*.28*(uAmb+uSunC*.4),1.);if(uFan.a>0.)o.rgb=mix(o.rgb,uFan.rgb,uFan.a);return;}
 bool fuera=(vM.y&4)!=0,pared=abs(n.y)<.5;
 bool pil=(vM.y&16)!=0;float ad=fuera||pil?0.:coAdentro(vW+n*.12),y=vW.y-uBase,ao=vA*mix(1.,.72+.28*h,min(M.z*1.6,1.)),ru=M.x;
 // cerca del piso y del cielorraso hay menos luz
 if((vM.y&1)!=0&&pared)ao*=1.-.26*exp(-max(y,0.)*5.)-((vM.y&32)!=0?0.:.20*exp(-max(${(H - LOSA).toFixed(2)}-y,0.)*5.));
 // nada es parejo: manchas suaves, y tierra al pie de las paredes de afuera
 ${
   liv
     ? 'float z=.5;'
     : 'vec3 pl=vW-uOf;vec2 q=pared?vec2(pl.x+pl.z,pl.y):pl.xz;float z=vn(q*.8)*.6+vn(q*3.1)*.4;k*=mix(1.,.80+.40*z,M.w*mix(.75,.35,ad));ru=clamp(ru+(z-.5)*.3*M.w,.07,1.);'
 }
 if(fuera&&pared){float s=exp(-max(vW.y,0.)*3.2);k*=mix(vec3(1.),vec3(.66,.60,.50),s*(.25+.9*z)*.8);ao*=1.-.4*exp(-max(vW.y,0.)*7.);}
 if(h<.3)ru=mix(max(ru,.8),ru,h/.3);
 float d=dot(np,uSun),g=dot(n,uSun),s=smoothstep(-.03,.12,g);if(s>0.)s*=coSombra(vW+n*.045);if(s>0.)s*=chSh(gW(vW+n*.03));
 // adentro y donde no da el sol, que es casi todo un cuarto, ni el sol ni el cielo cambian nada: no se calculan
 bool sol=s>0.,aire=ad<.999;float cl=1.;${liv && !vidrio ? DENTRO_CO : ''}
 if(${vidrio ? 'true' : 'sol||aire'})cl=mix(.3,1.,cloudSun(gW(vW)));
 vec3 a=(mix(uAmb,vec3(dot(uAmb,vec3(.3,.59,.11)))*vec3(1.08,1.,.92),ad*.6)*mix(1.,.86,ad)+uSunC*.08*ad)*(.86+.26*np.y+.05*np.x)*mix(1.,pil?1.:coHondo(vW+n*.03),uHondo),
  // lámparas de adentro, y lo que se escapa por las ventanas
  f=vL*(1.+(np.y-n.y)*.7);if(!fuera&&aire)f+=coAfuera(vW)*(.3+.7*max(np.y,0.))*(1.-ad);
 vec3 A=li(a),S=vec3(0.),F=max(li(a+f)-A,0.);if(${vidrio ? 'true' : 'sol'})S=max(li(uAmb+uSunC*cl)-li(uAmb),0.);ao*=sqrt(max(ao,0.));
 ${
   MAR && !vidrio
     ? `// en un cuarto abajo del mar, la luz de afuera llega azulada, y el sol, bailando
 if(uSn>.5&&vW.y<-.1&&plSeco(vW+n*.12)>0.){float hu=max(uMr.w-vW.y,0.);vec3 T6=exp(-hu*.8*uMc*vec3(.42,1.,1.));A*=T6;S*=T6;${liv ? '' : 'vec2 q6=vW.xz+uSunK.xz*hu*.7+vW.y*.4;float t6=uMt.z*.05;float k6=smoothstep(.35,.95,min(textureLod(uOl,vec3(q6/6.3+vec2(t6,t6*.6),1.),log2(1.+dist*.35)).x,textureLod(uOl,vec3(mat2(.8,.6,-.6,.8)*q6/4.9-vec2(t6*.8,-t6),1.),log2(1.+dist*.35)).x));S*=.45+k6*k6*2.6*smoothstep(0.,.8,hu)+.55*(1.-smoothstep(0.,.8,hu));'}}`
     : ''
 }
 // el pasto y el piso soleados devuelven luz para arriba
 if(aire)A+=li(uSunC*cl)*max(uSun.y,0.)*vec3(.16,.17,.09)*(.5-.5*np.y)*exp(-max(vW.y,0.)*.3)*(1.-ad);
 float nl=max(d,0.),nv=clamp(dot(np,v),.03,1.),me=M.y;vec3 C=li(k),f0=mix(vec3(.04),C,me);C*=(1.-me)*.94;
 vec3 hv=normalize(uSun+v),R=reflect(-v,np);
 ${
   vidrio
     ? `float fr=pow(1.-max(dot(n,v),0.),5.),lu=dot(k,vec3(.3,.59,.11)),al=clamp(.12+max(.68-lu,0.)*1.1+fr*.75,0.,.94);vec3 re=mix(entorno(gD(reflect(-v,n)),.05),li(a+f)*.4,ad);
 vec3 xv=C*(A+S*s*.5+F)*.45+re*(.05+fr*.95)+S*s*min(golpe(max(dot(n,hv),0.),max(g,.02),nv,.09),40.)*.05;o=vec4(tono(xv)*max(al,.35),al);if(uFan.a>0.)o=vec4(uFan.rgb,1.)*.35;return;`
     : ''
 }
 vec3 x=C*(A*ao+S*nl*s+F*ao);
 if(sol){vec3 fs=f0+(1.-f0)*pow(1.-max(dot(v,hv),0.),5.);x+=S*s*min(golpe(max(dot(np,hv),0.),max(nl,.001),nv,max(ru,.1))*nl,5.)*fs;}
 // el reflejo del cielo o, adentro, del cuarto
 vec4 r4=ru*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(r4.x*r4.x,exp2(-9.28*nv))*r4.x+r4.y;vec2 fg=vec2(-1.04,1.04)*a4+r4.zw;
 vec3 re6=(A+F)*mix(.35,.8,smoothstep(-.2,.7,R.y));if(aire)re6=mix(entorno(gD(R),ru),re6,ad);x+=re6*(f0*fg.x+fg.y)*ao;
 ${
   MAR && !liv
     ? `if((vM.y&8)!=0&&vW.y<${P_AGUA}){float hu=${P_AGUA}-vW.y;vec2 q=vW.xz+(pared?vec2(vW.y*.6):vec2(0.))+uSunK.xz*hu*.7,z2=(textureLod(uOl,vec3(q/9.,0.),log2(1.+dist*.25)).rg-.5)*.7;float t=uMt.z*.05,l5=log2(1.+dist*.18)+hu*.3,a5=textureLod(uOl,vec3((q+z2)/6.1+vec2(t,t*.6),1.),l5).x,b5=textureLod(uOl,vec3(mat2(.8,.6,-.6,.8)*(q-z2)/4.7-vec2(t*.8,-t),1.),l5).x,k5=smoothstep(.40,.95,min(a5,b5));x*=mix(1.,.86+k5*k5*1.5,smoothstep(.02,.4,hu)*(1.-smoothstep(25.,70.,dist)));}`
     : ''
 }
 o=vec4(tono(x),1.);
 ${
   MAR
     ? `// lo que queda abajo del agua: la de una pileta es agua limpia, que se come sobre todo el rojo (por metro, medido: rojo .24, verde .05, azul .013; dividido 2,2 porque acá el color ya está en gamma). Playita no se nota, y honda queda celeste. El mar tiñe bastante más
 if(uMt.w<.5){if((vM.y&8)!=0&&vW.y<${P_AGUA}){float hu=${P_AGUA}-vW.y,r5=v.y>.02?hu/sqrt(1.-(1.-v.y*v.y)/1.777):hu;vec3 T5=exp(-(r5+hu*.6)*vec3(.110,.022,.006));o.rgb=o.rgb*T5+(uAmb*.75+uSunC*.4)*vC*vec3(.75,.95,1.)*(pil?.40:.2)*(1.-exp(-r5*.055));}
 else if(!pil&&vW.y<uMr.w&&coPl(vW))o.rgb=plHondo(o.rgb,gW(vW),gW(uEye));}`
     : ''
 }
 float fo=clamp((dist-24.)/196.,0.,1.);o.rgb=mix(o.rgb,hz(gD(vW-uEye))*mix(1.,.86,fo),fo*.62);
 /*IMP*/o.rgb=mix(o.rgb,vec3(1.,.93,.80),min(im,1.)*.9);
 if(uFan.a>0.)o.rgb=mix(o.rgb,uFan.rgb,uFan.a);
}`;
const CUERPO_VS = `uniform vec3 uEye;out vec3 vW,vN,vP;out vec2 vT;out vec3 vC,vL;out float vA;flat out ivec4 vM;flat out vec2 vI;
void main(){int q=int(aL.a*255.+.5),m=int(aE.y+.5)|(q&31);bool c=corta(m);vec3 n,p=lugar(n);vP=p+(uOf-uEye);p+=uOf;vM=ivec4(m,int(aE.z+.5),int(aK+.5),0);vI=vec2(c?1.:0.,iC.a);
 vW=p;vN=n;vT=aT/256.;vA=aE.x/255.;// una puerta tiene dos luces, una por cara
 vL=((q&64)!=0&&(abs(aN.z)>.5?aN.z:aP.z)<0.?iL.rgb:aL.rgb)*2.;vC=(m&32)!=0?iC.rgb*aC.r*2.:aC.rgb;gl_Position=((m&2)!=0&&!c)?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}`;
const sinCorte = t => t.replace(/ if\(vI\.x>\.5&&[^\n]*discard;/, '').replace(/^ ?\/\*IMP\*\/.*$/gm, '');
const P_CASA = segunModo(
    () => prog(VS_CO('') + CUERPO_VS, FS_CO(false, false), 'construir'),
    () => prog(VS_CO('') + CUERPO_VS, FS_CO(true, false), 'construir liviano'),
  ),
  // jugando no hay paredes cortadas: sin eso, la placa descarta sola lo que queda tapado
  P_CASA_J = segunModo(
    () => prog(VS_CO('') + CUERPO_VS, sinCorte(FS_CO(false, false)), 'construir jugando'),
    () => prog(VS_CO('') + CUERPO_VS, sinCorte(FS_CO(true, false)), 'construir jugando liviano'),
  ),
  P_VIDRIO = segunModo(
    () => prog(VS_CO('') + CUERPO_VS, FS_CO(false, true), 'construir vidrio'),
    () => prog(VS_CO('') + CUERPO_VS, FS_CO(true, true), 'construir vidrio liviano'),
  ),
  P_SOMBRA = prog(
    VS_CO('') + 'void main(){vec3 n,p=lugar(n)+uOf;gl_Position=(int(aE.y+.5)&2)!=0?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}',
    `#version 300 es
precision highp float;void main(){}`,
    'construir sombra',
  ),
  // lo mismo que se va a pintar, pero solo a qué distancia queda: después la placa calcula un color por punto y no los de todo lo que está atrás de una pared
  P_FONDO = prog(
    VS_CO('') + CUERPO_VS,
    `#version 300 es
precision highp float;void main(){}`,
    'construir fondo',
  );

// ---------- lo que está en la placa ----------
const PASO_V = 32,
  PASO_I = 28;
// sin inst: lo que se dibuja una sola vez
function vaoCasa(buf, indices, inst) {
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  for (const [i, n, tipo, norma, donde] of [
    [0, 3, gl.FLOAT, false, 0],
    [1, 3, gl.BYTE, true, 12],
    [2, 4, gl.UNSIGNED_BYTE, true, 16],
    [3, 4, gl.UNSIGNED_BYTE, false, 20],
    [4, 2, gl.SHORT, false, 24],
    [5, 1, gl.UNSIGNED_BYTE, false, 15],
    ...(inst ? [] : [[6, 4, gl.UNSIGNED_BYTE, true, 28]]),
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, tipo, norma, PASO_V, donde);
  }
  if (inst) {
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    for (const [i, n, tipo, norma, donde] of [
      [7, 4, gl.FLOAT, false, 0],
      [8, 4, gl.UNSIGNED_BYTE, true, 16],
      [6, 4, gl.UNSIGNED_BYTE, true, 20],
      [9, 4, gl.UNSIGNED_BYTE, true, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, tipo, norma, PASO_I, donde);
      gl.vertexAttribDivisor(i, 1);
    }
  }
  if (indices) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return v;
}
const pila = () => {
  const b = gl.createBuffer();
  return { b, v: vaoCasa(b), n: 0 };
};
const subir = (p, M) => {
  gl.bindBuffer(gl.ARRAY_BUFFER, p.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(M.b, 0, M.n * PASO_V), gl.DYNAMIC_DRAW);
  p.n = M.n;
};
const LINDES = pila();
// los modelos se arman la primera vez que se usan
const MODELOS = new Map(),
  INST = gl.createBuffer(); // las copias de todos los modelos que se ven en este cuadro
function modelo(clave, def, R) {
  let m = MODELOS.get(clave);
  if (m) return (m.visto = performance.now()), m;
  if (def.horneado && !GEO) return null;
  const { M, indices, macizos, vidrios } = armarModelo(def, R),
    b = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(M.b, 0, M.n * PASO_V), gl.STATIC_DRAW);
  m = { v: vaoCasa(b, indices, INST), b, lista: [[], []], macizos, vidrios, visto: performance.now() };
  MODELOS.set(clave, m);
  return m;
}
// probando colores quedan modelos que ya no usa nadie
let modelosT = 0;
function limpiarModelos() {
  if (performance.now() < modelosT) return;
  modelosT = performance.now() + 5000;
  const l = [...MODELOS].filter(([k]) => k.includes('~'));
  if (l.length < 60) return;
  const hoy = performance.now();
  for (const [k, m] of l) {
    if (hoy - m.visto < 15000 || FAN.some(f => f.m === m)) continue;
    gl.deleteVertexArray(m.v);
    gl.deleteBuffer(m.b);
    MODELOS.delete(k);
  }
}
const DATO_I = new ArrayBuffer(PASO_I),
  DI_F = new Float32Array(DATO_I),
  DI_U = new Uint8Array(DATO_I),
  _l3 = [0, 0, 0];
// los 28 bytes de una copia: dónde va, su color y la luz que le llega
function datoDe(q) {
  DI_F[0] = q.x - ORIGEN[0];
  DI_F[1] = q.y;
  DI_F[2] = q.z - ORIGEN[1];
  DI_F[3] = q.a;
  const c = rgb(q.color || '#ffffff');
  DI_U[16] = c[0];
  DI_U[17] = c[1];
  DI_U[18] = c[2];
  DI_U[19] = q.prendido ? 255 : 0;
  if (q.hoja) {
    // de cada cara, la luz del cuarto que tiene adelante. Cerrada son dos distintos; abierta, el mismo
    const s = Math.sin(q.a),
      k = Math.cos(q.a),
      x = q.x + k * q.hoja,
      z = q.z - s * q.hoja;
    for (const c of [1, -1]) {
      const X = x + s * 0.12 * c,
        Z = z + k * 0.12 * c;
      luzEn(q.n, habitacion(q.n, Math.floor(X), Math.floor(Z)), X, q.y + 1.1, Z, s * c, 0, k * c, _l3);
      for (let i = 0; i < 3; i++) DI_U[(c > 0 ? 20 : 24) + i] = Math.min(255, _l3[i] * 127);
    }
  } else {
    luzEn(q.n, q.hab, q.x, q.y + 0.8, q.z, 0, 0.6, 0, _l3);
    for (let i = 0; i < 3; i++) DI_U[20 + i] = DI_U[24 + i] = Math.min(255, _l3[i] * 127);
  }
  // cuánto está acostada, para el lado de z: en 127 partes de un cuarto de vuelta, y 128 más si es para el otro
  const t = Math.round(Math.min(1, Math.abs(q.vuelco || 0) / (Math.PI / 2)) * 127);
  DI_U[27] = t && q.vuelco < 0 ? t + 128 : t;
  DI_U[23] = (q.marcas || 0) | (q.hoja ? 64 : 0);
  return new Uint32Array(DATO_I.slice(0));
}
// a cuánto del eje está el medio de una hoja
const medioDe = h => {
  const l = huella(h);
  return l.length ? Math.max(0.2, (Math.min(...l.map(q => q[0])) + Math.max(...l.map(q => q[1]))) / 2) : 0.4;
};
// las cosas de un trozo, listas para dibujar: { m: modelo, u: sus bytes, x, y, z, r: qué tan grande es, k: su clave }
function cosaDibujable(q) {
  const m = modelo(q.clave, q.def, q.ropa);
  if (!m) return null;
  const c = q.def.caja;
  return { m, u: datoDe(q), x: q.x, y: q.y, z: q.z, r: c ? Math.max(c[1] - c[0], c[3] - c[2], c[5] - c[4]) : 2, k: q.k, def: q.def, a: q.a, n: q.n };
}
const armarMuebles = T => conOrigenG(T.cx * TR, () => armarMuebles_(T)),
  armarHojas = T => conOrigenG(T.cx * TR, () => armarHojas_(T)),
  armarTrozo = T => conOrigenG(T.cx * TR, () => armarTrozo_(T));
function armarMuebles_(T) {
  T.sucioM = false;
  T.datos = [];
  const P = [];
  for (const m of T.muebles) {
    if (!m.def) continue;
    // suelto: lo dibuja el mod que lo trajo. De acá salen la foto, la sombra del pie y cómo se ve al ponerlo
    const suelto = m.def.suelto;
    let marcas = 0;
    const muro = muroDe(m.v[8]);
    if (muro) {
      // colgado de una pared: se corta con ella
      const [x, z, d] = muro,
        A = habitacion(m.n, x, z),
        B = d ? habitacion(m.n, x - 1, z) : habitacion(m.n, x, z - 1);
      marcas = 1 | (A ? 4 : 0) | (B ? 8 : 0) | (d ? 16 : 0);
    }
    const base = { k: m.k, clave: (m.def.molde || m.def.id) + firmaDe(m.v[6]), ropa: ropaDe(m.v[6]), def: m.def, n: m.n, x: m.x, y: m.y, z: m.z, a: m.a, color: colorDe(m.v[6]) || m.def.colores[0], prendido: prendidoDe(m), hab: m.hab, marcas },
      abierto = ABIERTOS.get(m.k),
      copias = abierto && GABINETES[m.def.id] ? gabineteAbierto(m, base, abierto).map(cosaDibujable) : [cosaDibujable(base)],
      q = copias.every(Boolean);
    if (!q) {
      // todavía no se descomprimieron los modelos
      T.sucioM = true;
      continue;
    }
    if (!suelto) T.datos.push(...copias);
    const c = m.def.caja,
      t = TRONCO[m.def.id];
    if (c && (m.def.en === 'p' || m.def.en === 's') && c[2] <= 0.25 && t !== 0)
      P.push(m.x - ORIGEN[0], m.y + 0.008, m.z - ORIGEN[1], m.a, ...(t ? [t, t, 0, 0] : [(c[1] - c[0]) / 2, (c[5] - c[4]) / 2, (c[0] + c[1]) / 2, (c[4] + c[5]) / 2]));
  }
  T.pies = new Float32Array(P);
  piesViejos = true;
}
// Un paño de un portón que se pliega: sube por un riel que dobla y sigue acostado abajo del techo. h.pliega: [dónde empieza, cuánto mide, lo que
// recorre abierto]. Devuelve cuánto se corre para arriba y para adentro, y cuánto queda acostado
const RIEL = 2.2,
  CURVA_R = 0.3;
function plegar({ pliega: [y, l, va] }, k) {
  const en = s => {
      if (s <= RIEL) return [s, 0];
      const a = (s - RIEL) / CURVA_R;
      return a < Math.PI / 2 ? [RIEL + Math.sin(a) * CURVA_R, (1 - Math.cos(a)) * CURVA_R] : [RIEL + CURVA_R, CURVA_R + s - RIEL - (CURVA_R * Math.PI) / 2];
    },
    [y0, z0] = en(y + va * k),
    [y1, z1] = en(y + l + va * k),
    a = Math.atan2(z1 - z0, y1 - y0);
  // el modelo ya trae su altura de cerrado: se descuenta, girada
  return [y0 - y * Math.cos(a), z0 - y * Math.sin(a), a];
}
function armarHojas_(T) {
  T.sucioH = false;
  T.hojas = [];
  for (const o of T.aberturas)
    o.def.hojas.forEach((h, i) => {
      const rev = !!h.reves !== !!(o.v[2] & 2),
        eje = o.v[2] & 2 ? o.def.ancho - h.eje : h.eje,
        k = o.abre * o.abre * (3 - 2 * o.abre),
        u = eje + (h.desliza ? h.desliza * k * (o.v[2] & 2 ? -1 : 1) : 0),
        lado = (o.v[2] & 1 ? -1 : 1) * (o.d ? -1 : 1);
      // la hoja puede ir pintada distinto que el marco
      const R = ropaDe(o.v[1]),
        hj = R && R.hoja,
        [A, B] = ladosDe(o),
        a = (o.d ? -Math.PI / 2 : 0) + (rev ? Math.PI : 0) + (h.desliza || h.sube ? 0 : 1.75 * k * lado * (rev ? -1 : 1)),
        // el portón se pliega para donde hay cuarto; si hay de los dos lados, o de ninguno, para donde abre
        [py, pz, vuelco] = h.pliega ? plegar(h, k) : [h.sube ? h.sube * k : 0, 0, 0],
        s = h.pliega ? (!!A === !!B ? lado : (A ? 1 : -1) * (o.d ? -1 : 1)) * (rev ? -1 : 1) : 1,
        q = cosaDibujable({
          clave: o.def.id + '#' + i + firmaDe(o.v[1]),
          ropa: R && { ...R, '': [0, (hj && hj[1]) || R[''][1]] },
          def: h,
          n: o.n,
          x: (o.d ? o.x : o.x + u) + Math.sin(a) * pz * s,
          y: o.n * H + py,
          z: (o.d ? o.z + u : o.z) + Math.cos(a) * pz * s,
          a,
          vuelco: vuelco * s,
          color: (hj && hj[0]) || colorDe(o.v[1]) || o.def.colores[0],
          hoja: medioDe(h),
          marcas: 1 | (A ? 4 : 0) | (B ? 8 : 0) | (o.d ? 16 : 0),
        });
      if (q) T.hojas.push(q);
    });
}
const centro = () => (ED.on ? [ED.fx, ED.fz] : [JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z]);

// ---------- armar los trozos ----------
let ultimo = { x: 1e9, z: 1e9, vista: '', cat: 0 },
  sombraVieja = true,
  lindesViejas = true,
  piesViejos = true;
// los moldes se reusan: así armar un trozo no deja basura
const MOLDES = { muro: new Malla(), muroIn: new Malla(), piso: new Malla(), pisoIn: new Malla(), techo: new Malla(), cielo: new Malla(1024), vidrio: new Malla(1024) };
MOLDES.muro.dentro = MOLDES.muroIn;
MOLDES.piso.dentro = MOLDES.pisoIn;
const ORDEN_M = ['muro', 'techo', 'piso', 'muroIn', 'pisoIn', 'cielo', 'vidrio'],
  CUAL_M = { muro: 'muro', muroIn: 'muro', techo: 'techo', piso: 'piso', pisoIn: 'piso', cielo: 'cielo' };
function soltarTrozo(T) {
  if (!T.malla) return;
  gl.deleteVertexArray(T.malla.v);
  gl.deleteBuffer(T.malla.b);
  T.malla = null;
}
function armarTrozo_(T) {
  T.sucio = false;
  SUCIOS.delete(T);
  T.mar = false;
  const { n } = T,
    N = NIV[n],
    G = MOLDES;
  for (const c of ORDEN_M) G[c].n = 0;
  for (const [c, [x, z]] of T.pisos) {
    baldosa(G.piso, n, x, z, N.piso.get(c));
    const mar = n < 0 && enMar(n, x, z);
    if ((n >= 0 || mar) && N.suelo.get(c)?.[2]) apoyos(G.muro, n, x, z);
    if (mar && N.piso.get(c).f !== 'cristal') panza(G.piso, x, z, false, n);
    if (mar) T.mar = true;
  }
  for (const [x, z, v] of T.piletas.values()) pileta(G.piso, x, z, v);
  for (const e of T.bajadas) bajada(G.muro, e);
  for (const [x, z] of T.pozos.values()) pozo(G.muro, n, x, z);
  for (const c of T.tubos) tubo(G.muro, G.vidrio, n, ...c.split('|').map(Number), N.tubo.get(c));
  if (n < 0 && MAR) solitos(G.muro, G.vidrio, T);
  if (!n || T.pozos.size || T.agua) armarAgua(T);
  if (n < 0) {
    for (let i = 0; i < TR * TR; i++) {
      const x = T.cx * TR + (i % TR),
        z = T.cz * TR + ((i / TR) | 0),
        c = claveC(x, z);
      if (enMar(n, x, z)) {
        // en el agua no hay tierra: solo la losa de arriba
        const p = NIV[n + 1].piso.get(c);
        if (p && p.f !== 'cristal' && N.cuarto.has(c)) cielorraso(G.cielo, n, x, z);
        continue;
      }
      if (!cavada(n, c)) continue;
      tierraDe(G.muroIn, n, x, z);
      if (!NIV[n + 1].agujero.has(c)) cielorraso(G.cielo, n, x, z);
    }
  } else {
    const A = trozo(n + 1, T.cx, T.cz);
    if (A) for (const [c, [x, z]] of A.pisos) if (NIV[n + 1].piso.get(c).f !== 'cristal') cielorraso(G.cielo, n, x, z);
  }
  for (const [c, [x, z, d]] of T.paredes) pared(G.muro, G.vidrio, n, x, z, d, N.pared.get(c));
  for (const o of T.aberturas) abertura(G.muro, G.vidrio, o);
  for (const e of T.escaleras) escalera(G.muro, n, e.x, e.z, e.v);
  const B = trozo(n - 1, T.cx, T.cz);
  if (B)
    for (const e of B.escaleras) {
      e.borde = null;
      for (const [x, z, d] of bordesHueco(e)) pared(G.muro, G.vidrio, n, x, z, d, ['baranda', 'liso', 0, 'liso', 0], true);
      if (!n) for (const [x, z] of celdasDe(e)) brocal(G.muro, x, z);
    }
  for (const t of T.techos) techo(G.techo, t, false, G.vidrio, G.cielo);
  // todo junto en un solo bloque: primero lo que se ve de lejos, después lo de adentro y al final los vidrios
  let total = 0;
  const R = {};
  for (const c of ORDEN_M) {
    R[c] = [total, G[c].n];
    total += G[c].n;
  }
  if (!total) {
    soltarTrozo(T);
    // si no queda nada, el trozo se va
    if (!T.muebles.size && !T.paredes.size && !T.pisos.size && !T.cuartos && !T.escaleras.size && !T.aberturas.size && !T.techos.size && !T.dibujos.size && !T.piletas.size && !T.bajadas.size && !T.pozos.size && !T.tubos.size && !(B && B.escaleras.size)) {
      soltarDibujos(T);
      TROZOS.delete(T.k);
      const c = T.cx + '|' + T.cz,
        k = COLUMNAS.get(c) - 1;
      if (k) COLUMNAS.set(c, k);
      else COLUMNAS.delete(c);
    }
  } else {
    const U = new Uint8Array(total * PASO_V),
      caja = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const c of ORDEN_M) {
      const M = G[c];
      U.set(new Uint8Array(M.b, 0, M.n * PASO_V), R[c][0] * PASO_V);
      for (let i = 0, f = 0; i < M.n; i++, f += 8)
        for (let k = 0; k < 3; k++) {
          const v = M.F[f + k];
          if (v < caja[k]) caja[k] = v;
          if (v > caja[k + 3]) caja[k + 3] = v;
        }
    }
    if (!T.malla) {
      const b = gl.createBuffer();
      T.malla = { b, v: vaoCasa(b) };
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.malla.b);
    gl.bufferData(gl.ARRAY_BUFFER, U, gl.STATIC_DRAW);
    Object.assign(T.malla, { R, caja, lejos: R.muroIn[0], macizos: R.vidrio[0], total });
  }
  if (enGiro(T.cx * TR) || Math.abs(T.cx * TR + 8 - CS[0]) < 64 && Math.abs(T.cz * TR + 8 - CS[1]) < 64) sombraVieja = true;
}
// pone al día lo que cambió. ms: cuánto se puede tardar; lo que estás tocando va siempre, lo lejano espera su turno
function ponerAlDia(ms) {
  if (!SUCIOS.size) return;
  const [cx, cz] = centro(),
    d = T => {
      const [x, z] = deVeras(T.cx * TR + 8, T.cz * TR + 8);
      return Math.max(Math.abs(x - cx), Math.abs(z - cz)) + Math.abs(T.n) * 0.1;
    },
    l = SUCIOS.size > 1 ? [...SUCIOS].map(T => [d(T), T]).sort((a, b) => a[0] - b[0]) : [[0, [...SUCIOS][0]]],
    hasta = Date.now() + ms;
  let i = 0;
  for (const [q, T] of l) {
    if (i && Date.now() >= hasta && !(ED.on && q < 40)) break;
    armarTrozo(T);
    i++;
  }
}
// cambió el catálogo, o hay que empezar de cero
function reindexar() {
  sucio = false;
  vaciarIndice();
  subirHojas();
  for (const c of todasLasCasillas()) c.tapa = c.luz = true;
  aplicarIndice([...DATOS].map(([k, v]) => [k, null, v]));
  ultimo.cat = catalogoV;
  lindesViejas = piesViejos = sombraVieja = true;
}
function armarLindes() {
  lindesViejas = false;
  const L = new Malla(256);
  if (modo()[0] || ED.herr === 'parcela') for (const [, v] of parcelas()) borde(L, v, esSuya(v, YO));
  subir(LINDES, L);
}
const cambioVista = () => {
  for (const c of todasLasCasillas()) c.tapa = true;
  sombraVieja = true;
};
// pintando afuera, el cielorraso o el techo hay que ver esas partes enteras, estén como estén las paredes
const pintaDe = () => (ED.herr === 'pintar' ? SEL.que : ''),
  corteDe = () => (['fuera', 'cielo', 'techo'].includes(pintaDe()) ? 0 : ED.corte);
// qué se muestra ahora: caminando, todo; construyendo, hasta el piso elegido
const seVe = (n, cual) => {
  if (!ED.on) return true;
  const entera = corteDe() === 0,
    cielo = pintaDe() === 'cielo';
  if (n > ED.nivel) return entera && ED.herr !== 'dibujo' && ED.herr !== 'mueble' && ED.nivel >= 0 && cual === 'piso' && n === ED.nivel + 1 && ED.herr !== 'piso' && !cielo;
  if (cual === 'cielo') return n < ED.nivel || (entera && ED.herr !== 'piso' && ED.herr !== 'dibujo' && ED.herr !== 'mueble');
  if (cual === 'techo') return n < ED.nivel || (entera && !cielo) || ED.herr === 'techo';
  return true;
};

// ---------- los dos mapas vistos desde arriba, 128 m alrededor de uno ----------
// Van partidos en 8 x 8 casillas de 16 m que se reciclan al caminar: solo se rehace la que entra o la que cambió.
// El primero dice qué hay techado, dónde no crece el pasto y qué es un cuarto (medio metro por punto).
// El segundo, la luz que sale por las ventanas y la de los faroles (25 cm por punto)
const U_AFUERA = 25,
  LA = 512,
  TAPA_C = new Float32Array(32 * 32 * 4), // las alturas van en décimas de metro sobre 255, y pueden pasar de 1
  AF_C = new Float32Array(64 * 64 * 3),
  AF8 = new Uint8Array(64 * 64 * 4),
  CASILLAS = Array.from({ length: 64 }, () => ({ bx: 1e9, bz: 1e9, tapa: true, luz: true, conTapa: true, conLuz: true }));
const TX_TAPA = tex(U_TAPA, gl.RGBA32F, 256, 256, gl.RGBA, gl.FLOAT, new Float32Array(256 * 256 * 4), gl.NEAREST);
const TX_AF = tex(U_AFUERA, gl.RGBA8, LA, LA, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(LA * LA * 4), gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
let hayAfuera = false,
  hayTapa = false;
const casillas0 = () => Array.from({ length: 64 }, () => ({ bx: 1e9, bz: 1e9, tapa: true, luz: true, conTapa: true, conLuz: true }));
// cada casa girada tiene sus propios mapas
const todasLasCasillas = () => (GIRADAS.size ? [CASILLAS, ...[...GIRADAS.values()].filter(G => G.W).map(G => G.W.casillas)].flat() : CASILLAS);
const casilla = (bx, bz) => (enGiro(bx * TR) ? GIRADAS.get(lugarGiro(bx * TR))?.W?.casillas || CASILLAS : CASILLAS)[((bz & 7) << 3) | (bx & 7)];
function ventanaVieja(x0, z0, x1, z1, tapa, luz) {
  for (const c of todasLasCasillas()) {
    if (c.bx === 1e9 || c.bx * TR > x1 || c.bx * TR + TR < x0 || c.bz * TR > z1 || c.bz * TR + TR < z0) continue;
    if (tapa) c.tapa = true;
    if (luz) c.luz = true;
  }
}
function mirarVentana() {
  const [cx, cz] = centro();
  if (Math.abs(cx - ultimo.x) > 9 || Math.abs(cz - ultimo.z) > 9) {
    ultimo.x = Math.round(cx / TR) * TR;
    ultimo.z = Math.round(cz / TR) * TR;
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) {
        const bx = ultimo.x / TR + i,
          bz = ultimo.z / TR + j,
          c = casilla(bx, bz);
        if (c.bx === bx && c.bz === bz) continue;
        c.bx = bx;
        c.bz = bz;
        c.tapa = c.luz = true;
      }
  }
  let subio = false;
  for (const c of CASILLAS) {
    if (c.bx === 1e9 || (!c.tapa && !c.luz)) continue;
    if (!subio) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      subio = true;
    }
    if (c.tapa) hacerTapa(c);
    if (c.luz) hacerAfuera(c);
    c.tapa = c.luz = false;
  }
  if (subio) {
    hayTapa = CASILLAS.some(c => c.conTapa);
    hayAfuera = CASILLAS.some(c => c.conLuz);
  }
}
// verde de TAPA: 0 pasto, la mitad si ahí no crece, y todo si es un hueco que baja a un sótano
function hacerTapa(C) {
  const { bx, bz } = C,
    X0 = bx * 32,
    Z0 = bz * 32,
    D = TAPA_C,
    bajo = ED.on && ED.nivel < 0 && !obraEnMar();
  let algo = false;
  D.fill(0);
  const marca = (x, z, y, que) => {
    // x, z en medios metros
    x -= X0;
    z -= Z0;
    if (x < 0 || z < 0 || x > 31 || z > 31) return;
    const i = (z * 32 + x) * 4;
    algo = true;
    if (y) D[i] = Math.max(D[i], y * 10);
    if (que) D[i + 1] = Math.max(D[i + 1], que);
  };
  if (bajo) {
    // mirando un sótano desde arriba, el suelo no se dibuja
    for (let i = 1; i < D.length; i += 4) D[i] = 255;
    algo = true;
  }
  const celda4 = (x, z, y, que) => {
    for (let i = 0; i < 4; i++) marca(x * 2 + (i & 1), z * 2 + (i >> 1), y, que);
  };
  for (let n = 0; n <= TOPN; n++) {
    const T = trozo(n, bx, bz);
    if (!T) continue;
    // el agujero de la pileta
    for (const [x, z] of T.piletas.values()) celda4(x, z, 0, 200);
    if (seVe(n, 'piso')) for (const [x, z] of T.pisos.values()) celda4(x, z, n ? altoDe(n) - LOSA / 2 : 0, n ? 0 : 128);
    // los cuartos: desde qué altura y hasta cuál
    if (T.cuartos && seVe(n, 'cielo')) {
      const N = NIV[n].cuarto;
      for (let i = 0; i < TR * TR; i++) {
        const x = i % TR,
          z = (i / TR) | 0;
        if (!N.has(claveC(bx * TR + x, bz * TR + z))) continue;
        // con un techo inclinado, el cuarto llega hasta él
        const te = abiertoArriba(n, bx * TR + x, bz * TR + z);
        for (let k = 0; k < 4; k++) {
          const q = ((z * 2 + (k >> 1)) * 32 + x * 2 + (k & 1)) * 4,
            y = te ? te.forma.alto(bx * TR + x + (k & 1) / 2 + 0.25, bz * TR + z + (k >> 1) / 2 + 0.25) + 0.4 : 0;
          if (!D[q + 2]) D[q + 3] = n * H * 10;
          D[q + 2] = Math.max(D[q + 2], te && esCasaT(te) ? y * 10 : Math.max((n + 1) * H * 10 - 1, y * 10));
        }
        algo = true;
      }
    }
  }
  for (const t of TECHOS_C.get(bx + '|' + bz) || []) {
    if (t.n < 0 || !seVe(t.n, 'techo') || t.def.plano) continue;
    for (let x = Math.max(X0, t.x0 * 2 - 1); x <= Math.min(X0 + 31, t.x1 * 2); x++)
      for (let z = Math.max(Z0, t.z0 * 2 - 1); z <= Math.min(Z0 + 31, t.z1 * 2); z++) {
        const y = t.forma.alto(x / 2 + 0.25, z / 2 + 0.25);
        if (y !== null) marca(x, z, y);
      }
  }
  // lo de los trozos de al lado que se mete en este
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const T = trozo(0, bx + i, bz + j),
        S = trozo(-1, bx + i, bz + j);
      if (T) {
        if (i >= 0 && j >= 0)
          for (const [x, z, d] of T.paredes.values()) for (let a = 0; a < 2; a++) for (let b = -1; b < 1; b++) d ? marca(x * 2 + b, z * 2 + a, 0, 128) : marca(x * 2 + a, z * 2 + b, 0, 128);
        for (const e of T.escaleras) for (const [x, z] of celdasDe(e)) celda4(x, z, 0, 128);
        // en el borde de una pileta no crece el pasto
        for (const [x, z] of T.piletas.values()) for (let a = -1; a < 3; a++) for (let b = -1; b < 3; b++) if (a < 0 || b < 0 || a > 1 || b > 1) marca(x * 2 + a, z * 2 + b, 0, 128);
        // las cosas grandes que apoyan en el pasto
        for (const m of T.muebles) {
          if (!m.def || (m.y > 0.2 && (!window.AGUA || m.y - AGUA.piso(m.x, m.z) > 0.2)) || TRONCO[m.v[0]] !== undefined) continue;
          const b = m.def.caja,
            s = Math.sin(m.a),
            k = Math.cos(m.a);
          for (let u = b[0] + 0.12; u < b[1]; u += 0.3) for (let w = b[4] + 0.12; w < b[5]; w += 0.3) marca(Math.floor((m.x + u * k + w * s) * 2), Math.floor((m.z - u * s + w * k) * 2), 0, 128);
          // y el claro pisoteado de alrededor, de borde desparejo
          const r = m.def.pelado || 0;
          for (let u = -Math.ceil(r * 2.4); u <= r * 2.4; u++)
            for (let w = -Math.ceil(r * 2.4); w <= r * 2.4; w++) {
              const a = Math.atan2(w, u);
              if (Math.hypot(u, w) < r * 2 * (0.94 + 0.1 * Math.sin(a * 3 + m.x) + 0.07 * Math.sin(a * 7 + m.z))) marca(Math.floor(m.x * 2) + u, Math.floor(m.z * 2) + w, 0, 128);
            }
        }
      }
      if (S) for (const e of S.escaleras) for (const [x, z] of celdasDe(e)) celda4(x, z, 0, 255);
    }
  // el borde de las parcelas va con el pasto cortado, así se ve la línea
  if (modo()[0] || ED.herr === 'parcela')
    for (const [, [x0, z0, x1, z1]] of parcelas()) {
      if (x0 * 2 > X0 + 33 || x1 * 2 < X0 - 2 || z0 * 2 > Z0 + 33 || z1 * 2 < Z0 - 2) continue;
      for (let x = x0 * 2 - 1; x <= x1 * 2; x++) for (const z of [z0, z1]) for (const s of [-1, 0]) marca(x, z * 2 + s, 0, 128);
      for (let z = z0 * 2 - 1; z <= z1 * 2; z++) for (const x of [x0, x1]) for (const s of [-1, 0]) marca(x * 2 + s, z, 0, 128);
    }
  // la tierra que aró otro mod: CONSTRUIR.sinPasto(x, z, lado) -> [[x, z], ...] de un metro, y medio metro más alrededor
  if (window.CONSTRUIR?.sinPasto) for (const [x, z] of window.CONSTRUIR.sinPasto(bx * TR - 1, bz * TR - 1, TR + 2)) for (let i = 0; i < 16; i++) marca(x * 2 - 1 + (i & 3), z * 2 - 1 + (i >> 2), 0, 128);
  if (!bajo && !enGiro(bx * TR) && (GIRADAS.size || girosViejos) && taparG(X0, Z0, D)) algo = true;
  if (!algo && !C.conTapa) return;
  C.conTapa = algo;
  gl.activeTexture(gl.TEXTURE0 + U_TAPA);
  for (let i = 0; i < D.length; i++) D[i] /= 255;
  gl.texSubImage2D(gl.TEXTURE_2D, 0, (bx & 7) * 32, (bz & 7) * 32, 32, 32, gl.RGBA, gl.FLOAT, D);
}
// cuánta luz deja pasar cerrada: nada si es maciza, casi toda si es de vidrio, toda si no tiene hoja
const PASO_LUZ = new WeakMap();
const deja = def => {
  let v = PASO_LUZ.get(def);
  if (v !== undefined) return v;
  let vidrio = false;
  const B = (a, b, c, d, e, f, color) => (vidrio ||= color === 'vidrio');
  if (def.dibujar) def.dibujar(B);
  for (const h of def.hojas) h.dibujar(B);
  v = vidrio ? 0.85 : def.hojas.length ? 0 : 1;
  PASO_LUZ.set(def, v);
  return v;
};
const pasaLuz = o => {
  const c = deja(o.def);
  return o.def.hojas.length ? c + (1 - c) * o.abre * o.abre * (3 - 2 * o.abre) : c;
};
const huecoDe = o => {
  const h = o.def.hueco,
    L = o.def.ancho;
  return o.v[2] & 2 ? [L - h[1], L - h[0], h[2], h[3]] : h;
};
const borroso = (v, a, b, s) => clamp((v - a) / s + 0.5, 0, 1) * clamp((b - v) / s + 0.5, 0, 1);
// lo que ilumina algo en el piso, repartido por casilla: "bx|bz" -> [puntos, valores]
function repartir(G, V) {
  const M = new Map();
  for (let i = 0, j = 0; i < G.length; i += 2, j += 3) {
    const k = (G[i] >> 6) + '|' + (G[i + 1] >> 6),
      q = M.get(k) || M.set(k, [[], []]).get(k);
    q[0].push((G[i + 1] & 63) * 64 + (G[i] & 63));
    q[1].push(V[j], V[j + 1], V[j + 2]);
  }
  for (const q of M.values()) {
    q[0] = Uint16Array.from(q[0]);
    q[1] = Float32Array.from(q[1]);
  }
  return M;
}
// una lámpara al aire libre: un círculo de luz en el piso, con la sombra de las paredes y los pisos que se le cruzan
function calcularFarol(l) {
  const G = [],
    V = [];
  for (let gx = Math.floor((l.x - l.r) * 4); gx <= (l.x + l.r) * 4; gx++)
    for (let gz = Math.floor((l.z - l.r) * 4); gz <= (l.z + l.r) * 4; gz++) {
      const x = (gx + 0.5) / 4,
        z = (gz + 0.5) / 4,
        d = Math.hypot(x - l.x, l.y, z - l.z);
      if (l.y <= 0) {
        // la que está adentro de una pileta: el agua brilla desde abajo, y apenas asoma al borde
        const D = Math.hypot(d, 0.25);
        if (D >= l.r || NIV[0].cuarto.has(claveC(gx >> 2, gz >> 2))) continue;
        const en = NIV[0].pil.has(claveC(gx >> 2, gz >> 2)),
          orilla = en ? 1 : [-2, 2].some(i => NIV[0].pil.has(claveC((gx + i) >> 2, gz >> 2)) || NIV[0].pil.has(claveC(gx >> 2, (gz + i) >> 2))) ? 0.3 : 0;
        if (!orilla || (en && !libre(l, x, P_AGUA - 0.05, z))) continue;
        const a = 1 - D / l.r,
          c = l.f * a * a * orilla * 0.7;
        G.push(gx, gz);
        V.push(l.col[0] * c, l.col[1] * c, l.col[2] * c);
        continue;
      }
      if (d >= l.r || NIV[0].cuarto.has(claveC(gx >> 2, gz >> 2)) || !libre(l, x, 0.02, z)) continue;
      const a = 1 - d / l.r,
        c = l.f * a * a * (0.25 + (0.75 * l.y) / d);
      G.push(gx, gz);
      V.push(l.col[0] * c, l.col[1] * c, l.col[2] * c);
    }
  return repartir(G, V);
}
// lo que sale por una abertura, si da afuera desde un cuarto con luz
function fuenteDe(o) {
  if (o.fu !== undefined) return o.fu;
  o.fu = null;
  const lados = ladosDe(o),
    s = lados[0] ? 0 : 1, // de qué cara viene la luz. Sale para el otro lado
    q = CUARTOS.get(lados[s]);
  if (!q || lados[1 - s]) return null;
  const l = propiasDe(q);
  if (!l.length) return null;
  const hueco = huecoDe(o),
    [a, b, y0, y1] = hueco,
    u = (a + b) / 2,
    dir = s ? 1 : -1,
    c = luzEn(o.n, q.id, o.d ? o.x - dir * 0.1 : o.x + u, o.n * H + (y0 + y1) / 2, o.d ? o.z + u : o.z - dir * 0.1, o.d ? -dir : 0, 0, o.d ? 0 : -dir, [0, 0, 0], l);
  if (Math.max(...c) < 0.02) return null;
  return (o.fu = { M: calcularAfuera({ o, q: dir, l, c, hueco }), va: pasaLuz(o) });
}
// los puntos del piso a los que llega, y cuánto a cada uno
function calcularAfuera(h) {
  const { o, q, l, c, hueco } = h,
    [a, b, y0, y1] = hueco,
    base = o.n * H,
    G = [],
    V = [],
    area = (b - a) * (y1 - y0),
    ym = base + (y0 + y1) / 2,
    um = (a + b) / 2,
    // cada lámpara, vista desde la abertura: a cuánto está de la pared, corrida a lo largo y a qué altura
    L = l
      .map(m => [Math.max(0.15, (o.d ? o.x - m.x : o.z - m.z) * q), o.d ? m.z - o.z : m.x - o.x, m.y, m])
      .sort((m, n) => m[0] + Math.abs(m[1] - um) - n[0] - Math.abs(n[1] - um))
      .slice(0, 4),
    largo = 10;
  for (let i = 0; i < largo * 4; i++) {
    const w = (i + 0.5) / 4;
    for (let k = Math.floor((a - 6) * 4); k < (b + 6) * 4; k++) {
      const u = (k + 0.5) / 4,
        gx = o.d ? o.x * 4 + (q > 0 ? i : -i - 1) : o.x * 4 + k,
        gz = o.d ? o.z * 4 + k : o.z * 4 + (q > 0 ? i : -i - 1);
      // adentro de otro cuarto no
      if (NIV[0].cuarto.has(claveC(gx >> 2, gz >> 2))) continue;
      // el resplandor del cuarto: la abertura entera alumbra parejo
      const du = u - um,
        d2 = du * du + w * w + ym * ym,
        R = (2.6 * area * w * ym) / (d2 * (Math.PI * d2 + area));
      let r = c[0] * R,
        g = c[1] * R,
        e = c[2] * R;
      // y la luz directa de cada lámpara, recortada por el hueco
      for (const [D, lu, ly, m] of L) {
        const t = D / (D + w),
          s = 0.1 + 0.07 * w,
          f = borroso(lu + (u - lu) * t, a, b, s) * borroso(ly * (1 - t) - base, y0, y1, s);
        if (f < 0.01) continue;
        const dd = (D + w) ** 2 + (u - lu) ** 2 + ly * ly,
          F = (f * m.f * 3 * Math.sqrt(ly / Math.sqrt(dd))) / (1 + dd * 0.13);
        r += m.col[0] * F;
        g += m.col[1] * F;
        e += m.col[2] * F;
      }
      const fin = 1 - clamp((w - largo + 3) / 3, 0, 1);
      if (Math.max(r, g, e) * fin < 0.006) continue;
      G.push(gx, gz);
      V.push(r * fin, g * fin, e * fin);
    }
  }
  return repartir(G, V);
}
// cambió algo que tapa o da luz: lo que caía en el piso ahí cerca hay que calcularlo de nuevo
function olvidarAfuera(n, x0, z0, x1, z1) {
  if (n < 0) return;
  for (let cx = tc(x0 - TR); cx <= tc(x1 + TR); cx++)
    for (let cz = tc(z0 - TR); cz <= tc(z1 + TR); cz++) {
      AIRE.delete(cx + '|' + cz);
      for (let i = 0; i <= TOPN; i++) {
        const T = trozo(i, cx, cz);
        if (!T) continue;
        for (const o of T.aberturas) o.fu = o.sale = undefined;
      }
    }
  ventanaVieja(x0 - TR, z0 - TR, x1 + TR, z1 + TR, false, true);
}
function hacerAfuera(C) {
  const { bx, bz } = C,
    k = bx + '|' + bz;
  let algo = false;
  const suma = (M, cuanto) => {
    const q = M.get(k);
    if (!q || cuanto <= 0) return;
    if (!algo) AF_C.fill(0);
    algo = true;
    const [P, V] = q;
    for (let i = 0, j = 0; i < P.length; i++, j += 3) {
      const p = P[i] * 3;
      AF_C[p] += V[j] * cuanto;
      AF_C[p + 1] += V[j + 1] * cuanto;
      AF_C[p + 2] += V[j + 2] * cuanto;
    }
  };
  if (COLUMNAS.size)
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        if (!COLUMNAS.has(bx + i + '|' + (bz + j))) continue;
        for (let n = 0; n <= TOPN; n++) {
          const T = trozo(n, bx + i, bz + j);
          if (!T) continue;
          for (const o of T.aberturas) {
            const f = fuenteDe(o);
            if (f) suma(f.M, (f.va = pasaLuz(o)));
          }
        }
      }
  for (const l of SUEL.get(k) || []) if (l.y > -4) suma((l.fu ||= calcularFarol(l)), 1);
  // una pileta adentro de un cuarto: al agua le llegan las lámparas de ahí
  if (NIV[0].pil.size)
    for (const [x, z] of trozo(0, bx, bz)?.piletas.values() || []) {
      const h = habitacion(0, x, z);
      if (!h || !lucesDe(h).length) continue;
      if (!algo) AF_C.fill(0);
      algo = true;
      for (let i = 0; i < 16; i++) {
        const u = (i & 3) + (x - bx * TR) * 4,
          w = (i >> 2) + (z - bz * TR) * 4,
          s = luzEn(0, h, x + ((i & 3) + 0.5) / 4, P_AGUA, z + ((i >> 2) + 0.5) / 4, 0, 1, 0, _l3),
          p = (w * 64 + u) * 3;
        for (let e = 0; e < 3; e++) AF_C[p + e] += s[e];
      }
    }
  if (!algo) {
    if (!C.conLuz) return;
    AF8.fill(0);
  } else
    // en raíz, para que lo tenue no se vea a escalones
    for (let p = 0, q = 0; q < AF_C.length; p += 4, q += 3) for (let e = 0; e < 3; e++) AF8[p + e] = Math.min(255, Math.sqrt(AF_C[q + e] * 0.5) * 255);
  C.conLuz = algo;
  gl.activeTexture(gl.TEXTURE0 + U_AFUERA);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, (bx & 7) * 64, (bz & 7) * 64, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, AF8);
}
// una puerta que se mueve cambia solo lo suyo
function moverAfuera(o) {
  if (!o.fu) return;
  const v = pasaLuz(o);
  if (v === o.fu.va || (Math.abs(v - o.fu.va) < 0.04 && v !== 0 && v !== 1)) return;
  for (const k of o.fu.M.keys()) {
    const [bx, bz] = k.split('|').map(Number),
      c = casilla(bx, bz);
    if (c.bx === bx && c.bz === bz) c.luz = true;
  }
}

// ---------- la sombra de la casa ----------
let SOMF = null;
const RADIO_S = 36;
function lienzoSombra() {
  const l = liviano() ? 1024 : 2048;
  if (SOMF && SOMF.l === l) return;
  if (SOMF) {
    gl.deleteTexture(SOMF.t);
    gl.deleteFramebuffer(SOMF.f);
  }
  const t = tex(U_SOM, gl.DEPTH_COMPONENT24, l, l, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.LINEAR),
    f = gl.createFramebuffer();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  SOMF = { t, f, l };
  sombraVieja = true;
}
// Las cosas sueltas (MOTOR.cosa) que tienen proyecta: true también hacen sombra de sol: un barco, una camioneta, una carpa.
// Si alguna se movió, el dibujo de la sombra se rehace; quietas no cuestan nada
const P_SOMBRA_C = () =>
  (P_SOMBRA_C.p ||= prog(
    `#version 300 es
precision highp float;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec3 uA,uB,uC,uO;
void main(){gl_Position=uVP*vec4(uA*aP.x+uB*aP.y+uC*aP.z+uO,1.);}`,
    `#version 300 es
precision highp float;void main(){}`,
    'construir sombra de cosas',
  ));
let CERCA_C = [],
  firmaC = '',
  turnoC = 0;
function mirarCosas() {
  const [cx, cz] = centro();
  CERCA_C = COSAS.filter(c => c.proyecta && c.visible && Math.abs(c.x - cx) < RADIO_S + 6 && Math.abs(c.z - cz) < RADIO_S + 6);
  // en liviano, un cuadro sí y uno no
  if (liviano() && (turnoC ^= 1)) return;
  let f = '';
  // proyecta: 2 es algo que se hamaca sin irse (un barco amarrado): no vale la pena rehacerla por eso
  for (const c of CERCA_C) f += (c.proyecta === 2 ? [c.x * 12, c.z * 12, c.giro * 40] : [c.x * 25, c.y * 25, c.z * 25, c.giro * 60, c.cabeceo * 60, c.vuelco * 60]).map(Math.round) + ';';
  if (f !== firmaC) sombraVieja = true;
  firmaC = f;
}
function sombraDeCosas(M) {
  if (!CERCA_C.length) return;
  const { p, u } = P_SOMBRA_C(),
    ga = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, M);
  for (const c of CERCA_C) {
    const q = qmul(qmul(ga(c.giro), [Math.sin(c.cabeceo / 2), 0, 0, Math.cos(c.cabeceo / 2)]), [0, 0, Math.sin(c.vuelco / 2), Math.cos(c.vuelco / 2)]),
      e = c.escala;
    gl.uniform3f(u.uA, ...qrot(q, e, 0, 0));
    gl.uniform3f(u.uB, ...qrot(q, 0, e, 0));
    gl.uniform3f(u.uC, ...qrot(q, 0, 0, e));
    gl.uniform3f(u.uO, c.x - ORIGEN[0], c.y, c.z - ORIGEN[1]);
    gl.bindVertexArray(c.malla.v);
    gl.drawArrays(gl.TRIANGLES, 0, c.malla.n);
  }
  gl.bindVertexArray(null);
}
const SOL_S = [0, 0, 0],
  CS = [1e9, 1e9];
function hacerSombra() {
  const L = norm([SUNK[0], 1, SUNK[2]]),
    [cx, cz] = centro();
  const movio = Math.hypot(cx - CS[0], cz - CS[1]) > 9,
    giro = Math.abs(L[0] - SOL_S[0]) + Math.abs(L[2] - SOL_S[2]) > 0.004;
  if (!sombraVieja && !movio && !giro) return false;
  sombraVieja = false;
  [SOL_S[0], SOL_S[1], SOL_S[2]] = L;
  CS[0] = Math.round(cx);
  CS[1] = Math.round(cz);
  lienzoSombra();
  const X = norm([L[2], 0, -L[0]]),
    Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]],
    C = [CS[0] - ORIGEN[0], 3, CS[1] - ORIGEN[1]],
    M = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    M[i * 4] = X[i] / RADIO_S;
    M[i * 4 + 1] = Y[i] / RADIO_S;
    M[i * 4 + 2] = -L[i] / 60;
  }
  M[12] = -dot(X, C) / RADIO_S;
  M[13] = -dot(Y, C) / RADIO_S;
  M[14] = dot(L, C) / 60;
  M[15] = 1;
  CO.M = M;
  gl.bindFramebuffer(gl.FRAMEBUFFER, SOMF.f);
  gl.viewport(0, 0, SOMF.l, SOMF.l);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P_SOMBRA.p);
  const u = P_SOMBRA.u;
  gl.uniformMatrix4fv(u.uVP, false, M);
  gl.uniform3f(u.uOf, 0, 0, 0);
  listarSombra(M);
  dibujarTrozos(null, false);
  dibujarCopias(null, false);
  sombraGiradas(M);
  sombraDeCosas(M);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return true;
}
// ---------- qué se dibuja: solo lo que entra en la pantalla, de lo más cercano a lo más lejano ----------
// Lo de adelante tapa a lo de atrás antes de pintarlo, así cada punto de la pantalla se calcula una sola vez
const VER_MUEBLES = 90,
  LEJOS_T = 110; // más allá no se distingue lo de adentro
let VISTOS = [], // [trozo, distancia]
  COPIAS = [], // modelos con algo para dibujar
  BYTES = new Uint32Array(7 * 2048);
const PLANOS = new Float32Array(24);
function planosDe(m) {
  for (let i = 0; i < 6; i++) {
    const f = i >> 1,
      s = i & 1 ? -1 : 1;
    for (let k = 0; k < 4; k++) PLANOS[i * 4 + k] = m[k * 4 + 3] + s * m[k * 4 + f];
  }
}
const entra_ = (x0, y0, z0, x1, y1, z1) => {
  for (let i = 0; i < 24; i += 4) {
    const a = PLANOS[i],
      b = PLANOS[i + 1],
      c = PLANOS[i + 2];
    if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + PLANOS[i + 3] < 0) return false;
  }
  return true;
};
// ex, ey, ez: el ojo en el lugar de la casa. nivel bajo tierra: solo lo que está cerca de quien mira
function listar(VP, ox, oz, ex, ey, ez) {
  planosDe(VP);
  VISTOS.length = 0;
  const abajo = ey < -0.35 && !alAire(ex - ox + ORIGEN[0], ey, ez - oz + ORIGEN[1]),
    nOjo = Math.floor(ey / H);
  for (const T of TROZOS.values()) {
    const { n } = T;
    if (T.sucioM && T.muebles.size + T.datos.length) T.b = null;
    if (ED.on && (n > ED.nivel + 1 || (ED.nivel >= 0 && n < -1))) continue;
    // la caja del trozo entero: lo armado y los muebles
    const x0 = T.cx * TR - ORIGEN[0] + ox,
      z0 = T.cz * TR - ORIGEN[1] + oz,
      c = T.malla ? T.malla.caja : null,
      a0 = Math.min(x0 - 1, c ? c[0] + ox : 1e9),
      b0 = Math.min(n * H - 0.3, c ? c[1] : 1e9),
      c0 = Math.min(z0 - 1, c ? c[2] + oz : 1e9),
      a1 = Math.max(x0 + TR + 1, c ? c[3] + ox : -1e9),
      b1 = Math.max(n * H + 5, c ? c[4] : -1e9),
      c1 = Math.max(z0 + TR + 1, c ? c[5] + oz : -1e9),
      dx = Math.max(a0 - ex, 0, ex - a1),
      dz = Math.max(c0 - ez, 0, ez - c1),
      d = Math.hypot(dx, Math.max(b0 - ey, 0, ey - b1), dz);
    if (!ED.on) {
      // el suelo tapa lo que está del otro lado, salvo por el hueco de una escalera
      if (!abajo && n < 0 && !T.mar && (d > 26 || n < -2)) continue;
      if (abajo && (n > nOjo + 2 || n < nOjo - 2 || (n >= 0 && d > 26))) continue;
    } else if (ED.nivel < 0 && n < ED.nivel - 1) continue;
    // en la luna, lo que está lejos se ve más abajo
    if (!entra_(a0, b0 - (window.CONSTRUIR?.hunde?.(Math.hypot(dx, dz) + 26) || 0), c0, a1, b1, c1)) continue;
    VISTOS.push([T, d]);
  }
  VISTOS.sort((a, b) => a[1] - b[1]);
  juntarCopias(ex - ox + ORIGEN[0], ey, ez - oz + ORIGEN[1], VER_MUEBLES, 0.0032);
}
function listarSombra(M) {
  planosDe(M);
  VISTOS.length = 0;
  for (const T of TROZOS.values()) {
    if (T.n < -1 && !T.mar) continue;
    const x0 = T.cx * TR - ORIGEN[0],
      z0 = T.cz * TR - ORIGEN[1],
      c = T.malla ? T.malla.caja : [x0, 0, z0, x0, 0, z0];
    if (entra_(Math.min(x0, c[0]) - 1, Math.min(T.n * H, c[1]), Math.min(z0, c[2]) - 1, Math.max(x0 + TR, c[3]) + 1, Math.max(T.n * H + 5, c[4]), Math.max(z0 + TR, c[5]) + 1)) VISTOS.push([T, 0]);
  }
  juntarCopias(CS[0], 0, CS[1], RADIO_S * 1.6, 0);
}
// las copias de muebles y puertas de lo que se ve, todas en un solo envío
function juntarCopias(x, y, z, lejos, chico) {
  for (const m of COPIAS) m.lista[0].length = m.lista[1].length = 0;
  COPIAS.length = 0;
  let total = 0;
  const ahora = performance.now();
  for (const [T, d] of VISTOS) {
    if (d > lejos || (ED.on && T.n > ED.nivel)) continue;
    if (T.sucioM && (T.muebles.size || T.datos.length)) armarMuebles(T);
    if (T.sucioH) armarHojas(T);
    const g = ED.on && T.n === ED.nivel ? 1 : 0;
    for (const L of [T.datos, T.hojas])
      for (let i = 0; i < L.length; i++) {
        const q = L[i];
        if (q.k && q.k === ED.oculto) continue;
        const a = q.x - x,
          b = q.y - y,
          c = q.z - z,
          e = Math.sqrt(a * a + b * b + c * c);
        if (e > lejos || q.r < e * chico) continue;
        const m = q.m;
        if (!m.lista[0].length && !m.lista[1].length) {
          COPIAS.push(m);
          m.visto = ahora;
        }
        m.lista[g].push(q.u);
        total++;
      }
  }
  if (!total) return;
  if (total * 7 > BYTES.length) BYTES = new Uint32Array(total * 14);
  let i = 0;
  for (const m of COPIAS) {
    m.desde = i;
    for (const L of m.lista) for (const u of L) BYTES.set(u, i++ * 7);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, INST);
  gl.bufferData(gl.ARRAY_BUFFER, BYTES.subarray(0, total * 7), gl.STREAM_DRAW);
}
function dibujarTrozos(u, vidrio) {
  gl.vertexAttrib4f(7, 0, 0, 0, 0);
  gl.vertexAttrib4f(8, 1, 1, 1, 1);
  gl.vertexAttrib4f(9, 0, 0, 0, 0);
  let puesto = null;
  for (const [T, d] of VISTOS) {
    const m = T.malla;
    if (!m) continue;
    const { n } = T;
    if (vidrio ? m.total === m.macizos : !m.macizos) continue;
    if (u) {
      if (n !== puesto) gl.uniform1f(u.uBase, (puesto = n) * H);
      if (ED.on) gl.uniform1f(u.uCorte, n === ED.nivel ? corteDe() : 0);
    }
    if (!ED.on) {
      gl.bindVertexArray(m.v);
      if (vidrio) gl.drawArrays(gl.TRIANGLES, m.macizos, m.total - m.macizos);
      else gl.drawArrays(gl.TRIANGLES, 0, d > LEJOS_T ? m.lejos : m.macizos);
      continue;
    }
    if (vidrio) {
      if (!seVe(n, 'muro')) continue;
      gl.bindVertexArray(m.v);
      gl.drawArrays(gl.TRIANGLES, m.macizos, m.total - m.macizos);
      continue;
    }
    // construyendo, cada parte se ve o no; las que siguen van juntas
    let a = -1,
      b = -1;
    gl.bindVertexArray(m.v);
    for (const c of ORDEN_M) {
      if (c === 'vidrio') break;
      const [x, k] = m.R[c];
      if (!k || !seVe(n, CUAL_M[c])) continue;
      if (x === b) b = x + k;
      else {
        if (b > a) gl.drawArrays(gl.TRIANGLES, a, b - a);
        a = x;
        b = x + k;
      }
    }
    if (b > a) gl.drawArrays(gl.TRIANGLES, a, b - a);
  }
}
function dibujarCopias(u, vidrio) {
  if (u) gl.uniform1f(u.uBase, ED.on ? ED.nivel * H : 0);
  for (const m of COPIAS) {
    const n = vidrio ? m.vidrios : m.macizos;
    if (!n) continue;
    gl.bindVertexArray(m.v);
    let desde = m.desde;
    for (let g = 0; g < 2; g++) {
      const k = m.lista[g].length;
      if (!k) continue;
      if (u && ED.on) gl.uniform1f(u.uCorte, g ? corteDe() : 0);
      correrInst(desde);
      gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, vidrio ? m.macizos * 2 : 0, k);
      desde += k;
    }
  }
}
// WebGL no deja empezar las copias por el medio: se corre el puntero
function correrInst(desde) {
  gl.bindBuffer(gl.ARRAY_BUFFER, INST);
  gl.vertexAttribPointer(7, 4, gl.FLOAT, false, PASO_I, desde * PASO_I);
  gl.vertexAttribPointer(8, 4, gl.UNSIGNED_BYTE, true, PASO_I, desde * PASO_I + 16);
  gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, PASO_I, desde * PASO_I + 20);
  gl.vertexAttribPointer(9, 4, gl.UNSIGNED_BYTE, true, PASO_I, desde * PASO_I + 24);
}

// ---------- al día, antes de dibujar ----------
MOTOR.cuando(
  'sombras',
  () => {
    if (sucio || (ultimo.cat !== catalogoV && (HAY || ED.on))) reindexar();
    if (!HAY && !ED.on) {
      if (SUCIOS.size) ponerAlDia(4);
      CO.C[3] = 0;
      return;
    }
    engancharShaders();
    const noche = NIGHT > (deNoche ? 0.25 : 0.4);
    if (noche !== deNoche) {
      deNoche = noche;
      cambioNoche();
    }
    ponerAlDia(CO.recien-- > 0 ? 14 : 4);
    if (lindesViejas) armarLindes();
    const vista = ED.on ? [ED.nivel, corteDe(), pintaDe() === 'cielo', ED.herr === 'techo', ED.herr === 'piso', ED.herr === 'parcela', ED.herr === 'dibujo' || ED.herr === 'mueble'].join() : '';
    if (vista !== ultimo.vista) {
      ultimo.vista = vista;
      lindesViejas = true;
      cambioVista();
    }
    mirarVentana();
    ventanasGiradas();
    mirarCosas();
    if (hacerSombra()) lienzos();
    // del lugar de la casa al del jugador
    const ox = ORIGEN[0] - JUG[0].WR.x,
      oz = ORIGEN[1] - JUG[0].WR.z,
      M = CO.M;
    CO.L.set(M);
    for (let i = 0; i < 3; i++) CO.L[12 + i] = M[12 + i] - M[i] * ox - M[8 + i] * oz;
    CO.C[0] = ultimo.x - JUG[0].WR.x;
    CO.C[1] = ultimo.z - JUG[0].WR.z;
    CO.C[2] = hayAfuera ? 1 : 0;
    // sin nada cerca, los demás dibujos del juego no gastan nada en esto
    CO.C[3] = hayTapa || CERCA_C.length ? 1 : 0;
  },
  40,
);
// va apenas más atrás, para que al pintar no compita consigo mismo. of: dónde está la casa. x, z: el ojo en la grilla. Solo desde adentro de un cuarto, que es donde se amontona una cosa atrás de otra
function pasarFondo(VP, of, v, x, z) {
  if (!habitacion(Math.floor(v.eye[1] / H), Math.floor(x), Math.floor(z))) return;
  if (ED.on || (impN && CO.obra)) return; // con paredes cortadas, o algo a medio salir, hay partes que no se ven
  const { p, u } = P_FONDO;
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, VP);
  gl.uniform3f(u.uOf, ...of);
  if (u.uEye) gl.uniform3fv(u.uEye, v.eye);
  if (u.uCorte) gl.uniform1f(u.uCorte, 0);
  gl.colorMask(false, false, false, false);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1, 2);
  dibujarTrozos(null, false);
  dibujarCopias(null, false);
  gl.polygonOffset(0, 0);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.colorMask(true, true, true, true);
}
const cargarCasa = (u, v) => {
  cargarLuz(u, v);
  gl.uniform1i(u.uTx, U_TX);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.uniform3f(u.uOf, ORIGEN[0] - WR.x, 0, ORIGEN[1] - WR.z);
  gl.uniform3f(u.uCam, -v.F[0], -v.F[2], 0);
  gl.uniform4f(u.uFan, 0, 0, 0, 0);
  gl.uniform4f(u.uGi, 0, 0, 0, 0);
  gl.uniform4fv(u.uMa || u['uMa[0]'], MATERIAL);
  gl.uniform3fv(u.uCie, TOP);
  gl.uniform1f(u.uHondo, ED.on ? 0 : 1);
  cargarImp(u);
  if (u.uNz) gl.uniform1i(u.uNz, 2);
};
MOTOR.pase('construccion', 203, v => {
  if (!CO.listo || (!HAY && !LINDES.n)) return;
  const ox = ORIGEN[0] - WR.x,
    oz = ORIGEN[1] - WR.z;
  listar(v.VP, ox, oz, ...v.eye);
  if (!VISTOS.length && !LINDES.n) return;
  // jugando, lo que imprime un amigo se ve salir solo si ya se entró a construir: si no, habría que armar otro shader y se traba
  if (ED.on) CO.obra = true;
  pasarFondo(v.VP, [ox, 0, oz], v, v.eye[0] + WR.x, v.eye[2] + WR.z);
  const { p, u } = ED.on || (impN && CO.obra) ? P_CASA() : P_CASA_J();
  gl.useProgram(p);
  cargarCasa(u, v);
  if (u.uCorte) gl.uniform1f(u.uCorte, 0);
  dibujarTrozos(u, false);
  if (LINDES.n) {
    gl.uniform1f(u.uCorte, 0);
    gl.bindVertexArray(LINDES.v);
    gl.drawArrays(gl.TRIANGLES, 0, LINDES.n);
  }
  dibujarCopias(u, false);
  gl.bindVertexArray(null);
});
// la sombra que hace cada mueble donde toca el piso: sin esto parece que flotan
const P_PIE = prog(
  `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 iP;layout(location=2) in vec4 iB;uniform mat4 uVP;uniform vec3 uOf;out vec2 vQ;flat out vec2 vH;out float vF;
void main(){vH=vec2(iB.x,iB.y);vQ=aP*(vH+.3);float c=cos(iP.w),s=sin(iP.w);vec2 q=vQ+iB.zw;vec3 p=vec3(c*q.x+s*q.y,0.,c*q.y-s*q.x)+iP.xyz+uOf;gl_Position=uVP*vec4(p,1.);vF=gl_Position.w;}`,
  `#version 300 es
precision highp float;in vec2 vQ;flat in vec2 vH;in float vF;out vec4 o;void main(){vec2 q=abs(vQ)-vH+.1;float d=length(max(q,0.))+min(max(q.x,q.y),0.);o=vec4(0.,0.,0.,.38*smoothstep(.34,-.06,d)*smoothstep(45.,25.,vF));if(o.a<.01)discard;}`,
  'construir pie',
);
const PIE = (() => {
  const v = gl.createVertexArray(),
    q = gl.createBuffer(),
    b = gl.createBuffer();
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  for (const i of [1, 2]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return { v, b, n: 0 };
})();
let piesDe = '';
function juntarPies() {
  const l = [];
  let clave = '',
    n = 0;
  for (const [T, d] of VISTOS) {
    if (d > 45 || !T.pies || !T.pies.length || (ED.on && T.n > ED.nivel)) continue;
    l.push(T.pies);
    n += T.pies.length;
    clave += T.k + ',';
  }
  PIE.n = n / 8;
  if (!piesViejos && clave === piesDe) return;
  piesViejos = false;
  piesDe = clave;
  const U = new Float32Array(n);
  n = 0;
  for (const q of l) {
    U.set(q, n);
    n += q.length;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, PIE.b);
  gl.bufferData(gl.ARRAY_BUFFER, U, gl.DYNAMIC_DRAW);
}
MOTOR.pase('construccion pies', 203.1, v => CO.listo && HAY && pasarPies(v.VP, [ORIGEN[0] - WR.x, ORIGEN[1] - WR.z]));
function pasarPies(VP, of) {
  juntarPies();
  if (!PIE.n) return;
  const { p, u } = P_PIE;
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, VP);
  gl.uniform3f(u.uOf, of[0], 0, of[1]);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(PIE.v);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, PIE.n);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}
MOTOR.pase('construccion vidrios', 309.5, v => {
  if (!CO.listo || !HAY || !VISTOS.length) return;
  const { p, u } = P_VIDRIO();
  gl.useProgram(p);
  cargarCasa(u, v);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  if (u.uCorte) gl.uniform1f(u.uCorte, 0);
  dibujarTrozos(u, true);
  dibujarCopias(u, true);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
});

// ---------- la luz de las lámparas también les da a los personajes ----------
const luzDe = j => {
  if (!HAY || !CO.C[3]) return [0, 0, 0];
  const y = j.P.y + j.P.g,
    [x, z] = enCasaG(j.P.x + j.WR.x, j.P.z + j.WR.z, y),
    n = Math.round(y / H),
    h = habitacion(n, Math.floor(x), Math.floor(z));
  // afuera y abajo, la mitad ya le llega por el mapa del piso
  return luzEn(n, h, x, y + 1.1, z, 0, 0.4, 0, [0, 0, 0]).map(q => (h || n > 0 ? q : q * 0.5));
};
MOTOR.reemplazar('verPJ', antes => (v, j) => {
  if (CO.listo) CO.luzPJ = luzDe(j);
  try {
    antes(v, j);
  } finally {
    CO.luzPJ = [0, 0, 0];
  }
});
MOTOR.pase('', 204.5, v => CO.listo && (CO.luzPJ = luzDe(JUG[v.vi] || JUG[0])));
MOTOR.pase('', 209, () => (CO.luzPJ = [0, 0, 0]));
