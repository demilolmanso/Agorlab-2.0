// Estilo Zascandealer para el operativo: se dibuja a baja resolución (píxeles grandes, sin suavizado),
// con contorno oscuro en los bordes (como la ciudad), colores con menos escalones y la interfaz con la tipografía
// y los colores del juego (Silkscreen, amarillo #f2c14b, recuadros oscuros con borde de 2 px).
import * as THREE from 'three';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FS = `
uniform sampler2D tCol; uniform sampler2D tDep; uniform vec2 uTex; uniform float uNear, uFar;
varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
void main(){
  vec4 c = texture2D(tCol, vUv);
  float d0 = lin(texture2D(tDep, vUv).r);
  float dl = lin(texture2D(tDep, vUv - vec2(uTex.x, 0.)).r), dr = lin(texture2D(tDep, vUv + vec2(uTex.x, 0.)).r);
  float du = lin(texture2D(tDep, vUv + vec2(0., uTex.y)).r), dd = lin(texture2D(tDep, vUv - vec2(0., uTex.y)).r);
  // borde: algún vecino bastante más lejos que este píxel (el contorno queda del lado del objeto cercano)
  float far = max(max(dl, dr), max(du, dd)) - d0;
  float edge = step(0.06 * d0 + 0.12, far) * step(d0, uFar * 0.6);
  vec3 col = c.rgb;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // el cielo ya viene listo para pantalla (se ajusta solo); el resto se ajusta acá
  bool sky = texture2D(tDep, vUv).r > 0.99999;
  vec3 s = sky ? c.rgb : gl_FragColor.rgb;
  // escalones de color (en sRGB) y un poco más de contraste y saturación, como la ciudad
  float l = dot(s, vec3(.299, .587, .114)); s = clamp(mix(vec3(l), s, 1.18), 0., 1.); s = clamp((s - .5) * 1.06 + .5, 0., 1.);
  s = floor(s * 16.0 + .5) / 16.0;
  s = mix(s, s * vec3(.16, .17, .2), edge * .85);
  gl_FragColor = vec4(s, 1.0);
}`;

export default function zdLook(game) {
  const { renderer, scene, camera } = game;
  // nada de posproceso caro: el estilo lo da esta pasada
  if (game.post) { try { game.post.dispose && game.post.dispose() } catch (e) { } game.post = null }
  renderer.shadowMap.type = THREE.BasicShadowMap;
  const canvas = renderer.domElement; canvas.style.imageRendering = 'pixelated';
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: true,
    uniforms: { tCol: { value: rt.texture }, tDep: { value: rt.depthTexture }, uTex: { value: new THREE.Vector2() }, uNear: { value: camera.near }, uFar: { value: camera.far } },
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const qScene = new THREE.Scene(); qScene.add(quad); const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const size = new THREE.Vector2();
  const fit = () => {   // unas 300 líneas de alto, como la ciudad (más en pantallas muy altas)
    const cw = canvas.clientWidth || innerWidth, ch = canvas.clientHeight || innerHeight, lines = Math.round(Math.max(240, Math.min(380, ch / 2.6)));
    const pr = lines / ch; if (Math.abs(renderer.getPixelRatio() - pr) > 1e-4) renderer.setPixelRatio(pr);
    renderer.getDrawingBufferSize(size);
    if (rt.width !== size.x || rt.height !== size.y) { rt.setSize(size.x, size.y); mat.uniforms.uTex.value.set(1 / size.x, 1 / size.y) }
  };
  const loading = globalThis.TINY_STRIKE_LOADING;
  game.renderFrame = () => {
    fit(); mat.uniforms.uNear.value = camera.near; mat.uniforms.uFar.value = camera.far;
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(qScene, qCam);
    loading && loading.finish && loading.finish();
  };

  // ---- interfaz con la cara de Zascandealer
  const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap'; document.head.appendChild(lk);
  const st = document.createElement('style');
  st.textContent = `
#hud{font-family:'Silkscreen',ui-monospace,Menlo,monospace!important;font-stretch:normal!important;-webkit-font-smoothing:none!important;color:#e8f0dc!important;
  --olive:#f2c14b;--olive-bright:#fff6dc;--olive-dim:#b9a46a;--panel-border:#050c10;--ct:#7fb2ff;--t:#ff8a5c;--money:#9fe07a}
#hud *{font-family:inherit!important;letter-spacing:.04em!important;text-shadow:2px 2px 0 #050c10,-1px -1px 0 #050c10,1px -1px 0 #050c10,-1px 1px 0 #050c10!important}
#hud .hud-panel{background:rgba(5,12,16,.72)!important;box-shadow:0 0 0 2px #050c10!important;border:0!important;clip-path:none!important;border-radius:0!important}
#hud .hud-corner{display:none!important}
#hud-msg-main{font-size:30px!important;font-weight:700!important;-webkit-text-stroke:0!important;color:#f2c14b!important}
#hud-msg-sub{color:#fff6dc!important}
#hud-radar-canvas{image-rendering:pixelated;border-radius:0!important}
#hud-ammo-mag,#hud-timer-num{color:#f2c14b!important}
#hud kbd{clip-path:none!important;border:2px solid #050c10!important;background:#f2c14b!important;color:#050c10!important;text-shadow:none!important}
#hud-buy,#hud-scoreboard,#hud-pause,#hud-death,#hud-end{background:rgba(5,12,16,.86)!important}
#hud-buy *,#hud-scoreboard *,#hud-pause *{clip-path:none!important;border-radius:0!important}
#loading-screen{background:#050c10!important;font-family:'Silkscreen',ui-monospace,monospace!important}
#loading-screen::before,#loading-screen::after{display:none!important}
.load-frame{background:rgba(5,12,16,.9)!important;clip-path:none!important;border:0!important;box-shadow:0 0 0 2px #f2c14b!important}
.load-title{color:#f2c14b!important;font-family:'Silkscreen',monospace!important;text-shadow:3px 3px 0 #000!important}
.load-fill{background:#f2c14b!important;box-shadow:none!important}
#zd-go{background:rgba(5,12,16,.9)!important;font-family:'Silkscreen',ui-monospace,monospace!important}
#zd-go h1{font-family:'Silkscreen',monospace!important;color:#f2c14b;text-shadow:3px 3px 0 #000;font-weight:700!important}
#zd-go b.k{background:#f2c14b!important;color:#050c10!important;border-radius:0!important;box-shadow:0 0 0 3px #050c10,0 0 0 5px #f2c14b}
#zd-quit{font-family:'Silkscreen',monospace!important;border-radius:0!important;background:rgba(5,12,16,.85)!important;box-shadow:0 0 0 2px #f2c14b;color:#f2c14b!important}`;
  document.head.appendChild(st);
}
