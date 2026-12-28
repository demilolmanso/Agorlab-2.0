// PLAYA: el mar al costado de la ruta, con olas que rompen, arena que se moja, y agua para nadar y bucear.
// El agua reacciona a los que la tocan (ondas, estela, chapuzones) y al clima. Se acomoda desde la app Playa.
// Todo sale de costa(x, z), a cuánto está la orilla: el día que la costa venga de un mapa, se cambia solo eso, acá y en FORMA.
// Da: window.AGUA = { costa, piso, altura, nada, chapuzon, ojoAbajo, config }.
MOTOR.pieza('playa', [
  'graficos',
  'hora',
  'nubes',
  'cielo',
  'suelo',
  'pasto',
  'focos',
  'carretera',
  'jugadores',
  'andar',
  'camara',
  'red',
  'interfaz',
  'sonido',
  'rayos',
  'cuerpo',
]);

(() => {
  // ==================== 1. la forma: costa, fondo y olas ====================
  // Todo sale de una sola pregunta: ¿a cuánto está la orilla? (costa: + adentro del mar, - tierra adentro, en metros).
  // El día que la costa venga de un mapa, se cambia nada más que eso, acá y en FORMA.
  const TAU = Math.PI * 2,
    NIVEL = -1.5, // a qué altura está el mar. El pasto está a 0
    ANCHO = 56, // cuánta arena hay entre el pasto y el agua
    LARGO_OLA = 21, // metros entre ola y ola
    VEL_OLA = 3.5, // m/s
    DOS4 = TAU / 4096;
  const CFG = { lado: 1, lejos: 150, olas: 1, agua: 0 };
  const FUERZAS = [0.35, 0.75, 1.25],
    // cuánto se come el agua de cada color por metro, y de qué color es
    AGUAS = [
      { n: 'Turquesa', come: [0.34, 0.052, 0.036], color: [0.03, 0.38, 0.43] },
      { n: 'Atlántico', come: [0.42, 0.13, 0.13], color: [0.055, 0.235, 0.25] },
      { n: 'Río', come: [0.55, 0.8, 1.35], color: [0.36, 0.27, 0.165] },
    ];
  const fr = x => x - Math.floor(x),
    sua = (a, b, x) => {
      const k = clamp((x - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    },
    az = (n, s) => fr(Math.sin(n * 12.9898 + s * 78.233) * 43.5453);
  // reloj de las olas: el mismo para todos los que juegan juntos (sale de la hora de la compu)
  const RELOJ0 = (Date.now() / 1000) % 7200,
    RELOJ1 = performance.now();
  const ahora = () => RELOJ0 + (performance.now() - RELOJ1) / 1000;
  // costa(x, z) en el lugar de verdad
  const vaiven = z => 15 * Math.sin(z * DOS4 * 5 + 0.6) + 7 * Math.sin(z * DOS4 * 13 + 2) + 2.4 * Math.sin(z * DOS4 * 41 + 4);
  // Una ciudad de verdad trae su propia costa (la pone un mod con AGUA.mapear). Donde ella diga que hay, manda; en el resto, la de siempre.
  // { hay(x, z), costa(x, z), ancho(x, z): cuánta arena hay ahí, vista(v): lo que va a la placa, o null }
  let MAPA = null,
    enMapa = false; // ¿el que mira está ahí?
  const deMapa = (x, z) => !!MAPA && MAPA.hay(x, z),
    costa = (x, z) => (deMapa(x, z) ? MAPA.costa(x, z) : CFG.lado * x - CFG.lejos + vaiven(z)),
    anchoEn = (x, z) => (deMapa(x, z) ? MAPA.ancho(x, z) : ANCHO),
    ladoEn = (x, z) => (deMapa(x, z) ? 1 : CFG.lado);
  // para dónde queda el mar: [x, z]
  function haciaElMar(x, z) {
    if (!deMapa(x, z)) return [CFG.lado, 0];
    const a = MAPA.costa(x + 4, z) - MAPA.costa(x - 4, z),
      b = MAPA.costa(x, z + 4) - MAPA.costa(x, z - 4),
      l = Math.hypot(a, b) || 1;
    return [a / l, b / l];
  }
  // el piso: del pasto a la arena, un médano bajito, y de ahí va bajando hasta el fondo
  function terreno0(d, z, an = ANCHO) {
    if (d <= -an) return 0;
    if (d > 0) return NIVEL - 14 * (1 - Math.exp(-Math.pow(d / 140, 1.06))) + 0.35 * Math.exp(-(((d - 34) / 9) ** 2));
    const t = 1 + d / an,
      lomo = 0.55 + 0.45 * Math.sin(z * DOS4 * 67 + 1) * Math.sin(z * DOS4 * 29);
    return NIVEL * Math.pow(t, 1.7) + 1.15 * Math.exp(-(((d + 41) / 6.5) ** 2)) * lomo * (an < ANCHO ? sua(42, 56, an) : 1);
  }
  // Donde alguien allanó para construir, la arena queda pareja a la altura del pasto, y alrededor hace una pendiente hasta donde estaba.
  // Son rectángulos [x0, z0, x1, z1, altura, modo], en el lugar de verdad. modo 0: empareja (rellena y cava); 1: solo cava
  const TALUD = 0.45,
    N_LL = MOBILE ? 8 : 16, // cuántos ve la placa a la vez: los más cercanos
    N_SE = MOBILE ? 8 : 16, // y cuántos cuartos secos
    LL_T = 16;
  let LLANOS = [];
  const LL_C = new Map(); // "cx|cz" -> los que llegan a ese casillero
  function allanar(lista) {
    LLANOS = lista.map(q => [q[0], q[1], q[2], q[3], q[4] || 0, q[5] || 0]);
    LL_C.clear();
    for (const q of LLANOS)
      for (let i = Math.floor((q[0] - 14) / LL_T); i <= Math.floor((q[2] + 14) / LL_T); i++)
        for (let k = Math.floor((q[1] - 14) / LL_T); k <= Math.floor((q[3] + 14) / LL_T); k++) {
          const c = i + '|' + k;
          (LL_C.get(c) || LL_C.set(c, []).get(c)).push(q);
        }
  }
  function terreno(d, z, x = CFG.lado * (d + CFG.lejos - vaiven(z))) {
    const an = anchoEn(x, z),
      h = terreno0(d, z, an);
    if (!LL_C.size || d <= -an) return h;
    const l = LL_C.get(Math.floor(x / LL_T) + '|' + Math.floor(z / LL_T));
    if (!l) return h;
    let A = -1e9,
      B = 1e9;
    for (const q of l) {
      const D = Math.hypot(Math.max(q[0] - x, x - q[2], 0), Math.max(q[1] - z, z - q[3], 0)) * TALUD;
      if (!q[5]) A = Math.max(A, q[4] - D);
      B = Math.min(B, q[4] + D);
    }
    return Math.min(Math.max(h, A), B);
  }
  // olas de mar abierto: [vueltas en 4096 m a lo ancho, a lo largo, alto, fase]
  const MAR = [
    [-118, 21, 0.17, 0],
    [-187, -46, 0.1, 2],
    [-301, 83, 0.055, 4],
    // las lomas: grandes y lentas, vienen de lejos
    [-31, 8, 0.44, 1],
    [-55, -17, 0.24, 3],
  ].map(([a, b, h, f], i) => {
    const kx = a * DOS4,
      kz = b * DOS4;
    return { kx, kz, h, f, lejos: i > 2, w: Math.sqrt(9.8 * Math.hypot(kx, kz)) };
  });
  let FU = 0.75; // fuerza de las olas, ya suavizada
  // lo que corre el agua por la arena: hasta dónde llegó la última ola en cada lugar de la orilla
  function orilla(z, t) {
    const p = (VEL_OLA * t) / LARGO_OLA + desfase(z),
      n = Math.floor(p),
      f = p - n;
    let X = 0;
    for (let i = 0; i < 2; i++) {
      const a = (f + i - 0.22) / 1.3;
      if (a > 0 && a < 1) X = Math.max(X, corrida(n - i, z) * 4 * a * (1 - a) * (1.25 - 0.5 * a));
    }
    return X;
  }
  const desfase = z => 0.32 * Math.sin(z * DOS4 * 17) + 0.16 * Math.sin(z * DOS4 * 43 + 1.3),
    vuelta = n => ((n % 64) + 64) % 64,
    corrida = (n, z) =>
      (2.6 + 6.5 * az(vuelta(n), 1)) * (0.75 + 0.25 * Math.sin(z * DOS4 * 53 + vuelta(n) * 2.1)) * (0.35 + 0.65 * FU);
  // alto del agua en un punto
  function alturaAgua(d, x, z, t) {
    const p = (d + VEL_OLA * t) / LARGO_OLA + desfase(z),
      n = vuelta(Math.floor(p)),
      f = fr(p),
      rompe = sua(26, 8, d),
      e = (f - 0.3) / (f < 0.3 ? 0.15 - 0.09 * rompe : 0.2),
      A =
        FU *
        (0.4 + 0.6 * az(n, 1)) *
        (0.75 + 0.25 * Math.sin(z * DOS4 * 53 + n * 2.1)) *
        (0.3 + 0.7 * sua(75, 26, d)) *
        (0.12 + 0.88 * sua(1, 19, d)) *
        (1 - sua(120, 230, d));
    let y = NIVEL + 0.82 * A * Math.exp(-e * e);
    const abierto = FU * sua(14, 90, d),
      L = ladoEn(x, z);
    if (abierto > 0.001)
      for (const m of MAR)
        y += (m.lejos ? FU * sua(30, 260, d) : abierto) * m.h * Math.sin(m.kx * L * x + m.kz * z + m.w * t + m.f);
    if (d < 5) {
      const X = orilla(z, t);
      if (X > 0.05 && d > -X)
        y = Math.max(y, terreno0(d, z, anchoEn(x, z)) + 0.13 * Math.sqrt(clamp(1 + d / X, 0, 1)) * Math.min(1, X / 3));
    }
    return y;
  }
  // ---------- lo mismo, para la placa ----------
  // uMr: dónde está la orilla (en el lugar del jugador), de qué lado, ancho, nivel. uMt: fase de las olas, fuerza, reloj, 1 si el ojo está abajo
  const g1 = v => (Number.isInteger(v) ? v + '.' : String(v));
  const FORMA = `uniform highp vec4 uMr,uMt;uniform highp float uMf[5];uniform highp vec4 uPlA[${N_LL}],uSl[${N_SE}],uSm[${N_SE}];uniform highp vec2 uPlH[${N_LL}];uniform highp float uPlN,uSn;
// una ciudad: la costa sale de una foto de distancias que se corre con el que mira (cerca, y otra de lejos). r: a cuánto está la orilla, g: cuánta arena
uniform highp sampler2DArray uCiT;uniform highp vec4 uCi,uCj,uCk;uniform highp vec2 uCiG;highp float plAn;highp vec2 plP;
// el mapa puede estar puesto girado (uCiG: coseno y seno)
highp vec2 plGiro(highp vec2 w){return vec2(w.x*uCiG.x-w.y*uCiG.y,w.x*uCiG.y+w.y*uCiG.x);}
highp vec4 plMapa(highp vec2 w){w=plGiro(w);highp vec2 q=abs(w-uCk.xy);highp float m=max(q.x,q.y)/uCi.z;highp vec4 a=vec4(0.);if(m<.425)a=textureLod(uCiT,vec3((w+uCi.xy)/uCi.z,uCk.z),0.);if(m<=.36)return a;
 highp vec2 l=clamp(w,uCk.xy-uCj.z*.42,uCk.xy+uCj.z*.42);return mix(a,textureLod(uCiT,vec3((l+uCj.xy)/uCj.z,uCk.w),0.),smoothstep(.36,.42,m));}
highp float plZ(highp float s){return 15.*sin(s*${DOS4 * 5}+.6)+7.*sin(s*${DOS4 * 13}+2.)+2.4*sin(s*${DOS4 * 41}+4.);}
highp float plCosta(highp vec2 w){plP=w;if(uCi.w>.5){highp vec4 m=plMapa(w);plAn=m.g;return m.r;}plAn=uMr.z;return clamp(uMr.y*(w.x-uMr.x),-30000.,30000.)+plZ(w.y);}
// para dónde queda el mar
highp vec2 plDir(highp vec2 w){if(uCi.w<.5)return vec2(uMr.y,0.);highp vec2 e=vec2(4.,0.);return normalize(vec2(plMapa(w+e.xy).r-plMapa(w-e.xy).r,plMapa(w+e.yx).r-plMapa(w-e.yx).r)+1e-5);}
highp float plTerr0(highp float d,highp float s){if(d<=-plAn)return 0.;if(d>0.)return uMr.w-14.*(1.-exp(-pow(d/140.,1.06)))+.35*exp(-(d-34.)*(d-34.)/81.);
 float t=1.+d/plAn,l=(.55+.45*sin(s*${DOS4 * 67}+1.)*sin(s*${DOS4 * 29}))*smoothstep(42.,56.,plAn+.001);return uMr.w*pow(t,1.7)+1.15*exp(-(d+41.)*(d+41.)/42.25)*l;}
highp float plTerr(highp float d,highp float s){highp float h=plTerr0(d,s);if(uPlN<.5||d<=-plAn)return h;highp vec2 p=uCi.w>.5?plP:vec2(uMr.x+uMr.y*(d-plZ(s)),s);highp float A=-1e6,B=1e6;
 for(int i=0;i<${N_LL};i++){if(float(i)>=uPlN)break;highp vec4 r=uPlA[i];highp vec2 q=max(max(r.xy-p,p-r.zw),0.);highp float D=length(q)*${TALUD};if(uPlH[i].y<.5)A=max(A,uPlH[i].x-D);B=min(B,uPlH[i].x+D);}return min(max(h,A),B);}
// lo que está seco abajo del mar (los cuartos de una casa): 0 si no, o 1 más cuánto vidrio tiene
float plSeco(highp vec3 w){for(int i=0;i<${N_SE};i++){if(float(i)>=uSn)break;highp vec4 a=uSl[i],b=uSm[i];if(w.x>a.x&&w.x<a.z&&w.z>a.y&&w.z<a.w&&w.y>b.x&&w.y<b.y)return 1.+b.z;}return 0.;}
// cuánto camina una mirada por adentro de la casa antes de salir al agua
highp float plSale(highp vec3 o,highp vec3 d){highp float t=0.;for(int k=0;k<6;k++){highp vec3 p=o+d*(t+.01);highp float e=0.;for(int i=0;i<${N_SE};i++){if(float(i)>=uSn)break;highp vec4 a=uSl[i],b=uSm[i];highp vec3 m=vec3(a.x,b.x,a.y)-.17,n=vec3(a.z,b.y,a.w)+.17;if(any(lessThan(p,m))||any(greaterThan(p,n)))continue;highp vec3 q=(mix(m,n,step(0.,d))-o)/(abs(d)+1e-5)*sign(d+1e-9);e=max(e,min(q.x,min(q.y,q.z)));}if(e<=t)break;t=e;}return t;}
`;
  const OLAS = `float plAz(float n,float s){return fract(sin(n*12.9898+s*78.233)*43.5453);}
highp float plDes(highp float s){return .32*sin(s*${DOS4 * 17})+.16*sin(s*${DOS4 * 43}+1.3);}
float plCor(float n,highp float s){n=mod(n,64.);return (2.6+6.5*plAz(n,1.))*(.75+.25*sin(s*${DOS4 * 53}+n*2.1))*(.35+.65*uMt.y);}
// x: hasta dónde está el agua ahora; y: hasta dónde está mojado; z: 1 si está subiendo
vec3 plOrilla(highp float s){highp float p=uMt.x+plDes(s),n=floor(p);float f=p-n,X=0.,M=0.,S=0.;
 for(int i=0;i<4;i++){float a=(f+float(i)-.22)/1.3;if(a<=0.)continue;float R=plCor(n-float(i),s),x=a<1.?R*4.*a*(1.-a)*(1.25-.5*a):0.;if(x>X){X=x;S=1.-smoothstep(.3,.5,a);}M=max(M,a<.45?x:R*1.02*(1.-.13*max(a-.45,0.)));}return vec3(X,max(M,X),S);}
// alto del agua; e: cuánta espuma deja la ola que pasó
highp float plAgua(highp float d,highp vec2 w,out float e){highp float s=w.y,p=d/${LARGO_OLA}.+uMt.x+plDes(s),k=floor(p);float f=p-k,n=mod(k,64.),ro=1.-smoothstep(8.,26.,d),
  q=(f-.3)/(f<.3?.15-.09*ro:.2),h=(.4+.6*plAz(n,1.))*(.75+.25*sin(s*${DOS4 * 53}+n*2.1)),A=uMt.y*h*(.3+.7*(1.-smoothstep(26.,75.,d)))*(.12+.88*smoothstep(1.,19.,d))*(1.-smoothstep(120.,230.,d));
 highp float y=uMr.w+.82*A*exp(-q*q);float ab=uMt.y*smoothstep(14.,90.,d);
 if(ab>.001){float lo=uMt.y*smoothstep(30.,260.,d);highp float X=uMr.y*w.x;y+=${MAR.map((m, i) => `${m.lejos ? 'lo' : 'ab'}*${g1(m.h)}*sin(${g1(m.kx)}*X+${g1(m.kz)}*s+uMf[${i}])`).join('+')};}
 // rompe a distinta distancia según lo grande que venga; atrás queda la espuma, que se va borrando
 float dB=7.+26.*h*min(uMt.y,1.1),b=1.-smoothstep(dB-7.,dB,d+3.*sin(s*.21+n)+2.*sin(s*.57+n*3.));
 e=b*smoothstep(.17,.25,f)*(1.-smoothstep(.27,mix(.55,1.05,1.-smoothstep(0.,22.,d)),f))*smoothstep(-9.,-1.,d);return y;}
`;
  // ==================== 2. la textura de las olitas ====================
  // 256 x 256 puntos que cubren 16 m y se repiten: la suma de muchas olas chicas, cada una a su velocidad. Se rehace en cada cuadro en la placa.
  // rg: inclinación, b: alto, a: cómo junta la luz en el fondo
  const U_OL = 20, // el motor usa este lugar para otra clase de textura: no se pisan
    LADO_OL = MOBILE ? 128 : 256,
    N_OL = MOBILE ? 14 : 30,
    TEJA = 16;
  const ONDAS = (() => {
    const l = [];
    let q = 7;
    const r = () => (q = (q * 48271) % 2147483647) / 2147483647;
    while (l.length < N_OL) {
      const t = l.length / N_OL,
        m = 2.2 * Math.pow(13, t) * (0.85 + r() * 0.3), // vueltas por teja: de olas de 7 m a olas de medio metro
        a = Math.PI + (r() - 0.5) * (1.5 + t * 2.2),
        x = Math.round(Math.cos(a) * m),
        z = Math.round(Math.sin(a) * m),
        k = (Math.hypot(x, z) * TAU) / TEJA;
      if (!k || l.some(o => o.x === x && o.z === z)) continue;
      l.push({ x, z, a: 0.052 * Math.pow(k, -1.35), w: Math.sqrt(9.8 * k + 0.00007 * k * k * k), f: r() * TAU });
    }
    return l;
  })();
  const FINO = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  const TEX_OL = gl.createTexture(),
    FB_OL = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0 + U_OL);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, TEX_OL);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(LADO_OL) + 1, FINO ? gl.RGBA16F : gl.RGBA8, LADO_OL, LADO_OL, 2);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, FB_OL);
  gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, TEX_OL, 0, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const P_OL = prog(
    VQ,
    `#version 300 es
precision highp float;in vec2 vU;uniform vec4 uO[${N_OL}];out vec4 o;
void main(){vec2 p=vU*${TAU};vec4 s=vec4(0.);for(int i=0;i<${N_OL};i++){vec4 w=uO[i];float a=dot(w.xy,p)+w.w,c=cos(a),n=sin(a);vec2 k=w.xy*${TAU / TEJA};s+=vec4(k*w.z*c,w.z*n,-dot(k,k)*w.z*n);}
 o=vec4(s.xy*1.6+.5,s.z*3.+.5,clamp(.30/max(1.+s.w*.42,.12)-.05,0.,1.));}`,
    'playa olitas',
  );
  // el segundo piso de la textura no cambia: burbujas y redes, para la espuma y para la luz del fondo
  {
    const { p } = prog(
      VQ,
      `#version 300 es
precision highp float;in vec2 vU;out vec4 o;
vec2 hh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float red(vec2 u,float n,float s){vec2 p=u*n,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=.5+.42*sin(6.2832*hh(mod(i+g,n)+s));float d=length(g+h-f);if(d<a){b=a;a=d;}else b=min(b,d);}return clamp(1.-(b-a)*1.25,0.,1.);}
void main(){vec2 u=vU+vec2(sin(vU.y*12.566+1.),cos(vU.x*12.566))*.018+vec2(sin(vU.y*37.7),cos(vU.x*31.416+2.))*.006;
 o=vec4(red(u,7.,0.),red(u,19.,7.),red(vU,44.,3.),.5+.25*sin(vU.x*6.2832+3.*sin(vU.y*6.2832))+.25*sin(vU.y*12.566+2.*cos(vU.x*6.2832)));}`,
      'playa espuma',
    );
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, TEX_OL, 0, 1);
    gl.viewport(0, 0, LADO_OL, LADO_OL);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(p);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
  }
  const OND_U = new Float32Array(N_OL * 4);
  // qué tan nítidas se ven las olitas de costado. Es de lo más caro del agua: en Normal, 4 no se distingue de 8
  const FILTRO = gl.getExtension('EXT_texture_filter_anisotropic');
  let olCuadro = -1,
    filtro = 0;
  function hacerOlitas(t) {
    ONDAS.forEach((o, i) => OND_U.set([o.x, o.z, o.a, (o.w * t + o.f) % TAU], i * 4));
    gl.bindFramebuffer(gl.FRAMEBUFFER, FB_OL);
    gl.viewport(0, 0, LADO_OL, LADO_OL);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(P_OL.p);
    gl.uniform4fv(P_OL.u.uO, OND_U);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0 + U_OL);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, TEX_OL);
    const q = MOBILE ? 2 : AJ.gra > 2 ? 8 : 4;
    if (FILTRO && filtro !== q) gl.texParameterf(gl.TEXTURE_2D_ARRAY, FILTRO.TEXTURE_MAX_ANISOTROPY_EXT, (filtro = q));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  }

  // ==================== 3. lo que cambia en el resto del mundo ====================
  const U_CI = 10, // la foto de distancias de una ciudad. Mientras no hay, una vacía: el shader la pide igual
    NADA4 = [0, 0, 1, 0];
  gl.activeTexture(gl.TEXTURE0 + U_CI);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  const U_MR = new Float32Array(4),
    U_MT = new Float32Array(4),
    U_MF = new Float32Array(5),
    U_PA = new Float32Array(N_LL * 4),
    U_PH = new Float32Array(N_LL * 2),
    U_SL = new Float32Array(N_SE * 4),
    U_SM = new Float32Array(N_SE * 4),
    AG = { come: [0, 0, 0], color: [0, 0, 0] };
  let nLlanos = 0,
    nSecos = 0;
  let ojoAbajo = 0,
    ojoPile = null, // la superficie de la pileta en la que está metido el ojo
    ojoCol = null, // y de qué color es por adentro. false: no es una pileta, es un hueco al mar
    hayPile = false, // ¿hay una pileta cerca?
    ojoSeco = false, // adentro de un cuarto seco, abajo del mar
    drenar = false, // mientras se construye abajo del agua, no se la dibuja
    hayAgua = false,
    hayMar = false; // ¿está cerca como para dibujarlo?
  MOTOR.luz(u => {
    if (u.uOl) gl.uniform1i(u.uOl, U_OL);
    if (u.uMc) gl.uniform3fv(u.uMc, AG.come);
    if (u.uMd) gl.uniform3fv(u.uMd, AG.color);
    // los cuartos secos van siempre: el dibujo del agua (bucear) los usa y no pide lo demás
    if (u.uSn) gl.uniform1f(u.uSn, nSecos);
    if (u.uSl && nSecos) {
      gl.uniform4fv(u.uSl, U_SL);
      gl.uniform4fv(u.uSm, U_SM);
    }
    if (!u.uMr) return;
    const m = enMapa && MAPA.vista ? MAPA.vista() : null;
    if (u.uCiT) gl.uniform1i(u.uCiT, U_CI);
    if (u.uCi) gl.uniform4f(u.uCi, ...(m ? m.cerca : NADA4));
    if (m) {
      gl.uniform4f(u.uCj, ...m.lejos);
      gl.uniform4f(u.uCk, ...m.centro);
      gl.uniform2f(u.uCiG, ...(m.giro || [1, 0]));
    }
    gl.uniform4fv(u.uMr, U_MR);
    if (u.uMt) gl.uniform4fv(u.uMt, U_MT);
    if (u.uMf) gl.uniform1fv(u.uMf, U_MF);
    if (u.uPlN) gl.uniform1f(u.uPlN, nLlanos);
    if (u.uPlA && nLlanos) gl.uniform4fv(u.uPlA, U_PA);
    if (u.uPlH && nLlanos) gl.uniform2fv(u.uPlH, U_PH);
  });
  // visto desde el espacio, el planeta también tiene este mar: la misma orilla abajo tuyo, y costas más grandes a lo lejos
  MOTOR.luz(u => {
    if (u.uMw) gl.uniform2f(u.uMw, CFG.lado * CFG.lejos, CFG.lado);
    if (u.uMg) gl.uniform3fv(u.uMg, AGUAS[CFG.agua].color);
  });
  MOTOR.shader('icaro planeta', ({ fs }) => {
    const a = 'smoothstep(.30,.12,abs(g1-.40)*4.)*.35);',
      b = ' // la carretera, un hilo';
    if (!fs.includes(a) || !fs.includes(b) || !fs.includes('float fo;')) return {};
    return {
      fs: fs
        .replace('float fo;', () => 'float fo;uniform highp vec2 uMw;uniform vec3 uMg;')
        .replace(
          a,
          () =>
            a +
            `float plR=length(ra),plF=smoothstep(5000.,70000.,plR),plD=uMw.y*(m.x-uMw.x)+15.*sin(m.y*${DOS4 * 5}+.6)+(tx(m+7000.,47000.,0)-.5)*26000.*smoothstep(3000.,20000.,plR)+(tx(m.yx,210000.,0)-.47)*330000.*plF,plW=max(fo*1.2,4.),plM=smoothstep(-plW,plW,plD);
  gc=mix(gc,vec3(.62,.55,.36),(1.-smoothstep(60.+plW,90.+plW*2.,abs(plD+40.)))*.8);gc=mix(gc,mix(uMg*vec3(1.6,.80,.84)+.02,vec3(.022,.125,.235),smoothstep(100.,9000.,plD)),plM);`,
        )
        .replace(
          b,
          () =>
            ' {vec3 pV=normalize(-d+vec3(0.,.0,0.)),pH=normalize(pV+uSun);float pS=pow(max(dot(n,pH),0.),90.);sue+=ti*plM*som*(pS*.75+pow(max(dot(n,pH),0.),14.)*.10);}\n' +
            b,
        ),
    };
  });
  // lo que está abajo del agua, visto desde arriba: el agua se va comiendo el color (primero el rojo) y pone el suyo.
  // Si quien mira está adentro de un cuarto seco, lo que hay en ese cuarto no tiene agua en el medio
  const HONDO = `uniform highp vec3 uMc,uMd;
vec3 plHondoA(vec3 c,highp vec3 w,highp vec3 ojo,highp float nv){highp float h=nv-w.y;if(h<=0.||uMt.w>.5)return c;highp vec3 v=normalize(w-ojo);if(uSn>.5&&plSale(ojo,v)>=length(w-ojo)-.3)return c;float q=1.-(1.-v.y*v.y)/1.777,p=h/sqrt(max(q,.05));vec3 T=exp(-(p+h*.7)*uMc);return c*T+uMd*mix(vec3(1.),vec3(.45,.44,.80),smoothstep(3.5,13.,h))*(1.-exp(-p*(uMc.g+uMc.b)*.9));}
vec3 plHondo(vec3 c,highp vec3 w,highp vec3 ojo){return plHondoA(c,w,ojo,uMr.w);}
`;
  const meter = (t, de, a) => {
    if (typeof de === 'string' ? !t.includes(de) : !de.test(t))
      throw new Error('No encontré qué cambiar: ' + String(de).slice(0, 40));
    return t.replace(de, a);
  };
  // dónde hay matas y dónde arena, cerca del campo: islas de pasto cada vez más ralas (1: pasto, 0: arena). Pide vn
  const MATAS = `float plRalo(float d){return smoothstep(-plAn,-plAn+27.,d);}
float plMata(vec2 q,float d){if(uCi.w>.5)return -1.;return vn(q*.109375)*.30+vn(q*.53125)*.42+vn(q*1.703125)*.28-mix(-.12,.80,plRalo(d))-.5*smoothstep(-plAn+20.,-plAn+32.,d);}
`;
  // lo mismo en la compu, para no mandarle a la placa las que no crecen (pasto.js). Con un margen: las dudosas las decide el dibujo
  {
    const ru = (x, z) => {
        x -= 0.5;
        z -= 0.5;
        const a = Math.floor(x),
          b = Math.floor(z),
          f = x - a,
          g = z - b,
          q = (i, j) => nz[((j & 63) << 6) | (i & 63)] / 255;
        return (q(a, b) * (1 - f) + q(a + 1, b) * f) * (1 - g) + (q(a, b + 1) * (1 - f) + q(a + 1, b + 1) * f) * g;
      },
      s = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
      m4 = x => ((x % 4096) + 4096) % 4096;
    MUNDO.matas = (x, z, C) => {
      const X = x + C / 2 + WR.x,
        Z = z + C / 2 + WR.z;
      return costa(X, Z) + C * 0.8 > -anchoEn(X, Z);
    };
    MUNDO.matasDe = () => CFG.lado + ',' + CFG.lejos + ',' + (MAPA && enMapa ? 1 : 0);
    MUNDO.mata = (x, z, sd) => {
      const d = costa(x + WR.x, z + WR.z),
        // si la costa sale del mapa, el dibujo la lee de una foto y puede diferir en unos centímetros: más margen
        A = anchoEn(x + WR.x, z + WR.z),
        mg = MAPA && enMapa ? 0.05 : 0.015;
      if (d <= -A + 0.3) return true;
      if (d > -25.6) return false;
      const X = m4(x),
        Z = m4(z),
        r = s(-A, -A + 27, d);
      return ru(X * 0.109375, Z * 0.109375) * 0.3 + ru(X * 0.53125, Z * 0.53125) * 0.42 + ru(X * 1.703125, Z * 1.703125) * 0.28 - (-0.12 + 0.92 * r) - 0.5 * s(-A + 20, -A + 32, d) + (sd - 0.5) * 0.07 > -mg;
    };
  }
  const SECO = 'vec3(.50,.47,.26)'; // el pasto de los médanos es más amarillo
  // donde empieza la arena, el suelo de siempre no se dibuja. La arena sigue unos metros abajo de él: si terminaran justo juntos,
  // por la rendija se vería el cielo
  for (const n of ['suelo', 'suelo liviano', 'carretera', 'carretera liviano'])
    MOTOR.shader(n, ({ fs }) => ({
      fs: meter(fs, 'void main(){', () => FORMA + 'void main(){if(plCosta(vW.xz)>-plAn+1.)discard;'),
    }));
  // el pasto se va perdiendo en los médanos, y sigue la forma del terreno
  MOTOR.shader('pasto', ({ vs }) => ({
    vs: meter(
      meter(
        meter(
          meter(vs, 'vC = gg * (', () => 'vC = mix(gg, ' + SECO + ', plRalo(plD) * .6) * ('),
          /void main\(\) ?\{/,
          () => FORMA + MATAS + 'void main(){',
        ),
        'const float gy = 0.;',
        () => 'highp float plD=plCosta(bp);if(plD>-26.){gl_Position=vec4(2.,2.,2.,1.);return;}float plM=1.;if(plD>-plAn){plM=plMata(bq,plD)+(sd-.5)*.07;if(plM<0.){gl_Position=vec4(2.,2.,2.,1.);return;}}highp float gy=plD>-plAn?plTerr(plD,bp.y):0.;',
      ),
      'h *= fl',
      () => 'if(plD>-plAn)h*=.55+.55*smoothstep(0.,.16,plM);h *= fl',
    ),
  }));
  MOTOR.shader('pasto liviano', ({ vs }) => ({
    vs: meter(
      meter(
        meter(vs, 'void main(){', () => FORMA + MATAS + 'void main(){'),
        'float ao=mix(',
        () => 'gg=mix(gg,' + SECO + ',plRalo(plCosta(bp))*.6);float ao=mix(',
      ),
      'gl_Position=uVP*vec4(p,1.);',
      () =>
        '{highp float D=plCosta(bp);if(D>-plAn){float M=plMata(bq,D)+(sd-.5)*.07;if(M<0.||D>-26.){gl_Position=vec4(2.,2.,2.,1.);return;}p.y=p.y*(.55+.55*smoothstep(0.,.16,M))+plTerr(D,bp.y);}}gl_Position=uVP*vec4(p,1.);',
    ),
  }));
  for (const n of ['personaje', 'personaje liviano'])
    MOTOR.shader(n, ({ fs }) => ({
      fs: meter(
        meter(fs, 'void main(){', () => FORMA + HONDO + MOJAGL + 'void main(){'),
        '/*FOCO-N*/',
        () => '/*FOCO-N*/o.rgb=plHondoA(plMoja(o.rgb,vW,vN,vT),vW,uEye,plNiv());',
      ),
    }));

  // la espuma: los bordes de burbujas de varios tamaños (salen de la textura de las nubes). 1 es donde más dura
  const ENCAJE = `float plEnc(vec2 w){vec3 a=texture(uOl,vec3(w/5.6,1.)).xyw,b=texture(uOl,vec3(mat2(.8,.6,-.6,.8)*w/2.3+.37,1.)).xyz;return clamp(a.x*.40+b.x*.27+b.y*.21+b.z*.12+(a.z-.5)*.16,0.,1.);}
// lo mismo, con lo que cambia el lugar de un punto a otro ya calculado: para usarlo adentro de un "if"
float plEncG(vec2 w,vec2 x,vec2 y){const mat2 M=mat2(.8,.6,-.6,.8);vec3 a=textureGrad(uOl,vec3(w/5.6,1.),x/5.6,y/5.6).xyw,b=textureGrad(uOl,vec3(M*w/2.3+.37,1.),M*x/2.3,M*y/2.3).xyz;return clamp(a.x*.40+b.x*.27+b.y*.21+b.z*.12+(a.z-.5)*.16,0.,1.);}
float plFoamS(float cu,float en,float a){float u=1.-cu;return smoothstep(u-a,u+.16+cu*.25+a,en)*smoothstep(0.,.08+a*.6,cu)*(.55+.45*cu);}
float plFoam(float cu,float en){return plFoamS(cu,en,0.);}
`;

  // el mod "construir" toma todo lo que está más abajo del pasto como un sótano, a oscuras. La playa baja, pero es al aire libre.
  // Él suma lo suyo recién cuando hay algo construido, así que esto va después
  let destapada = false;
  MOTOR.cuando('cuadro', () => {
    // desde la versión 9 lo resuelve él
    if (destapada || !window.CONSTRUIR || CONSTRUIR.mar || !MOTOR.shaders.some(s => s.pieza === 'construir' && s.nombre === '*'))
      return;
    destapada = true;
    const era = MOTOR.actual,
      destapar = t => {
        const i = t.indexOf('uniform highp sampler2DShadow uCoS;');
        if (i < 0) return t;
        if (t.includes(FORMA)) t = t.replace(FORMA, '');
        return (
          (t.slice(0, i) + FORMA + 'bool plMar(highp vec2 w){return plCosta(w)>-plAn;}\n' + t.slice(i))
            .replace('float coAdentro(highp vec3 w){', '$&if(w.y<0.&&plMar(w.xz))return 0.;')
            // y todo el pasto de alrededor de una casa le quedaba apenas más oscuro, con un borde recto
            .replace('smoothstep(.0,.06,t.x-w.y)', 'smoothstep(.04,.10,t.x-w.y)')
            .replace('float coHondo(highp vec3 w){', '$&if(w.y<0.&&plMar(w.xz))return 1.;')
            .replace('if(w.y<-.05){highp vec3 L', 'if(w.y<-.05&&!plMar(w.xz)){highp vec3 L')
            .replace('w.y<-.3)return vec3(0.);', '(w.y<-.3&&!plMar(w.xz)))return vec3(0.);')
            .replace('if(w.y<-.25)continue;', 'if(w.y<-.25&&!plMar(w.xz))continue;')
        );
      };
    MOTOR.actual = 'playa';
    MOTOR.shader('*', ({ nombre, vs, fs }) => (/^construir/.test(nombre) ? {} : { vs, fs: destapar(fs) }));
    MOTOR.actual = era;
  });

  // ==================== 4. la arena y el fondo ====================
  // una rueda alrededor de la cámara: casilleros chiquitos cerca, enormes lejos. La usan la arena y el mar
  function rueda(radios, vueltas) {
    const V = [],
      I = [];
    for (let i = 0; i <= radios; i++) for (let j = 0; j < vueltas; j++) V.push(i / radios, (j + (i & 1) * 0.5) / vueltas);
    for (let i = 0; i < radios; i++)
      for (let j = 0; j < vueltas; j++) {
        const a = i * vueltas + j,
          b = i * vueltas + ((j + 1) % vueltas),
          c = a + vueltas,
          d = b + vueltas;
        i & 1 ? I.push(a, d, b, a, c, d) : I.push(a, c, b, b, c, d);
      }
    const v = vao(V, 2),
      e = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { v, n: I.length };
  }
  const RUEDA_ = [],
    RUEDAS = () => (enLiviano() ? (RUEDA_[1] ||= rueda(64, 88)) : (RUEDA_[0] ||= rueda(116, 176)));
  // de 0,3 m a uFar metros
  const LUGAR = `uniform mat4 uVP;uniform highp vec3 uEye;uniform highp float uFar;layout(location=0) in vec2 aP;
highp vec2 lugar(out highp float r){r=aP.x<.001?0.:.35*pow(uFar/.35,aP.x);highp float a=aP.y*${TAU};if(aP.x>.999)r=60000.;return uEye.xz+vec2(cos(a),sin(a))*r;}
`;
  const ARENA_VS = `#version 300 es
precision highp float;${LUGAR}${FORMA}${OLAS}out vec3 vW;out highp float vD;out vec2 vP;out vec3 vO;
// la distancia a la orilla, la pendiente y hasta dónde llega la ola cambian de a poco: se calculan en cada punta de la malla y no en cada punto de la imagen
void main(){float r;vec2 w=lugar(r);float d=plCosta(w),an=plAn,y=plTerr(d,w.y),e=max(.3,r*.02);vD=d;vP=vec2(plTerr(d+e,w.y)-y,plTerr(d,w.y+e)-y)/e;vO=plOrilla(w.y);vW=vec3(w.x,y,w.y);gl_Position=uVP*vec4(vW,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);
 // tierra adentro no hay arena: esos pedazos ni se mandan. Se tiraban recién punto por punto, y costaba casi como dibujarlos
 if(r<900.&&d<-an-6.-r*.25)gl_Position=vec4(2.,2.,2.,1.);}`;
  const ARENA_FS = liv => `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW;in highp float vD;in vec2 vP;in vec3 vO;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC,uTop;uniform sampler2DArray uOl,uHu;uniform highp vec3 uHc;uniform vec3 uMv;uniform float uGk;out vec4 o;
${GLSL.aire}${liv ? GLSL.sombrasLiv : GLSL.sombras}${GLSL.nubes}${GLSL.ruido}${FORMA}${OLAS}${HONDO}${ENCAJE}
${MATAS}uniform float uPa,uT;
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float dist=length(vW-uEye),d=vD;if(uCi.w>.5||dist>900.)d=plCosta(vW.xz);else{plP=vW.xz;plAn=uMr.z;}if(d<-plAn-6.)discard;
 vec2 bp=mod(vW.xz,4096.),gX=dFdx(vW.xz),gY=dFdy(vW.xz);float cerca=1.-smoothstep(10.,38.,dist),y=vW.y;
 // la tierra del pasto, igual que la del resto del mundo
 // pasando los médanos ya no hay pasto, y lejos de la orilla no llega la ola: ahí esas cuentas se saltean
 bool pasto=d<-plAn+33.;vec3 gc=vec3(0.);
 if(pasto){float dry=smoothstep(.42,.74,vn(bp*.046875)*.65+vn(bp*.171875+9.)*.35);gc=mix(mix(vec3(.25,.38,.13),vec3(.35,.45,.16),vn(bp*.296875)),vec3(.56,.50,.26),dry*.85);
 gc=mix(vec3(dot(gc,vec3(.3,.59,.11))),gc,.80)*vec3(1.03,.97,.96);gc=mix(gc,${SECO},plRalo(d)*.6);}
 float n1=vn(bp*.109375),n2=vn(bp*.90625),n3=vn(bp*4.75),gr=cerca>0.?mix(.5,gh(floor(bp*22.))*.6+gh(floor(bp*9.))*.4,cerca):.5;
 vec3 ar=mix(vec3(.690,.600,.440),vec3(.620,.520,.365),n1*.55+n2*.45)*(.88+.24*gr);
 // piedritas y conchillas, en la línea donde las deja el agua
 if(dist<30.){vec2 q=bp*7.,i=floor(q);float g=gh(i+3.),lin=exp(-pow((d+13.+n1*7.)/5.,2.))*.75+.12;if(g>1.-.09*lin){float c=1.-smoothstep(.16,.30,length(fract(q)-.5+(gh(i)-.5)*.3));ar=mix(ar,mix(vec3(.80,.74,.66),vec3(.42,.37,.33),gh(i+9.)),c*cerca);}}
 float m=pasto?1.-smoothstep(-.13,.05,plMata(bp,d)+(n3-.5)*.07):1.;
 // inclinación: la del terreno y las arruguitas que hace el viento
 float gz=vP.x;highp vec2 pD=plDir(vW.xz);float gx=gz*pD.x;gz=gz*pD.y+vP.y;
 vec3 O=vO;if(uPlN>.5&&d>-34.&&d<14.)O.xy-=smoothstep(.03,.22,y-plTerr0(d,vW.z))*40.;float seco=smoothstep(O.y-.5,O.y+3.4+n1*2.,-d+(n1-.5)*3.6+(n2-.5)*1.6);
 ${liv ? '' : 'float ru=cos(bp.x*17.+bp.y*4.+n2*9.+n1*21.)*cerca*seco*m*smoothstep(.35,.65,n1+.12);gx-=ru*.11;gx+=(n3-.5)*.10*cerca;'}
 vec4 hp=vec4(0.);if(uHc.z>.5&&dist<30.){vec2 k=abs(vW.xz-uHc.xy);float b=(1.-smoothstep(14.,15.8,max(k.x,k.y)))*(1.-smoothstep(18.,30.,dist));if(b>0.){highp vec2 q=vW.xz/${L_HU}.;const float t=${(1.4 / N_HU).toFixed(6)};hp=textureLod(uHu,vec3(q,0.),0.)*b;vec2 a=textureLod(uHu,vec3(q+vec2(t,0.),0.),0.).rb-textureLod(uHu,vec3(q-vec2(t,0.),0.),0.).rb,c=textureLod(uHu,vec3(q+vec2(0.,t),0.),0.).rb-textureLod(uHu,vec3(q-vec2(0.,t),0.),0.).rb;vec2 h=vec2(-.055,.026)*b/(2.*t*${L_HU}.)*(1.-smoothstep(.1,.5,uMr.w-y));gx+=dot(a,h);gz+=dot(c,h);}}
 vec3 n=normalize(vec3(-gx,1.,-gz));
 float ag=max(max(1.-seco,hp.g),uMv.x*(.72+.28*n1));ar*=1.-.20*hp.r;ar=mix(ar,ar*vec3(.66,.62,.59),ag*(1.-.62*smoothstep(0.,.5,uMr.w-y)));vec3 b=ar;
 float sh=chSh(vW),so=chAo(vW),som=sh*mix(.3,1.,cloudSun(vW)),l=mix(.55,1.,smoothstep(0.,.5,uSun.y))*clamp(dot(n,uSun)/max(uSun.y,.12),0.,1.6);
 float fo=0.,ca=1.,hu=max(uMr.w-y,0.);
 ${
   liv
     ? 'ca=1.;'
     : `if(hu>.02&&hu<9.){vec2 q=vW.xz+uSunK.xz*hu*.7,z=(textureGrad(uOl,vec3(q/16.,0.),gX/8.,gY/8.).rg-.5)*.9;const mat2 M=mat2(.8,.6,-.6,.8);float mi=exp2(hu*.35);float t=uMt.z*.055,a=textureGrad(uOl,vec3((q+z)/7.7+vec2(t,t*.6),1.),gX*mi/7.7,gY*mi/7.7).x,b2=textureGrad(uOl,vec3(M*(q-z)/6.1-vec2(t*.8,-t),1.),M*gX*mi/6.1,M*gY*mi/6.1).x;float k=min(a,b2);k=smoothstep(.42,.95,k);ca=mix(1.,.90+k*k*.85*exp(-hu*.13),smoothstep(.02,.5,hu)*(1.-smoothstep(4.,9.,hu))*(1.-smoothstep(25.,80.,dist)));}`
 }
 b*=so;vec3 c=b*(uAmb+uSunC*som*l*ca)*.95;
 // la tierra del campo, con la misma cuenta que el suelo de siempre: si no, se nota la unión
 if(m<.999){${liv ? 'float gg=dist<40.?mix(vn(bp*7.3),.5,smoothstep(12.,40.,dist)):.5;vec3 bg=gc*(.95+gg*.16)' : 'float gg=mix(gh(floor(bp*9.))*.5+gh(floor(bp*3.125))*.5,.5,smoothstep(12.,40.,dist)),gw=sin(uT*1.3+dot(bp,vec2(.8,.45))*.22)*.5+.5;vec3 bg=gc*(.92+gg*.16+gw*gw*.06)'};
  bg*=so*mix(1.,.72+.56*vn(bp*.0071+3.),smoothstep(40.,300.,uEye.y));c=mix(bg*(uAmb+uSunC*som*mix(.55,1.,smoothstep(0.,.5,uSun.y))*mix(uPa,.80,smoothstep(12.,34.,dist)))*mix(.9,.95,smoothstep(8.,40.,dist)),c,m);b=mix(bg,b,m);}
 // el agua finita que corre por la arena: brilla, y la espuma va en el borde
 // nunca más angosta que un punto de la imagen: si no, de lejos sale cortada en rayitas
 float x=O.x+d,aE=max(.17,fwidth(x)*.9);if(d<5.&&(x>0.||ag>.01)&&(x>-9.||uMv.x>.02)){vec3 v=normalize(uEye-vW);float lam=smoothstep(0.,.25,x)*(1.-smoothstep(-.6,1.6,d));vec2 k=(textureGrad(uOl,vec3(vW.xz/5.,0.),gX/2.5,gY/2.5).rg-.5)*.5*lam;vec3 nn=normalize(vec3(-gx-k.x,1.,-gz-k.y));
  float F=(.02+.98*pow(1.-max(dot(nn,v),0.),5.))*mix(max(.55*ag*(1.-smoothstep(1.5,5.,-d-O.x)),.30*uMv.x*(.4+.6*n2)),1.,lam);vec3 R=reflect(-v,nn);R.y=abs(R.y);vec3 sk=mix(hz(R),uTop,max(pow(R.y,.45)-.06,0.));
  float sp=pow(max(dot(normalize(v+uSun),nn),0.),180.)*som;c=mix(c,c*vec3(.86,.93,.95),lam);c=mix(c,sk,F);c+=uSunC*sp*F*6.*max(lam,ag*.5);
  float en=plEncG(vW.xz-pD*x*.12,gX,gY),cu=(exp(-pow((x-.14)/aE,2.))*.80*mix(1.,.17/aE,.35)+lam*exp(-x*.30)*.50)*(.5+.5*O.z);{float eo;plAgua(d,vW.xz,eo);cu=max(cu,eo*.46*smoothstep(0.,.25,x));}fo=plFoam(cu,en)*smoothstep(.2,1.2,O.x);}
 c=mix(c,vec3(.93,.95,.95)*(uAmb+uSunC*som*.75)*.88,fo*(1.-smoothstep(.5,2.5,d)));
 /*FOCO c;b;vW*/c=plHondo(c,vW,uEye);
 float f=clamp((dist-24.)/196.,0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*mix(.74,.5,smoothstep(-6.,30.,d)));
 if(uEye.y>8.)c=mix(c,hz(vW-uEye),smoothstep(480.*uGk,1130.*uGk,length(vW.xz-uEye.xz))*smoothstep(8.,60.,uEye.y));o=vec4(c,1.);}`;
  const P_ARENA = segunModo(
    () => prog(ARENA_VS, ARENA_FS(false), 'playa arena'),
    () => prog(ARENA_VS, ARENA_FS(true), 'playa arena liviano'),
  );

  // las cuentas que dependen de los puntos vecinos van antes. No se reusa donde corre el agua finita ni alrededor de los personajes y su sombra
  MOTOR.memoria('playa arena', {
    ...MEM_SUELO,
    cambios: [...MEM_SUELO.cambios, ['fwidth(x)', '(abs(dot(mmX,pD))+abs(dot(mmY,pD)))']],
    fresco: '(vD+vO.x>-.5&&vD<3.)||mmPj(vW)',
  });

  // ==================== 5. el mar ====================
  const MAR_VS = () => `#version 300 es
precision highp float;precision highp sampler2DArray;${LUGAR}${FORMA}${OLAS}${SIMGL}out vec3 vW;out vec2 vI;out float vR;out highp vec2 vD;
void main(){float r,e,q;vec2 w=lugar(r);float d=plCosta(w),y=uMr.w;vD=vec2(d,plTerr(d,w.y));vI=vec2(0.);
 if(d>-22.&&r<700.){y=plAgua(d,w,e);float h=max(.18,r*.012);highp vec2 pD=plDir(w);vI=vec2(plAgua(d+pD.x*h,w+vec2(h,0.),q)-y,plAgua(d+pD.y*h,w+vec2(0.,h),q)-y)/h;float k=1.-smoothstep(260.,700.,r);y=mix(uMr.w,y,k);vI*=k;}if(uSc.z>.5&&d>-3.)y+=plSiH(w)*smoothstep(-3.,1.,d);
 vR=r;vW=vec3(w.x,y,w.y);gl_Position=uVP*vec4(vW,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);if(r<900.&&(d<-21.-r*.25||(d<-7.-r*.15&&y<vD.y-.35)))gl_Position=vec4(2.,2.,2.,1.);}`;
  // el cielo reflejado, con las mismas nubes que se ven arriba
  const REFLEJO = liv => `uniform vec3 uTop,uClC,uClD;uniform vec2 uCO;uniform sampler2D uNb;uniform vec4 uMo;uniform float uVe;
vec3 plCielo(vec3 r,float bo){r.y=max(r.y,.001);vec3 h=hz(r),c=mix(h,uTop,clamp(pow(r.y,.45)-.06,0.,1.));
 ${
   liv
     ? ''
     : `if(uVe>.01){vec2 m=r.xz/(r.y+.05)*800.+uCO;float l=clamp(4.+log2(1./(r.y+.05))+bo*3.,3.5,8.);float n=textureLod(uNb,mat2(.8,.6,-.6,.8)*m/5400.,l).r*.80+textureLod(uNb,mat2(.35,.94,-.94,.35)*(m+uMo.xy)/23000.+.37,max(l-1.6,2.)).r*.34+uMo.w;
  float a=smoothstep(.46,.78,n)*smoothstep(.0,.14,r.y)*uVe;c=mix(c,mix(mix(uClD,uClC,clamp(1.05-(n-.62)*2.2,.25,1.)),h,.25),a*.9);}`
 }
 return c;}
`;
  // pil: la misma agua, pero quieta y a la altura que sea, para una pileta
  const MAR_FS = (liv, pil) => `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW;in vec2 vI;in float vR;${pil ? '' : 'in highp vec2 vD;'}uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform sampler2DArray uOl;uniform float uGk,uLl;uniform vec4 uAn[8];uniform vec3 uMv;uniform highp vec4 uLz[8];uniform vec3 uLc[8];uniform int uLn;out vec4 o;${pil ? 'uniform highp vec3 uOf;uniform vec3 uPc;' : ''}${liv ? '' : 'uniform highp mat4 uVP;uniform sampler2DArray uCo;uniform highp sampler2DArray uCz;uniform highp vec4 uVi;'}
${GLSL.aire}${liv ? GLSL.sombrasLiv : GLSL.sombras}${GLSL.nubes}${GLSL.ruido}${FORMA}${OLAS}${HONDO}${REFLEJO(liv)}${ENCAJE}${SIMGL}${SIMFS}
${liv ? '' : 'float plLin(highp float z){return z>=1.?1e5:uVi.z*uVi.w/(uVi.w-z*(uVi.w-uVi.z));}\n'}vec4 ol(vec2 p,float b){return texture(uOl,vec3(p,0.),b);}
void main(){${
    pil
      ? 'vec2 vK=vec2(0.);float d=300.,dist=length(vW-uEye),e=0.,co=1.6;bool ab=uEye.y<vW.y;highp float Y0=vW.y;'
      : 'vec2 vK=vI;float dist=length(vW-uEye),d=vD.x,te=vD.y;if(uCi.w>.5||dist>900.){d=plCosta(vW.xz);te=plTerr(d,vW.z);}if(d<-20.)discard;bool ab=uMt.w>.5;float e,y=plAgua(d,vW.xz,e),co=y-te;if(co<.004||(uSn>.5&&plSeco(vW)>0.))discard;highp float Y0=uMr.w;'
  }
 vec3 v=(uEye-vW)/dist;vec2 w=vW.xz;
 // olitas de tres tamaños. De lejos se promedian solas, y lo que se pierde en forma se gana en brillo desparramado
 vec4 a=ol(w/16.,0.),b=ol(mat2(.6,.8,-.8,.6)*w/5.1+.31,0.);vec2 s=(a.rg-.5)*.62+(mat2(.6,-.8,.8,.6)*(b.rg-.5))*.40;float al=a.b;
 ${liv ? '' : 'vec4 g=ol(mat2(.94,.34,-.34,.94)*w/83.+.17,0.);s+=(mat2(.94,-.34,.34,.94)*(g.rg-.5))*.55;al=al*.6+g.b*.4;'}
 float somero=smoothstep(.0,1.6,co);s*=mix(.35,1.,somero)*mix(.75,1.3,min(uMt.y*.55,1.));
 // lo que mide en el agua un punto de la imagen. Las olitas más chicas que eso se promedian: si no, de lejos el mar se parte en barras
 float fw=max(length(dFdx(w)),length(dFdy(w)));s/=1.+fw*fw*.16;
 // ráfagas: manchas rugosas que corren, y otras casi lisas
 float gu=textureLod(uNb,w/1024.+vec2(uMt.z*-.004*uMr.y,uMt.z*.0015),2.).r*.6+textureLod(uNb,w.yx/256.+vec2(uMt.z*.004,0.),2.).r*.4;gu=smoothstep(.36,.64,gu);s*=mix(1.,mix(.50,1.40,gu),smoothstep(10.,50.,d));${pil ? 's*=.20;' : ''}
 if(uLl>.02){vec2 q=w*3.2,i=floor(q);float t=uMt.z*2.4+plAz(i.x*7.+i.y*13.,3.)*9.,j=fract(t),r=length(fract(q)-.5);s+=(fract(q)-.5)/(r+.01)*sin((r-j*.5)*34.)*exp(-pow((r-j*.5)*9.,2.))*(1.-j)*uLl*.5*(1.-smoothstep(8.,24.,dist));}
 float an=0.;${FINO ? '' : 'for(int i=0;i<8;i++){vec4 q=uAn[i];if(q.w<=0.)continue;vec2 r=w-q.xy;float l=length(r),x=l-q.z*2.2,k=q.w*exp(-x*x*2.5)*exp(-q.z*.9);s+=r/(l+.05)*sin(x*7.)*k*.55;an+=q.w*exp(-q.z*1.3)*(1.-smoothstep(.2+q.z*1.6,.6+q.z*1.9,l));}'}
 vec4 si=plSi(w);an+=si.w;vK+=si.yz*mix(1.,.5,smoothstep(20.,60.,dist));float baja=1./(1.+dist*dist*.00002);vec3 n=normalize(vec3(-vK.x-s.x*baja,1.,-vK.y-s.y*baja));
 float sol=chSh(vW)*mix(.3,1.,cloudSun(vW));vec3 luz=uAmb+uSunC*sol*mix(.55,1.,smoothstep(0.,.5,uSun.y));
 // espuma: la de la ola que rompió, la de las crestas y la de los chapuzones, siempre como un encaje
 float bo=smoothstep(10.,260.,dist),en=plEnc(w+s*.7),cr=smoothstep(.28,.95,(vW.y-Y0)/max(uMt.y,.3)+(al-.5)*.5)*smoothstep(1.0,1.9,uMt.y)*smoothstep(26.,70.,d)*(1.-smoothstep(200.,600.,dist));
 float n1p=vn(w*.19+7.),cu=clamp(e*mix(.46,.80*(.75+.35*n1p),smoothstep(0.,8.,d))+(1.-exp(-an*1.15))*.86+cr*.50+(1.-smoothstep(.02,.22,co))*.20*(1.-bo)*smoothstep(2.,6.,d),0.,1.),es=plFoamS(cu,en,min(fw*.09,.35));
 // lo que alumbran las lámparas de cerca: tiñe el agua y la espuma. Lo completa focos.js, y Construir con las de las casas
 vec3 la=vec3(0.);/*FOCO la;vec3(1.);vW*/la/=1.+max(la.r,max(la.g,la.b))*.9; // con muchas juntas no se quema a blanco
 if(ab){ // desde abajo: por arriba se ve el cielo apretado en un círculo; más al costado, el agua se refleja a sí misma
  vec3 m=-n,r=refract(-v,m,1.333);vec3 c=uMd*1.15;if(dot(r,r)>.01){float F=pow(1.-max(dot(v,m),0.),5.);r.y=abs(r.y);vec3 k=plCielo(r,.6);float so=pow(max(dot(r,uSun),0.),60.)*sol;c=mix(k*vec3(.80,.97,1.)+uSunC*so*1.4,c,clamp(F*8.,0.,1.));}
  c=mix(c,c*.62+.10*luz,es)+la*(.10+.30*es);o=vec4(c,1.);return;}
 float nv=max(mix(dot(n,v),v.y,.3),.02),F=.02+.98*pow(1.-nv,5.)*mix(1.,.80,bo);
 vec3 R=reflect(-v,n);R.y=abs(R.y)+.02*bo;R=normalize(R);vec3 re=plCielo(R,bo);
 ${
   liv
     ? ''
     : `// lo que hay cerca se refleja: se camina por el rayo hasta que choca con algo de lo ya dibujado
 float zs=plLin(gl_FragCoord.z);if(dist<70.&&uVi.x>0.&&F*smoothstep(0.,.10,co)>.03){float t=.12,pa=.12;for(int i=0;i<20;i++){vec4 h=uVP*vec4(vW+R*t,1.);if(h.w<.1)break;vec2 q=h.xy/h.w*.5+.5;if(q.x<0.||q.x>1.||q.y>1.||q.y<0.)break;float zr=h.w,ze=plLin(textureLod(uCz,vec3(q,0.),0.).r);
   if(zr>ze+.02){if(zr-ze<.35+t*.35){float a0=t-pa,a1=t;for(int k=0;k<4;k++){float m=(a0+a1)*.5;vec4 g=uVP*vec4(vW+R*m,1.);vec2 e=g.xy/g.w*.5+.5;if(g.w>plLin(textureLod(uCz,vec3(e,0.),0.).r)+.02){a1=m;q=e;}else a0=m;}
     vec2 b=min(q,1.-q);re=mix(re,textureLod(uCo,vec3(q,0.),0.).rgb,smoothstep(0.,.07,min(b.x,b.y))*(1.-smoothstep(40.,70.,dist)));}break;}
   pa=t*.32;t+=pa;}}`
 }
 // el sol en el agua
 float ro=mix(${liv ? '.20' : '.13'},.25,bo),a2=ro*ro*ro*ro,nh=max(dot(normalize(v+uSun),n),0.),D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.)),vh=max(dot(v,normalize(v+uSun)),0.),sp=min(D*.25*(.02+.98*pow(1.-vh,5.))/max(nv,.10),6.)*sol*step(.0,uSun.y);
 // la luz que atraviesa la cresta antes de romper
 float tr=clamp((vW.y-Y0)*1.5,0.,1.)*pow(max(dot(-v,normalize(uSun+vec3(0.,.2,0.))),0.),3.)*.9+clamp((vW.y-Y0)*.55,0.,.35);
 float A=clamp(F*smoothstep(0.,.10,co),0.,1.);vec3 c=re*A+uSunC*sp*smoothstep(0.,.1,co);float op=A;
 float tu=tr*(1.-A)*.65;c+=(uMd*1.9${pil ? '' : '+vec3(.0,.06,.05)'})*luz*tu;op+=tu;
 c+=la*vec3(.36,.38,.40)*(1.-A);
 // y se reflejan, estiradas por las olitas. Donde no llega su luz (del otro lado de una pared) tampoco se ven
 float lv=smoothstep(.004,.07,max(la.r,max(la.g,la.b)));if(lv>0.)for(int i=0;i<8;i++){if(i>=uLn)break;highp vec3 l=uLz[i].xyz-vW;highp float q=dot(l,l)*uLz[i].w;if(q>=1.)continue;l=normalize(l);vec3 h2=normalize(v+l);
  float r2=${liv ? '.0016' : '.0009'},k2=max(dot(h2,n),0.),D2=r2/(3.14159*pow(k2*k2*(r2-1.)+1.,2.));c+=uLc[i]*min(D2*.25*(.02+.98*pow(1.-max(dot(v,h2),0.),5.))/max(nv,.10),3.)*(1.-q)*(1.-q)*lv*smoothstep(0.,.1,co);}
 vec3 fc=vec3(.95,.97,.97)*(luz+la)*.86*(.80+.20*smoothstep(.3,.8,en));float ea=es*mix(.94,.75,bo)*smoothstep(.0,.07,co);c=c*(1.-ea)+fc*ea;op=op*(1.-ea)+ea;
 float f=clamp((dist-24.)/196.,0.,1.),nb=f*.42+.40*smoothstep(260.,1300.*uGk,dist);c=c*(1.-nb)+hz(-v)*mix(1.,.9,f)*nb*op;
 if(uEye.y>8.){float k=smoothstep(480.*uGk,1130.*uGk,length(w-uEye.xz))*smoothstep(8.,60.,uEye.y);c=mix(c,hz(-v),k);op=mix(op,1.,k);}
 ${
   liv
     ? ''
     : `// lo de abajo se ve a través del agua, y el agua lo tuerce
 if(uVi.x>0.&&dist<90.${pil ? '&&uOf.y<.05' : ''}){vec2 q=gl_FragCoord.xy/uVi.xy;float ab2=1.-smoothstep(55.,90.,dist),gr=max(plLin(textureLod(uCz,vec3(q,0.),0.).r)-zs,0.);vec2 k=(n.xz-vec2(0.))*mat2(uVP[0].x,uVP[2].x,uVP[0].y,uVP[2].y);vec2 e=clamp(q+k*.085*smoothstep(0.,2.2,gr)/(1.+dist*.09),.001,.999);if(plLin(textureLod(uCz,vec3(e,0.),0.).r)<zs)e=q;c+=textureLod(uCo,vec3(e,0.),0.).rgb*(1.-op)*ab2;op+=(1.-op)*ab2;}`
 }
 ${pil ? '// de lejos no se ve el pozo: se dibuja una tapa del color del agua\n if(uOf.y>.05){c+=(uPc*luz*.62)*(1.-op);op=1.;}' : ''}
 o=vec4(c,op);}`;
  const P_MAR = segunModo(
    () => prog(MAR_VS(), MAR_FS(false), 'playa mar'),
    () => prog(MAR_VS(), MAR_FS(true), 'playa mar liviano'),
  );
  const PILETA_VS = () => `#version 300 es
precision highp float;precision highp sampler2DArray;layout(location=0) in vec3 aP;uniform mat4 uVP;uniform highp vec3 uOf,uEye;${SIMGL}out vec3 vW;out vec2 vI;out float vR;
void main(){vec3 p=aP+uOf;if(uSc.z>.5)p.y+=clamp(plSiH(p.xz),-.4,.3);vI=vec2(0.);vR=length(p-uEye);vW=p;gl_Position=uVP*vec4(p,1.);}`;
  const P_PILETA = segunModo(
    () => prog(PILETA_VS(), MAR_FS(false, true), 'playa pileta'),
    () => prog(PILETA_VS(), MAR_FS(true, true), 'playa pileta liviano'),
  );
  // el agua de una pileta es limpia: toma el color de adentro de la pileta y, con metros de agua, el celeste del agua de verdad,
  // que se come el rojo antes que el azul. En un hueco al mar (col: false) es la del mar
  const CLARA = [0.62, 0.65, 0.65];
  const aguaDePileta = (u, col) => {
    const mar = col === false,
      c = mar ? [0.035, 0.42, 0.5] : (col || CLARA).map((q, i) => q * [0.45, 0.58, 0.62][i]);
    if (u.uPc) gl.uniform3fv(u.uPc, mar ? [0.12, 0.42, 0.5] : (col || CLARA).map((q, i) => q * [0.7, 0.93, 0.98][i]));
    if (u.uMc) gl.uniform3fv(u.uMc, mar ? [0.24, 0.036, 0.024] : [0.11, 0.022, 0.006]);
    if (u.uMd)
      gl.uniform3fv(
        u.uMd,
        c.map((q, i) => q * (AMB[i] * 0.75 + SUNC[i] * 0.55 * Math.min(1, Math.max(LD[1], 0.1) * 1.6 + 0.25))),
      );
  };
  const ANILLOS = [], // chapuzones: { x, z, t, f }
    U_AN = new Float32Array(32);
  const crece = y => 1 + Math.max(0, y - 60) / 260;
  let CERCA_D = -1e9; // a cuánto está la orilla de quien mira
  MOTOR.pase('olitas', 104, v => {
    // lo de este cuadro, para todos los que preguntan por el mar
    const x = v.eye[0] + WR.x,
      z = v.eye[2] + WR.z,
      t = ahora(),
      d = costa(x, z);
    CERCA_D = d;
    hayMar = d > -1500 * crece(v.eye[1]) - 60 && v.eye[1] < 3900;
    U_MR[0] = clamp(CFG.lejos * CFG.lado - WR.x, -1e7, 1e7);
    enMapa = deMapa(x, z);
    U_MR[1] = enMapa ? 1 : CFG.lado;
    U_MR[2] = ANCHO;
    U_MR[3] = NIVEL;
    U_MT[0] = ((VEL_OLA * t) / LARGO_OLA) % 64;
    U_MT[1] = FU;
    U_MT[2] = t % 1000;
    hayPile = pileCerca(x, z);
    hayAgua = hayMar || hayPile;
    ojoPile = ojoCol = null;
    if (hayPile) {
      const r = encima(x, z, v.eye[1]);
      if (r && r.s !== undefined && v.eye[1] < r.s - 0.01 && v.eye[1] > r.g - 0.3)
        ((ojoPile = r.s), (ojoCol = r.mar ? false : r.col));
    }
    ojoAbajo =
      ojoPile !== null || (d > -20 && v.eye[1] < alturaAgua(d, x, z, t) - 0.02 && v.eye[1] > terreno(d, z, x) - 0.5) ? 1 : 0;
    // lo allanado que está más cerca de quien mira
    nLlanos = 0;
    if (LLANOS.length && hayMar) {
      const l =
        LLANOS.length <= N_LL
          ? LLANOS
          : LLANOS.map(q => [Math.hypot(Math.max(q[0] - x, x - q[2], 0), Math.max(q[1] - z, z - q[3], 0)), q])
              .sort((a, b) => a[0] - b[0])
              .slice(0, N_LL)
              .map(q => q[1]);
      nLlanos = l.length;
      l.forEach((q, i) => {
        U_PA.set([q[0] - WR.x, q[1] - WR.z, q[2] - WR.x, q[3] - WR.z], i * 4);
        U_PH.set([q[4], q[5]], i * 2);
      });
    }
    // los cuartos secos de las casas que hay en el agua: { x0, z0, x1, z1, y0, y1, vidrio }
    nSecos = 0;
    ojoSeco = false;
    if (hayMar)
      for (const o of SOBRE)
        for (const q of (o.secos && o.secos(x, z)) || []) {
          if (nSecos >= N_SE) break;
          U_SL.set([q.x0 - WR.x, q.z0 - WR.z, q.x1 - WR.x, q.z1 - WR.z], nSecos * 4);
          U_SM.set([q.y0, q.y1, q.vidrio, 0], nSecos++ * 4);
          const e = v.eye[1];
          if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && e > q.y0 && e < q.y1) ojoSeco = true;
        }
    U_MT[3] = drenar ? 1 : ojoAbajo;
    MAR.forEach((m, i) => (U_MF[i] = (m.w * t + m.f + m.kx * U_MR[1] * WR.x) % TAU));
    const q = AGUAS[CFG.agua],
      y = Math.max(LD[1], 0.1);
    for (let i = 0; i < 3; i++) {
      const to = window.CLIMA ? CLIMA.tormenta : 0;
      AG.come[i] = q.come[i] + to * 0.09;
      AG.color[i] =
        (q.color[i] + ([0.085, 0.165, 0.16][i] - q.color[i]) * to * 0.75) *
        (AMB[i] * 0.75 + SUNC[i] * 0.55 * Math.min(1, y * 1.6 + 0.25));
    }
    if (hayAgua && olCuadro !== performance.now()) {
      olCuadro = performance.now();
      hacerOlitas(t);
    }
  });
  const lejosDe = v => 1380 * crece(v.eye[1]);
  // antes que el suelo de siempre, que queda abajo: así lo que tapa la arena no se calcula
  MOTOR.pase('playa arena', 229, v => {
    if (!hayMar) return;
    const { p, u } = P_ARENA(),
      r = RUEDAS();
    gl.useProgram(p);
    cargarLuz(u, v);
    gl.uniform1i(u.uNz, 2);
    gl.uniform1f(u.uT, v.t % 1000);
    gl.uniform1f(u.uFar, lejosDe(v));
    gl.uniform1f(u.uGk, crece(v.eye[1]));
    gl.uniform3fv(u.uTop, TOP);
    gl.bindVertexArray(r.v);
    gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  });
  // una copia de lo que ya se dibujó, para reflejarlo y torcerlo
  const COP = { w: 0, h: 0 },
    U_CO = 22,
    U_CZ = 23;
  function copiar() {
    if (COP.w !== bw || COP.h !== bh) {
      if (COP.f) (gl.deleteFramebuffer(COP.f), gl.deleteTexture(COP.c), gl.deleteTexture(COP.z));
      Object.assign(COP, { w: bw, h: bh, f: gl.createFramebuffer(), c: gl.createTexture(), z: gl.createTexture() });
      gl.bindFramebuffer(gl.FRAMEBUFFER, COP.f);
      for (const [t, u, F, a, fi] of [
        [COP.c, U_CO, gl.RGBA8, gl.COLOR_ATTACHMENT0, gl.LINEAR],
        [COP.z, U_CZ, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, gl.NEAREST],
      ]) {
        gl.activeTexture(gl.TEXTURE0 + u);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, F, bw, bh, 1);
        for (const [p, q] of [
          [gl.TEXTURE_MIN_FILTER, fi],
          [gl.TEXTURE_MAG_FILTER, fi],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D_ARRAY, p, q);
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, a, t, 0, 0);
      }
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, SC.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, COP.f);
    gl.blitFramebuffer(0, 0, bw, bh, 0, 0, bw, bh, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, SC.f);
    gl.viewport(0, 0, bw, bh);
  }
  MOTOR.pase('playa mar', 240, v => {
    if (!hayMar || drenar) return;
    // sin la copia, el mar no busca qué reflejar de lo que hay cerca ni tuerce lo de abajo
    const copia = !enLiviano() && v.eye[1] < 60 && CERCA_D > -90;
    if (copia) copiar();
    const { p, u } = P_MAR(),
      r = RUEDAS();
    gl.useProgram(p);
    cargarMar(u, v, copia);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(-1, -2);
    gl.bindVertexArray(r.v);
    gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_INT, 0);
    gl.polygonOffset(0, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  });
  // las piletas: { v: vao, n: puntos, of: [x, y, z] }
  MOTOR.pase('playa piletas', 240.5, v => {
    if (!hayPile) return;
    const l = SOBRE.flatMap(o => (o.mallas && o.mallas(v)) || []);
    if (!l.length) return;
    const copia = !liviano();
    if (copia) copiar();
    const { p, u } = P_PILETA();
    gl.useProgram(p);
    cargarMar(u, v, copia);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.disable(gl.CULL_FACE);
    for (const q of l) {
      aguaDePileta(u, q.mar ? false : q.col);
      gl.uniform3fv(u.uOf, q.of);
      gl.bindVertexArray(q.v);
      gl.drawArrays(gl.TRIANGLES, 0, q.n);
    }
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  });
  function cargarMar(u, v, copia) {
    cargarLuz(u, v);
    vientos(u);
    gl.uniform1i(u.uNz, 2);
    if (u.uFar) gl.uniform1f(u.uFar, lejosDe(v));
    gl.uniform1f(u.uGk, crece(v.eye[1]));
    gl.uniform1f(u.uLl, window.CLIMA ? CLIMA.lluvia : 0);
    if (u.uVi) {
      gl.uniform4f(u.uVi, copia ? bw : 0, bh, v.n, v.f);
      gl.uniform1i(u.uCo, U_CO);
      gl.uniform1i(u.uCz, U_CZ);
    }
    gl.uniform3fv(u.uTop, TOP);
    if (u.uClC) {
      gl.uniform3fv(u.uClC, CLC);
      gl.uniform3fv(
        u.uClD,
        CLC.map((q, i) => q * [0.6, 0.645, 0.7][i] * 0.72 + HORB[i] * 0.24),
      );
      gl.uniform2f(u.uCO, v.eye[0] + WR.x + CT * 3.6, v.eye[2] + WR.z + CT * 1.4);
      gl.uniform1f(u.uVe, 1 - sua(420, 700, v.eye[1]));
    }
    U_AN.fill(0);
    ANILLOS.slice(-8).forEach((a, i) => U_AN.set([a.x - WR.x, a.z - WR.z, a.t, a.f], i * 4));
    if (u.uAn) gl.uniform4fv(u.uAn, U_AN);
    if (u.uLn) {
      gl.uniform1i(u.uLn, nLuces);
      gl.uniform4fv(u.uLz, U_LZ);
      gl.uniform3fv(u.uLc, U_LC);
    }
  }
  // las lámparas que se reflejan en el agua: las 8 más cercanas, de cualquier mod
  const U_LZ = new Float32Array(32),
    U_LC = new Float32Array(24);
  let nLuces = 0;
  MOTOR.pase('', 239, v => {
    if (!hayAgua) return;
    const x = v.eye[0] + WR.x,
      z = v.eye[2] + WR.z,
      l = FOCOS.filter(f => f.fuerza > 0).map(f => ({ x: f.x, y: f.y, z: f.z, r: f.alcance, col: f.color, f: f.fuerza }));
    for (const o of SOBRE) if (o.luces) l.push(...o.luces(v));
    if (l.length > 8) l.sort((a, b) => Math.hypot(a.x - x, a.z - z) - a.r - Math.hypot(b.x - x, b.z - z) + b.r);
    nLuces = Math.min(8, l.length);
    for (let i = 0; i < nLuces; i++) {
      const q = l[i];
      U_LZ.set([q.x - WR.x, q.y, q.z - WR.z, 1 / (q.r * q.r)], i * 4);
      U_LC.set(
        q.col.map(c => c * q.f),
        i * 3,
      );
    }
  });
  // ---------- bucear: el agua tiene cuerpo, y el sol entra en rayos ----------
  const P_BUCEO = prog(
    VQ,
    `#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 vU;uniform sampler2D uD;uniform sampler2DArray uOl;uniform vec3 uR,uU,uF,uEye,uSun,uSunC;uniform vec2 uTan,uNF;uniform highp vec3 uMc,uMd;uniform highp float uNiv;uniform int uCh;out vec4 o;
${GLSL.nubes}${FORMA}void main(){vec2 q=vU*2.-1.;vec3 r=uF+uR*q.x*uTan.x+uU*q.y*uTan.y;float rl=length(r);vec3 d=r/rl;ivec2 zS=textureSize(uD,0);int zK=uCh;float z=texelFetch(uD,min(ivec2(gl_FragCoord.xy)*zK+(zK>2?2:0),zS-1),0).r,L=z>=1.?200.:min(uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))*rl,200.);highp vec3 O=uEye;if(uSn>.5){highp float se=plSale(uEye,d);if(L<=se){o=vec4(0.,0.,0.,1.);return;}L-=se;O+=d*se;if(O.y>uNiv-.01){o=vec4(0.,0.,0.,1.);return;}}
 float k=(uMc.g+uMc.b)*.62+.012,T=exp(-L*k),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),S=0.,M=min(L,22.);
 for(int i=0;i<9;i++){float t=M*(float(i)+j)/9.;vec3 w=O+d*t;float h=max(uNiv-w.y,0.);vec2 p=w.xz+uSunK.xz*h;S+=pow(textureLod(uOl,vec3(p/9.,0.),2.5).a*2.1,3.)*exp(-t*k-h*.10)*M/9.;}
 float h=max(uNiv-O.y,0.),ha=1./(1.+.10*h),fo=.75+.55*d.y;vec3 c=uMd*(1.-T)*ha*max(fo,.2)*1.25+uSunC*S*.020*(.35+2.2*pow(max(dot(d,uSun),0.),5.))*mix(.3,1.,cloudSun(uEye))*uMd*4.;o=vec4(c*.5,T);}`,
    'playa bucear',
  );
  MOTOR.reemplazar('rayos', antes => v => {
    if (!ojoAbajo || !hayAgua || drenar) return antes(v);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.bindFramebuffer(gl.FRAMEBUFFER, VO.f);
    gl.viewport(0, 0, VO.w, VO.h);
    const { p, u } = P_BUCEO;
    gl.useProgram(p);
    luz(u);
    gl.uniform1f(u.uNiv, ojoPile ?? NIVEL);
    gl.uniform1i(u.uCh, liviano() ? 4 : 2); // de a cuántos puntos va, como en pantalla/rayos
    if (ojoPile !== null) aguaDePileta(u, ojoCol);
    gl.uniform1i(u.uD, 6);
    gl.uniform3fv(u.uR, v.R);
    gl.uniform3fv(u.uU, v.U);
    gl.uniform3fv(u.uF, v.F);
    gl.uniform3fv(u.uEye, v.eye);
    gl.uniform3fv(u.uSun, LD);
    gl.uniform3fv(u.uSunC, SUNC);
    gl.uniform2f(u.uTan, v.ty * v.asp, v.ty);
    gl.uniform2f(u.uNF, v.n, v.f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  MOTOR.cuando('cuadro', dt => {
    const to = window.CLIMA ? CLIMA.tormenta : 0;
    FU += (Math.min(2, FUERZAS[CFG.olas] * (1 + 0.45 * to) + 0.5 * to) - FU) * Math.min(1, dt * 0.25);
    for (let i = ANILLOS.length - 1; i >= 0; i--) if ((ANILLOS[i].t += dt) > 4) ANILLOS.splice(i, 1);
  });
  // ==================== 5b. el agua reacciona ====================
  // Cerca del jugador el agua es una simulación de ondas (64 m), y alrededor hay un mapa más grande (512 m) que solo se acuerda de la espuma.
  // Lo que toca el agua deja ahí un empujón o espuma, y las ondas, la estela y los choques entre ondas salen solos.
  const U_SI = 21,
    U_ES = 17, // van como texturas en capas: el motor usa esos lugares para otra clase, y no se pisan
    L_SI = 64,
    N_SI = MOBILE ? 192 : 512,
    L_ES = 512,
    N_ES = MOBILE ? 256 : 512,
    MAX_EM = 10;
  const simTex = (n, formato) =>
    [0, 1].map(() => {
      const t = gl.createTexture(),
        f = gl.createFramebuffer();
      gl.activeTexture(gl.TEXTURE0 + U_SI);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, formato, n, n, 1);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { t, f };
    });
  const SI = FINO && { tex: simTex(N_SI, gl.RGBA16F), k: 0, c: [0, 0], lleno: false },
    ES = FINO && { tex: simTex(N_ES, gl.RGBA16F), k: 0, c: [0, 0], lleno: false };
  // un empujón: de (x0, z0) a (x1, z1), radio, cuánto hunde de golpe, cuánto empuja y cuánta espuma deja
  let EMPUJES = [],
    activa = 0; // segundos que le quedan a la simulación
  const empujar = (x0, z0, x1, z1, r, hunde, empuja, espuma, ancho = r) => {
    if (!FINO) return;
    EMPUJES.push([x0, z0, x1, z1, r, hunde, empuja, espuma, ancho]);
    RASTRO.push({ t: 0, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), r: Math.max(3 * r, ancho), e: espuma > 0.05 ? Math.max(ancho, 0.9) * 1.2 : 0 });
    activa = 16;
  };
  // Dónde se movió el agua hace poco. Se calcula solo ese pedazo del mapa: entero son 512 x 512 puntos por paso, tres veces la pantalla de Liviano
  const RASTRO = [],
    DURA_SI = 9,
    DURA_ES = 25;
  // el pedazo, en puntos del mapa contados desde el origen del mundo: [x0, z0, x1, z1], o null
  function zonaDe(ondas, cx, cz, s, n) {
    let a = 1e12,
      b = 1e12,
      c = -1e12,
      d = -1e12;
    for (const q of RASTRO) {
      if (ondas ? q.t > DURA_SI : !q.e || q.t > DURA_ES) continue;
      const m = ondas ? q.r + Math.min(10, 2.5 + 2.6 * q.t) : q.e + 3;
      a = Math.min(a, q.x0 - m);
      b = Math.min(b, q.z0 - m);
      c = Math.max(c, q.x1 + m);
      d = Math.max(d, q.z1 + m);
    }
    const i = Math.round(cx / s) - n / 2,
      k = Math.round(cz / s) - n / 2,
      z = [Math.max(Math.floor(a / s), i), Math.max(Math.floor(b / s), k), Math.min(Math.ceil(c / s), i + n), Math.min(Math.ceil(d / s), k + n)];
    return z[0] < z[2] && z[1] < z[3] ? z : null;
  }
  // el mapa da la vuelta: un pedazo puede quedar partido en dos o en cuatro
  const partir = (a, b, n) => {
    const w = Math.min(b - a, n),
      i = ((a % n) + n) % n;
    return w <= 0 ? [] : i + w <= n ? [[i, w]] : [[i, n - i], [0, i + w - n]];
  };
  const porPedazos = (z, n, f) => {
    for (const [x, w] of partir(z[0], z[2], n)) for (const [y, h] of partir(z[1], z[3], n)) (gl.scissor(x, y, w, h), f(x, y, w, h));
  };
  const SIM_FS = ancha => `#version 300 es
precision highp float;precision highp sampler2DArray;uniform sampler2DArray uAn1;uniform vec2 uCm,uMov,uCr;uniform float uPil;uniform vec4 uZo;uniform vec4 uEa[${MAX_EM}],uEb[${MAX_EM}];uniform float uEn[${MAX_EM}];uniform int uNe;out vec4 o;
${FORMA}const float L=${ancha ? L_ES : L_SI}.;const int N=${ancha ? N_ES : N_SI};
vec4 le(ivec2 p){return texelFetch(uAn1,ivec3(p&(N-1),0),0);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec2 m=gl_FragCoord.xy*L/float(N),d=m-uCm;d-=L*floor(d/L+.5);vec2 v=abs(d+uMov);
 vec4 s=max(v.x,v.y)>L*.5?vec4(0.):le(i);
 ${
   ancha
     ? 'if(max(v.x,v.y)<L*.49){vec4 q=le(i+ivec2(1,0))+le(i-ivec2(1,0))+le(i+ivec2(0,1))+le(i-ivec2(0,1));s=mix(s,q*.25,.006);}float mz=.55+.9*fract(sin(dot(floor(m/1.7),vec2(12.9898,78.233)))*43758.5453);s.b=max(0.,s.b*(1.-.0022*mz)-.0012*mz);'
     : `float bo=max(abs(d.x),abs(d.y));if(max(v.x,v.y)<L*.5-.5){vec4 q=le(i+ivec2(1,0))+le(i-ivec2(1,0))+le(i+ivec2(0,1))+le(i-ivec2(0,1)),r=le(i+ivec2(1,1))+le(i-ivec2(1,1))+le(i+ivec2(-1,1))+le(i-ivec2(-1,1));vec4 p=q*.2+r*.05;
  s.g+=(p.r-s.r)*.30;s.g*=.9935;s.g=mix(s.g,p.g,.012);s.r+=s.g;s.r*=.9985;s.b=max(0.,mix(s.b,p.b,.02)*.989-.0012);s.b+=smoothstep(.035,.10,abs(s.g))*.05;}
 float hondo=uMr.w-plTerr(plCosta(uCr+d),uCr.y+d.y);s.rg*=max(smoothstep(-.05,.35,hondo),uPil)*(1.-smoothstep(L*.40,L*.5,bo)*.25);{vec2 zb=min(d-uZo.xy,uZo.zw-d);s.rg*=.75+.25*smoothstep(0.,2.5,min(zb.x,zb.y));}`
 }
 for(int k=0;k<${MAX_EM};k++){if(k>=uNe)break;vec2 a=uEa[k].xy,b=uEa[k].zw-a,q=d-a;float t=clamp(dot(q,b)/max(dot(b,b),1e-6),0.,1.),l=length(q-b*t),r=uEb[k].x;
  ${ancha ? 'float w=max(uEn[k],.9);s.b=max(s.b,uEb[k].w*(1.-smoothstep(w*.35,w*1.15,l)));' : 'float g=exp(-l*l/(r*r)),an=(1.-1.0*l*l/(r*r))*g;s.r+=uEb[k].y*an;s.g+=uEb[k].z*an;s.b=max(s.b,min(uEb[k].w,1.6)*(1.-smoothstep(uEn[k]*.5,uEn[k],l)));'}
 }
 s.rg=clamp(s.rg,-1.6,1.6);s.b=min(s.b,1.4);o=vec4(s.rgb,1.);}`;
  const P_SI = FINO && prog(VQ, SIM_FS(false), 'playa ondas'),
    P_ES = FINO && prog(VQ, SIM_FS(true), 'playa estela');
  const U_EA = new Float32Array(MAX_EM * 4),
    U_EB = new Float32Array(MAX_EM * 4),
    U_EN = new Float32Array(MAX_EM);
  const mod = (a, b) => ((a % b) + b) % b;
  function pasoSim(S, P_, U, L, n, lista, cx, cz) {
    const s = L / n,
      x = Math.round(cx / s) * s,
      z = Math.round(cz / s) * s;
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.tex[1 - S.k].f);
    gl.viewport(0, 0, n, n);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(P_.p);
    luz(P_.u);
    gl.activeTexture(gl.TEXTURE0 + U);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, S.tex[S.k].t);
    gl.uniform1i(P_.u.uAn1, U);
    gl.uniform2f(P_.u.uCm, mod(x, L), mod(z, L));
    gl.uniform2f(P_.u.uMov, S.lleno ? clamp(x - S.c[0], -9e5, 9e5) : 9e5, S.lleno ? clamp(z - S.c[1], -9e5, 9e5) : 9e5);
    gl.uniform2f(P_.u.uCr, x - WR.x, z - WR.z);
    if (P_.u.uPil) gl.uniform1f(P_.u.uPil, pileCerca(x, z) && costa(x, z) < 4 ? 1 : 0);
    lista = lista.slice(-MAX_EM);
    lista.forEach((e, i) => {
      U_EA.set([e[0] - x, e[1] - z, e[2] - x, e[3] - z], i * 4);
      U_EB.set([e[4], e[5], e[6], e[7]], i * 4);
      U_EN[i] = e[8];
    });
    gl.uniform4fv(P_.u.uEa, U_EA);
    gl.uniform4fv(P_.u.uEb, U_EB);
    gl.uniform1fv(P_.u.uEn, U_EN);
    gl.uniform1i(P_.u.uNe, lista.length);
    gl.bindVertexArray(VAO_PANTALLA);
    // afuera del pedazo todo tiene que quedar en cero: se borra lo que esta copia tenía de antes, y se calcula el de ahora
    const D = S.tex[1 - S.k],
      zo = zonaDe(S === SI, x, z, s, n);
    gl.enable(gl.SCISSOR_TEST);
    if (D.z || D.z === undefined) {
      gl.clearColor(0, 0, 0, 0);
      porPedazos(D.z || [0, 0, n, n], n, () => gl.clear(gl.COLOR_BUFFER_BIT));
    }
    if (zo) {
      if (P_.u.uZo) gl.uniform4f(P_.u.uZo, zo[0] * s - x, zo[1] * s - z, zo[2] * s - x, zo[3] * s - z);
      porPedazos(zo, n, () => gl.drawArrays(gl.TRIANGLES, 0, 3));
    }
    gl.disable(gl.SCISSOR_TEST);
    D.z = zo;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    S.k = 1 - S.k;
    S.c = [x, z];
    S.lleno = true;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, S.tex[S.k].t);
  }
  let tSim = 0;
  MOTOR.cuando('cuadro', dt => {
    activa = Math.max(0, activa - dt);
    for (const q of RASTRO) q.t += dt;
    while (RASTRO.length && RASTRO[0].t > DURA_ES) RASTRO.shift();
    tSim = Math.min(tSim + dt * 60, 4);
  });
  MOTOR.pase('ondas del agua', 104.5, v => {
    if (!FINO || v.vi || !hayAgua) return;
    if (activa <= 0) {
      if (SI.lleno) SI.lleno = ES.lleno = false;
      return;
    }
    const j = JUG[0],
      x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z,
      n = Math.floor(tSim);
    if (!n) return;
    tSim -= n;
    // lo que se mueve rápido se reparte entre los pasos
    for (let i = 0; i < Math.min(n, MOBILE ? 2 : 3); i++) pasoSim(SI, P_SI, U_SI, L_SI, N_SI, i ? [] : EMPUJES, x, z);
    pasoSim(
      ES,
      P_ES,
      U_ES,
      L_ES,
      N_ES,
      EMPUJES.filter(e => e[7] > 0.05),
      x,
      z,
    );
    EMPUJES = [];
  });
  MOTOR.luz(u => {
    if (!u.uSi) return;
    gl.uniform1i(u.uSi, U_SI);
    if (u.uEs) gl.uniform1i(u.uEs, U_ES);
    const si = FINO && SI.lleno && activa > 0;
    gl.uniform4f(u.uSc, si ? SI.c[0] - WR.x : 0, si ? SI.c[1] - WR.z : 0, si ? 1 : 0, si ? Math.min(1, activa) : 0);
  });
  // para el shader del mar. plSi: alto, inclinación x, inclinación z, espuma
  const SIMGL = `uniform sampler2DArray uSi,uEs;uniform highp vec4 uSc;
float plSiB(highp vec2 w){vec2 d=abs(w-uSc.xy);return uSc.z*uSc.w*(1.-smoothstep(24.,31.,max(d.x,d.y)));}
float plSiH(highp vec2 w){float k=plSiB(w);return k<=0.?0.:textureLod(uSi,vec3(w/${L_SI}.,0.),0.).r*k;}
`;
  const SIMFS = `vec4 plSi(highp vec2 w){vec4 o=vec4(0.);if(uSc.z<.5)return o;float k=plSiB(w);if(k>0.){const float e=${L_SI / N_SI};highp vec2 q=w/${L_SI}.;const float t=1./${N_SI}.;
  o.x=textureLod(uSi,vec3(q,0.),0.).r;o.y=(textureLod(uSi,vec3(q+vec2(t,0.),0.),0.).r-textureLod(uSi,vec3(q-vec2(t,0.),0.),0.).r)/(2.*e);o.z=(textureLod(uSi,vec3(q+vec2(0.,t),0.),0.).r-textureLod(uSi,vec3(q-vec2(0.,t),0.),0.).r)/(2.*e);o.w=textureLod(uSi,vec3(q,0.),0.).b;o*=k;}
 vec2 d=abs(w-uSc.xy);float g=1.-smoothstep(200.,250.,max(d.x,d.y));if(g>0.)o.w=max(o.w,textureLod(uEs,vec3(w/${L_ES}.,0.),0.).b*g*uSc.w);return o;}
`;

  // ==================== 5c. agua en el aire: coronas, columnas y paredes ====================
  // son telas de agua: una malla que se rearma en cada cuadro siguiendo la caída, y se va rompiendo en encajes
  const CORONAS = [], // { x, z, y, t, f, giro }
    SURCOS = new Map(); // jugador -> puntos que va dejando al rozar
  const LA_MAX = 9000,
    LA_V = new Float32Array(LA_MAX * 8),
    LA_I = new Uint16Array(LA_MAX * 6);
  let laN = 0,
    laI = 0;
  const LA_VAO = gl.createVertexArray(),
    LA_B = gl.createBuffer(),
    LA_E = gl.createBuffer();
  gl.bindVertexArray(LA_VAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, LA_B);
  gl.bufferData(gl.ARRAY_BUFFER, LA_V.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, LA_E);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, LA_I.byteLength, gl.DYNAMIC_DRAW);
  for (const [i, n, o] of [
    [0, 3, 0],
    [1, 2, 12],
    [2, 3, 20],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o);
  }
  gl.bindVertexArray(null);
  // p(i, k) da [x, y, z, u, v, cuánto se rompió, fuerza, blancura]; un renglón sin fuerza corta la tela
  function tela(n, m, p) {
    if (laN + n * m > LA_MAX) return;
    const b = laN;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < m; k++) {
        LA_V.set(p(i, k), laN++ * 8);
        if (i < n - 1 && k < m - 1) {
          const a = b + i * m + k;
          LA_I.set([a, a + 1, a + m, a + 1, a + m + 1, a + m], laI);
          laI += 6;
        }
      }
  }
  const P_LA = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec2 aU;layout(location=2) in vec3 aQ;uniform mat4 uVP;out vec3 vW;out vec2 vU;out vec3 vQ;void main(){vW=aP;vU=aU;vQ=aQ;gl_Position=uVP*vec4(aP,1.);}`,
    `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW;in vec2 vU;in vec3 vQ;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC,uMc,uMd;uniform sampler2DArray uOl;out vec4 o;
${GLSL.aire}${GLSL.nubes}
void main(){vec3 a=texture(uOl,vec3(vU*.23,1.)).xyw,b=texture(uOl,vec3(mat2(.8,.6,-.6,.8)*vU*.61+.3,1.)).xyz;float en=a.x*.42+b.x*.26+b.y*.32,ro=vQ.x,cu=mix(.02,1.02,ro);
 float al=smoothstep(cu-.04,cu+.20,en)*min(vQ.y,1.);if(al<.14)discard;
 vec3 v=normalize(uEye-vW);float som=mix(.35,1.,cloudSun(vW)),tr=pow(max(dot(-v,uSun),0.),4.);
 vec3 luz=uAmb+uSunC*som*(.42+tr*.8);float bl=clamp(vQ.z+smoothstep(cu+.02,cu+.35,en)*-.25+.35*ro,0.,1.);
 vec3 c=mix(uMd*.9+luz*vec3(.30,.36,.37),vec3(.93,.96,.97)*luz*.80,bl);al*=mix(.70,.95,bl);
 float d=length(vW-uEye),f=clamp((d-24.)/196.,0.,1.);c=mix(c,hz(-v),f*.7);o=vec4(c*al,al);}`,
    'playa telas',
  );
  // después del cielo: si no, el cielo las taparía
  MOTOR.pase('playa telas', 303.6, v => {
    if (!hayAgua || (!CORONAS.length && !SURCOS.size)) return;
    laN = laI = 0;
    for (const c of CORONAS) {
      const x = c.x - WR.x,
        z = c.z - WR.z,
        f = c.f,
        R = 0.35 + 3.4 * f * f,
        vy = 2.6 + 11.5 * f, // con cuánto sale para arriba
        va = 1 + 4.2 * f,
        n = f > 0.3 ? 57 : 33,
        m = 9,
        t = c.t,
        dura = (2 * vy) / 9.8;
      if (t < dura * 1.05)
        tela(n, m, (i, k) => {
          const a = (i / (n - 1)) * TAU,
            u = k / (m - 1),
            pico =
              0.62 + 0.24 * Math.sin(a * 5 + c.giro) + 0.2 * Math.sin(a * 11 + c.giro * 3) + 0.12 * Math.sin(a * 19 + c.giro * 7),
            w = u * (0.55 + 0.45 * pico),
            h = Math.max(-0.15, vy * w * t - 4.9 * t * t * (0.35 + 0.65 * u)),
            r = R * (0.7 + 0.3 * Math.min(1, t * 6)) + va * t * (0.35 + 0.85 * u) * (1 - 0.25 * t);
          return [
            x + Math.cos(a) * r,
            c.y + h,
            z + Math.sin(a) * r,
            (a * (2 + 5 * f)) / 1.2,
            u * (1.2 + 3 * f) - t * 1.1 + c.giro,
            clamp(0.12 + u * 0.38 + (t / dura) * 0.72, 0, 1),
            k === 0 ? 0.35 : 1,
            0.35 + 0.5 * u,
          ];
        });
      // la columna del medio, cuando el pozo se cierra
      const t2 = t - (0.16 + 0.34 * f);
      if (f > 0.33 && t2 > 0) {
        const v2 = 3 + 15 * f * Math.min(1, (f - 0.2) * 1.8),
          d2 = (2 * v2) / 9.8;
        if (t2 < d2)
          tela(15, 12, (i, k) => {
            const a = (i / 14) * TAU,
              u = k / 11,
              h = Math.max(-0.2, v2 * u * t2 - 4.9 * t2 * t2 * (0.3 + 0.7 * u)),
              r = (0.16 + 0.75 * f) * (1.25 - 0.95 * u + 0.16 * Math.sin(u * 13 + c.giro * 5 + t2 * 3)) * (1 + 0.5 * t2);
            return [
              x + Math.cos(a) * r + 0.2 * f * Math.sin(u * 4 + c.giro),
              c.y + h,
              z + Math.sin(a) * r,
              a * 0.9,
              u * (2 + 6 * f) - t2 * 2,
              clamp(0.05 + u * 0.3 + (t2 / d2) * 0.75, 0, 1),
              1,
              0.72,
            ];
          });
      }
    }
    // las paredes de agua a los costados del que pasa rozando
    for (const [, S] of SURCOS)
      for (const l of [-1, 1]) {
        const n = S.length,
          m = 6;
        if (n < 2) continue;
        tela(n, m, (i, k) => {
          const p = S[i],
            u = k / (m - 1),
            F = p.f * (l < 0 ? p.i : p.d),
            t = p.t,
            vy = 1.6 + 11 * F,
            h = Math.max(-0.1, vy * u * t - 4.9 * t * t * (0.4 + 0.6 * u)),
            s = l * (0.18 + (0.9 + 4.6 * F) * t * (0.35 + 0.75 * u));
          return [
            p.x - WR.x + p.lx * s + p.vx * 0.1 * t * u,
            p.y + h,
            p.z - WR.z + p.lz * s + p.vz * 0.1 * t * u,
            p.a * 0.55,
            u * (0.8 + 2.4 * F) - t * 0.8 + l * 3.3,
            clamp(0.14 + u * 0.4 + t * 0.62, 0, 1),
            p.corta ? 0 : Math.min(1, F * 6) * Math.min(1, (n - 1 - i) / 2 + 0.2),
            0.45 + 0.4 * u,
          ];
        });
      }
    if (!laI) return;
    const { p, u } = P_LA;
    gl.useProgram(p);
    cargarLuz(u, v);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    // se anota a qué distancia está: si no, las nubes, que van después, la borran
    gl.bindVertexArray(LA_VAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, LA_B);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, LA_V, 0, laN * 8);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, LA_I, 0, laI);
    gl.drawElements(gl.TRIANGLES, laI, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  });
  MOTOR.cuando('cuadro', dt => {
    for (let i = CORONAS.length - 1; i >= 0; i--) if ((CORONAS[i].t += dt) > 4.5) CORONAS.splice(i, 1);
    for (const [j, S] of SURCOS) {
      for (const p of S) p.t += dt;
      while (S.length && S[0].t > 1.5) S.shift();
      if (!S.length) SURCOS.delete(j);
    }
  });
  // ==================== 5d. pisadas, y quedar mojado ====================
  // un mapa de 32 m que se acuerda de cómo quedó la arena. r: qué tan hundida, g: qué tan mojada, b: el bordecito que se levanta
  const U_HUE = 16,
    L_HU = 32,
    N_HU = MOBILE ? 512 : 1024,
    HU = { tex: null, c: [0, 0], lleno: false },
    MARCAS = [], // { x, z, dx, dz, l, a, r, g }
    MAX_MA = 16;
  HU.tex = simTex(N_HU, gl.RGBA8);
  let huViva = 0;
  const T_HU = 64, // cuadraditos de 2 m (4 en celular)
    HU_C = new Map(); // los que tienen algo marcado
  const P_HU = prog(
    VQ,
    `#version 300 es
precision highp float;precision highp sampler2DArray;uniform sampler2DArray uAn1;uniform vec2 uCm,uMov,uCr;uniform vec4 uEa[${MAX_MA}],uEb[${MAX_MA}];uniform int uNe;uniform vec2 uSe;out vec4 o;
${FORMA}${OLAS}const float L=${L_HU}.;const int N=${N_HU};
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec2 m=gl_FragCoord.xy*L/float(N),d=m-uCm;d-=L*floor(d/L+.5);vec2 v=abs(d+uMov);vec4 s=max(v.x,v.y)>L*.5?vec4(0.):texelFetch(uAn1,ivec3(i,0),0);
 float az=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uSe.x*7.)*43758.5453);
 // lo mojado se seca; la lluvia emparejа las marcas de a poco, y la ola las borra
 s.g-=uSe.x/255.;s.rb-=step(az,uSe.y*.45)/255.*3.*uSe.x;float c=plCosta(uCr+d),x=plOrilla(uCr.y+d.y).x+c;if(x>.1)s.rb=s.rb*pow(.90,uSe.x)-uSe.x/255.;
 for(int k=0;k<${MAX_MA};k++){if(k>=uNe)break;vec4 a=uEa[k],b=uEb[k];vec2 q=d-a.xy;q=vec2(dot(q,a.zw),q.x*-a.w+q.y*a.z);if(dot(q,q)>b.x*b.x*4.)continue;
  // los pies de las skins son bloques, y la marca es cuadrada. Los VRM tienen talón y punta. Si no tiene ancho, es una gota
  float r=b.y>0.?1.+max(abs(q.x)-b.x,abs(q.y)-b.y)*9.:b.y<0.?min(length((q-vec2(b.x*.38,0.))/vec2(b.x*.62,-b.y)),length((q+vec2(b.x*.52,0.))/vec2(b.x*.48,-b.y*.80))):length(q)/b.x;
  float h=1.-smoothstep(.78,1.02,r);s.r=max(s.r*(1.-h*.0),h*b.z);s.b=max(s.b*(1.-h),(smoothstep(.92,1.10,r)-smoothstep(1.12,1.5,r))*b.z);s.g=max(s.g,b.w*(1.-smoothstep(.85,1.2,r)));}
 o=clamp(s,0.,1.);}`,
    'playa pisadas',
  );
  MOTOR.cuando('cuadro', dt => {
    huViva = Math.max(0, huViva - dt);
  });
  MOTOR.pase('pisadas', 104.7, v => {
    if (v.vi) return;
    if (MARCAS.length) huViva = 90;
    if (huViva <= 0 || (!hayMar && !window.AGUA.nieve)) {
      HU.lleno = false;
      return;
    }
    // Entero son 1024 x 1024 puntos: rehacerlo en cada paso daba tirones. Se toca solo donde se pisó, y el resto se va secando de a cuadraditos
    const s = L_HU / N_HU,
      n = N_HU,
      j = JUG[0],
      ix = Math.round((j.P.x + j.WR.x) / s),
      iz = Math.round((j.P.z + j.WR.z) / s),
      x = ix * s,
      z = iz * s,
      ll = window.CLIMA ? CLIMA.lluvia : 0,
      ya = performance.now() / 1000,
      [M, C] = HU.tex;
    gl.viewport(0, 0, n, n);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, M.f);
    gl.clearColor(0, 0, 0, 0);
    const borrar = q => porPedazos(q, n, () => gl.clear(gl.COLOR_BUFFER_BIT)),
      m = n / 2,
      [ax, az_] = HU.i || [0, 0];
    if (!HU.lleno || Math.abs(ix - ax) >= n || Math.abs(iz - az_) >= n) (borrar([0, 0, n, n]), HU_C.clear());
    else {
      // al caminar, el mapa se corre: lo que entra por el borde arranca liso
      if (ix !== ax) borrar([Math.min(ix, ax) + (ix > ax ? m : -m), iz - m, Math.max(ix, ax) + (ix > ax ? m : -m), iz + m]);
      if (iz !== az_) borrar([ix - m, Math.min(iz, az_) + (iz > az_ ? m : -m), ix + m, Math.max(iz, az_) + (iz > az_ ? m : -m)]);
    }
    HU.i = [ix, iz];
    HU.c = [x, z];
    HU.lleno = true;
    const { p, u } = P_HU;
    gl.useProgram(p);
    luz(u);
    gl.activeTexture(gl.TEXTURE0 + U_HUE);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, C.t);
    gl.uniform1i(u.uAn1, U_HUE);
    gl.uniform2f(u.uCm, mod(x, L_HU), mod(z, L_HU));
    gl.uniform2f(u.uMov, 0, 0);
    gl.uniform2f(u.uCr, x - WR.x, z - WR.z);
    gl.bindVertexArray(VAO_PANTALLA);
    // se copia el pedazo aparte y se lo vuelve a dibujar leyendo de la copia
    const rehacer = q =>
      porPedazos(q, n, (x, y, w, h) => {
        gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, 0, x, y, w, h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    gl.uniform1i(u.uNe, 1);
    gl.uniform2f(u.uSe, 0, ll);
    for (const q of MARCAS.splice(0, MAX_MA)) {
      const r = Math.min(q.l * 2 + 0.05, 4),
        z4 = [Math.floor((q.x - r) / s), Math.floor((q.z - r) / s), Math.ceil((q.x + r) / s), Math.ceil((q.z + r) / s)];
      if (z4[0] < ix - m || z4[1] < iz - m || z4[2] > ix + m || z4[3] > iz + m) continue;
      gl.uniform4f(u.uEa, q.x - x, q.z - z, q.dx, q.dz);
      gl.uniform4f(u.uEb, q.l, q.a, q.r, q.g);
      rehacer(z4);
      for (let a = Math.floor(z4[0] / T_HU); a <= Math.floor(z4[2] / T_HU); a++)
        for (let b = Math.floor(z4[1] / T_HU); b <= Math.floor(z4[3] / T_HU); b++) {
          const c = HU_C.get(a + '|' + b);
          if (c) c.v = ya;
          else HU_C.set(a + '|' + b, { a, b, t: ya, v: ya, d: costa((a + 0.5) * T_HU * s, (b + 0.5) * T_HU * s) });
        }
    }
    // lo mojado se seca en un minuto; después de eso solo cambian la lluvia y las olas
    const toca = [];
    for (const [k, c] of HU_C) {
      if ((c.a + 1) * T_HU <= ix - m || c.a * T_HU >= ix + m || (c.b + 1) * T_HU <= iz - m || c.b * T_HU >= iz + m) HU_C.delete(k);
      else if (ya - c.v > 60 && ll < 0.01 && c.d < -16) c.t = ya;
      else if (ya - c.t >= 0.2) toca.push(c);
    }
    toca.sort((a, b) => a.t - b.t).length = Math.min(toca.length, Math.max(2, Math.ceil(HU_C.size / 24)));
    gl.uniform1i(u.uNe, 0);
    for (const c of toca) {
      const k = Math.min(30, Math.floor((ya - c.t) / 0.2));
      c.t = ya;
      gl.uniform2f(u.uSe, k, ll);
      rehacer([c.a * T_HU, c.b * T_HU, (c.a + 1) * T_HU, (c.b + 1) * T_HU]);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, M.t);
  });
  // ---------- quién está mojado: hasta qué altura del cuerpo, y cuánto le falta para secarse ----------
  const U_MJA = new Float32Array(16),
    U_MJH = new Float32Array(4),
    U_MJN = new Float32Array(4);
  let arenaMoja = 0; // la arena entera, por la lluvia
  MOTOR.luz(u => {
    if (u.uHu) {
      gl.uniform1i(u.uHu, U_HUE);
      gl.uniform3f(u.uHc, HU.c[0] - WR.x, HU.c[1] - WR.z, HU.lleno ? 1 : 0);
    }
    if (u.uMv) gl.uniform3f(u.uMv, arenaMoja, window.CLIMA ? CLIMA.lluvia : 0, window.CLIMA ? CLIMA.tormenta : 0);
    if (!u.uMja) return;
    U_MJA.fill(0);
    JUG.slice(0, 4).forEach((j, i) => {
      const q = ESTADOS.get(j);
      if (!q || !(q.mt > 0.01)) return;
      U_MJA.set([j.P.x + j.WR.x - WR.x, j.P.y + j.P.g, j.P.z + j.WR.z - WR.z, q.mt], i * 4);
      U_MJH[i] = q.mh;
      U_MJN[i] = q.nivel ?? NIVEL;
    });
    gl.uniform4fv(u.uMja, U_MJA);
    gl.uniform1fv(u.uMjh, U_MJH);
    if (u.uMjn) gl.uniform1fv(u.uMjn, U_MJN);
  });
  const MOJAGL = `uniform highp vec4 uMja[4];uniform highp float uMjh[4],uMjn[4];
highp float plNiv(){for(int i=0;i<4;i++)if(uMja[i].w>.01&&distance(uPp,uMja[i].xyz)<.8)return uMjn[i];return uMr.w;}
vec3 plMoja(vec3 c,highp vec3 w,vec3 n0,vec2 t){for(int i=0;i<4;i++){float m=uMja[i].w;if(m<=.01||distance(uPp,uMja[i].xyz)>.8)continue;highp float y=w.y-uPp.y;
 m*=1.-smoothstep(uMjh[i]-.10,uMjh[i]+.06,y+.05*sin(t.x*190.)*sin(t.y*170.+2.));vec3 v=normalize(uEye-w),n=normalize(n0);if(dot(n,v)<0.)n=-n;
 c*=mix(1.,.56,m);c+=m*(uSunC*pow(max(dot(n,normalize(v+uSun)),0.),60.)*.45+uAmb*(.02+.34*pow(1.-max(dot(n,v),0.),4.)));}return c;}
`;
  const pisa = [0, 0, 0];
  function rastros(dt) {
    const ll = window.CLIMA ? CLIMA.lluvia : 0;
    arenaMoja = clamp(arenaMoja + (ll > 0.1 ? dt * ll * 0.035 : -dt * (NIGHT > 0.5 ? 0.006 : 0.011)), 0, 1);
    for (const j of [...JUG, ...PNJ]) {
      const p = j.P,
        q = de(j),
        w = donde(j),
        vu = vuela(j),
        pie = p.y + p.g;
      q.mt ??= 0;
      q.mh ??= 0;
      // mojarse
      const h = w && w.d > -12 ? w.s - pie : -1;
      if (q.nada) {
        q.mh = 2;
        q.mt = 1;
      } else if (h > 0.06 && (w.d > 0 || h > 0.1)) {
        q.mh = Math.max(q.mh, Math.min(2, h + 0.08));
        q.mt = 1;
      } else {
        if (w && ll > 0.15) {
          q.mt = Math.min(0.85, Math.max(q.mt, q.mt + dt * ll * 0.12));
          q.mh = Math.min(2, Math.max(q.mh, 0.3) + dt * ll * 0.4);
        } else {
          // al sol se seca antes que de noche, y volando, con el viento, más todavía
          q.mt = Math.max(
            0,
            q.mt - dt * (0.011 + 0.009 * (1 - NIGHT) + (vu ? Math.min(0.05, Math.hypot(p.vx, p.vz) * 0.0012) : 0)),
          );
          if (!q.mt) q.mh = 0;
        }
        // y gotea
        if (
          q.mt > 0.25 &&
          Math.random() < dt * 22 * q.mt * q.mt &&
          Math.hypot(p.x + j.WR.x - JUG[0].P.x - JUG[0].WR.x, p.z + j.WR.z - JUG[0].P.z - JUG[0].WR.z) < 25
        ) {
          const a = Math.random() * TAU,
            r = 0.16 + Math.random() * 0.12,
            x = p.x + j.WR.x + Math.cos(a) * r,
            z = p.z + j.WR.z + Math.sin(a) * r;
          if (GOTAS.length < G_MAX)
            GOTAS.push({
              x,
              y: pie + 0.15 + Math.random() * Math.min(1.5, q.mh),
              z,
              vx: p.vx * 0.6,
              vy: -0.4,
              vz: p.vz * 0.6,
              t: 0,
              vida: 0.45,
              tam: 0.011 + Math.random() * 0.008,
              f: 0.7,
              peso: 10,
            });
          if (w && p.y < 0.1 && Math.random() < 0.6)
            MARCAS.push({ x, z, dx: 1, dz: 0, l: 0.022 + Math.random() * 0.03, a: 0, r: 0.12, g: 0.75 });
        }
      }
      // pisar: cada pie deja su marca cuando se apoya
      const nieve = !w && !!window.AGUA.nieve?.(p.x + j.WR.x, p.z + j.WR.z); // en la nieve de las montañas, igual que en la arena
      if ((!nieve && (!w || w.d > 1.5 || p.g > 0.05)) || vu || q.nada || p.y > 0.08 || j.AC.k === 'roll') {
        q.pi = null;
        continue;
      }
      con(j);
      q.pi ||= [
        [1e9, 0, 0],
        [1e9, 0, 0],
      ];
      const v = Math.hypot(p.vx, p.vz);
      for (let i = 0; i < 2; i++) {
        const k = (11 + i) * 12,
          lx = (i ? -2 : 2) * PXL,
          X = BN[k] * lx + BN[k + 3] + j.WR.x,
          Y = BN[k + 4] * lx + BN[k + 7] - p.g,
          Z = BN[k + 8] * lx + BN[k + 11] + j.WR.z,
          u = q.pi[i];
        if (!Number.isFinite(X) || Math.abs(X - p.x - j.WR.x) > 2) continue;
        if (Y > 0.075) u[2] = 0;
        else if (!u[2] && Math.hypot(X - u[0], Z - u[1]) > 0.2) {
          const a = j.AC.by + (i ? 0.07 : -0.07),
            dx = Math.sin(a),
            dz = -Math.cos(a);
          MARCAS.push({
            x: X + dx * 0.05 * (j.vrm ? 1 : 0),
            z: Z + dz * 0.05 * (j.vrm ? 1 : 0),
            dx,
            dz,
            l: j.vrm ? 0.17 : 2.1 * PXL,
            a: j.vrm ? -0.083 : 2.1 * PXL,
            r: 0.62 + 0.38 * Math.min(1, v / 5),
            g: nieve ? 0 : q.mt * 0.92,
          });
          u[0] = X;
          u[1] = Z;
          u[2] = 1;
        }
      }
    }
    con(JUG[0]);
  }
  MOTOR.cuando('cuadro', rastros);

  // ==================== 5e. el clima y el mar ====================
  // la tormenta agranda las olas y oscurece el agua; el viento le arranca espuma a las que rompen, y la tira para la costa
  let tViento = 0;
  MOTOR.cuando('cuadro', dt => {
    const to = window.CLIMA ? CLIMA.tormenta : 0,
      k = clamp(to + (FU - 1.1) * 0.6, 0, 1.4),
      j = JUG[0];
    if (enMapa || k < 0.25 || !hayMar || Math.abs(CERCA_D) > 90 || j.P.y > 40) return;
    tViento += dt * k * (MOBILE ? 9 : 26);
    while (tViento > 1) {
      tViento--;
      const z = j.P.z + j.WR.z + (Math.random() - 0.5) * 90,
        f = (VEL_OLA * ahora()) / LARGO_OLA + desfase(z),
        d = LARGO_OLA * (Math.ceil(f) + Math.floor(Math.random() * 2) + 0.3 - f);
      if (d < 4 || d > 34) continue;
      const x = CFG.lado * (d + CFG.lejos - vaiven(z)),
        y = alturaAgua(d, x, z, ahora());
      if (y < NIVEL + 0.45) continue;
      gotas(x, y, z, 3, 1.4 + k, 0.3, [-CFG.lado * (3.5 + 3 * k + 2 * Math.random()), 1.5], 0.6);
    }
  });
  // ==================== 6. las gotas ====================
  const GOTAS = [],
    G_MAX = MOBILE ? 300 : 1400,
    G_D = new Float32Array(G_MAX * 8);
  // n gotas que salen de un punto. fuerza: m/s para arriba; abre: cuánto se desparraman; ancho: de qué radio salen
  function gotas(x, y, z, n, fuerza, abre, dir, ancho = abre * 0.5) {
    n = Math.round(n * (MOBILE ? 0.8 : 1.9));
    const niv = hayPile ? Math.max(superficie(x, z), NIVEL) : undefined;
    for (let i = 0; i < n && GOTAS.length < G_MAX; i++) {
      const a = Math.random() * TAU,
        r = Math.sqrt(Math.random()),
        nube = i % 4 === 0; // una de cada cuatro es rocío: grande y casi transparente
      GOTAS.push({
        x: x + Math.cos(a) * r * ancho,
        y,
        z: z + Math.sin(a) * r * ancho,
        vx: Math.cos(a) * r * abre * fuerza * 0.55 + (dir ? dir[0] : 0),
        vy: fuerza * (0.35 + Math.random() * 0.85),
        vz: Math.sin(a) * r * abre * fuerza * 0.55 + (dir ? dir[1] : 0),
        t: 0,
        vida: 0.6 + Math.random() * 0.8 + fuerza * 0.09,
        tam: nube
          ? (0.14 + 0.22 * Math.random()) * Math.min(5, 0.6 + fuerza / 4)
          : 0.012 + Math.random() ** 3 * 0.045 + fuerza * 0.0012,
        f: nube ? 0.07 : 0.8,
        niv,
        peso: nube ? 6 : 10,
      });
    }
  }
  // aire que quedó abajo del agua, y sube
  function burbujas(x, y, z, n, ancho, baja) {
    const niv = hayPile ? Math.max(superficie(x, z), NIVEL) : undefined;
    for (let i = 0; i < n && GOTAS.length < G_MAX; i++) {
      const q = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
      GOTAS.push({
        x: x + q[0] * ancho * 2,
        y: y + q[1] * ancho * 2,
        z: z + q[2] * ancho * 2,
        vx: q[0] * 1.6,
        vy: -baja * Math.random(),
        vz: q[2] * 1.6,
        t: 0,
        vida: 1.2 + Math.random() * 2.6,
        tam: 0.012 + Math.random() ** 3 * 0.07,
        f: 0.5,
        peso: 0,
        niv,
        sube: 0.7 + Math.random() * 1.6,
        fase: Math.random() * 9,
      });
    }
  }
  const P_GOTA = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 aI;layout(location=2) in vec4 aA;uniform mat4 uVP;uniform vec3 uR,uU,uEye;out vec2 vU;out float vA;
void main(){vU=aP;vA=abs(aA.x);vec3 e=normalize(aI.xyz-uEye),x=uR,y=uU;float v=length(aA.yzw),l=1.;if(aI.w<.1&&aA.x>0.&&v>.5){vec3 s=cross(aA.yzw,e);float k=length(s);if(k>.1){x=s/k;y=normalize(aA.yzw);l=1.+min(v*.022/aI.w,7.)*k/v;}}
 gl_Position=uVP*vec4(aI.xyz+(x*aP.x+y*aP.y*l)*aI.w,1.);if(aA.x<0.)vA=-vA;}`,
      `#version 300 es
precision mediump float;in vec2 vU;in float vA;uniform vec3 uLz;uniform float uCo;out vec4 o;void main(){float l=length(vU),a=vA>0.?(1.-smoothstep(.2,1.,l))*vA:(smoothstep(.55,.85,l)*(1.-smoothstep(.85,1.,l))+.25*(1.-smoothstep(0.,.35,length(vU-vec2(-.3,.35)))))*-vA;if(a<uCo)discard;o=vec4(uLz*a,a);}`,
      'playa gotas',
    ),
    V_GOTA = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2),
    B_GOTA = gl.createBuffer();
  gl.bindVertexArray(V_GOTA);
  gl.bindBuffer(gl.ARRAY_BUFFER, B_GOTA);
  gl.bufferData(gl.ARRAY_BUFFER, G_D.byteLength, gl.DYNAMIC_DRAW);
  for (const [i, o] of [
    [1, 0],
    [2, 16],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  MOTOR.pase('playa gotas', 303.7, v => {
    if (!GOTAS.length) return;
    // primero el rocío, y después las gotas, que sí tapan lo de atrás
    const L = GOTAS.filter(g => g.f < 0.3),
      n0 = L.length;
    for (const g of GOTAS) if (g.f >= 0.3) L.push(g);
    L.forEach((g, i) => {
      const k = g.f * (1 - g.t / g.vida) * Math.min(1, g.t * 12 + 0.3);
      G_D.set([g.x - WR.x, g.y, g.z - WR.z, g.tam * (1 + g.t * (g.f < 0.3 ? 2 : 0)), g.sube ? -k : k, g.vx, g.vy, g.vz], i * 8);
    });
    const { p, u } = P_GOTA;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform3fv(u.uR, v.R);
    gl.uniform3fv(u.uU, v.U);
    gl.uniform3fv(u.uEye, v.eye);
    gl.uniform3fv(
      u.uLz,
      AMB.map((a, i) => (a + SUNC[i] * 0.6) * 0.78),
    );
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.bindVertexArray(V_GOTA);
    gl.bindBuffer(gl.ARRAY_BUFFER, B_GOTA);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, G_D, 0, GOTAS.length * 8);
    for (const [de0, n, corte] of [
      [0, n0, 0.004],
      [n0, L.length - n0, 0.12],
    ]) {
      if (!n) continue;
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, de0 * 32);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, de0 * 32 + 16);
      gl.uniform1f(u.uCo, corte);
      gl.depthMask(!!de0 || !n0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    gl.depthMask(true);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  });
  MOTOR.cuando('cuadro', dt => {
    for (let i = GOTAS.length - 1; i >= 0; i--) {
      const g = GOTAS[i];
      g.t += dt;
      if (g.sube) {
        const k = Math.min(1, dt * 3);
        g.vy += (g.sube - g.vy) * k;
        g.vx += (Math.sin(g.t * 7 + g.fase) * 0.25 - g.vx) * k;
        g.vz += (Math.cos(g.t * 6 + g.fase) * 0.25 - g.vz) * k;
      } else g.vy -= g.peso * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      if (g.t > g.vida || (g.sube ? g.y > (g.niv ?? NIVEL) - 0.05 : g.vy < 0 && g.y < (g.niv ?? NIVEL) - 0.3)) {
        GOTAS[i] = GOTAS[GOTAS.length - 1];
        GOTAS.pop();
      }
    }
  });
  const anillo = (x, z, f) => {
    ANILLOS.push({ x, z, t: 0, f });
    if (ANILLOS.length > 8) ANILLOS.shift();
  };
  // de la velocidad de caída (m/s) a la fuerza del chapuzón: un saltito da 0,2; desde las nubes, 0,7; desde el espacio, 1
  const fuerzaDe = v => clamp(Math.log2(1 + Math.max(0, v) / 6) / 6, 0.08, 1);
  let sacude = 0; // cuánto tiembla la cámara
  function chapuzon(x, z, f, dir) {
    const y = superficie(x, z),
      F = f * f;
    if (!FINO) anillo(x, z, 0.4 + 0.6 * f);
    CORONAS.push({ x, z, y: y - 0.05, t: 0, f, giro: Math.random() * TAU });
    if (CORONAS.length > 5) CORONAS.shift();
    // el pozo, y la ola redonda que sale de ahí
    empujar(x, z, x, z, 0.5 + 3.4 * F, -(0.16 + 1.35 * F), -0.02, 0.8 + 1.7 * f, 0.7 + 6.5 * F);
    gotas(x, y, z, 12 + 110 * f + 130 * F, 2 + 13 * f, 0.55 + 0.35 * f, dir, 0.3 + 2.2 * F);
    if (f > 0.45) gotas(x, y, z, 60 * f, 6 + 14 * F, 0.12, dir, 0.4 + F); // la columna
    const h = costa(x, z);
    burbujas(x, y - 0.6 - 2 * F, z, Math.round((20 + 200 * f) * (MOBILE ? 0.4 : 1)), 0.35 + 1.3 * F, 2 + 9 * f);
    sonarAgua(x, z, 0.22 + 0.78 * f, 0.35 + 2.1 * f);
    if (f > 0.4) retumbar(x, z, f);
    const l = Math.hypot(x - JUG[0].P.x - JUG[0].WR.x, z - JUG[0].P.z - JUG[0].WR.z);
    sacude = Math.max(sacude, clamp((f - 0.3) * 1.3, 0, 1) * clamp(1 - l / 60, 0, 1));
  }

  // ==================== 7. pisar la arena, nadar y bucear ====================
  const SOLTAR = 1.05, // con esta agua se hace pie
    NADA = 1.3, // con esta, se nada
    casa = JUG[0],
    ESTADOS = new WeakMap();
  const suave = (dt, k) => 1 - Math.exp(-dt * k);
  const de = j => {
    let q = ESTADOS.get(j);
    if (!q) ESTADOS.set(j, (q = { g: 0, nada: null, adentro: false, sale: false, paso: 0, vuela: false }));
    return q;
  };
  // Lo que otros mods ponen en el agua o arriba de ella (un muelle, una pileta). Ver AGUA.sumar
  const SOBRE = [];
  function encima(x, z, y) {
    let r = null;
    for (const o of SOBRE) {
      const q = o.en(x, z, y);
      if (q) r = r ? { ...r, ...q } : q;
    }
    return r;
  }
  // por dónde se puede salir del agua yendo para ese lado
  function bordeDe(w, a, salta) {
    for (const o of w ? SOBRE : []) {
      const b = o.borde && o.borde(w.x, w.z, Math.sin(a), -Math.cos(a), w.s, salta);
      if (b) return b;
    }
    return null;
  }
  const duenio = j => SOBRE.find(o => o.manda && o.manda(j));
  const pileCerca = (x, z) => SOBRE.some(o => o.cerca && o.cerca(x, z));
  // la superficie del agua en un lugar, sea el mar o una pileta
  function superficie(x, z) {
    const r = SOBRE.length ? encima(x, z, 0) : null;
    if (r && r.s !== undefined) return r.s;
    const d = costa(x, z);
    return d > -12 ? alturaAgua(d, x, z, ahora()) : -99;
  }
  const vuela = j => (j === casa ? !!(window.ICARO && ICARO.volando) : !!j.icaro);
  // el agua que hay en el lugar de alguien
  function donde(j) {
    const x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z,
      d = costa(x, z),
      r = SOBRE.length ? encima(x, z, (j.P.g || 0) + j.P.y) : null,
      pile = !!r && r.s !== undefined; // una pileta: agua quieta, a su propia altura
    if ((d <= -anchoEn(x, z) && !pile) || (r && r.seco)) return null;
    const g = r && r.g !== undefined ? r.g : terreno(d, z, x),
      s = pile ? r.s : d > -12 ? alturaAgua(d, x, z, ahora()) : -99;
    return { x, z, d: pile ? 300 : d, g, s, hondo: Math.max(0, s - g), media: (pile ? s : NIVEL) - g, pile };
  }
  const nuevaNada = () => ({
    t: 0,
    f: 0,
    frente: 0,
    lado: 0,
    giro: 0,
    yaw0: null,
    hundido: false,
    crol: 0,
    pecho: 0,
    quieto: 1,
    brazada: 0,
  });

  // ---------- el cuerpo ----------
  const gx = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
    gy = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)],
    gz = a => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
  // brazada de pecho: [brazo abierto, brazo, antebrazo abierto, antebrazo, pierna abierta, pierna, pantorrilla]
  const PECHO = [
    [0, [0.12, -3.0, 0.05, -3.0, 0.05, 0.05, 0.1]],
    [0.22, [0.5, -2.9, 0.4, -2.8, 0.06, 0.05, 0.1]],
    [0.42, [1.35, -1.9, 0.9, -1.35, 0.1, -0.2, 0.7]],
    [0.56, [0.55, -1.0, -0.2, -2.3, 0.5, -0.95, 1.25]],
    [0.72, [0.2, -2.3, 0.0, -2.8, 0.7, -0.45, 0.25]],
    [0.84, [0.12, -3.0, 0.05, -3.0, 0.15, 0.05, 0.1]],
    [1, [0.12, -3.0, 0.05, -3.0, 0.05, 0.05, 0.1]],
  ];
  function brazadaPecho(u) {
    let i = 1;
    while (PECHO[i][0] < u) i++;
    const [a, A] = PECHO[i - 1],
      [b, B] = PECHO[i],
      k = sua(a, b, u);
    return A.map((v, n) => v + (B[n] - v) * k);
  }
  function poseNadar(E, dt, s) {
    const v = [P.vx, P.vy, P.vz],
      fx = Math.sin(AC.by),
      fz = -Math.cos(AC.by),
      ad = Math.max(0, v[0] * fx + v[2] * fz),
      sp = Math.hypot(ad, E.hundido ? v[1] : 0),
      anda = sua(0.25, 1.2, sp),
      crol = anda * (E.hundido ? 0 : 1),
      pecho = anda * (E.hundido ? 1 : 0),
      k0 = suave(dt, 4);
    E.crol += (crol - E.crol) * k0;
    E.pecho += (pecho - E.pecho) * k0;
    E.quieto = Math.max(0, 1 - E.crol - E.pecho);
    const c = E.crol,
      b = E.pecho,
      q = E.quieto,
      ritmo = 0.35 + sp * 0.16;
    const f0 = E.f;
    E.f = (E.f + dt * (q > 0.6 ? 0.5 : c > b ? ritmo * 1.05 : ritmo * 0.95)) % 64;
    E.t += dt;
    const rumboV = Math.PI / 2 - Math.atan2(v[1], Math.max(ad, 0.05));
    const quiere = (0.12 + 0.05 * Math.sin(E.t * 1.3)) * q + 1.44 * c + clamp(rumboV, 0.15, 2.9) * b;
    E.frente += (quiere - E.frente) * suave(dt, 3.5);
    E.lado += (E.giro * 0.22 * anda - E.lado) * suave(dt, 4);
    const u = fr(E.f),
      fi = u * TAU,
      rola = 0.42 * Math.sin(fi) * c,
      incl = qmul(gz(E.lado), qmul(gx(E.frente), gy(rola))),
      B = brazadaPecho(u),
      pat = E.f * TAU * 3,
      fl = E.t * 2.2;
    // un brazo de crol: da la vuelta entera, con el codo doblado cuando vuelve por el aire
    const crolB = f => {
        const a = -Math.PI + (((f % TAU) + TAU) % TAU),
          vuelve = Math.max(0, Math.sin(a));
        return [a, a - 0.25 - 1.15 * vuelve - 0.5 * Math.max(0, -Math.sin(a)), 0.1 + 0.3 * vuelve];
      },
      [i1, i2, iz] = crolB(fi),
      [d1, d2, dz] = crolB(fi + Math.PI);
    // el brazo cruza por arriba de la cabeza: se suman los giros y no los ángulos, así no se da vuelta por el lado largo
    const arma = (zq, xq, zc, xc, zb, xb) => {
      const A = qmul(gz(zq), gx(xq)),
        C = qmul(gz(zc), gx(xc)),
        D = qmul(gz(zb), gx(xb)),
        r = [0, 0, 0, 0];
      for (const [Q, w] of [
        [A, q],
        [C, c],
        [D, b],
      ]) {
        const g = r[0] * Q[0] + r[1] * Q[1] + r[2] * Q[2] + r[3] * Q[3] < 0 ? -1 : 1;
        for (let n = 0; n < 4; n++) r[n] += Q[n] * g * w;
      }
      const l = 1 / (Math.hypot(...r) || 1);
      return r.map(n => n * l);
    };
    const sq = Math.sin(fl),
      cq = Math.cos(fl),
      pi = Math.sin(pat) * 0.3,
      L = [
        gx(0),
        gx(0.1 * c - 0.06 * q),
        [0, 0, 0, 1],
        arma(0.85 + 0.3 * sq, -0.45 + 0.35 * cq, iz, i1, B[0], B[1]),
        arma(1.05 + 0.4 * sq, -1.25 + 0.3 * cq, iz * 0.6, i2, B[2], B[3]),
        arma(-0.85 - 0.3 * cq, -0.45 + 0.35 * sq, -dz, d1, -B[0], B[1]),
        arma(-1.05 - 0.4 * cq, -1.25 + 0.3 * sq, -dz * 0.6, d2, -B[2], B[3]),
        arma(0.16, -0.55 + 0.4 * sq, 0.03, pi, B[4], B[5]),
        arma(0.1, 0.45 + 0.45 * cq, 0.03, pi * 0.8 + 0.14, B[4] * 0.5, B[6]),
        arma(-0.16, -0.55 - 0.4 * sq, -0.03, -pi, -B[4], B[5]),
        arma(-0.1, 0.45 - 0.45 * cq, -0.03, -pi * 0.8 + 0.14, -B[4] * 0.5, B[6]),
      ];
    const k = suave(dt, 9 + 9 * anda),
      T = AC.pose,
      mezcla = (A, i, Q) => {
        const g = A[i] * Q[0] + A[i + 1] * Q[1] + A[i + 2] * Q[2] + A[i + 3] * Q[3] < 0 ? -1 : 1;
        let l = 0;
        for (let n = 0; n < 4; n++) {
          A[i + n] = A[i + n] * (1 - k) + Q[n] * g * k;
          l += A[i + n] ** 2;
        }
        l = 1 / Math.sqrt(l || 1);
        for (let n = 0; n < 4; n++) A[i + n] *= l;
      };
    L.forEach((Q, i) => mezcla(T, i * 4, qmul(incl, Q)));
    const pie = a => qmul(incl, gx(a));
    mezcla(AC.ft, 0, pie(0.5 + 0.7 * anda + pi * c));
    mezcla(AC.ft, 4, pie(0.5 + 0.7 * anda - pi * c));
    const m = qrot(incl, 0, -0.55, 0);
    [m[0], 1.23 + m[1], m[2]].forEach((Q, i) => (T[44 + i] += (Q - T[44 + i]) * k));
    AC.hy += (clamp(wrap(P.yaw - AC.by), -1.1, 1.1) - AC.hy) * suave(dt, 10);
    AC.hp += (Math.min(clamp(P.pitch, -1.2, 0.9), 0.95 - E.frente * 0.62) - AC.hp) * suave(dt, 8);
    AC.cy += -AC.cy * suave(dt, 8);
    AC.cp += -AC.cp * suave(dt, 8);
    AC.hr += -AC.hr * suave(dt, 8);
    AC.iw = AC.qb = 0;
    AC.k = 'nado';
    AC.emo = null;
    AC.cro = AC.turn = AC.rev = false;
    AC.ts = 0;
    AC.eb += (AC.ey - AC.eb) * suave(dt, 5);
    // salpica cuando entra cada mano
    if (c > 0.5 && !E.hundido && s && Math.floor(E.f * 2) !== Math.floor(f0 * 2)) {
      const l = Math.floor(E.f * 2) & 1 ? -1 : 1,
        x = P.x + WR.x + fx * 0.75 - fz * 0.25 * l,
        z = P.z + WR.z + fz * 0.75 + fx * 0.25 * l;
      gotas(x, s.s + 0.05, z, 7, 1.7, 0.4, [v[0] * 0.4, v[2] * 0.4]);
      empujar(x, z, x, z, 0.28, -0.05, 0, 0.55, 0.3);
      sonarAgua(x, z, 0.1, 0.22);
    }
  }
  function rumboNadar(E, dt, a) {
    if (E.yaw0 === null) E.yaw0 = P.yaw;
    const w = wrap(P.yaw - E.yaw0) / Math.max(dt, 1e-3);
    E.yaw0 = P.yaw;
    E.giro += (clamp(w, -3, 3) - E.giro) * suave(dt, 3.5);
    AC.by = wrap(AC.by + wrap(a - AC.by) * suave(dt, 4.5));
  }

  // ---------- nadar ----------
  const FLOTA = 1.4; // cuánto del cuerpo queda abajo del agua cuando se flota
  function nadar(j, dt) {
    const q = de(j),
      E = q.nada,
      o = mandos(0, dt),
      l = Math.max(1, Math.hypot(o.f, o.s)),
      f = o.f / l,
      s = o.s / l,
      w = donde(j);
    if (!w || !E) {
      // entró a un lugar seco, por una puerta o por el hueco del piso: sigue a la altura que estaba
      const y = q.g + P.y;
      salirNadando(j);
      q.g = P.g = y;
      return;
    }
    const fondo = o.run || o.vel >= VEL.correr,
      arr = P.jq || K.Space || E.salta ? 1 : 0,
      aba = K.KeyC || bajaDedo ? 1 : 0,
      cp = Math.cos(P.pitch),
      sy = Math.sin(P.yaw),
      cy = Math.cos(P.yaw);
    P.jq = E.salta = false;
    let y = q.g + P.y;
    const sup = w.s - FLOTA; // dónde van los pies flotando
    // salió por abajo de una casa: arriba ya no está el hueco, está el mar
    if (!E.hundido && y < sup - 0.7) E.hundido = true;
    // se hunde si mira bien para abajo mientras avanza, o con C; vuelve a flotar al llegar arriba
    if (!E.hundido && (aba || (f > 0.3 && P.pitch < -0.42)) && w.hondo > 1.9) E.hundido = true;
    if (E.hundido && y > sup - 0.12 && P.vy >= -0.1 && !aba && !(f > 0.3 && P.pitch < -0.25)) E.hundido = false;
    const fr1 = E.hundido ? cp : 1,
      d = [sy * fr1 * f + cy * s, E.hundido ? Math.sin(P.pitch) * f : 0, -cy * fr1 * f + sy * s],
      paso = o.vel && !fondo ? clamp(o.vel / VEL.caminar, 0, 1) : 1,
      v = (fondo ? 4.4 : 2.1) * paso * (AC.lleva ? 0.7 : 1),
      va = Math.hypot(...d) > 0.05,
      k = suave(dt, va ? 2.6 : 1.5);
    P.vx += (d[0] * v - P.vx) * k;
    P.vz += (d[2] * v - P.vz) * k;
    // el que cayó al agua sale solo a la superficie, salvo que siga para abajo
    if (E.sube && (!E.hundido || aba || (f > 0.3 && P.pitch < -0.42))) E.sube = false;
    if (E.hundido) {
      // adentro: el cuerpo quiere subir, apenas
      const vy = d[1] * v + (arr - aba) * (fondo ? 3.4 : 2) + (aba ? 0 : E.sube ? 1.7 : va ? 0 : 0.35);
      P.vy += (vy - P.vy) * suave(dt, P.vy < -5 ? 2.4 : 2.2);
    } else {
      if (y > w.s + 0.1) P.vy -= 14 * dt;
      else P.vy += ((sup - y) * 26 - P.vy * 7) * dt;
      if (arr && y > sup - 0.25 && y < sup + 0.1 && P.vy < 1) P.vy += 1.1; // asomarse
    }
    P.x += P.vx * dt;
    P.z += P.vz * dt;
    y += P.vy * dt;
    // las olas que rompen empujan para la orilla
    if (!E.hundido && w.d < 40) {
      const k = clamp((w.s - NIVEL) * 1.1, 0, 0.9) * dt,
        [a, b] = haciaElMar(w.x, w.z);
      P.x -= a * k;
      P.z -= b * k;
    }
    if (y < w.g) {
      y = w.g;
      P.vy = Math.max(0, P.vy);
    }
    P.y = Math.max(0, y - w.g);
    q.g = P.g = w.g;
    envolver();
    if (w.hondo < SOLTAR && w.media < NADA) return salirNadando(j);
    // por una escalerita, o con Espacio contra el borde, se sale
    if (SOBRE.length && !(E.t < 0.6) && (arr || f > 0.3) && !(E.hundido && w.s - y > 2.2)) {
      const b = bordeDe(w, va ? Math.atan2(d[0], -d[2]) : P.yaw, !!arr);
      if (b) return trepar(j, b, y);
    }
    rumboNadar(E, dt, va ? (f < -0.3 ? P.yaw : Math.atan2(d[0], -d[2])) : P.yaw);
    poseNadar(E, dt, w);
    CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suave(dt, 9);
  }
  // ---------- subir por una escalerita o apoyándose en un borde ----------
  // Las manos y los pies se apoyan de verdad: se dice dónde va cada uno y de ahí salen los codos y las rodillas.
  // Todo se mide de costado: f es para adelante (0 en el borde, o en los travesaños) y u para arriba (0 donde se termina parado).
  // b: { x, z, g (a dónde llegan los pies), px, pz (por dónde sube), mano (1 si es una escalerita), vel }
  // para bajar por una escalerita: además, tope (la altura del piso de donde sale)
  const PIERNA = 6 * PXL, // el muslo, y también la pantorrilla con el pie
    BRAZO = 4 * PXL, // del hombro al codo
    MANO = 6 * PXL, // del codo a la mano
    PARADO = 12 * PXL; // a qué altura va la cadera
  // de una articulación a donde tiene que llegar la punta. dobla: 1 rodilla para adelante, -1 codo para atrás. Da los dos ángulos
  function doblar(f, u, a, b, dobla) {
    const d = clamp(Math.hypot(f, u), Math.abs(a - b) + 0.02, a + b - 0.002),
      r = Math.atan2(-f, -u) - dobla * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)),
      l = Math.hypot(f, u) || 1;
    return [r, Math.atan2(-((f * d) / l + a * Math.sin(r)), -((u * d) / l + a * Math.cos(r)))];
  }
  // [momento, valores...]: entre uno y otro va suave
  const entreCuadros = (L, k) => {
    let i = 1;
    while (i < L.length - 1 && L[i][0] < k) i++;
    const [A, B] = [L[i - 1], L[i]],
      s = sua(A[0], B[0], k);
    return A.slice(1).map((v, n) => v + (B[n + 1] - v) * s);
  };
  // salir por un borde: se agarra, empuja hasta sacar la panza, sube una rodilla, después la otra pierna, y se para.
  // cadera adelante, cadera arriba, inclinado
  const SALIR = [
    [0, -0.42, -0.78, 0.1],
    [0.2, -0.33, -0.74, 0.12],
    [0.46, -0.2, -0.06, 0.72],
    [0.64, 0, 0.24, 1.02],
    [0.82, 0.24, 0.4, 0.75],
    [1, 0.45, PARADO, 0],
  ];
  function trepar(j, b, y0 = de(j).g + j.P.y) {
    const q = de(j),
      nadaba = !!q.nada,
      l = Math.hypot(b.x - b.px, b.z - b.pz) || 1;
    q.nada = null;
    q.trepa = {
      t: 0,
      dura: b.mano ? Math.max(0.3, Math.abs(b.g - y0) / (b.vel || 1.5)) : 1.35,
      x: P.x + WR.x,
      z: P.z + WR.z,
      y: y0,
      b,
      df: (b.x - b.px) / l,
      dz: (b.z - b.pz) / l,
      l,
      yaw: Math.atan2(b.x - b.px, -(b.z - b.pz)),
      de: Float32Array.from(AC.pose), // cómo estaba, para no saltar de una pose a otra
      pies: Float32Array.from(AC.ft),
    };
    P.vx = P.vy = P.vz = 0;
    AC.cro = false;
    AC.emo = null;
    j.paso = trepando;
    if (nadaba) {
      const x = P.x + WR.x,
        z = P.z + WR.z;
      enviar(['playa-n', 0]);
      gotas(x, superficie(x, z), z, 14, 1.8, 0.5);
      empujar(x, z, x, z, 0.5, -0.08, 0, 0.5, 0.4);
    }
  }
  // en la escalerita, a qué altura tiene cada mano o pie: agarra un travesaño, lo deja pasar y busca el de dos más arriba
  const TRAV = 0.29;
  const travesanio = (alto, par) => {
    const k = (alto + 0.22) / (2 * TRAV) + par / 2,
      n = Math.floor(k),
      m = sua(0.55, 1, k - n);
    return [-0.22 + 2 * TRAV * (n - par / 2 + m), Math.sin(m * Math.PI)];
  };
  function trepando(j, dt) {
    const q = de(j),
      E = q.trepa;
    if (!E) return void (j.paso = undefined);
    E.t += dt;
    const { b } = E,
      BAJA = b.tope !== undefined,
      ref = BAJA ? b.tope : b.g, // el piso de arriba: de ahí se cuentan los travesaños
      FIN = BAJA ? 0.4 : b.mano ? 0.62 : 0, // de la escalerita al piso; bajando, primero se da vuelta y se agarra
      k = clamp((E.t - (BAJA ? FIN : 0)) / E.dura, 0, 1),
      e = FIN && !BAJA ? clamp((E.t - E.dura) / FIN, 0, 1) : 0;
    let f, u, incl, y, manos, pies, suelta; // manos y pies: [adelante, arriba] de cada lado
    if (b.mano) {
      // el cuerpo queda a un brazo de los travesaños
      const s = sua(0.1, 1, e);
      y = E.y + (b.g - E.y) * k;
      const pie = y - ref;
      f = -0.3 + (E.l - 0.02) * s;
      u = pie + PARADO - 0.05 + 0.05 * s + 0.05 * Math.sin(Math.PI * e);
      incl = 0.12 * (1 - s) + 0.22 * Math.sin(Math.PI * e);
      suelta = sua(0.35, 0.8, e);
      const m = [0, 1].map(i => travesanio(pie + 1.28, i)),
        p = [1, 0].map(i => travesanio(pie + 0.2, i));
      manos = m.map(([h, l]) => [-0.02 - 0.12 * l, Math.min(h, 0.72)]);
      pies = p.map(([h, l]) => [-0.05 - 0.14 * l, Math.min(h, 0)]);
      if (e > 0) {
        const fin = f0 => (f0 + E.l - 0.32) * 1;
        const a = sua(0, 0.45, e),
          c = sua(0.4, 0.9, e);
        pies[0] = [pies[0][0] + (fin(-0.06) - pies[0][0]) * a, pies[0][1] * (1 - a) + 0.16 * Math.sin(Math.PI * a)];
        pies[1] = [pies[1][0] + (fin(0.06) - pies[1][0]) * c, pies[1][1] * (1 - c) + 0.16 * Math.sin(Math.PI * c)];
      }
    } else {
      [f, u, incl] = entreCuadros(SALIR, k);
      y = E.y + (b.g - E.y) * sua(0.12, 0.85, k);
      suelta = sua(0.74, 0.9, k);
      manos = [
        [0.2, 0],
        [0.24, 0],
      ];
      // las piernas cuelgan y patean; después una rodilla arriba, y la otra
      const a = sua(0.5, 0.66, k),
        c = sua(0.68, 0.86, k),
        pat = Math.sin(E.t * 13) * 0.09 * (1 - sua(0.3, 0.55, k)),
        cuelga = d => [f - 0.12 + d, u - PARADO * 0.93];
      const [A, C] = [cuelga(pat), cuelga(-pat - 0.06)];
      pies = [
        [A[0] + (0.38 - A[0]) * a, A[1] * (1 - a) + 0.12 * Math.sin(Math.PI * a)],
        [C[0] + (0.5 - C[0]) * c, C[1] * (1 - c) + 0.2 * Math.sin(Math.PI * c)],
      ];
    }
    const entra = sua(0, BAJA ? 0.45 : b.mano ? 0.3 : 0.24, E.t),
      F = b.mano ? f + 0.3 : f + 0.34, // desde (px, pz)
      ox = b.px + E.df * F,
      oz = b.pz + E.dz * F;
    P.x = E.x + (ox - E.x) * entra - WR.x;
    P.z = E.z + (oz - E.z) * entra - WR.z;
    P.vx = P.vy = P.vz = 0;
    q.g = P.g = y;
    P.y = 0;
    mandos(0, dt);
    P.jq = false;
    envolver();
    AC.by = wrap(AC.by + wrap(E.yaw - AC.by) * suave(dt, 12));
    // del dibujo de costado a los huesos
    const lomo = incl * 0.8,
      hf = f + 6 * PXL * Math.sin(lomo) + 4 * PXL * Math.sin(incl),
      hu = u + 6 * PXL * Math.cos(lomo) + 4 * PXL * Math.cos(incl),
      brazo = ([mf, mu], s) => {
        const [r, l] = doblar(mf - hf, mu - hu, BRAZO, MANO, -1),
          z = 0.09 * s;
        return [qmul(gz(z), gx(r * (1 - suelta) - 0.1 * suelta)), qmul(gz(z), gx(l * (1 - suelta) - 0.25 * suelta))];
      },
      pierna = ([pf, pu]) => doblar(pf - f, pu - u, PIERNA, PIERNA, 1).map(gx),
      L = [
        gx(lomo),
        gx(incl),
        [0, 0, 0, 1],
        ...brazo(manos[0], 1),
        ...brazo(manos[1], -1),
        ...pierna(pies[0]),
        ...pierna(pies[1]),
      ],
      T = AC.pose,
      mezcla = (A, i, D, Q) => {
        const g = D[i] * Q[0] + D[i + 1] * Q[1] + D[i + 2] * Q[2] + D[i + 3] * Q[3] < 0 ? -1 : 1;
        let l = 0;
        for (let n = 0; n < 4; n++) l += (A[i + n] = D[i + n] * (1 - entra) + Q[n] * g * entra) ** 2;
        l = 1 / Math.sqrt(l || 1);
        for (let n = 0; n < 4; n++) A[i + n] *= l;
      };
    L.forEach((Q, i) => mezcla(T, i * 4, E.de, Q));
    // el pie apoyado va plano; el que cuelga, en punta
    pies.forEach((p, i) => mezcla(AC.ft, i * 4, E.pies, gx(0.9 * sua(-0.1, -0.45, b.mano ? 0 : p[1]))));
    [0, u + ref - y, 0].forEach((v, i) => (T[44 + i] = E.de[44 + i] * (1 - entra) + v * entra));
    AC.k = 'trepa';
    const r = suave(dt, 14);
    AC.hy += -AC.hy * r;
    AC.hp += -AC.hp * r;
    AC.hr += -AC.hr * r;
    AC.cy += -AC.cy * r;
    AC.cp += -AC.cp * r;
    AC.iw = AC.qb = 0;
    AC.ts = 0;
    CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suave(dt, 9);
    if (E.t < E.dura + FIN) return;
    q.trepa = null;
    j.paso = undefined;
    q.g = P.g = b.g;
    AC.rd = E.yaw;
    AC.fin = true;
  }
  function entrarNadando(j, vy = 0) {
    const q = de(j);
    if (q.nada) return;
    q.nada = nuevaNada();
    AC.ff.set(AC.ft);
    AC.roll = 0;
    AC.cro = false;
    q.nada.sube = vy < -4;
    const w = donde(j);
    // por una puerta que da al mar se sale nadando a esa profundidad
    if (w && w.s - FLOTA - q.g - P.y > 1.6) q.nada.sube = false;
    q.nada.hundido = q.nada.sube || (!!w && w.s - FLOTA - q.g - P.y > 0.7);
    j.paso = nadar;
    enviar(['playa-n', 1, Math.round((q.golpe || 0) * 100)]);
    q.golpe = 0;
    contarNado();
  }
  function salirNadando(j) {
    const q = de(j);
    q.nada = null;
    if (j.paso === nadar) j.paso = undefined;
    P.y = P.vy = 0;
    const h = Math.hypot(P.vx, P.vz);
    AC.rd = h > 0.5 ? Math.atan2(P.vx, -P.vz) : P.yaw;
    AC.fin = true;
    AC.hr = 0.22;
    enviar(['playa-n', 0]);
  }
  let contado = false;
  function contarNado() {
    if (contado) return;
    contado = true;
    aviso(
      MOBILE
        ? 'Nadás hacia donde mirás. Mirá para abajo y avanzá para bucear'
        : 'Nadás hacia donde mirás. Mirá para abajo o apretá C para bucear, Espacio sube, Shift más rápido',
      7000,
    );
  }
  // en el teléfono, el botón de agacharse hunde
  let bajaDedo = false;
  if ($('bc')) {
    $('bc').addEventListener('pointerdown', () => (bajaDedo = true));
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (bajaDedo = false));
  }

  // los demás: van a donde dicen que están
  function nadarOtro(j, dt) {
    const q = de(j),
      N = j.N,
      E = (q.nada ||= nuevaNada());
    if (!N) return;
    const v = N.v,
      ed = Math.min(0.3, (performance.now() - N.t) / 1000),
      e = [v[0] + v[3] * ed - P.x - WR.x, v[1] + v[4] * ed - P.y, v[2] + v[5] * ed - P.z - WR.z],
      k = Math.hypot(...e) > 20 ? 1 : suave(dt, 9),
      a = suave(dt, 10);
    P.vx += (v[3] - P.vx) * a;
    P.vy += (v[4] - P.vy) * a;
    P.vz += (v[5] - P.vz) * a;
    P.x += e[0] * k;
    P.y = Math.max(0, P.y + e[1] * k);
    P.z += e[2] * k;
    P.yaw += wrap(v[6] - P.yaw) * suave(dt, 12);
    P.pitch = clamp(P.pitch + (v[7] - P.pitch) * suave(dt, 12), -1.4, 1.4);
    P.jq = false;
    envolver();
    const w = donde(j);
    if (w) {
      q.g = P.g = w.g;
      E.hundido = w.s - FLOTA - (w.g + P.y) > 0.4;
    }
    rumboNadar(E, dt, Math.hypot(v[3], v[5]) > 0.4 ? Math.atan2(v[3], -v[5]) : P.yaw);
    poseNadar(E, dt, w);
  }
  MOTOR.mensaje('playa-n', (m, id) => {
    const j = porId(id);
    if (!j || !j.red) return;
    const q = de(j);
    if (m[1] === 1 && j.paso !== nadarOtro) {
      q.antes = j.paso;
      j.paso = nadarOtro;
      q.nada = nuevaNada();
      {
        const f = clamp(+m[2] / 100 || 0, 0, 1);
        if (f > 0.05) chapuzon(j.P.x + j.WR.x, j.P.z + j.WR.z, f);
      }
    } else if (m[1] === 0) {
      q.nada = null;
      if (j.pasoPiso === nadarOtro) j.pasoPiso = q.antes; // salió volando: cuando aterrice, camina
      if (j.paso !== nadarOtro) return chapuzon(j.P.x + j.WR.x, j.P.z + j.WR.z, 0.45);
      j.paso = q.antes;
      j.P.y = j.P.vy = 0;
      j.AC.rd = j.P.yaw;
      j.AC.fin = true;
      j.AC.hr = 0.22;
    }
  });

  // ---------- antes de moverse: ¿el que vuela o cae llega al agua? ----------
  MOTOR.cuando(
    'paso',
    dt => {
      const j = casa,
        q = de(j);
      con(j);
      // sin el botón de bucear, C agacha y Espacio salta: acá no
      if (!vuela(j) || q.sale) return;
      const w = donde(j);
      if (!w || w.media < NADA) return;
      const h = Math.hypot(P.vx, P.vz);
      // rápido y no muy en picada, se roza: una ola que sube no te traga
      if (h > 11.8 && P.vy > -h * 0.9) {
        if (P.y < 0.2) P.y = 0.2;
        return;
      }
      if (P.y + P.vy * dt * 1.3 > 0.06 || P.vy > 0.5) return;
      // que Ícaro crea que llegó al piso, despacio: así guarda las alas solo. Después sigue el agua
      const v = [P.vx, P.vy, P.vz],
        esp = K.Space;
      K.Space = false;
      P.vx = P.vz = 0;
      for (let i = 0; i < 6 && vuela(j); i++) {
        P.vy = -7;
        P.y = 0;
        j.paso && j.paso(j, 1 / 120);
      }
      K.Space = esp;
      if (vuela(j)) return;
      j.paso = undefined;
      AC.fin = false;
      const f = fuerzaDe(Math.hypot(v[1], h * 0.45)),
        m0 = Math.min(1, 6 / Math.max(h, 0.1));
      chapuzon(w.x, w.z, f, [v[0] * 0.3 * m0, v[2] * 0.3 * m0]);
      q.golpe = f;
      P.vx = v[0] * 0.35;
      P.vz = v[2] * 0.35;
      const m = Math.hypot(P.vx, P.vz);
      if (m > 14) ((P.vx *= 14 / m), (P.vz *= 14 / m));
      P.vy = Math.max(v[1] * 0.55, -17);
      // el cuerpo sigue derecho para abajo
      P.y = Math.max(0, w.s - 0.3 - w.g);
      q.g = P.g = w.g;
      entrarNadando(j, P.vy);
      q.adentro = true;
    },
    16,
  );
  // el agua frena al que camina
  MOTOR.mando((i, o) => {
    if (i !== 0) return;
    const q = de(casa);
    if (q.nada || vuela(casa) || !(q.moja > 0.25) || casa.P.y > 0.3) return;
    const k = clamp((q.moja - 0.25) / 0.95, 0, 1);
    const v = o.run || o.vel >= VEL.correr ? 5.2 - 3.4 * k : Math.min(o.vel || VEL.caminar, VEL.caminar) * (1 - 0.35 * k);
    o.run = false;
    o.vel = v;
  }, 90);
  // un toque muy corto de Espacio llega por acá: tampoco cuenta para levantar vuelo
  MOTOR.cuando(
    'paso',
    () => {
      const q = de(casa);
      if (!casa.P.jq || !(q.trepa || (q.nada && bordeDe(donde(casa), casa.P.yaw, true)))) return;
      casa.P.jq = false;
      if (q.nada) q.nada.salta = true;
    },
    14,
  );
  // con qué altura terminó de moverse cada uno, antes de que otros la toquen
  MOTOR.cuando(
    'paso',
    () => {
      if (SOBRE.length) for (const j of [...JUG, ...PNJ]) de(j).y0 = j.P.y;
    },
    24,
  );
  // ---------- después de moverse: a qué altura está el piso ----------
  MOTOR.cuando(
    'paso',
    dt => {
      for (const j of [...JUG, ...PNJ]) {
        const p = j.P,
          q = de(j),
          w = donde(j),
          mio = j === casa;
        // si otro le cambió la forma de moverse (levantó vuelo, se sentó), ya no está nadando ni trepando
        if (mio && q.trepa && j.paso !== trepando) q.trepa = null;
        if (mio && q.nada && j.paso !== nadar && (!w || !vuela(j))) {
          q.nada = null;
          enviar(['playa-n', 0]);
        }
        if (!w) {
          // la primera vez afuera de la arena, los pies vuelven al piso de siempre
          if (q.g) q.g = 0;
          q.moja = 0;
          q.sale = q.vuela = false;
          continue;
        }
        // si está parado en algo construido, manda eso
        const due = SOBRE.length ? duenio(j) : null;
        q.nivel = w.pile ? w.s : undefined;
        if ((p.g > 0.05 && !due) || q.trepa) {
          q.g = p.g;
          q.moja = 0;
          continue;
        }
        // con algo construido cerca, a qué altura se pisa ya lo resolvió quien lo construyó
        // (también si no lo avisó pero le movió la altura: contarla dos veces lo haría salir volando)
        if (due || (SOBRE.length && p.y !== q.y0)) q.g = p.g;
        const vu = vuela(j);
        // levantó vuelo con agua encima: sale de abajo, no aparece arriba
        if (vu && !q.vuela && !q.nada && q.g + p.y < w.s - 0.2 && w.media > 0.3) ((q.sale = true), (q.t = 0));
        q.vuela = vu;
        if (q.nada) {
          if (mio && vu) {
            // salió volando desde el agua
            q.nada = null;
            q.sale = q.g + p.y < w.s - 0.2;
            q.t = 0;
            p.vy = Math.max(p.vy, 9);
            enviar(['playa-n', 0]);
            chapuzon(w.x, w.z, 0.45);
          } else {
            if (!due) p.g = q.g = w.g;
            q.moja = w.hondo;
            continue;
          }
        }
        const y = q.g + p.y;
        let g = due ? p.g : w.g;
        const suelo = g,
          cae = due && due.caida ? due.caida(j) : 0; // bajó de un borde: viene cayendo
        if (vu) {
          // volando, el agua cuenta como piso: se la puede rozar
          if (q.sale && (y > w.s + 0.15 || (q.t += dt) > 6)) {
            q.sale = false;
            if (y > w.s) chapuzon(w.x, w.z, 0.6);
          }
          if (q.sale) p.vy = Math.max(p.vy, 8);
          else g = suelo + Math.max(0, w.s - suelo) * sua(0.3, NADA, w.media);
        }
        const aire = p.y > 0.05 || vu;
        if (aire) {
          const n = Math.max(0.002, y - g);
          const H = j.AC.L && j.AC.L.human;
          if (H && H.position && !vu) H.position.y = Math.max(0.002, H.position.y + n - p.y);
          p.y = n;
        }
        p.g = q.g = g;
        q.moja = vu ? 0 : Math.max(0, w.s - g - (aire ? p.y : 0));
        if (mio && !vu && !j.paso && w.hondo > NADA && w.media > SOLTAR && w.s - g - p.y > 1.15) {
          con(j);
          const vy = Math.min(p.vy, -cae);
          if (vy < -2.5) chapuzon(w.x, w.z, (q.golpe = fuerzaDe(-vy)));
          P.y = Math.max(0, p.y);
          entrarNadando(j, vy);
          P.vy = vy;
        }
        // salpicar caminando por lo playito
        const v = Math.hypot(p.vx, p.vz);
        if (!vu && q.moja > 0.03 && q.moja < NADA + 0.3 && v > 0.6 && !aire) {
          q.paso += v * dt;
          if (q.paso > 0.75 + v * 0.12) {
            q.paso = 0;
            const f = Math.min(1, v / 6);
            gotas(w.x, w.s + 0.03, w.z, Math.round(5 + 12 * f), 0.9 + 2.4 * f, 0.35, [p.vx * 0.5, p.vz * 0.5]);
            if (q.moja > 0.1 && !FINO) anillo(w.x, w.z, 0.22 + 0.2 * f);
            sonarAgua(w.x, w.z, 0.08 + 0.12 * f, 0.18);
          }
        }
      }
      con(casa);
    },
    26,
  );
  MOTOR.tecla('KeyC', () => (de(casa).nada ? 'alto' : undefined), 40);
  // contra un borde, Espacio es para salir: que apretarlo dos veces no levante vuelo
  MOTOR.tecla('Space', () => (de(casa).trepa || (de(casa).nada && bordeDe(donde(casa), P.yaw, true)) ? 'alto' : undefined), 40);
  MOTOR.tecla('KeyR', () => (de(casa).nada ? 'alto' : undefined), 40);

  // ---------- lo que cada uno le hace al agua: nadando, caminando o con el viento de volar cerca ----------
  let ROCE = 0; // para el sonido
  MOTOR.cuando('cuadro', dt => {
    dt = Math.min(dt, 0.1);
    ROCE *= Math.exp(-dt * 6);
    if (!hayAgua) return;
    for (const j of JUG) {
      const p = j.P,
        q = de(j),
        w = donde(j);
      if (!w || w.d < 0 || w.hondo < 0.12) {
        q.ex = undefined;
        continue;
      }
      // rasante: { vx, vz, y, ancho }, algo que lo lleva volando (la nave). Se ve igual que volar uno, más ancho
      const R_ = j.rasante,
        vu = !!R_ || vuela(j),
        pvx = R_ ? R_.vx : p.vx,
        pvz = R_ ? R_.vz : p.vz,
        an = R_ ? R_.ancho : 1,
        x0 = q.ex ?? w.x,
        z0 = q.ez ?? w.z,
        l = Math.hypot(w.x - x0, w.z - z0),
        v = Math.hypot(pvx, pvz),
        pie = R_ ? R_.y : p.y + p.g,
        T = performance.now() / 1000,
        n = dt * 60;
      q.ex = w.x;
      q.ez = w.z;
      if (l > (R_ ? 40 : 12)) continue;
      if (vu) {
        const h = Math.max(0, pie - w.s);
        q.va = q.va || 0;
        // cuánto dobla, para que salpique más de ese lado
        const a = Math.atan2(pvx, -pvz),
          dobla = v > 8 ? clamp(wrap(a - (q.rumbo ?? a)) / Math.max(dt, 1e-3), -2, 2) : 0;
        q.rumbo = a;
        q.dobla = (q.dobla || 0) + (dobla - (q.dobla || 0)) * Math.min(1, dt * 5);
        if (h < 9 && !q.sale) {
          // el viento de abajo aplasta el agua; quieto, la hace temblar en anillos
          const k = (1 - h / 9) ** 2,
            quieto = 1 - sua(4, 16, v),
            r = (0.7 + h * 0.28) * an;
          empujar(
            x0,
            z0,
            w.x,
            w.z,
            r,
            0,
            -(0.004 + 0.01 * quieto * (0.7 + Math.sin(T * 17)) + 0.012 * Math.min(1, v / 40)) * k * n,
            quieto * k > 0.45 ? 0.32 * k : 0.05 * k,
            r * 0.9,
          );
          if (quieto > 0.3 && h < 4.5 && Math.random() < k * dt * 30) {
            const b = Math.random() * TAU,
              R = r * 1.1;
            gotas(w.x + Math.cos(b) * R, w.s + 0.03, w.z + Math.sin(b) * R, 2, 0.9 + k, 0.25, [
              Math.cos(b) * 3 * k,
              Math.sin(b) * 3 * k,
            ]);
          }
        }
        const F = (1 - sua(0.7, 3.4, h)) * sua(9, 70, v) * (q.sale ? 0 : 1);
        if (F > 0.02) {
          const lx = -pvz / v,
            lz = pvx / v, // a la derecha de para dónde va
            S = SURCOS.get(j) || SURCOS.set(j, []).get(j),
            i = clamp(1 - q.dobla * 0.75, 0.25, 1.9),
            d = clamp(1 + q.dobla * 0.75, 0.25, 1.9);
          q.va += l;
          S.push({
            x: w.x,
            y: w.s,
            z: w.z,
            lx,
            lz,
            vx: pvx,
            vz: pvz,
            t: 0,
            f: F,
            a: q.va,
            i,
            d,
            corta: !S.length || S.at(-1).t > 0.15,
          });
          if (S.length > 130) S.shift();
          empujar(x0, z0, w.x, w.z, (0.55 + 0.7 * F) * an, -0.1 * F, -0.05 * F, 0.55 + 1.5 * F, (0.55 + 1.5 * F) * an);
          // rocío: se levanta atrás
          q.rocio = (q.rocio || 0) + l;
          if (q.rocio > 1.1) {
            q.rocio = 0;
            for (const [s, m] of [
              [1, d],
              [-1, i],
            ])
              gotas(
                w.x + lx * s * 0.5 * an,
                w.s + 0.1,
                w.z + lz * s * 0.5 * an,
                3 + 11 * F * m,
                1.6 + 7 * F * m,
                0.3,
                [pvx * 0.12 + lx * s * (1.5 + 4 * F * m), pvz * 0.12 + lz * s * (1.5 + 4 * F * m)],
                0.3,
              );
          }
          const L = Math.hypot(w.x - casa.P.x - casa.WR.x, w.z - casa.P.z - casa.WR.z);
          ROCE = Math.max(ROCE, F * clamp(1 - L / 60, 0, 1));
        }
      } else if (q.nada) {
        const alto = pie + 1.25 - w.s; // a qué altura del agua está el cuerpo
        if (alto > -1.1) {
          const k = clamp(1 + alto * 0.7, 0, 1),
            f = Math.min(1, v / 4);
          empujar(
            x0,
            z0,
            w.x,
            w.z,
            0.42,
            0,
            -(0.0008 + 0.0042 * f + 0.0022 * Math.sin(T * 5 + j.id)) * k * n,
            (0.16 + 0.5 * f) * k,
            0.36 + 0.25 * f,
          );
        }
        if (alto < -0.5 && Math.random() < dt * (1.5 + v * 1.5))
          burbujas(w.x + Math.sin(p.yaw) * 0.4, pie + 1.5, w.z - Math.cos(p.yaw) * 0.4, 2, 0.08, 0);
      } else if (p.y < 0.3 && w.hondo > 0.15 && v > 0.3) {
        const f = Math.min(1, v / 5);
        empujar(x0, z0, w.x, w.z, 0.3, 0, -(0.001 + 0.005 * f) * n, 0.15 + 0.4 * f, 0.34);
      }
    }
  });

  // ---------- la cámara ----------
  {
    const antes = MUNDO.camaraMin;
    MUNDO.camaraMin = (x, z) => {
      const X = x + WR.x,
        Z = z + WR.z,
        d = costa(X, Z);
      const q = de(casa),
        r = SOBRE.length ? encima(X, Z, casa.P.g + casa.P.y) : null;
      const aca = SOBRE.length ? encima(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z, casa.P.g + casa.P.y) : null;
      if (aca && aca.seco) return (r && r.g !== undefined ? r.g : terreno(d, Z, X)) + 0.2;
      if (r && r.s !== undefined) return Math.max(r.g + 0.25, q.nada && q.nada.hundido ? -99 : r.s + 0.28);
      if (d <= -anchoEn(X, Z) + 4) return antes(x, z);
      const g = r && r.g !== undefined ? r.g : terreno(d, Z, X);
      if (casa.P.g > 0.05 && !SOBRE.length) return antes(x, z);
      // flotando o parado, no se mete abajo del agua sola; buceando, sí
      const s = d > -12 ? alturaAgua(d, X, Z, ahora()) : -99;
      return Math.max(g + 0.25, q.nada && q.nada.hundido ? -99 : q.sale ? -99 : s + 0.28);
    };
  }
  // y que no crea que la cámara está metida en la tierra
  // (con un mod que construye en el agua, de eso se ocupa él)
  const enPlaya = j =>
    !SOBRE.length && j.P.g < -0.02 && costa(j.P.x + j.WR.x, j.P.z + j.WR.z) > -anchoEn(j.P.x + j.WR.x, j.P.z + j.WR.z);
  let camAntes = null;
  MOTOR._sumar(MOTOR.vistas, { orden: 1, fn: c => (camAntes = enPlaya(c.j) ? [c.lejos, c.j.CAM.c] : null) });
  MOTOR._sumar(MOTOR.vistas, { orden: 90, fn: c => camAntes && ([c.lejos, c.j.CAM.c] = camAntes) });
  let altoCam = 0;
  MOTOR.vista(c => {
    if (c.j !== casa) return;
    const q = de(casa),
      a = q.nada && !q.nada.hundido ? 0.42 : 0;
    altoCam += (a - altoCam) * 0.08;
    if (altoCam > 0.01) c.mover = (c.mover || [0, 0, 0]).map((v, i) => (i === 1 ? v + altoCam : v));
    if (sacude > 0.01) {
      const t = performance.now() / 1000,
        k = sacude * sacude;
      c.mover = (c.mover || [0, 0, 0]).map((v, i) => v + Math.sin(t * (41 + i * 9) + i * 2) * 0.16 * k);
      c.alabeo += Math.sin(t * 37) * 0.03 * k;
      sacude *= 0.955;
    }
    if (ojoAbajo && !ojoSeco) c.fov += 4;
  });

  // ==================== 8. cómo suena ====================
  let MARS = null;
  function ruido(C, seg, marron) {
    const b = C.createBuffer(1, C.sampleRate * seg, C.sampleRate),
      d = b.getChannelData(0);
    let a = 0;
    for (let i = 0; i < d.length; i++) {
      const r = Math.random() * 2 - 1;
      d[i] = marron ? (a = (a + 0.03 * r) / 1.03) * 5 : r * 0.6;
    }
    const n = Math.min(4000, d.length >> 2);
    for (let i = 0; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n);
    return b;
  }
  function prenderMar() {
    if (MARS || !AUD || AUD.state !== 'running') return;
    const C = AUD,
      sal = C.createGain(),
      fil = C.createBiquadFilter();
    fil.type = 'lowpass';
    fil.frequency.value = 16000;
    sal.gain.value = 0;
    sal.connect(fil).connect(C.destination);
    const capa = (b, tipo, f, q) => {
      const s = C.createBufferSource(),
        k = C.createBiquadFilter(),
        g = C.createGain(),
        p = C.createStereoPanner ? C.createStereoPanner() : C.createGain();
      s.buffer = b;
      s.loop = true;
      k.type = tipo;
      k.frequency.value = f;
      k.Q.value = q;
      g.gain.value = 0;
      s.connect(k).connect(g).connect(p).connect(sal);
      s.start();
      return { k, g, p };
    };
    MARS = { C, sal, fil, blanco: ruido(C, 1.5, false) };
    MARS.fondo = capa(ruido(C, 6, true), 'lowpass', 420, 0.3);
    MARS.rompe = [0, 1].map(i => capa(ruido(C, 5 + i, false), 'bandpass', 900, 0.35));
    MARS.siseo = capa(ruido(C, 4, false), 'highpass', 3200, 0.4);
    MARS.roce = capa(ruido(C, 3, false), 'bandpass', 2300, 0.4);
  }
  // un golpe de agua: v volumen, l largo en segundos
  function sonarAgua(x, z, v, l) {
    if (!MARS || MARS.C.state !== 'running') return;
    const C = MARS.C,
      d = Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z);
    v *= clamp(1 - d / 60, 0, 1) ** 2 * (ojoAbajo ? 0.6 : 1);
    if (v < 0.01) return;
    const s = C.createBufferSource(),
      f = C.createBiquadFilter(),
      g = C.createGain(),
      t = C.currentTime;
    s.buffer = MARS.blanco;
    s.playbackRate.value = 0.7 + Math.random() * 0.4;
    f.type = 'bandpass';
    f.Q.value = 0.6;
    f.frequency.setValueAtTime(ojoAbajo ? 500 : 1900, t);
    f.frequency.exponentialRampToValueAtTime(ojoAbajo ? 160 : 480, t + l);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.8, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + l);
    s.connect(f).connect(g).connect(C.destination);
    s.start(t, Math.random());
    s.stop(t + l + 0.05);
  }
  // el golpe grave de caer desde bien alto
  function retumbar(x, z, f) {
    if (!MARS || MARS.C.state !== 'running') return;
    const C = MARS.C,
      d = Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z),
      v = 0.55 * (f - 0.3) * clamp(1 - d / 160, 0, 1) ** 2,
      o = C.createOscillator(),
      g = C.createGain(),
      t = C.currentTime;
    if (v < 0.01) return;
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 + f);
    o.connect(g).connect(C.destination);
    o.start(t);
    o.stop(t + 0.6 + f);
  }
  MOTOR.ajuste({
    id: 'marSuena',
    orden: 96,
    texto: 'Sonido del mar',
    tipo: 'rango',
    min: 0,
    max: 1,
    paso: 0.05,
    original: 0.6,
    mostrar: v => Math.round(v * 100) + '%',
  });
  let tSon = 0;
  MOTOR.cuando('cuadro', dt => {
    if ((tSon -= dt) > 0) return;
    tSon = 0.05;
    prenderMar();
    if (!MARS) return;
    MARS.roce.g.gain.setTargetAtTime(ROCE * 0.5, MARS.C.currentTime, 0.06);
    const q = casa.P,
      x = q.x + casa.WR.x,
      z = q.z + casa.WR.z,
      t = ahora(),
      d = costa(x, z),
      C = MARS.C,
      T = C.currentTime,
      alto = Math.max(0, q.y + q.g - 3),
      lejos = Math.hypot(Math.max(0, -d - 4, (d - 30) * 0.8), alto),
      v = AJ.marSuena * (0.12 + 0.88 / (1 + (lejos / 26) ** 2)) * sua(420, 90, lejos),
      pon = (p, a, k = 0.12) => p.setTargetAtTime(a, T, k);
    pon(MARS.sal.gain, v * 0.75);
    if (v < 0.002) return;
    pon(MARS.fil.frequency, ojoAbajo ? 260 : 16000 / (1 + lejos / 45), 0.06);
    pon(MARS.fondo.g.gain, 0.16 + 0.22 * FU + (ojoAbajo ? 0.35 : 0));
    // cada ola suena cuando rompe de verdad acá enfrente
    const p = (VEL_OLA * t) / LARGO_OLA + desfase(z);
    MARS.rompe.forEach((r, i) => {
      const f = fr((p - i) / 2) * 2, // cada capa agarra una ola de por medio
        n = vuelta(Math.floor((p - i) / 2) * 2 + i),
        a = 0.35 + 0.65 * az(n, 1),
        e = Math.pow(sua(0.25, 0.62, f), 2) * (1 - sua(0.62, 1.7, f));
      pon(r.g.gain, e * a * (0.1 + 0.42 * FU), 0.08);
      pon(r.k.frequency, 500 + 1100 * e, 0.1);
      if (r.p.pan) pon(r.p.pan, clamp(Math.cos(q.yaw) * ladoEn(x, z) * sua(4, 40, -d) * 0.7 + (i ? 0.25 : -0.25), -1, 1));
    });
    pon(MARS.siseo.g.gain, (orilla(z, t) / 9) * 0.05);
  });

  // ==================== 9. la app ====================
  const guardada = (() => {
    try {
      return JSON.parse(leer('playa-cfg') || '{}');
    } catch (_) {
      return {};
    }
  })();
  const vale = c => ({
    lado: c.lado === -1 ? -1 : 1,
    lejos: Number.isFinite(c.lejos) ? clamp(Math.round(c.lejos), 100, 3000) : 150,
    olas: [0, 1, 2].includes(c.olas) ? c.olas : 1,
    agua: AGUAS[c.agua] ? c.agua : 0,
  });
  Object.assign(CFG, vale(guardada));
  FU = FUERZAS[CFG.olas];
  const manda = () => !NET.on || NET.host;
  const paquete = () => ['playa', CFG.lado, CFG.lejos, CFG.olas, CFG.agua];
  function cambiar(c) {
    if (!manda()) return aviso('La playa la acomoda quien creó la partida');
    Object.assign(CFG, vale({ ...CFG, ...c }));
    poner('playa-cfg', JSON.stringify(CFG));
    enviar(paquete());
    MOTOR.pintar('playa');
  }
  MOTOR.mensaje('playa', (m, id) => {
    if (id !== 0 || NET.host) return;
    Object.assign(CFG, vale({ lado: m[1], lejos: m[2], olas: m[3], agua: m[4] }));
    MOTOR.pintar('playa');
  });
  MOTOR.cuando('bienvenida', (mandarle, id) => {
    mandarle(paquete());
    if (de(casa).nada) mandarle(['playa-n', 1]);
    for (const j of JUG) if (j.red && j.id !== id && j.paso === nadarOtro) mandarle(['@', j.id, ['playa-n', 1]]);
  });
  MOTOR.cuando('conectado', () => de(casa).nada && enviar(['playa-n', 1]));
  function irALaPlaya() {
    con(casa);
    if (deMapa(P.x + WR.x, P.z + WR.z)) return aviso('En la ciudad, a la playa se va caminando, o desde su mapa');
    const z = P.z + WR.z,
      d = -20,
      x = CFG.lado * (d + CFG.lejos - vaiven(z));
    if (de(casa).nada) salirNadando(casa);
    P.x = x - WR.x;
    P.vx = P.vz = 0;
    P.yaw = (CFG.lado * Math.PI) / 2;
    P.pitch = -0.05;
    if (!vuela(casa)) {
      P.y = 0;
      P.g = de(casa).g = terreno(costa(x, z), z, x);
    }
    envolver();
  }
  MOTOR.panel('playa', {
    titulo: 'Playa',
    orden: 88,
    icono: [
      '...........',
      '.......##..',
      '......####.',
      '......####.',
      '.......##..',
      '...........',
      '.##...##...',
      '#..#.#..#.#',
      '....#....#.',
      '.##...##...',
      '#..#.#..#.#',
    ],
  });
  MOTOR.estilo(
    `#plO,#plA,#plL{display:flex;gap:6px;margin:4px 0 12px}#plO .b,#plA .b,#plL .b{flex:1;margin:0;padding:9px 2px;font-size:13px}#plaDist{width:100%;margin:6px 0 14px}`,
  );
  const fila = (id, l) =>
    `<div id="${id}" role="group">${l.map((n, i) => `<button class="b" type="button" data-i="${i}">${n}</button>`).join('')}</div>`;
  MOTOR.seccion(
    'playa',
    10,
    `<button id="plIr" class="b g" type="button">Ir a la playa</button><p id="plQuien">La acomoda quien creó la partida.</p><div id="plTodo"><p>Olas</p>${fila('plO', ['Tranquilas', 'Normales', 'Grandes'])}<p>Color del agua</p>${fila(
      'plA',
      AGUAS.map(a => a.n),
    )}<p>De qué lado de la ruta</p>${fila('plL', ['Izquierda', 'Derecha'])}<label for="plaDist">Distancia a la ruta: <b id="plM"></b></label><input id="plaDist" type="range" min="100" max="1500" step="10"></div>`,
    () => {
      $('plTodo').hidden = !manda();
      $('plQuien').hidden = manda();
      for (const [id, n] of [
        ['plO', CFG.olas],
        ['plA', CFG.agua],
        ['plL', CFG.lado > 0 ? 1 : 0],
      ])
        for (const b of $(id).children) {
          b.classList.toggle('g', +b.dataset.i === n);
          b.setAttribute('aria-pressed', String(+b.dataset.i === n));
        }
      $('plaDist').value = CFG.lejos;
      $('plM').textContent = CFG.lejos + ' m';
    },
  );
  MOTOR.cuando('red', () => MOTOR.pintar('playa'));
  $('plIr').addEventListener('click', irALaPlaya);
  for (const [id, fn] of [
    ['plO', i => cambiar({ olas: i })],
    ['plA', i => cambiar({ agua: i })],
    ['plL', i => cambiar({ lado: i ? 1 : -1 })],
  ])
    $(id).addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) fn(+b.dataset.i);
    });
  $('plaDist').addEventListener('input', () => ($('plM').textContent = $('plaDist').value + ' m'));
  $('plaDist').addEventListener('change', () => cambiar({ lejos: +$('plaDist').value }));
  MOTOR.pintar('playa');
  MOTOR.ayuda(125, 'Nadando: mirá abajo o C para bucear, Espacio sube');

  // para otros mods: a cuánto está la orilla, qué altura tienen el piso y el agua, y si alguien nada
  window.AGUA = {
    version: 6,
    ancho: ANCHO,
    nivel: NIVEL,
    costa,
    anchoEn,
    haciaElMar,
    piso: (x, z) => terreno(costa(x, z), z, x),
    altura: (x, z) => {
      const d = costa(x, z);
      return d > -12 ? alturaAgua(d, x, z, ahora()) : null;
    },
    nada: j => !!de(j).nada,
    chapuzon,
    get ojoAbajo() {
      return !!ojoAbajo;
    },
    config: () => ({ ...CFG }),
    // rectángulos [x0, z0, x1, z1, altura, modo] donde la arena se empareja a esa altura (0: la del pasto). modo 1: solo cava. Reemplaza a los de antes
    allanar,
    // a qué altura está el agua ahí, viniendo desde y: la del mar o la de una pileta. null si no hay
    aguaEn: (x, z, y) => {
      const r = SOBRE.length ? encima(x, z, y) : null,
        d = costa(x, z);
      return r && r.seco ? null : r && r.s !== undefined ? r.s : d > -12 ? alturaAgua(d, x, z, ahora()) : null;
    },
    nieve: null, // un mod puede poner (x, z) => true donde hay nieve: ahí también quedan las pisadas
    natural: (x, z) => terreno0(costa(x, z), z, anchoEn(x, z)),
    // la costa de una ciudad: ver MAPA, arriba de todo
    mapear: o => (MAPA = o),
    get enMapa() {
      return enMapa;
    },
    // Algo que un mod pone en el agua o arriba de ella:
    //   en(x, z, y)   null, o { g, s }: a qué altura se pisa viniendo con los pies en y, y, si ahí hay una pileta, la altura de su agua
    //                 o { g, seco: true }: ahí no entra el agua, aunque esté abajo del mar
    //   secos(x, z)   los cuartos secos cerca de ahí, los más cercanos primero: [{ x0, z0, x1, z1, y0, y1, vidrio: 0 a 1 }]
    //   manda(j)      true si a ese jugador ya le resuelve el piso el mod (lo deja en j.P.g); caida(j): a cuánto viene cayendo
    //   cerca(x, z)   true si hay alguna pileta cerca; mallas(v): lo que hay que dibujar de ellas, [{ v: vao de triángulos, n, of,
    //                 col: [r, g, b] de 0 a 1, cómo es por adentro, o mar: true si es un hueco al mar }]. en() también puede dar ese col
    //   luces(v)      las lámparas cerca de quien mira, para que se reflejen: [{ x, y, z, r: alcance, col: [r, g, b], f: fuerza }]
    //   borde(x, z, dx, dz, s, salta)   por dónde se puede salir del agua, o null. Ver trepar
    sumar: o => SOBRE.push(o),
    trepar: (j, b) => {
      if (j !== casa || de(j).trepa) return;
      con(j);
      trepar(j, b, j.P.g + j.P.y);
    },
    trepa: j => !!de(j).trepa,
    // ¿este paso la altura la puso el agua? (nadando o trepando; al levantar vuelo ya no)
    lleva: j => j.paso === nadar || j.paso === nadarOtro || j.paso === trepando,
    superficie,
    // true: no dibujar el mar (para ver el fondo mientras se construye)
    set drenar(v) {
      drenar = !!v;
    },
    get drenar() {
      return drenar;
    },
    get ojoSeco() {
      return ojoSeco;
    },
    glsl: { forma: FORMA, hondo: HONDO },
  };
})();
