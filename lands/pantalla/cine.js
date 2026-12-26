// CINE: resplandor, destello del sol, desenfoque de lejos y color final. Si se saca, se ve la imagen pelada.
MOTOR.pieza('cine', ['graficos', 'hora']);

const FX = 1; // fuerza del efecto, de 0 a 1
const BR_FS = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC;uniform float uTh;out vec4 o;
void main(){vec2 p=1./vec2(textureSize(uC,0));vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 k=textureLod(uC,vU+(vec2(x,y)*2.-1.)*p,0.).rgb;c+=k*smoothstep(uTh,uTh+.09,dot(k,vec3(.3,.59,.11)));}o=vec4(c*.25,1.);}`;
const FIN_FS = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uB,uD,uX;uniform vec2 uNF;uniform vec3 uSP;uniform float uFx,uNt,uT,uAs;uniform vec3 uTint;out vec4 o;
float gh(vec2 p,vec2 c,float r){return 1.-smoothstep(0.,r,length(p-c));}
void main(){vec3 c=textureLod(uC,vU,0.).rgb;if(uFx>.001){vec2 px=1./vec2(textureSize(uC,0));
 float z=textureLod(uD,vU,0.).r,d=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)),far=z<1.?smoothstep(45.,260.,d):0.;
 if(far>0.){vec3 b=c*2.+textureLod(uC,vU+px*vec2(1.2,0.),0.).rgb+textureLod(uC,vU-px*vec2(1.2,0.),0.).rgb+textureLod(uC,vU+px*vec2(0.,.8),0.).rgb+textureLod(uC,vU-px*vec2(0.,.8),0.).rgb;c=mix(c,b/6.,far*uFx);}
 vec3 b=textureLod(uX,vU,0.).rgb*1.28205;c=1.-(1.-c)*(1.-clamp(b*mix(vec3(1.),uTint,.6)*.62*uFx,0.,1.));
 if(uSP.z>0.){vec2 s=uSP.xy,q=(vU-.5)*vec2(uAs,1.),k=(s-.5)*vec2(uAs,1.);float vis=uSP.z*smoothstep(.02,.30,dot(textureLod(uB,s,2.).rgb,vec3(.333)))*uFx;
  if(vis>.001){vec3 f=vec3(1.,.72,.42)*gh(q,-k*.45,.10)*.10+vec3(.55,.85,.62)*gh(q,-k*.85,.17)*.055+vec3(.95,.60,.75)*gh(q,-k*1.35,.07)*.08+vec3(.55,.70,1.)*gh(q,k*.40,.05)*.07;
   f+=uTint*exp(-abs(q.y-k.y)*70.)*exp(-abs(q.x-k.x)*2.6)*.16;c=1.-(1.-c)*(1.-clamp(f*vis,0.,1.));}}
 float Y=dot(c,vec3(.3,.59,.11));vec3 g=c*mix(vec3(.93,.99,1.07),vec3(1.05,1.,.94),smoothstep(.15,.75,Y));g=mix(g,g*g*(3.-2.*g),.10);
 vec2 v=(vU-.5)*vec2(1.05,1.15);g*=1.-.40*pow(dot(v,v),1.25)*1.1;c=mix(c,g,uFx);}
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*mix(1.,3.5,uFx)/255.;o=vec4(c,1.);}`;
const BX_FS = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uB;out vec4 o;
vec3 bl(vec2 u,float l){vec2 p=exp2(l)*.75/vec2(textureSize(uB,0));return(textureLod(uB,u+p*vec2(.5,1.),l).rgb+textureLod(uB,u+p*vec2(-1.,.5),l).rgb+textureLod(uB,u+p*vec2(1.,-.5),l).rgb+textureLod(uB,u-p*vec2(.5,1.),l).rgb)*.25;}
void main(){o=vec4((bl(vU,1.)*.30+bl(vU,2.)*.28+bl(vU,3.)*.26+bl(vU,4.)*.24+bl(vU,5.)*.20)*.78,1.);}`;
// ---------- liviano: en una sola pasada junta el aire, el resplandor y el color final ----------
const BR_FS_LIV = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uV;uniform float uTh,uAi;out vec4 o;
void main(){vec2 p=2./vec2(textureSize(uC,0));vec4 A=uAi>.5?textureLod(uV,vU,0.):vec4(0.,0.,0.,1.);vec3 c=vec3(0.);
 for(int i=0;i<4;i++){vec3 k=textureLod(uC,vU+(vec2(i&1,i>>1)*2.-1.)*p,0.).rgb*A.a+A.rgb*2.;vec3 h=max(k-.82,0.);k=min(k,.82)+.18*(1.-exp(-h/.18));c+=k*smoothstep(uTh,uTh+.09,dot(k,vec3(.3,.59,.11)));}o=vec4(c*.25,1.);}`;
const finLiv = aire => `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD,uB,uX;uniform vec2 uNF;uniform vec3 uSP,uTint;uniform float uT,uAs;out vec4 o;
${aire ? GLSL.conAire : ''}float gh(vec2 p,vec2 c,float r){return 1.-smoothstep(0.,r,length(p-c));}
void main(){vec3 c=textureLod(uC,vU,0.).rgb;${aire ? 'c=conAire(c,vU);' : ''}
 mediump vec3 b=textureLod(uX,vU,0.).rgb*1.28205;c=1.-(1.-c)*(1.-clamp(b*mix(vec3(1.),uTint,.6)*.62,0.,1.));
 if(uSP.z>0.){vec2 q=(vU-.5)*vec2(uAs,1.),k=(uSP.xy-.5)*vec2(uAs,1.);vec3 f=vec3(1.,.72,.42)*gh(q,-k*.45,.10)*.10+vec3(.55,.85,.62)*gh(q,-k*.85,.17)*.055+vec3(.55,.70,1.)*gh(q,k*.40,.05)*.07+uTint*exp(-abs(q.y-k.y)*70.)*exp(-abs(q.x-k.x)*2.6)*.16;
  c=1.-(1.-c)*(1.-clamp(f*uSP.z*smoothstep(.02,.30,dot(textureLod(uB,uSP.xy,1.).rgb,vec3(.333))),0.,1.));}
 mediump float Y=dot(c,vec3(.3,.59,.11));mediump vec3 g=c*mix(vec3(.93,.99,1.07),vec3(1.05,1.,.94),smoothstep(.15,.75,Y));g=mix(g,g*g*(3.-2.*g),.10);
 vec2 v=(vU-.5)*vec2(1.05,1.15);float e=dot(v,v);g*=1.-.44*e*sqrt(sqrt(e));
 o=vec4(g+(fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(.06711056,.00583715))))-.5)*3./255.,1.);}`;
const PB = segunModo(
    () => prog(VQ, BR_FS, 'resplandor'),
    () => prog(VQ, BR_FS_LIV, 'resplandor liviano'),
  ),
  PX = segunModo(
    () => prog(VQ, FIN_FS, 'cine'),
    () => ({
      con: MOTOR.tiene('rayos') && prog(VQ, finLiv(true), 'cine liviano'),
      sin: MOTOR.tiene('rayos') ? null : prog(VQ, finLiv(false), 'cine liviano'),
    }),
  ),
  PQ = prog(VQ, BX_FS, 'desenfoque');
let BL = null,
  BX = null,
  turno = 0;
MOTOR.cuando('medidas', (w, h) => {
  borrarLienzo(BL);
  borrarLienzo(BX);
  const k = liviano() ? 8 : 4;
  turno = 0;
  w = Math.ceil(w / k);
  h = Math.ceil(h / k);
  BX = target(13, w, h, gl.RGBA8, gl.RGBA, gl.LINEAR);
  BL = target(12, w, h, gl.RGBA8, gl.RGBA, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
});
MOTOR.pase('cine', 500, v => {
  const { t, ox, oy, R, U, F, ty, asp, n, f, imagen } = v;
  let p, u;
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(VAO_PANTALLA);
  // en liviano, el resplandor se renueva cuadro por medio
  if (FX > 0.001 && !(liviano() && !DIV && turno++ % 2)) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, BL.f);
    gl.viewport(0, 0, BL.w, BL.h);
    ({ p, u } = PB());
    gl.useProgram(p);
    gl.uniform1i(u.uC, imagen);
    gl.uniform1i(u.uV, 7);
    gl.uniform1f(u.uAi, v.aire ? 1 : 0);
    gl.uniform1f(u.uTh, 0.93 - 0.47 * NIGHT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE12);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, BX.f);
    gl.useProgram(PQ.p);
    gl.uniform1i(PQ.u.uB, 12);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(ox, oy, bw, bh);
  ({ p, u } = liviano() ? PX().con || PX().sin : PX());
  gl.useProgram(p);
  luz(u);
  if (v.aire) cargarAire(u, v);
  gl.uniform1i(u.uC, imagen);
  gl.uniform1i(u.uB, 12);
  gl.uniform1i(u.uX, 13);
  gl.uniform1i(u.uD, 6);
  gl.uniform2f(u.uNF, n, f);
  {
    const sz = dot(SUN, F),
      sx = dot(SUN, R) / Math.max(sz, 0.01) / (ty * asp),
      sy = dot(SUN, U) / Math.max(sz, 0.01) / ty,
      ed = Math.max(Math.abs(sx), Math.abs(sy));
    gl.uniform3f(u.uSP, sx * 0.5 + 0.5, sy * 0.5 + 0.5, sz > 0.05 && SUN[1] > -0.03 ? clamp((1.05 - ed) * 6, 0, 1) : 0);
  }
  gl.uniform1f(u.uFx, FX);
  gl.uniform1f(u.uNt, NIGHT);
  gl.uniform1f(u.uT, t % 97);
  gl.uniform1f(u.uAs, asp);
  {
    const m = Math.max(...HOR, 0.01);
    gl.uniform3fv(
      u.uTint,
      HOR.map(v => 0.35 + (0.65 * v) / m),
    );
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  v.mostrado = true;
});
