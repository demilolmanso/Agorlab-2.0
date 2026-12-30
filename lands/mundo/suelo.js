// SUELO: la tierra y el verde de abajo, hasta el horizonte. También tiene la sombra que el pasto alto tira en la banquina.
MOTOR.pieza('suelo', ['graficos', 'hora']);

// alto del pasto en el borde y su sombra: grassSh(punto). Pide GLSL.ruido y GLSL.nubes
GLSL.bordePasto = `float gH(vec2 q,float ax){float e=smoothstep(7.1,9.4,ax+(vn(q*.75)-.5)*1.1);return (.10*smoothstep(7.15,7.9,ax+(vn(q*1.5)-.5)*.8)+.44*e)*(.65+.7*vn(q*2.75));}
float grassSh(vec3 w){float s=0.,K=length(vec3(uSunK.x,1.,uSunK.z));if(abs(w.x)+abs(uSunK.x)*.6<6.7)return 1.;
 for(int i=0;i<7;i++){float y=(float(i)+.5)*.085;vec2 p=w.xz+uSunK.xz*y;s+=smoothstep(-.02,.10,gH(mod(p,4096.),abs(p.x))-y)*.085;}return exp(-s*min(K,5.)*3.2);}
`;
// liviano: tres muestras en vez de siete, y un solo ruido para todas
GLSL.bordePastoLiv = `float grassSh(highp vec3 w){highp float a=abs(w.x);if(a+abs(uSunK.x)*.6<6.7||a>11.)return 1.;highp vec2 q=mod(w.xz+uSunK.xz*.25,4096.);float n=(vn(q*.75)-.5)*1.1,k=.65+.7*vn(q*2.75),s=0.;
 for(int i=0;i<3;i++){float y=.1+float(i)*.2;highp float ax=abs(w.x+uSunK.x*y)+n;s+=smoothstep(-.02,.10,(.10*smoothstep(7.15,7.9,ax)+.44*smoothstep(7.1,9.4,ax))*k-y)*.2;}
 return exp(-s*min(length(vec3(uSunK.x,1.,uSunK.z)),5.)*3.2);}
`;
// visto desde lo alto, todo se pierde en la bruma antes de donde se termina el suelo (1200 m). Desde el piso no cambia nada
GLSL.lejos = `if(uEye.y>8.)c=mix(c,hz(vW-uEye),smoothstep(480.,1130.,length(vW.xz-uEye.xz))*smoothstep(8.,60.,uEye.y));`;
const GROUND_VS = `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec2 uC;out vec3 vW;
void main(){vW=vec3(aP.x*1200.+uC.x,-.02,aP.y*1200.+uC.y);gl_Position=uVP*vec4(vW,1.);}`;
const GROUND_FS = `#version 300 es
precision highp float;precision highp sampler2D;in vec3 vW;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uPa,uT,uLv;out vec4 o;
${GLSL.aire}${GLSL.sombras}${GLSL.nubes}float gh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
${GLSL.ruido}${GLSL.bordePasto}void main(){
 if(abs(vW.x)<6.97&&length(vW-uEye)>25.)discard;
 vec2 bp=mod(vW.xz,4096.);float pat=vn(bp*.046875)*.65+vn(bp*.171875+9.)*.35,dry=smoothstep(.42,.74,pat);
 vec3 green=mix(vec3(.25,.38,.13),vec3(.35,.45,.16),vn(bp*.296875)),gc=mix(green,vec3(.56,.50,.26),dry*.85);
 gc=mix(vec3(dot(gc,vec3(.3,.59,.11))),gc,.80)*vec3(1.03,.97,.96);float dist=length(vW-uEye);
 float grain=gh1(floor(bp*9.))*.5+gh1(floor(bp*3.125))*.5;grain=mix(grain,.5,smoothstep(12.,40.,dist));
 float g=sin(uT*1.3+dot(bp,vec2(.8,.45))*.22)*.5+.5;
 vec3 base=gc*(.92+grain*.16+g*g*.06);
 {float ax=abs(vW.x),n=vn(bp*.75);float dt=1.-smoothstep(7.5,8.5,ax+(n-.5)*1.1);base=mix(base,vec3(.42,.36,.27)*(.80+.35*vn(bp*2.)),dt);if(ax<7.)base=vec3(.29);}
 base*=chAo(vW);vec3 c=base*(uAmb+uSunC*chSh(vW)*mix(.55,1.,smoothstep(0.,.5,uSun.y))*mix(.3,1.,cloudSun(vW))*(abs(vW.x)<9.5&&dist<60.?mix(1.,grassSh(vW),smoothstep(60.,30.,dist)):mix(uPa,.80,smoothstep(12.,34.,dist))))*mix(.9,.95,smoothstep(8.,40.,dist));
 /*FOCO c;base;vW*/float f=clamp((dist-24.)/(220.-24.),0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*.74);${GLSL.lejos}
 o=vec4(floor(clamp(c,0.,1.)*uLv+.5)/uLv,1.);}`;
// liviano: dos franjas, una a cada lado de la ruta, así no hay que descartar píxeles abajo del asfalto
const GROUND_VS_LIV = `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec2 uC;out vec3 vW;
void main(){vW=vec3(abs(aP.x)<.5?sign(aP.x)*6.95:sign(aP.x)*1200.,-.02,aP.y*1200.+uC.y);gl_Position=uVP*vec4(vW,1.);}`;
const GROUND_FS_LIV = `#version 300 es
precision highp float;precision highp sampler2D;in vec3 vW;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uPa,uT;out vec4 o;
${GLSL.aire}${GLSL.sombrasLiv}${GLSL.nubes}${GLSL.ruido}${GLSL.bordePastoLiv}void main(){
 vec2 bp=mod(vW.xz,4096.);float dist=length(vW-uEye),ax=abs(vW.x),n1=vn(bp*.046875);mediump float dry=smoothstep(.42,.74,n1*.65+vn(bp*.171875+9.)*.35);
 mediump vec3 gc=mix(mix(vec3(.25,.38,.13),vec3(.35,.45,.16),n1),vec3(.56,.50,.26),dry*.85);gc=mix(vec3(dot(gc,vec3(.3,.59,.11))),gc,.80)*vec3(1.03,.97,.96);
 mediump float gr=.5,sh=mix(uPa,.80,smoothstep(12.,34.,dist));if(dist<40.)gr=mix(vn(bp*7.3),.5,smoothstep(12.,40.,dist));
 mediump vec3 c=gc*(.95+gr*.16);
 if(ax<9.5){float n=vn(bp*.75);c=mix(c,vec3(.42,.36,.27)*(.80+.35*n),1.-smoothstep(7.5,8.5,ax+(n-.5)*1.1));if(dist<60.)sh=mix(1.,grassSh(vW),smoothstep(60.,30.,dist));}
 mediump float ch=1.;if(dist<30.){c*=chAo(vW);ch=chSh(vW);}
 c*=(uAmb+uSunC*(ch*mix(.55,1.,smoothstep(0.,.5,uSun.y))*mix(.3,1.,cloudSun(vW))*sh))*mix(.9,.95,smoothstep(8.,40.,dist));
 /*FOCO c;gc;vW*/mediump float f=clamp((dist-24.)/196.,0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*.74);${GLSL.lejos}o=vec4(c,1.);}`;
const PF = segunModo(
    () => prog(GROUND_VS, GROUND_FS, 'suelo'),
    () => prog(GROUND_VS_LIV, GROUND_FS_LIV, 'suelo liviano'),
  ),
  GVAO = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2),
  GVAO_LIV = vao([-1, -1, -0.1, -1, -1, 1, -0.1, -1, -0.1, 1, -1, 1, 0.1, -1, 1, -1, 0.1, 1, 1, -1, 1, 1, 0.1, 1], 2);
MOTOR.pase('suelo', 230, v => {
  if (MUNDO.sinRuta || MUNDO.nadaAfuera?.(v)) return;
  const { p, u } = PF();
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform2f(u.uC, v.eye[0], v.eye[2]);
  gl.uniform1i(u.uNz, 2);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.bindVertexArray(liviano() ? GVAO_LIV : GVAO);
  liviano() ? gl.drawArrays(gl.TRIANGLES, 0, 12) : gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
});
