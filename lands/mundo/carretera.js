// CARRETERA: el tramo de asfalto que se repite sin fin a lo largo de z. Mide 14 m de ancho (de x=-7 a x=7).
MOTOR.pieza('carretera', ['graficos', 'hora', 'suelo']);

const ROAD_VS = `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;uniform mat4 uVP;uniform float uZ;out vec3 vW,vN,vC;
void main(){vW=aP+vec3(0.,0.,uZ-float(gl_InstanceID)*9.990243902439024);vN=aN;vC=aC;gl_Position=uVP*vec4(vW,1.);}`;
const ROAD_FS = `#version 300 es
precision highp float;in vec3 vW,vN,vC;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uLv;out vec4 o;
${GLSL.aire}${GLSL.sombras}${GLSL.nubes}${GLSL.ruido}${GLSL.bordePasto}void main(){
 vec3 n=normalize(vN);if(dot(n,vW-uEye)>0.)n=-n;
 float d=dot(n,uSun),g=mix(.55,1.,smoothstep(0.,.5,d)),dist=length(vW-uEye);
 vec2 q=mod(vW.xz,4096.);float ax=abs(vW.x),big=vn(q*vec2(.25,.0625))*.6+vn(q*vec2(.75,.25)+17.)*.4,nr=1.-smoothstep(3.,14.,dist);
 vec3 al=vC;
 if(vC.r<.5){float w=exp(-pow((ax-2.3)/.45,2.))+exp(-pow((ax-4.5)/.45,2.)),oil=exp(-pow((ax-3.4)/.5,2.));
  al=vec3(.300,.296,.288)*(.88+big*.24+w*.07-oil*.06);
  al*=1.+((vn(q*9.)+vn(q*21.+5.))*.5-.5)*.30*nr;
  float dt=smoothstep(6.2,7.05,ax+(vn(q*vec2(1.5,.75))-.5)*.9);dt=max(dt*.85,smoothstep(6.55,6.98,ax));al=mix(al,vec3(.42,.36,.27)*(.80+.35*vn(q*2.)),dt);
 }else al=vec3(.80,.79,.75)*(.80+.24*vn(q*vec2(3.,1.5)))*(1.-.30*smoothstep(.55,.85,vn(q*7.+3.))*nr);
 al*=chAo(vW);vec3 c=al*(uAmb+uSunC*chSh(vW)*g*mix(.3,1.,cloudSun(vW))*(dist<60.?mix(1.,grassSh(vW),smoothstep(60.,30.,dist)):1.))*.9;
 float f=clamp((dist-24.)/(220.-24.),0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*.74);
 c=clamp(c,0.,1.);float Y=dot(c,vec3(.299,.587,.114));o=vec4(floor(Y*uLv+.5)/uLv+floor((c-Y)*uLv+.5)/uLv,1.);}`;
const ROAD = new Float32Array([
    0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.906, 0.906, 0.906, 0.14, 0.0, -9.9902, 0.0, 1.0, 0.0, 0.906, 0.906, 0.906, -0.14, 0.0,
    -9.9902, 0.0, 1.0, 0.0, 0.906, 0.906, 0.906, 0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.906, 0.906, 0.906, -0.14, 0.0, -9.9902, 0.0,
    1.0, 0.0, 0.906, 0.906, 0.906, -0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.906, 0.906, 0.906, 7.0, 0.0, -0.0, 0.0, 1.0, 0.0, 0.294,
    0.294, 0.294, 0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294,
    7.0, 0.0, -0.0, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -7.0, 0.0, -0.0,
    0.0, 1.0, 0.0, 0.294, 0.294, 0.294, 0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, 7.0, 0.0, -0.0, 0.0, 1.0, 0.0,
    0.294, 0.294, 0.294, 7.0, 0.0, -9.9902, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, 0.14, 0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294,
    0.294, 7.0, 0.0, -9.9902, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, 0.14, 0.0, -9.9902, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -0.14,
    0.0, -4.9951, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -0.14, 0.0, -9.9902, 0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -7.0, 0.0, -9.9902,
    0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -0.14, 0.0, -4.9951, -0.0, 1.0, 0.0, 0.294, 0.294, 0.294, -7.0, 0.0, -9.9902, -0.0, 1.0,
    0.0, 0.294, 0.294, 0.294, -7.0, 0.0, -0.0, -0.0, 1.0, 0.0, 0.294, 0.294, 0.294,
  ]),
  SEG = 9.990243902439024;
const PR = prog(ROAD_VS, ROAD_FS),
  RVAO = gl.createVertexArray();
gl.bindVertexArray(RVAO);
{
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, ROAD, gl.STATIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
  }
}
MOTOR.pase('ruta', 210, v => {
  const u = PR.u;
  gl.useProgram(PR.p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNz, 2);
  gl.uniform1f(u.uZ, (Math.floor(v.eye[2] / SEG) + 70) * SEG);
  gl.bindVertexArray(RVAO);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, ROAD.length / 9, 140);
});
