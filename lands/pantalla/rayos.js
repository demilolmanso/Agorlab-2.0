// RAYOS: bruma y rayos de luz entre las nubes. Si se saca, el juego anda igual pero sin aire.
MOTOR.pieza('rayos', ['graficos', 'hora', 'nubes']);

// por modo de gráficos: [cuánta bruma, cuánto se marcan los rayos]
const AIRE = [
  [1, 1],
  [1, 1],
  [1.2, 2],
  [1.2, 2],
];

// avanza por el aire desde el ojo hasta lo que se ve, sumando la luz que llega a cada punto
const VOL_FS = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uD,uCS;uniform vec4 uCM;uniform vec3 uR,uU,uF,uEye,uSun,uSunK;uniform vec3 uVB,uVF,uVS;uniform float uVD,uDn,uHf,uRy;uniform vec2 uTan,uNF;out vec4 o;
float bay(ivec2 c){int x=c.x&3,y=c.y&3,q=x^y;return (float(((q&1)<<3)|((y&1)<<2)|(q&2)|((y&2)>>1))+.5)/16.;}
void main(){vec2 q=vU*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;
 float z=texelFetch(uD,min(ivec2(gl_FragCoord.xy)*2,textureSize(uD,0)-1),0).r,L=z>=1.?1e5:uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl;
 if(d.y>.001)L=min(L,(${CLH}.-uEye.y)/d.y);L=min(L,2600.);if(uEye.y>8.&&d.y<-.001)L=min(L,uEye.y/-d.y);
 float mu=dot(d,uSun),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);
 vec3 lit=mix(uVB,uVF,clamp(ph*.45,0.,1.)),shd=uVS*(1.-(uRy-1.)*.28);
 float low=1.-smoothstep(.12,.55,uSun.y),fw=pow(max(mu,0.),3.),fl=.05+.07*low+fw*(.10+.06*low),T=1.,j=bay(ivec2(gl_FragCoord.xy)),prev=0.;vec3 S=vec3(0.);
 float NS=clamp(ceil(8.+L*.06),8.,${STEPS}.);for(int i=0;i<${STEPS};i++){if(float(i)>=NS)break;float a=(float(i)+1.)/NS;float t1=L*a*sqrt(a),dt=t1-prev,t=prev+dt*j;prev=t1;
  vec3 w=uEye+d*t;float v=mix(fl,1.,clamp((textureLod(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,.3+1.2*low/uRy+t/2200.).r-.68)*uRy+.68,0.,1.));
  float k=exp(-dt*DENS*(.55+.45*exp(-w.y/277.)));S+=T*(1.-k)*mix(shd,lit*(.84+.16*min(ph,1.6)),v);T*=k;}
 if(z>=1.){float sa=acos(clamp(mu,-1.,1.)),v=textureLod(uCS,(uEye.xz-uSunK.xz*uEye.y-uCM.xy)*uCM.z+.5,0.).r;S+=(vec3(1.,.93,.74)*(1.-smoothstep(.020,.036,sa))*smoothstep(.25,.85,v)+uVF*(.30*exp(-sa*sa/.012)*mix(.45,1.,v)+.22*exp(-sa*sa/.07)*mix(1.,.5,v)))*uVD;}
 o=vec4(S*uHf,T);}`.replace('DENS', '(.00115*uDn)');
// junta escena y aire; el filtro 4x4 borra el punteado sin pasarse de los bordes.
// Lo que está a otra distancia (r > .3) casi no cuenta: si no, abajo del agua queda un halo claro al lado de las cosas finas
const MIX_FS = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD,uV;uniform vec2 uNF;uniform float uEm;out vec4 o;
float lz(ivec2 c){float z=texelFetch(uD,clamp(c,ivec2(0),textureSize(uD,0)-1),0).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ivec2 m=textureSize(uV,0)-1,b=(ivec2(gl_FragCoord.xy)-1)/2;float z0=lz(ivec2(gl_FragCoord.xy)),W=0.;vec4 A=vec4(0.);
 vec4 zz=vec4(lz((b+ivec2(-1,-1))*2),lz((b+ivec2(2,-1))*2),lz((b+ivec2(-1,2))*2),lz((b+ivec2(2,2))*2));zz=abs(zz-z0);
 if(max(max(zz.x,zz.y),max(zz.z,zz.w))<z0*.012){vec2 q=1./vec2(m+1),k=vec2(b)*q;if(uEm>.5){A=textureLod(uV,k+q,0.);W=1.;}else{A=textureLod(uV,k,0.)+textureLod(uV,k+vec2(2.,0.)*q,0.)+textureLod(uV,k+vec2(0.,2.)*q,0.)+textureLod(uV,k+vec2(2.,2.)*q,0.);W=4.;}}
 else for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ivec2 u=clamp(b+ivec2(x,y),ivec2(0),m);float r=abs(lz(u*2)-z0)/z0,w=(r>.3?.03:1.)/(.02+r);A+=texelFetch(uV,u,0)*w;W+=w;}
 A/=W;vec3 c=texture(uC,vU).rgb*A.a+A.rgb*2.;vec3 h=max(c-.82,0.);c=min(c,.82)+.18*(1.-exp(-h/.18));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}`;
// ---------- liviano: a un cuarto de tamaño y con 12 pasos; el disco del sol se dibuja aparte, nítido ----------
const VOL_FS_LIV = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uD,uCS;uniform vec4 uCM;uniform vec3 uR,uU,uF,uEye,uSun,uSunK;uniform vec3 uVB,uVF,uVS;uniform float uVD,uDn;uniform vec2 uTan,uNF;out vec4 o;
void main(){vec2 q=vU*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;
 float z=texelFetch(uD,min(ivec2(gl_FragCoord.xy)*4+2,textureSize(uD,0)-1),0).r,L=z>=1.?1e5:uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl;
 if(d.y>.001)L=min(L,(${CLH}.-uEye.y)/d.y);L=min(L,2600.);if(uEye.y>8.&&d.y<-.001)L=min(L,uEye.y/-d.y);
 float mu=dot(d,uSun),ph=.6156/pow(1.3844-1.24*mu,1.5),low=1.-smoothstep(.12,.55,uSun.y),fw=pow(max(mu,0.),3.),fl=.05+.07*low+fw*(.10+.06*low),T=1.,prev=0.;
 vec3 lit=mix(uVB,uVF,clamp(ph*.45,0.,1.))*(.84+.16*min(ph,1.6)),S=vec3(0.);
 for(int i=0;i<12;i++){float a=(float(i)+1.)/12.,t1=L*a*sqrt(a),dt=t1-prev,t=prev+dt*.5;prev=t1;vec3 w=uEye+d*t;
  float v=mix(fl,1.,textureLod(uCS,(w.xz-uSunK.xz*w.y-uCM.xy)*uCM.z+.5,.6*low+dt/700.).r),k=exp(-dt*.00115*uDn*(.55+.45*exp(-w.y/277.)));S+=T*(1.-k)*mix(uVS,lit,v);T*=k;}
 if(z>=1.){float sa=acos(clamp(mu,-1.,1.)),v=textureLod(uCS,(uEye.xz-uSunK.xz*uEye.y-uCM.xy)*uCM.z+.5,0.).r;S+=uVF*(.30*exp(-sa*sa/.012)*mix(.45,1.,v)+.22*exp(-sa*sa/.07)*mix(1.,.5,v))*uVD;}
 o=vec4(S*.5,T);}`;
// conAire(color, lugar): suma el aire respetando los bordes. Se usa al final, para no gastar otra pasada entera
GLSL.conAire = `uniform sampler2D uV,uCS;uniform vec4 uCM;uniform vec3 uSD,uEye,uSunK;uniform vec2 uTan;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 conAire(vec3 c,vec2 k){ivec2 m=textureSize(uV,0)-1,n=textureSize(uD,0)-1;float z=textureLod(uD,k,0.).r,z0=lz(z),W=0.;vec2 q=k*vec2(m+1)-.5,f=fract(q);ivec2 b=ivec2(floor(q));vec4 A=vec4(0.);
 for(int i=0;i<4;i++){ivec2 e=ivec2(i&1,i>>1),u=clamp(b+e,ivec2(0),m);vec2 g=mix(1.-f,f,vec2(e));float r=abs(lz(texelFetch(uD,min(u*4+2,n),0).r)-z0)/z0,w=(g.x*g.y+.01)*(r>.3?.03:1.)/(.02+r)+1e-5;A+=texelFetch(uV,u,0)*w;W+=w;}
 // ninguno de los cuatro era de lo mismo: se busca un poco más lejos
 if(W<.2)for(int i=0;i<16;i++){ivec2 u=clamp(b+ivec2(i&3,i>>2)-1,ivec2(0),m);float r=abs(lz(texelFetch(uD,min(u*4+2,n),0).r)-z0)/z0,w=r>.3?0.:1./(.02+r);A+=texelFetch(uV,u,0)*w;W+=w;}
 A/=W;c=c*A.a+A.rgb*2.;
 if(z>=1.&&uSD.z>0.){float s=length((k*2.-1.-uSD.xy)*uTan);if(s<.036)c+=vec3(1.,.93,.74)*(1.-smoothstep(.020,.036,s))*smoothstep(.25,.85,textureLod(uCS,(uEye.xz-uSunK.xz*uEye.y-uCM.xy)*uCM.z+.5,0.).r)*uSD.z;}
 vec3 h=max(c-.82,0.);return min(c,.82)+.18*(1.-exp(-h/.18));}
`;
const MIX_FS_LIV = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD;uniform vec2 uNF;out vec4 o;
${GLSL.conAire}void main(){o=vec4(conAire(textureLod(uC,vU,0.).rgb,vU),1.);}`;
// lo que pide conAire. El sol: dónde está en pantalla y si asoma
const cargarAire = (u, { eye, R, U, F, ty, asp, n, f }) => {
  luz(u);
  gl.uniform3fv(u.uEye, eye);
  gl.uniform1i(u.uD, 6);
  gl.uniform1i(u.uV, 7);
  gl.uniform2f(u.uNF, n, f);
  gl.uniform2f(u.uTan, ty * asp, ty);
  const z = dot(LD, F),
    a = clamp((SUN[1] + 0.04) / 0.08, 0, 1);
  gl.uniform3f(u.uSD, dot(LD, R) / Math.max(z, 0.01) / (ty * asp), dot(LD, U) / Math.max(z, 0.01) / ty, z > 0.1 ? a : 0);
};
const PV = segunModo(
    () => prog(VQ, VOL_FS, 'rayos'),
    () => prog(VQ, VOL_FS_LIV, 'rayos liviano'),
  ),
  PM = segunModo(
    () => prog(VQ, MIX_FS, 'mezcla'),
    () => prog(VQ, MIX_FS_LIV, 'mezcla liviano'),
  );
// los rayos también tienen memoria (ver graficos.js): se guardan en dos imágenes que se turnan, tal como salen, antes de emparejarlos
MOTOR.memoria('rayos', { lado: 2, fondo: 'texelFetch(uD,min(ivec2(gl_FragCoord.xy)*2,textureSize(uD,0)-1),0).r' });
let VO = null,
  VOM = null,
  FI = null;
MOTOR.cuando('medidas', (w, h) => {
  borrarLienzo(VO);
  borrarLienzo(FI);
  const k = liviano() ? 4 : 2;
  VO = target(7, Math.ceil(w / k), Math.ceil(h / k), gl.RGBA8, gl.RGBA, gl.LINEAR);
  if (VOM) for (const q of VOM) (gl.deleteTexture(q.t), gl.deleteFramebuffer(q.f));
  VOM = null;
  if (SC?.par)
    VOM = [0, 1].map(() => {
      const q = target(U_MR, VO.w, VO.h, gl.RGBA8, gl.RGBA, gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, VO.t, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, q.t, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      return q;
    });
  FI = liviano() && MOTOR.tiene('cine') ? null : target(11, w, h, gl.RGBA8, gl.RGBA, gl.LINEAR);
});
MOTOR.pase('rayos', 400, ({ eye, R, U, F, ty, asp, n, f }) => {
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(VAO_PANTALLA);
  if (VOM) VOM.reverse();
  gl.bindFramebuffer(gl.FRAMEBUFFER, VOM ? VOM[0].f : VO.f);
  gl.viewport(0, 0, VO.w, VO.h);
  const { p, u } = PV();
  gl.useProgram(p);
  if (u.uMmK) {
    gl.uniform4f(u.uMmK, 2 / VO.w, 2 / VO.h, MEM.k[2], VOM ? MEM.k[3] : 0);
    if (VOM && MEM.k[3]) gl.uniformMatrix4fv(u.uMmM, false, MEM.M);
    gl.uniform1i(u.uMmC, U_MR);
    gl.uniform1i(u.uMmZ, U_MZ);
    if (VOM) {
      gl.activeTexture(gl.TEXTURE0 + U_MR);
      gl.bindTexture(gl.TEXTURE_2D, VOM[1].t);
    }
  }
  luz(u);
  gl.uniform1f(u.uHf, 0.5);
  gl.uniform3fv(u.uVB, VB);
  gl.uniform3fv(u.uVF, VF);
  gl.uniform3fv(u.uVS, VS);
  // de noche queda como siempre, para no tapar las estrellas
  const [bruma, rayos] = AIRE[AJ.gra].map(x => x + (1 - x) * NIGHT);
  gl.uniform1f(u.uDn, bruma * (1 - 0.4 * NIGHT));
  gl.uniform1f(u.uRy, rayos);
  gl.uniform1f(u.uVD, clamp((SUN[1] + 0.04) / 0.08, 0, 1));
  gl.uniform1i(u.uD, 6);
  gl.uniform3fv(u.uR, R);
  gl.uniform3fv(u.uU, U);
  gl.uniform3fv(u.uF, F);
  gl.uniform3fv(u.uEye, eye);
  gl.uniform3fv(u.uSun, LD);
  gl.uniform2f(u.uTan, ty * asp, ty);
  gl.uniform2f(u.uNF, n, f);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
});
// junta la escena con el aire: desde acá la imagen es la de la unidad 11
MOTOR.pase('mezcla', 410, v => {
  // en liviano lo junta "cine" en su misma pasada
  if (!FI) {
    v.aire = true;
    return;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, FI.f);
  gl.viewport(0, 0, bw, bh);
  const { p, u } = PM();
  gl.useProgram(p);
  luz(u);
  if (liviano()) cargarAire(u, v);
  gl.uniform1i(u.uC, v.imagen);
  gl.uniform1i(u.uD, 6);
  gl.uniform1i(u.uV, 7);
  gl.uniform2f(u.uNF, v.n, v.f);
  // si alguien ya los emparejó, alcanza con mirar una sola vez
  if (u.uEm) gl.uniform1f(u.uEm, v.emparejado ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  v.imagen = 11;
});
