// CLIMA: el cielo de despejado a tormenta eléctrica, con lluvia, piso mojado que refleja, rayos y truenos. Se elige en la app Clima.
// Mientras no se toca nada, el cielo es el de siempre ("parcialmente nublado"). En línea lo maneja quien creó la partida.
// Da: window.CLIMA = { cielo, tormenta, lluvia, elegir(id), rayo(x, z) }. Todo lo demás queda adentro de esta pieza.
MOTOR.pieza('clima', ['graficos', 'hora', 'nubes', 'cielo', 'jugadores', 'interfaz', 'chispas', 'red', 'rayos', 'sonido']);

(() => {
  // ---------- los cielos ----------
  // nub: cuántas nubes bajas de más o de menos. alt: las finitas de arriba. te: cuánto se cierra el techo. to: cuánto tiene de tormenta
  // fijo: 1 no deja que la cantidad varíe sola con las horas; parcialmente nublado es como fue siempre
  const CIELOS = [
    { id: 'despejado', n: 'Despejado', dice: 'Ni una nube.', nub: -0.62, alt: 0, te: 0, to: 0, fijo: 1 },
    { id: 'pocas', n: 'Pocas nubes', dice: 'Cielo abierto, con alguna nube suelta.', nub: -0.2, alt: 0.7, te: 0, to: 0, fijo: 1 },
    {
      id: 'parcial',
      n: 'Parcialmente nublado',
      dice: 'Nubes y sol. La cantidad va variando sola.',
      nub: 0,
      alt: 1,
      te: 0,
      to: 0,
      fijo: 0,
    },
    {
      id: 'nublado',
      n: 'Muy nublado',
      dice: 'Casi todo nubes, y el sol se asoma de a ratos.',
      nub: 0.24,
      alt: 1.2,
      te: 0,
      to: 0,
      fijo: 1,
    },
    { id: 'cubierto', n: 'Cubierto', dice: 'Todo gris: no se ve ni el sol.', nub: 0.4, alt: 1, te: 1, to: 0, fijo: 1 },
    {
      id: 'tormenta',
      n: 'Tormenta',
      dice: 'El cielo se cierra de a poco, y después llueve. Sin rayos ni truenos.',
      nub: 0.5,
      alt: 1,
      te: 1,
      to: 1,
      fijo: 1,
    },
    {
      id: 'electrica',
      n: 'Tormenta eléctrica',
      dice: 'Lo mismo, con rayos y truenos. Con Ícaro podés meterte adentro, o verla desde arriba.',
      nub: 0.5,
      alt: 1,
      te: 1,
      to: 1,
      fijo: 1,
    },
  ];
  const casa = JUG[0],
    TARDA = 22, // segundos que tarda en cambiar del todo
    BASE = 800, // a qué altura están las nubes
    paso01 = (a, b, x) => {
      const k = clamp((x - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    },
    mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    azar = (a, b) => a + Math.random() * (b - a);
  const ELEC = CIELOS.length - 1; // la única con rayos
  let cual = 2, // el cielo elegido
    solo = false, // que vaya cambiando solo
    C = { nub: 0, alt: 1, te: 0, to: 0, fijo: 0 }, // cómo está ahora, yendo de a poco hacia el elegido
    k = 0, // cuánto tiene de tormenta, de 0 a 1
    reloj = 0,
    OJO = [0, 2, 0]; // desde dónde se mira, en el lugar de verdad
  // la cantidad de nubes ya variaba sola con el tiempo: en los cielos fijos eso se descuenta casi todo
  const movido = () => C.te > 0 || C.nub > 0.04; // si cambia algo de los colores del día
  const nubes = () => C.nub - C.fijo * 0.8 * (0.055 * Math.sin(CT / 1900) + 0.045 * Math.sin(CT / 810 + 1.3));

  MOTOR.ajuste({
    id: 'torVol',
    orden: 140,
    texto: 'Volumen de los truenos',
    tipo: 'rango',
    min: 0,
    max: 1,
    paso: 0.05,
    original: 0.8,
    mostrar: v => Math.round(v * 100) + ' %',
  });
  // sin parpadeos: para quien le hacen mal las luces que titilan
  MOTOR.ajuste({
    id: 'lluVol',
    orden: 141,
    texto: 'Volumen de la lluvia',
    tipo: 'rango',
    min: 0,
    max: 1,
    paso: 0.05,
    original: 0.6,
    mostrar: v => Math.round(v * 100) + ' %',
  });
  MOTOR.ajuste({
    id: 'torSuave',
    orden: 142,
    texto: 'Relámpagos suaves (sin parpadeo)',
    tipo: 'si',
    original: matchMedia('(prefers-reduced-motion:reduce)').matches,
  });

  // ---------- la luz del día, tapada ----------
  // el motor guarda los colores del momento en estas variables; acá se anota cómo eran y se los oscurece encima
  let D = null;
  const anotar = () => (D = { TOP, HOR, HORB, CLC, SUNC, AMB, VB, VF, VS, LD, SUNK });
  MOTOR.reemplazar('setHour', antes => h => {
    if (D) reponer();
    antes(h);
    anotar();
    if (movido()) nublar();
  });
  function reponer() {
    ({ TOP, HOR, HORB, CLC, SUNC, AMB, VB, VF, VS, LD, SUNK } = D);
  }
  anotar();
  // lo más oscuro y lo más claro de la panza de las nubes, con el cielo cubierto y con tormenta
  const COL = {
    osc: [
      [0.6, 0.635, 0.67],
      [0.1, 0.122, 0.155],
    ],
    cla: [
      [0.9, 0.915, 0.925],
      [0.5, 0.535, 0.555],
    ],
  };
  let U_OSC = COL.osc[0],
    U_CLA = COL.cla[0],
    U_HB = [0.7, 0.73, 0.72]; // el claro que queda abierto en el horizonte
  // con pocas nubes el aire está limpio: sin esto, el sol parejo deja todo el cielo blanco
  MOTOR.reemplazar('rayos', antes => v => {
    const a = AIRE[AJ.gra],
      b = a[0];
    a[0] = b * (1 - 0.8 * paso01(0.08, 0.5, -C.nub)) * (1 - 0.62 * C.te); // con el cielo cerrado no hay sol que prenda el aire, y si no, tapa las nubes
    try {
      antes(v);
    } finally {
      a[0] = b;
    }
  });
  function nublar() {
    reponer();
    // cuánta luz hay a esta hora, y arriba de las nubes sigue estando despejado
    const l = clamp((D.AMB[0] * 0.3 + D.AMB[1] * 0.59 + D.AMB[2] * 0.11) / 0.69, 0.05, 1) ** 0.6,
      e = C.te * (1 - paso01(1050, 1050 + 510 * k, OJO[1] + 170 * (1 - k))),
      entre = (a, b) => mezcla(a, b, k),
      gris = (c, tinte, de) =>
        mezcla(
          c.map(v => v * l),
          de,
          tinte,
        );
    U_OSC = gris(entre(...COL.osc), 0.05, D.HORB);
    U_CLA = gris(entre(...COL.cla), 0.13, D.HOR);
    U_HB = mezcla(gris(entre([0.93, 0.945, 0.94], [0.86, 0.885, 0.85]), 0, D.HOR), D.HOR, 0.3).map(v => v + LUZ.f * 0.1);
    HOR = mezcla(D.HOR, gris(entre([0.86, 0.885, 0.895], [0.56, 0.61, 0.615]), 0.16, D.HOR), e);
    HORB = mezcla(D.HORB, gris(entre([0.8, 0.83, 0.85], [0.4, 0.445, 0.465]), 0.12, D.HORB), e);
    TOP = mezcla(D.TOP, gris(entre([0.66, 0.7, 0.74], [0.15, 0.18, 0.22]), 0.05, D.TOP), e);
    CLC = mezcla(D.CLC, gris(entre([0.8, 0.82, 0.84], [0.42, 0.45, 0.48]), 0.12, D.CLC), e);
    AMB = mezcla(D.AMB, gris(entre([0.88, 0.92, 0.95], [0.5, 0.55, 0.59]), 0.1, D.AMB), e);
    SUNC = mezcla(D.SUNC, [0, 0, 0], e * 0.96);
    const aire = gris(entre([0.74, 0.775, 0.795], [0.31, 0.35, 0.375]), 0.1, D.VS);
    VB = mezcla(D.VB, aire, e);
    VF = mezcla(D.VF, aire, e);
    VS = mezcla(
      D.VS,
      aire.map(v => v * 0.9),
      e,
    );
    // muy nublado: lo que se ve a lo lejos, entre las nubes, ya no es azul sino gris
    const q = paso01(0.04, 0.24, C.nub) * (1 - e);
    if (q > 0) {
      const g = (c, n) =>
        mezcla(c, (([a, b, d]) => ((n *= a * 0.3 + b * 0.5 + d * 0.2), [n * 0.97, n * 1.01, n * 1.04]))(c), q * 0.72);
      VS = g(VS, 1.12);
      HORB = g(HORB, 1);
      HOR = g(HOR, 0.97);
      TOP = g(TOP, 1.05);
      AMB = AMB.map(v => v * (1 - 0.08 * q));
    }
    // el relámpago: por un instante, la luz viene de ahí
    if (LUZ.f > 0.004) {
      const f = LUZ.f,
        mas = (c, q) => c.map((v, i) => v + q[i] * f);
      AMB = mas(AMB, [0.3, 0.34, 0.44]);
      HOR = mas(HOR, [0.16, 0.18, 0.24]);
      HORB = mas(HORB, [0.16, 0.18, 0.24]);
      CLC = mas(CLC, [0.3, 0.33, 0.42]);
      VB = mas(VB, [0.16, 0.18, 0.24]);
      VF = mas(VF, [0.62, 0.68, 0.86]);
      VS = mas(VS, [0.1, 0.11, 0.15]);
      if (f > 0.05 && e > 0.3) {
        const d = LUZ.dir,
          h = Math.hypot(d[0], d[2]) || 1,
          w = Math.sqrt(1 - d[1] * d[1]);
        LD = d;
        SUNK = [((d[0] / h) * w) / d[1], 0, ((d[2] / h) * w) / d[1]];
        SUNC = mas(SUNC, [1.5, 1.66, 2]);
      }
    }
  }

  // ---------- los rayos ----------
  // R: { tipo, x, z (lugar de verdad), t, pulsos: [[cuándo, cuánto, qué tan rápido se apaga]], radio, malla }
  const RAYOS = [],
    LUZ = { f: 0, dir: [0, 1, 0] },
    TRUENOS = [];
  function semilla(s) {
    let a = s >>> 0;
    return (x = 0, y = 1) => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return x + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (y - x);
    };
  }
  // tipo 0: adentro de la nube. 1: cae al piso. 2: corre por la panza de las nubes
  function caer(tipo, x, z, s, y = BASE) {
    const r = semilla(s),
      golpes = tipo === 1 ? 2 + ((r() * 3.4) | 0) : 2 + ((r() * 4) | 0),
      pulsos = [];
    let t = tipo === 1 ? 0.05 : tipo === 2 ? 0.05 : 0;
    for (let i = 0; i < golpes; i++) {
      pulsos.push([t, i ? r(0.35, 0.95) : tipo === 0 ? r(0.5, 0.9) : 1, r(0.045, 0.1)]);
      t += r(0.05, 0.17);
    }
    // el último se apaga más lento
    pulsos[pulsos.length - 1][2] = r(0.14, 0.26);
    const R = {
      tipo,
      x,
      z,
      y,
      t: 0,
      pulsos,
      radio: tipo === 1 ? r(700, 1200) : r(900, 1900),
      fuerza: tipo === 0 ? r(0.5, 1) : 1,
      dura: t + 1.1,
      luz: 0,
      malla: null,
    };
    if (tipo) R.malla = dibujarRayo(tipo, r);
    RAYOS.push(R);
    while (RAYOS.length > 8) soltar(RAYOS.shift());
    const d = Math.hypot(x - OJO[0], z - OJO[2], tipo === 1 ? 0 : y - OJO[1]);
    if (TRUENOS.length < 12) TRUENOS.push({ en: reloj + d / 343 + 0.03, d, x, z, tipo });
    if (tipo === 1) {
      const j = Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z);
      if (j < 500) {
        MOTOR.chispas({
          x,
          y: 0.3,
          z,
          cuantas: 60,
          color: [255, 255, 255],
          color2: [120, 160, 255],
          vel: 13,
          dir: [0, 1, 0],
          abre: 0.8,
          vida: 0.9,
          tam: 0.12,
          peso: 9,
          roce: 1,
          disperso: 0.6,
          brilla: true,
        });
        MOTOR.chispas({
          x,
          y: 0.2,
          z,
          cuantas: 24,
          color: [70, 66, 62],
          vel: 3,
          dir: [0, 1, 0],
          abre: 0.6,
          vida: 2.2,
          tam: 0.3,
          peso: -0.5,
          roce: 1.4,
          disperso: 1,
          brilla: false,
        });
        if (j < 260) sacude = Math.max(sacude, 1 - j / 300);
      }
    }
  }
  const soltar = R => {
    if (!R.malla) return;
    gl.deleteBuffer(R.malla.b);
    gl.deleteVertexArray(R.malla.v);
    R.malla = null;
  };
  let sacude = 0;
  const brilloDe = R => {
    let f = 0;
    if (AJ.torSuave) return paso01(0, 0.25, R.t) * (1 - paso01(0.3, 1.3, R.t)) * 0.6;
    for (const [t, a, c] of R.pulsos)
      if (R.t >= t) f = Math.max(f, a * Math.exp(-(R.t - t) / c) * Math.min(1, (R.t - t) / 0.012 + 0.35));
    return f;
  };

  // la forma: una línea que se va quebrando al medio, y ramas que hacen lo mismo
  function dibujarRayo(tipo, r) {
    const L = []; // [ax,ay,az, bx,by,bz, ancho, brillo, desde, hasta]
    const quebrar = (a, b, n, amp) => {
      let l = [a, b];
      for (let i = 0; i < n; i++) {
        const m = [];
        for (let q = 0; q < l.length - 1; q++) {
          const p = l[q],
            s = l[q + 1],
            d = Math.hypot(s[0] - p[0], s[1] - p[1], s[2] - p[2]) * amp;
          m.push(p, [
            (p[0] + s[0]) / 2 + r(-d, d),
            (p[1] + s[1]) / 2 + r(-d, d) * (tipo === 1 ? 0.45 : 0.3),
            (p[2] + s[2]) / 2 + r(-d, d),
          ]);
        }
        m.push(l[l.length - 1]);
        l = m;
      }
      return l;
    };
    const tramo = (a, b, n, amp, ancho, brillo, t0, t1, hondo) => {
      const l = quebrar(a, b, n, amp),
        N = l.length - 1;
      for (let i = 0; i < N; i++) {
        const u = i / N,
          w = ancho * (hondo ? 1 - u * 0.75 : 1),
          c = brillo * (hondo ? 1 - u * 0.65 : 1);
        L.push([...l[i], ...l[i + 1], w, c, t0 + (t1 - t0) * u, t0 + (t1 - t0) * ((i + 1) / N)]);
      }
      if (hondo > 2 || n < 3) return;
      const cuantas = hondo ? (r() < 0.6 ? 1 : 2) : tipo === 1 ? 5 + ((r() * 6) | 0) : 7 + ((r() * 5) | 0);
      for (let q = 0; q < cuantas; q++) {
        const i = Math.floor(r(0.08, hondo ? 0.8 : 0.86) * N),
          p = l[i],
          s = l[Math.min(N, i + 3)],
          largo = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * r(0.16, 0.42) * (1 - (i / N) * 0.4),
          g = r(0, 6.283),
          v = [s[0] - p[0], s[1] - p[1], s[2] - p[2]],
          e = Math.hypot(...v) || 1,
          ab = r(0.5, 1.1),
          f = [
            v[0] / e + Math.cos(g) * ab,
            v[1] / e + (tipo === 1 ? r(-0.1, 0.25) : r(-0.12, 0.05)),
            v[2] / e + Math.sin(g) * ab,
          ],
          h = Math.hypot(...f) || 1,
          t = t0 + (t1 - t0) * (i / N),
          fin = [
            p[0] + (f[0] / h) * largo,
            Math.max(tipo === 1 ? 25 : BASE - 90, p[1] + (f[1] / h) * largo),
            p[2] + (f[2] / h) * largo,
          ];
        tramo(p, fin, n - 2, amp * 1.1, ancho * 0.5, brillo * r(0.35, 0.6), t, t + (t1 - t0) * 0.35, (hondo || 0) + 1);
      }
    };
    if (tipo === 1) {
      const g = r(0, 6.283),
        l = r(40, 330);
      tramo([Math.cos(g) * l, BASE + 25, Math.sin(g) * l], [0, 0, 0], 7, 0.17, 1.7, 1, 0, 1, 0);
    } else {
      // varias patas que salen de un punto
      const n = 3 + ((r() * 3) | 0),
        g0 = r(0, 6.283);
      for (let i = 0; i < n; i++) {
        const g = g0 + (i / n) * 6.283 + r(-0.5, 0.5),
          l = r(900, 2300);
        tramo([0, BASE - 6, 0], [Math.cos(g) * l, BASE - r(0, 45), Math.sin(g) * l], 6, 0.15, 1.5, 0.85, 0, 1, 0);
      }
    }
    const F = new Float32Array(L.length * 6 * 11);
    let o = 0;
    for (const s of L)
      for (const [e, lado] of [
        [0, -1],
        [0, 1],
        [1, 1],
        [0, -1],
        [1, 1],
        [1, -1],
      ]) {
        F.set([s[0], s[1], s[2], s[3], s[4], s[5], e, lado, s[6], s[7], e ? s[9] : s[8]], o);
        o += 11;
      }
    const b = gl.createBuffer(),
      v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW);
    [
      [0, 3, 0],
      [1, 3, 12],
      [2, 4, 24],
      [3, 1, 40],
    ].forEach(([i, n, d]) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, d);
    });
    gl.bindVertexArray(null);
    return { b, v, n: L.length * 6 };
  }
  const P_RAYO = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec4 aE;layout(location=3) in float aT;
uniform mat4 uVP;uniform vec3 uO,uOj;uniform vec3 uAn;uniform float uEs;out vec2 vQ;out float vD,vT;out vec3 vP;
void main(){vec3 a=aA+uO,b=aB+uO;if(uEs>0.){a.y=-a.y;b.y=-b.y;}vec3 p=mix(a,b,aE.x),e=p-uOj,s=cross(b-a,e);float l=length(s),d=length(e);s=l>1e-4?s/l:vec3(1.,0.,0.);
 // de lejos nunca es más fino que unos píxeles. Un poquito más largo, para que no se corte en las esquinas
 float w=max(aE.z*uAn.x,d*uAn.y);p+=s*aE.y*w+normalize(b-a)*(aE.x*2.-1.)*w*.4;vQ=vec2(aE.y,aE.w);vD=d;vT=aT;vP=p;gl_Position=uVP*vec4(p,1.);
 // lo que está más lejos de lo que se dibuja no se corta: queda justo delante del cielo
 gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}`,
    `#version 300 es
precision highp float;in vec2 vQ;in float vD,vT;uniform vec3 uC;uniform vec3 uF;uniform highp sampler2D uDe;uniform vec4 uNF;uniform vec2 uOf;uniform float uNu,uEs,uWx;uniform vec3 uOj;uniform mat4 uVP;uniform sampler2D uNf,uNl;in vec3 vP;out vec4 o;
void main(){if(vT>uF.y)discard;float z=textureLod(uDe,(gl_FragCoord.xy-uOf)/uNF.zw,0.).r,es=1.;
 // espejado en la ruta mojada: solo donde se ve el asfalto
 if(uEs>0.){if(vP.y>-.01||uOj.y<.05)discard;vec3 q=uOj+(vP-uOj)*uOj.y/(uOj.y-vP.y);vec4 h=uVP*vec4(q,1.);if(abs(q.x+uWx)>6.9||z<h.z/h.w*.5+.5-.0004)discard;es=uEs*(.35+.65*fract(sin(floor(q.z*2.+uWx)*12.9898)*43758.5453));}
 else if(z<gl_FragCoord.z)discard;
 float x=abs(vQ.x),k=uF.z>.5?pow(1.-x,2.4):1.-smoothstep(.45,1.,x);
 // si una nube está más cerca, lo tapa
 if(uNu>.5){vec2 q=(gl_FragCoord.xy-uOf)/uNF.zw;vec4 T=textureLod(uNl,q,0.);float t=(T.r*255.+T.g)/255.;t*=t*14000.;k*=1.-.96*textureLod(uNf,q,0.).a*smoothstep(-60.,120.,vD-t);}
 // la punta que va bajando brilla más
 k*=vQ.y*uF.x*(1.+1.5*smoothstep(.12,0.,uF.y-vT))*exp(-vD/6500.)*es;o=vec4(uC*k,0.);}`,
    'rayo',
  );
  function dibujar(v, lienzo, ox, oy, espejo = 0) {
    const ve = k * (1 - paso01(2000, 2400, v.eye[1])),
      nub = v.eye[1] > 440 && nubesDeIcaro() ? 1 : 0;
    if (ve < 0.02 || !RAYOS.some(R => R.malla && R.luz > 0.01)) return;
    const { p, u } = P_RAYO;
    gl.bindFramebuffer(gl.FRAMEBUFFER, lienzo);
    gl.viewport(ox, oy, bw, bh);
    gl.useProgram(p);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform3fv(u.uOj, v.eye);
    gl.uniform1i(u.uDe, 6);
    gl.uniform4f(u.uNF, v.n, v.f, bw, bh);
    gl.uniform2f(u.uOf, ox, oy);
    gl.uniform1f(u.uNu, nub);
    gl.uniform1f(u.uEs, espejo);
    gl.uniform1f(u.uWx, WR.x);
    gl.uniform1i(u.uNf, 16);
    gl.uniform1i(u.uNl, 21);
    const px = (2 * v.ty) / bh;
    for (const R of RAYOS) {
      if (!R.malla || R.luz <= 0.01) continue;
      gl.uniform3f(u.uO, R.x - WR.x, R.y - BASE, R.z - WR.z);
      gl.bindVertexArray(R.malla.v);
      const baja = AJ.torSuave ? 2 : R.t / (R.tipo === 1 ? 0.05 : 0.3);
      for (const [an, min, c, f, ha] of [
        [34, 8, [0.2, 0.27, 0.6], 0.34, 1],
        [6, 2.2, [0.5, 0.6, 1], 0.5, 1],
        [1, 0.75, [1, 1, 1], 1.4, 0],
      ]) {
        gl.uniform3f(u.uAn, an, min * px, 0);
        gl.uniform3fv(u.uC, c);
        gl.uniform3f(u.uF, f * R.luz * ve, baja, ha);
        gl.drawArrays(gl.TRIANGLES, 0, R.malla.n);
      }
    }
    gl.blendFunc(gl.ONE, gl.ZERO);
    gl.disable(gl.BLEND);
  }
  // después de la bruma, que si no los borra contra el cielo. En liviano eso lo junta el paso final, así que ahí van encima
  const conEspejo = (v, ...q) => {
    dibujar(v, ...q);
    if (agua > 0.1 && v.eye[1] < 60) dibujar(v, ...q, agua * 0.4);
  };
  MOTOR.pase('', 411, v => FI && conEspejo(v, FI.f, 0, 0));
  MOTOR.pase('', 504, v => !FI && conEspejo(v, null, v.ox, v.oy));

  const N = 4,
    U_RE = new Float32Array(N * 4),
    DE = [0.62, 0.78]; // de qué lado viene el frente
  // dibujos que se preparan de fondo: hasta que están listos no se usan, y el juego no se frena
  // Mismo seguro que las nubes: se anota antes de probarlos, y si la nota sigue ahí al abrir el juego, la vez anterior se trabó
  const FONDO = { va: leer('clima-piso') !== 'no', falta: 0, desde: 0, t: 0 };
  if (leer('clima-piso') === 'probando') {
    poner('clima-piso', 'no');
    FONDO.va = false;
  }
  const soltarPiso = () => leer('clima-piso') === 'probando' && poner('clima-piso', null);
  addEventListener('pagehide', () => performance.now() - FONDO.desde < 6000 && soltarPiso());
  MOTOR.cuando('cuadro', dt => {
    if (FONDO.t > 0 && !FONDO.falta && (FONDO.t -= dt) <= 0) soltarPiso();
  });
  const enFondo = (vs, fs) => {
    let q = null,
      mal = false;
    return () => {
      if (mal || !FONDO.va) return null;
      if (!q) {
        poner('clima-piso', 'probando');
        FONDO.falta++;
        FONDO.t = 4;
        FONDO.desde = performance.now();
        q = encargar({ vs, fs });
        q.cuadros = 0;
      }
      if (q.listo) return q;
      q.cuadros++;
      if (NUEVAS.pronto ? !gl.getProgramParameter(q.p, NUEVAS.pronto.COMPLETION_STATUS_KHR) : q.cuadros < 60) return null;
      if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) {
        mal = true;
        FONDO.falta--;
        console.error('No anda en esta placa', gl.getShaderInfoLog(q.f), gl.getProgramInfoLog(q.p));
        return null;
      }
      listar(q);
      FONDO.falta--;
      return q;
    };
  };
  const VISTA = `uniform vec3 uR,uU,uF;uniform vec2 uTan;`,
    cargarVista = (u, v) => {
      gl.uniform3fv(u.uR, v.R);
      gl.uniform3fv(u.uU, v.U);
      gl.uniform3fv(u.uF, v.F);
      gl.uniform2f(u.uTan, v.ty * v.asp, v.ty);
    };

  // ---------- la lluvia ----------
  // Gotas: rayitas en tres cajas alrededor de la cámara (cerca, medio y lejos) que se repiten. Las mueve la placa: acá solo se manda el corrimiento.
  const LLUVIAS = [
    ['Sin lluvia', 0],
    ['Llovizna', 0.38],
    ['Fuerte', 1],
  ];
  const LLUEVE = [0, 0, 0, 0, 0, 2, 2]; // cuánto llueve con cada cielo. Se puede elegir con cubierto y con tormenta
  let ll = 0; // cuánto llueve ahora, de 0 a 1
  // adentro de la nube se va perdiendo, y arriba no llueve
  const mojado = y => ll * (1 - paso01(BASE - 30, BASE + 110, y));
  const VIENTO = [3.1, 1.2]; // para dónde empuja
  const GOTAS = 3600, // en cada caja, como mucho
    CAJAS = [
      // lado, alto, cuántas (parte), qué tan rápido cae, ancho, cuánto se ve, largo
      [10, 8, 0.2, 9.8, 0.0028, 0.34, 0.019],
      [26, 16, 1, 9.1, 0.006, 0.4, 0.03],
      [80, 40, 1, 8.4, 0.018, 0.27, 0.055],
    ],
    SALPICA = 700;
  const V_GOTA = gl.createVertexArray();
  {
    const F = new Float32Array(GOTAS * 6 * 4);
    let o = 0;
    for (let i = 0; i < GOTAS; i++) {
      const x = Math.random(),
        y = Math.random(),
        z = Math.random();
      for (const e of [0, 1, 2, 0, 2, 3]) {
        F.set([x, y, z, e], o);
        o += 4;
      }
    }
    gl.bindVertexArray(V_GOTA);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.bindVertexArray(null);
  }
  const TAPA = `uniform highp sampler2D uDe;uniform vec4 uNF;uniform vec2 uOf;float delante(){float z=textureLod(uDe,(gl_FragCoord.xy-uOf)/uNF.zw,0.).r;return step(gl_FragCoord.z,z);}`;
  const P_GOTA = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec4 aG;uniform mat4 uVP;uniform vec3 uOj,uS,uCo,uLa;uniform vec2 uAn;out vec3 vG;
void main(){vec3 q=fract(aG.xyz+uCo)-.5,p=uOj+q*uS;float e=step(1.5,aG.w),c=(aG.w==1.||aG.w==2.)?1.:-1.;vec3 h=p-uOj;float d=length(h);
 vec3 s=cross(uLa,h);float l=length(s);s=l>1e-4?s/l:vec3(1.,0.,0.);float w=max(uAn.x,d*uAn.y);
 // en el borde de la caja se desvanecen, y también las que están pegadas al ojo
 vec3 b=abs(q)*2.;vG=vec3(c,e,min(1.,uAn.x/w*1.6)*(1.-smoothstep(.7,1.,max(b.x,max(b.y,b.z))))*smoothstep(.9,2.6,d)*step(0.,p.y)*(.25+.75*fract(aG.x*71.+aG.z*37.)));
 p+=uLa*(e-.5)+s*c*w*.5;p.y=max(p.y,.0);gl_Position=uVP*vec4(p,1.);}`,
    `#version 300 es
precision highp float;in vec3 vG;uniform vec4 uC;out vec4 o;${TAPA}
void main(){float a=uC.a*vG.z*(1.-vG.x*vG.x)*smoothstep(0.,.35,vG.y)*(1.-smoothstep(.8,1.,vG.y))*delante();if(a<.003)discard;o=vec4(uC.rgb*a,a);}`,
    'lluvia',
  );
  // lo que salpica en el asfalto: puntitos de agua que saltan unos centímetros. Las ondas las hace el piso mojado
  const P_SALPICA = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec4 aG;uniform mat4 uVP;uniform vec3 uOj,uR;uniform vec4 uA;uniform vec2 uAn;uniform float uT;out vec4 vG;
float h1(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){float t=uT*(3.4+aG.z*2.)+aG.x*17.,n=floor(t),f=t-n;vec2 r=vec2(h1(vec3(aG.xy*91.,n)),h1(vec3(aG.yz*83.,n+7.))),q=fract(r-uA.xy)-.5,w=uOj.xz+q*uA.z;
 vec2 e=vec2((aG.w==1.||aG.w==2.)?1.:-1.,aG.w>1.5?1.:-1.);float s=aG.y*6.283,al=(.02+.055*aG.z)*4.*f*(1.-f);vec3 p=vec3(w.x+cos(s)*f*.045,.015+al,w.y+sin(s)*f*.045);
 float d=length(p-uOj),g=max(.0035,d*uAn.y*.55);p+=uR*e.x*g;p.y+=e.y*g*1.3;vG=vec4(e,f,step(abs(w.x+uA.w),7.)*(1.-smoothstep(.25,.5,length(q)))*min(1.,.0035/g*2.2));gl_Position=uVP*vec4(p,1.);}`,
    `#version 300 es
precision highp float;in vec4 vG;uniform vec4 uC;out vec4 o;${TAPA}
void main(){float a=smoothstep(1.,.2,length(vG.xy))*(1.-vG.z)*uC.a*vG.w*delante();if(a<.004)discard;o=vec4(uC.rgb*a,a);}`,
    'salpicaduras',
  );
  // ---------- el piso mojado y el velo de agua ----------
  // Una pasada sobre la imagen: el asfalto se oscurece y espeja lo que hay (el cielo, el personaje), más en los charcos y mirado de costado.
  // Encima, el agua que hay en el aire hasta cada cosa.
  let agua = 0; // qué tan mojado está el piso: se moja en medio minuto y tarda más en secarse
  // El espejo: antes de armar la imagen se dibuja, a la mitad de tamaño, el cielo y los personajes dados vuelta, como se verían en el agua
  let ESP = null;
  MOTOR.cuando('medidas', (w, h) => {
    if (ESP) {
      gl.deleteFramebuffer(ESP.f);
      gl.deleteTexture(ESP.t);
      gl.deleteRenderbuffer(ESP.d);
    }
    ESP = null;
  });
  function lienzoEspejo() {
    if (ESP) return ESP;
    const w = Math.max(8, bw >> 1),
      h = Math.max(8, bh >> 1),
      f = gl.createFramebuffer(),
      t = gl.createTexture(),
      d = gl.createRenderbuffer();
    gl.activeTexture(gl.TEXTURE22);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    return (ESP = { f, t, d, w, h });
  }
  const daVuelta = a => [a[0], -a[1], a[2]];
  MOTOR.pase('', 399, v => {
    if (agua < 0.004 || v.eye[1] > 400 || v.eye[1] < 0.02) return;
    const E = lienzoEspejo(),
      VP = Float32Array.from(v.VP);
    for (let i = 4; i < 8; i++) VP[i] = -VP[i];
    const w = Object.assign({}, v, { eye: daVuelta(v.eye), R: daVuelta(v.R), U: daVuelta(v.U), F: daVuelta(v.F), VP });
    gl.bindFramebuffer(gl.FRAMEBUFFER, E.f);
    gl.viewport(0, 0, E.w, E.h);
    gl.clearColor(...HOR, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.clearColor(0, 0, 0, 0);
    try {
      if (v.eye[1] < 40) for (const j of TODOS()) verPJ(w, j);
      if (!techoVa || C.te < 1) {
        const c = MOTOR.pases.find(p => p.nombre === 'cielo');
        if (c) c.fn(w);
      }
      dibujarTecho(w);
    } finally {
      gl.activeTexture(gl.TEXTURE22);
      gl.bindTexture(gl.TEXTURE_2D, E.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, SC.f);
      gl.viewport(0, 0, bw, bh);
    }
  });
  const MOJADO = enFondo(
    VQ,
    `#version 300 es
precision highp float;in vec2 vU;out vec4 o;${VISTA}uniform highp sampler2D uDe;uniform sampler2D uEs,uNb;uniform vec3 uOj,uHb,uPa,uVe;uniform vec2 uNF,uW;uniform vec4 uM;
float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
// ondas de las gotas en el agua: un aro que se abre en cada celda
vec2 onda(vec2 m,float t){vec2 i=floor(m),f=fract(m)-.5;float a=t+h1(i),n=floor(a),k=a-n;vec2 e=f-(vec2(h1(i+n*3.1+7.),h1(i+n*5.7+31.))-.5)*.5;float r=length(e),w=(r-k*.42)*34.;return e/max(r,.02)*sin(w)*exp(-w*w*.16)*(1.-k)*(1.-k);}
void main(){vec2 k=vU*2.-1.;vec3 c=uF+uR*k.x*uTan.x+uU*k.y*uTan.y;float cl=length(c);vec3 d=c/cl;float z=textureLod(uDe,vU,0.).r,L=z>=1.?1e5:lin(z)*cl,A=1.;vec3 B=vec3(0.);
 vec2 v=d.xz/max(length(d.xz),1e-4);float cla=.5+.5*dot(v,vec2(${-DE[0]},${-DE[1]}));
 if(d.y<-.0005&&z<1.){float t=-uOj.y/d.y;vec3 p=uOj+d*t;vec2 m=p.xz+uW;float ax=abs(m.x);
  if(abs(L-t)<.05+t*.02&&ax<7.05){float bo=smoothstep(7.05,6.7,ax),le=smoothstep(22.,3.,t);
   // charcos: en lo hondo del asfalto y en las huellas de los autos
   float n=textureLod(uNb,m/61.,2.).r*.62+textureLod(uNb,m/17.+.4,3.).r*.38+.10*exp(-pow((abs(ax-3.5)-.95)*1.7,2.))-.06*exp(-ax*ax*.5),ch=smoothstep(.47,.70,n+.11*uM.x-.10)*uM.x*bo;
   vec2 q=m/1.9;float lo=1.+log2(max(t,1.))*1.15,g0=textureLod(uNb,q,lo).g;vec2 gr=vec2(textureLod(uNb,q+vec2(.006,0.),lo).g,textureLod(uNb,q+vec2(0.,.006),lo).g)-g0;
   vec2 N=gr*mix(.20,.008,ch)*(.15+.85*le);if(t<6.5)N+=(onda(m*3.3,uM.z*1.7)+onda(mat2(.8,.6,-.6,.8)*m*4.9+3.,uM.z*2.1))*(.035+.10*ch)*uM.y*smoothstep(6.5,2.,t);
   vec3 nr=normalize(vec3(-N.x,1.,-N.y)),R=reflect(d,nr);R.y=max(R.y,.004);float co=max(dot(-d,nr),0.),F=.025+.975*pow(1.-co,5.);
   
   // el espejo está dibujado con la misma cámara dada vuelta: sin ondas, a cada punto le toca el suyo. En el asfalto se ve borroso
   vec3 mR=vec3(uR.x,-uR.y,uR.z),mU=vec3(uU.x,-uU.y,uU.z),mF=vec3(uF.x,-uF.y,uF.z);vec2 es=clamp(vec2(dot(R,mR)/uTan.x,dot(R,mU)/uTan.y)/max(dot(R,mF),.05)*.5+.5,.002,.998);
   float lb=mix(1.7,.1,ch),bl=mix(.011,.0,ch);vec3 re=(textureLod(uEs,es,lb).rgb*2.+textureLod(uEs,es+vec2(0.,bl),lb).rgb+textureLod(uEs,es-vec2(0.,bl),lb).rgb)*.25;
   // el pasto de la orilla también se refleja
   float so=(7.35-ax)/max(R.x*sign(m.x),1e-3),al=so*R.y;if(R.x*sign(m.x)>0.)re=mix(re,uPa,smoothstep(.62,.30,al+(textureLod(uNb,vec2(p.z+R.z*so+uW.y,m.x)/1.7,1.5+log2(max(t,1.))*.9).g-.5)*.35)*.85);
   float wet=uM.x*bo;A=mix(1.,mix(.62,.42,ch),wet);B=re*wet*mix(min(F*1.7+.035,.74),min(F*1.6+.085,.92),ch);
  }else{
   // el pasto mojado, un poco más oscuro. Se mira dónde está de verdad cada punto: en el asfalto no hay pasto, y lo que sobresale (el
   // cuerpo de los personajes) se va aclarando de a poco, para que no quede cortado por una línea
   vec3 q=uOj+d*L;A=1.-.16*uM.x*smoothstep(6.85,7.25,abs(q.x+uW.x))*smoothstep(1.35,.7,q.y)*step(abs(L-t),1.6+t*.1);}}
 // el velo: mantos de agua que corren con el viento
 float az=atan(d.z,d.x)*.15915494,ma=textureLod(uNb,vec2(az*5.+uM.z*.012,.4+uM.z*.05+d.y*.2),3.).r,di=z<1.?min(L,2500.):d.y<0.?min(-uOj.y/d.y,2500.):2500.*exp(-d.y*13.);
 float f=(1.-exp(-di*.0027*(.55+.9*ma)))*uM.w*(z<1.?1.:mix(1.,.62,smoothstep(0.,.07,d.y)));vec3 V=mix(uVe,uHb,.30*cla*cla)*(1.-.42*smoothstep(.02,-.35,d.y)*smoothstep(12.,160.,uOj.y));o=vec4(B*(1.-f)+V*f,A*(1.-f));}`,
  );
  function mojar(v, lienzo, ox, oy) {
    const m = mojado(v.eye[1]),
      piso = agua * (1 - paso01(150, 400, v.eye[1])); // de muy arriba no se nota, y taparía las nubes
    if (piso < 0.004 && m < 0.004) return;
    const q = MOJADO();
    if (!q) return;
    const { p, u } = q;
    gl.bindFramebuffer(gl.FRAMEBUFFER, lienzo);
    gl.viewport(ox, oy, bw, bh);
    gl.useProgram(p);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.SRC_ALPHA, gl.ZERO, gl.ONE);
    cargarVista(u, v);
    gl.uniform1i(u.uDe, 6);
    gl.uniform1i(u.uEs, 22);
    gl.uniform1i(u.uNb, 8);
    gl.uniform3fv(u.uOj, v.eye);
    gl.uniform2f(u.uNF, v.n, v.f);
    // las texturas se repiten cada 61, 17 y 1,9 m: el corrimiento es un múltiplo de todas, para que no salte
    gl.uniform2f(u.uW, WR.x, WR.z % 19703);
    gl.uniform4f(u.uM, piso, m, reloj % 600, m);
    gl.uniform3fv(u.uHb, U_HB);
    gl.uniform3f(u.uPa, AMB[0] * 0.16, AMB[1] * 0.24, AMB[2] * 0.08);
    gl.uniform3fv(
      u.uVe,
      HOR.map((c, i) => c * 0.55 + U_OSC[i] * 0.55 + LUZ.f * 0.06),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.blendFunc(gl.ONE, gl.ZERO);
    gl.disable(gl.BLEND);
  }
  MOTOR.pase('', 410.5, v => FI && mojar(v, FI.f, 0, 0));
  MOTOR.pase('', 503.5, v => !FI && mojar(v, null, v.ox, v.oy));

  const mod1 = x => x - Math.floor(x);
  let velOjo = [0, 0, 0],
    ojoAntes = null;
  const caida = CAJAS.map(() => [0, 0, 0]); // cuánto cayó cada caja, para no perder precisión con el tiempo
  MOTOR.cuando('cuadro', dt => {
    // qué tan rápido va la cámara: volando ligero, las gotas vienen de frente
    if (ojoAntes && dt > 0) {
      const v = OJO.map((x, i) => (x - ojoAntes[i]) / dt);
      if (Math.hypot(...v) < 400) velOjo = velOjo.map((x, i) => x + (v[i] - x) * Math.min(1, dt * 10));
    }
    ojoAntes = OJO;
    if (ll > 0)
      CAJAS.forEach(([lado, alto, , vel], i) => {
        const c = caida[i];
        c[0] = mod1(c[0] + (VIENTO[0] * dt) / lado);
        c[1] = mod1(c[1] - (vel * dt) / alto);
        c[2] = mod1(c[2] + (VIENTO[1] * dt) / lado);
      });
  });
  function llover(v, lienzo, ox, oy) {
    const m = mojado(v.eye[1]);
    if (m < 0.01) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, lienzo);
    gl.viewport(ox, oy, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.bindVertexArray(V_GOTA);
    const px = (2 * v.ty) / bh,
      real = [v.eye[0] + WR.x, v.eye[1], v.eye[2] + WR.z],
      parte = [0.45, 0.65, 1, 1][AJ.gra] * (0.35 + 0.65 * m),
      // toma la luz del aire, y con el relámpago se ven blancas
      luzG = HOR.map((c, i) => Math.min(1, c * 0.85 + AMB[i] * 0.35 + LUZ.f * 0.5)),
      comun = u => {
        gl.uniformMatrix4fv(u.uVP, false, v.VP);
        gl.uniform3fv(u.uOj, v.eye);
        gl.uniform1i(u.uDe, 6);
        gl.uniform4f(u.uNF, v.n, v.f, bw, bh);
        gl.uniform2f(u.uOf, ox, oy);
      };
    {
      const { p, u } = P_GOTA;
      gl.useProgram(p);
      comun(u);
      CAJAS.forEach(([lado, alto, cuantas, vel, ancho, ver, exp], i) => {
        const c = caida[i],
          l = [VIENTO[0] - velOjo[0], -vel - velOjo[1], VIENTO[1] - velOjo[2]],
          largo = Math.hypot(...l),
          e = (exp * Math.min(largo, 60)) / largo;
        gl.uniform3f(u.uS, lado, alto, lado);
        gl.uniform3f(u.uCo, mod1(c[0] - real[0] / lado), mod1(c[1] - real[1] / alto), mod1(c[2] - real[2] / lado));
        gl.uniform3f(u.uLa, l[0] * e, l[1] * e, l[2] * e);
        gl.uniform2f(u.uAn, ancho, px * 0.9);
        gl.uniform4f(u.uC, ...luzG, ver * (0.55 + 0.45 * m) * (1 + LUZ.f * 0.7));
        gl.drawArrays(gl.TRIANGLES, 0, Math.round(GOTAS * cuantas * parte) * 6);
      });
    }
    if (v.eye[1] < 14) {
      const { p, u } = P_SALPICA,
        lado = 15;
      gl.useProgram(p);
      comun(u);
      gl.uniform3fv(u.uR, v.R);
      gl.uniform4f(u.uA, mod1(real[0] / lado), mod1(real[2] / lado), lado, WR.x);
      gl.uniform1f(u.uT, reloj % 900);
      gl.uniform4f(u.uC, ...luzG, 0.8);
      gl.uniform2f(u.uAn, 0, px);
      gl.drawArrays(gl.TRIANGLES, 0, Math.round(SALPICA * parte) * 6);
    }
    gl.blendFunc(gl.ONE, gl.ZERO);
    gl.disable(gl.BLEND);
  }
  MOTOR.pase('', 411.5, v => FI && llover(v, FI.f, 0, 0));
  MOTOR.pase('', 504.5, v => !FI && llover(v, null, v.ox, v.oy));

  // ---------- el cielo ----------
  // El techo de la tormenta, visto desde abajo: doce capas blandas que se van sumando de abajo hacia arriba, como las nubes de siempre.
  // Primero las masas grandes, después los bultos que las deshilachan. Donde la nube es fina pasa luz; la panza gruesa es oscura.
  const TECHO = enFondo(
    VQ,
    `#version 300 es
precision highp float;in vec2 vU;out vec4 o;${VISTA}uniform sampler2D uNb;uniform vec4 uTorR[${N}];uniform vec4 uTorE;uniform vec3 uTorA,uTorB,uHb,uHo;uniform vec4 uTe;
float masa(vec2 m,float l){return textureLod(uNb,mat2(.8,.6,-.6,.8)*m/8600.,max(l,.6)).r*.62+textureLod(uNb,m/23000.+.37,max(l-1.,0.)).r*.38;}
float bulto(vec2 m,float l){return textureLod(uNb,m/4300.,l+1.).g*.50+textureLod(uNb,mat2(.6,.8,-.8,.6)*m/1500.+.21,l+2.1).g*.33+textureLod(uNb,m/520.+.55,l+3.6).g*.17;}
void main(){vec2 k=vU*2.-1.;vec3 d=normalize(uF+uR*k.x*uTan.x+uU*k.y*uTan.y);float y=max(d.y,0.);vec2 v=d.xz/max(length(d.xz),1e-4);
 vec2 r=d.xz/(y+.045*(1.-smoothstep(0.,.3,y))+1e-3)*uTorE.z;float R=length(r),l=clamp(log2(max(length(dFdx(r)),length(dFdy(r)))*.055+1e-4),0.,6.),am=1./(1.+R/6000.);
 // de qué lado queda abierto el horizonte: de ahí viene luz rasante
 vec2 ab=vec2(${-DE[0]},${-DE[1]});float cl=.5+.5*dot(v,ab),A=0.,G=0.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 S=vec3(0.);
 for(int i=0;i<12;i++){float t=(float(i)+.25+jt*.5)/12.;vec2 m=uTorE.xy+r*(1.-(.10-.13*t)*am);float n=masa(m,l),th=mix(.66,.18,t);if(n<th)continue;float g=bulto(m+vec2(150.,-100.)*t,l),x=n-th-(1.-g)*(.44-.10*t);if(x<=0.)continue;
  float a=(1.-exp(-x*9.))*(1.-A),su=clamp((n-masa(m+ab*560.,l))*2.2+(g-bulto(m+vec2(150.,-100.)*t+ab*130.,l))*1.25,-.5,.6);
  S+=a*mix(uTorA,uTorB,clamp(.50+.26*t+su-smoothstep(.0,.36,x)*.52,0.,1.));A+=a;G+=a*x;if(A>.97)break;}
 // detrás de todo, una capa pareja y alta
 float fo=masa(uTorE.xy*.6+r*1.15,l+1.5);S+=(1.-A)*mix(uTorA,uTorB,clamp(1.02-fo*.62,0.,1.));float fina=1.-smoothstep(.02,.30,G),s=.35+G;S*=1.-.24*smoothstep(.45,.95,y);
 vec3 lej=mix(uHo,uHb,cl*cl);S=mix(S,mix(uTorA,lej,.5),1.-exp(-R/13000.));
 // el claro del horizonte, por debajo del borde de la tormenta
 float ho=1.-smoothstep(.008,.10+.05*cl,y+(s-.5)*.05);S=mix(S,lej,ho*(.45+.5*cl));
 // cortinas de agua que cuelgan a lo lejos
 float az=atan(d.z,d.x)*.15915494;
 for(int i=0;i<2;i++){float q=float(i),D=i==0?8500.:3900.,yT=uTorE.z/D,n=smoothstep(.46-.10*uTe.w,.80,textureLod(uNb,vec2(az*(3.-q)+q*.37+uTorE.w*(1.+q),.21+q*.4+y*.05),2.6).r);
  float f=textureLod(uNb,vec2(az*(19.-q*8.)+y*(.9+q*.5),.6+y*.22+q*.3),2.).r;n*=(.62+.5*f)*smoothstep(yT*1.5,yT*.55,y)*uTe.z;S=mix(S,mix(uTorA*1.5+.02,lej,.34-.12*q),clamp(n,0.,1.)*(.62+.2*q));}
 // relámpagos: la nube se prende desde adentro, más donde es fina
 float tr=.16+1.35*fina;for(int i=0;i<${N};i++){float w=uTorR[i].w,b=length(r-uTorR[i].xy)/max(uTorR[i].z,1.);S+=vec3(.58,.67,1.)*w*(exp(-b*b*1.3)*tr+.16*(.3+fina)/(1.+b*b*.3));}
 float K=uTe.x*2.25-(.5-.5*dot(v,-ab))*.85*(1.-y*.6)-1.,a=smoothstep(0.,.34,K+s*.85)*uTe.y;
 S+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(min(S,vec3(1.)),a);}`,
  );
  let techoVa = false; // si ya se está dibujando
  function dibujarTecho(v) {
    const alto = Math.abs(v.eye[1]),
      a = 1 - paso01(430, 640, alto);
    if (C.te < 0.002 || a <= 0) return void (techoVa = false);
    const q = TECHO();
    techoVa = !!q;
    if (!q) return;
    const { p, u } = q;
    gl.useProgram(p);
    cargarVista(u, v);
    gl.uniform1i(u.uNb, 8);
    cargarRayos(u);
    gl.uniform4f(u.uTorE, OJO[0] + CT * 5, OJO[2] + CT * 6.4, Math.max(BASE - alto, 90), CT * 0.00035);
    gl.uniform3fv(u.uTorA, U_OSC);
    gl.uniform3fv(u.uTorB, U_CLA);
    gl.uniform3fv(u.uHb, U_HB);
    gl.uniform3fv(u.uHo, HOR);
    gl.uniform4f(u.uTe, C.te, a, k * (0.35 + 0.65 * Math.max(ll, 0.2)) + (1 - k) * ll, ll);
    gl.bindVertexArray(VAO_PANTALLA);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); // y tapa las estrellas
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    gl.depthRange(1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthRange(0, 1);
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);
    gl.blendFunc(gl.ONE, gl.ZERO);
    gl.disable(gl.BLEND);
  }
  MOTOR.pase('', 301, dibujarTecho);

  // con el cielo cerrado, las nubes de siempre no se ven: ni se calculan
  for (const n of ['cielo', 'cielo liviano'])
    MOTOR.shader(n, ({ fs }) => {
      const nubes = ' {vec2 b=d.xz/(max(d.y,.004)';
      return fs.includes(nubes)
        ? {
            fs: fs
              .replace('void main(){', 'uniform float uTorT;void main(){')
              .replace(nubes, () => ' if(uTorT<.5)' + nubes.trim()),
          }
        : {};
    });
  // el pasto se sacude con el viento de la tormenta
  MOTOR.shader('*', ({ fs, vs }) => {
    const de = 'float bend = (gust * .55 +';
    if (!vs.includes(de)) return {};
    return {
      vs: vs
        .replace('uniform mat4 uVP;', 'uniform mat4 uVP;uniform float uVen;')
        .replace(
          de,
          'float bend = (uVen * (.30 + .34 * sin(uT * 4.1 + dot(bq, uWind) * .6 + sd * 1.7) * (.4 + gust)) + gust * .55 +',
        ),
      fs,
    };
  });
  // cuántas nubes hay. uNub: [de más o de menos en las bajas, de más o de menos en las altas]
  const CUANTAS = [
    // tan despejado que no puede haber nubes bajas: ni se buscan
    ['vec3 C=vec3(0.);\n  for(int i=0;', 'vec3 C=vec3(0.);\n  if(uMo.w+uNub.x>-.54)for(int i=0;'],
    ['+uMo.w;}', '+uMo.w+uNub.x;}'],
    ['ci=smoothstep(.42,.90,ci)*', 'ci=(1.+uNub.y)*smoothstep(.42,.90,ci)*'],
    ['me=smoothstep(.42,.80,me)*mk2', 'me=(1.+uNub.y)*smoothstep(.42,.80,me)*mk2'],
    ['oC.a=smoothstep(', 'oC.a=(1.+uNub.y)*smoothstep('],
    ['oC.b=smoothstep(', 'oC.b=(1.+uNub.y)*smoothstep('],
    ['me=smoothstep(.42,.80,textureLod', 'me=(1.+uNub.y)*smoothstep(.42,.80,textureLod'],
  ];
  for (const n of ['cielo', 'mapa del cielo', 'sombra de nubes'])
    MOTOR.shader(n, ({ fs }) => {
      let t = fs.includes('uniform vec2 uNub')
        ? fs
        : fs.replace('uniform vec4 uMo;', () => 'uniform vec4 uMo;uniform vec2 uNub;');
      for (const [de, a] of CUANTAS) t = t.replace(de, () => a);
      if (n === 'sombra de nubes')
        t = t.replace('void main(){', () => 'uniform float uTor;void main(){').replace('*.14-.605;', () => '*.14-.605+uTor*.75;'); // cerrado, no pasa el sol
      return { fs: t };
    });
  MOTOR.reemplazar('sombra de nubes', antes => v => {
    gl.useProgram(PC.p);
    if (PC.u.uTor) gl.uniform1f(PC.u.uTor, C.te);
    if (PC.u.uNub) gl.uniform2f(PC.u.uNub, nubes(), C.alt - 1);
    antes(v);
  });
  // el mapa liviano se dibuja de a franjas: la cantidad cambia recién cuando empieza uno nuevo
  let mapaDe = null;
  MOTOR.reemplazar('mapa del cielo', antes => v => {
    if (P_MAPA && (!CIE.b || mapaDe !== P_MAPA.p)) {
      gl.useProgram((mapaDe = P_MAPA.p));
      if (P_MAPA.u.uNub) gl.uniform2f(P_MAPA.u.uNub, nubes(), C.alt - 1);
    }
    antes(v);
  });
  // desde el espacio, lo de cerca
  MOTOR.shader('icaro planeta', ({ fs }) =>
    fs.includes('+uMo.w,f1=')
      ? {
          fs: fs
            .replace('uniform vec4 uA,uMo;', 'uniform vec4 uA,uMo;uniform vec2 uNub;')
            .replace('+uMo.w,f1=', '+uMo.w+uNub.x,f1='),
        }
      : {},
  );
  // ---------- las nubes con volumen de Ícaro: más esponjosas, y con tormenta, torres que los relámpagos prenden desde adentro ----------
  // Son dos dibujos separados, cada uno con las mismas cuentas o menos que el de Ícaro: juntos en uno solo, la placa puede tardar tanto
  // en prepararlo que se traba el navegador entero. Se preparan de fondo, y mientras tanto se ven las de siempre.
  const BORDE = [
    // el borde se deshilacha en vez de cortarse, y pegado a la cámara es más transparente
    'a=(1.-exp(-(x*.42+.007)*dt))*(1.-A)',
    'a=(1.-exp(-mix(x*.42+.007,min(x*x*2.4,x*.42)+.0025,fi*.85)*dt*smoothstep(1.,28.,t)))*(1.-A)',
  ];
  const NUBE_COMUN = [
    // bultos tan altos como anchos, y no paredes estiradas. Las mismas cuentas, con otras medidas
    [
      'x-=(.60-cop(mat2(.7,.71,-.71,.7)*m/620.,w.y/95.,max(lr+3.1,2.4)))*(.04+.22*uAr*(.4+.6*t));',
      'x-=(.60-cop(mat2(.7,.71,-.71,.7)*m/1500.,w.y/88.,max(lr+1.85,2.)))*(.04+.40*uAr*(.4+.6*t));',
    ],
    ['x-=fino*(.55-cop(m/210.,w.y/34.,max(lr+4.6,2.2)))*.05;', 'x-=fino*(.55-cop(m/310.,w.y/18.5,max(lr+4.1,1.8)))*.17;'],
    BORDE,
  ];
  const NUBE_TORMENTA = [
    [/,ES=([\d.]+);/, (_, n) => `;const float ES=${n};float eL=${n};uniform float uTo2;uniform vec4 uTorR[${N}];`],
    // un piso de nubes sin huecos, con torres redondas como coliflores: bultos de unos 220 y 65 metros, y de cerca otros más chicos
    [
      /float nube\(vec3 w,float lr,float fino\)\{[\s\S]*?return x;\}/,
      `float nube(vec3 w,float lr,float fino){vec2 m=w.xz+uE0;float y=w.y-B0,l=max(lr,0.),b=textureLod(uNb,m/3100.+.4,max(l+1.,4.6)).g;
 eL=ES*(.74+.50*b+2.35*uTo2*smoothstep(.46,.86,textureLod(uNb,m/9500.+.13,max(l,4.4)).r*.62+b*.44));n0=.70;pf0=.6;
 float P=cop(m/3400.,y/200.,clamp(l+.65,2.5,7.))*.62+cop(mat2(.8,.6,-.6,.8)*m/1000.,y/60.+3.,clamp(l+2.4,2.2,7.))*.38;if(fino>0.)P+=fino*(cop(m/190.,y/12.,max(lr+4.8,1.7))-.5)*.24;
 float x=(eL-y)/430.-(.78-P)*.95;return x<0.?x*1.25:min(x*.8,.36);}
vec3 re1(vec3 w,vec4 r){vec2 e=(w.xz-uEye.xz-r.xy)/max(r.z,1.);float q=dot(e,e);return vec3(.60,.69,1.)*r.w*(exp(-q*4.5)*1.25+.14/(1.+q*1.5));}`,
    ],
    [/float su=uAr>\.99\?[^;]*?,-\.5,\.6\),li=/, 'float su=.06,li='],
    [/so=z1\.y<B0\+ES\?max\(nube\(z1,l,[^)]*\),0\.\)\*5\.2:0\.;/, 'so=max(nube(z1,l,0.),0.)*5.2+max(eL-(w.y-B0)-50.,0.)*.0018;'],
    ['vec3 z2=w+uLz*95.;if(z2.y<B0+ES)so+=max(nube(z2,l+.7,0.),0.)*3.;', '', true],
    [/max\((4|8)\.\+t\*\.(022|045)/, (_, a, b) => `max(${a}.+t*(.${b}+.018)`],
    // si no llega al fondo, que no quede un agujero
    [
      ' float ce=0.;',
      ' if(d.y<0.&&t<t1&&A<.92){float q=1.-A;t=max(t,(B0+ES*1.1-uEye.y)/d.y);C+=q*mix(mix(uClD,uClC,.35)*vec3(.5,.52,.56),hr,1.-exp(-pow(t/5600.,1.6)));A+=q;Tm+=q*min(t,14000.);} float ce=0.;',
    ],
    [/dt=min\(([^;]*?)\*\(1\.\+A\*1\.6\)/, (_, q) => `dt=min((${q})*1.45*(1.+A*1.6)`],
    ['if(A>.965)break;', 'if(A>.935)break;'],
    BORDE,
    ['(B0+ES-uEye.y)/d.y', '(B0+ES*(1.+2.6*uTo2)-uEye.y)/d.y'],
    ['h=(w.y-B0)/ES,na', 'h=min((w.y-B0)/eL,1.),na'],
    [
      'C+=k*a;',
      'k*=mix(vec3(1.),mix(vec3(.37,.39,.43),vec3(.86,.86,.88),smoothstep(.15,.95,(w.y-B0)/(ES*2.8))),uTo2);k+=(re1(w,uTorR[0])+re1(w,uTorR[1]))*(1.-.45*h)*(1.-min(k,vec3(.9)));C+=k*a;',
    ],
  ];
  const aplicar = (fs, lista) => {
    for (const [de, a, puede] of lista) {
      if (typeof de === 'string' ? !fs.includes(de) : !de.test(fs)) {
        if (puede) continue; // en el modo simple esto no está
        throw new Error('Las nubes de Ícaro cambiaron: ' + de);
      }
      fs = fs.replace(de, typeof a === 'string' ? () => a : a);
    }
    return fs;
  };
  // lo único que se cambia en el dibujo original es la cantidad de nubes
  let TEXTO = null;
  MOTOR.shader('icaro nubes', ({ vs, fs }) => {
    if (!fs.includes('+uMo.w;}')) return {};
    fs = fs.replace('uniform vec4 uMo;', 'uniform vec4 uMo;uniform vec2 uNub;').replace('+uMo.w;}', '+uMo.w+uNub.x;}');
    TEXTO = { vs, fs };
    return { fs };
  });
  // Seguro: antes de estrenar un dibujo se anota, y cuando se vio que anda se borra la nota. Si al abrir el juego la nota sigue ahí,
  // la vez anterior se trabó: no se intenta más, salvo que lo pidan en la app
  const NUEVAS = {
    va: leer('clima-nubes') !== 'no',
    pronto: gl.getExtension('KHR_parallel_shader_compile'),
    t: 0,
    desde: 0,
    mal: 0,
  };
  if (leer('clima-nubes') === 'probando') {
    poner('clima-nubes', 'no');
    NUEVAS.va = false;
  }
  const soltarNota = () => leer('clima-nubes') === 'probando' && poner('clima-nubes', null);
  // si se cierra enseguida es que se fue nomás; si hace rato que espera, es que se trabó: la nota queda
  addEventListener('pagehide', () => performance.now() - NUEVAS.desde < 6000 && soltarNota());
  function encargar(texto) {
    const p = gl.createProgram(),
      v = gl.createShader(gl.VERTEX_SHADER),
      f = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(v, texto.vs);
    gl.shaderSource(f, texto.fs);
    gl.compileShader(v);
    gl.compileShader(f);
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'aP');
    gl.linkProgram(p); // no se pregunta cómo salió: eso obligaría a esperar
    return { p, f, u: null, listo: false, cuadros: 0 };
  }
  function listar(q) {
    q.u = {};
    for (let i = 0; i < gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(q.p, i);
      q.u[a.name.replace('[0]', '')] = gl.getUniformLocation(q.p, a.name);
    }
    return (q.listo = true);
  }
  function revisar(q) {
    if (q.listo) return true;
    q.cuadros++;
    if (NUEVAS.pronto ? !gl.getProgramParameter(q.p, NUEVAS.pronto.COMPLETION_STATUS_KHR) : q.cuadros < 90) return false;
    if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) {
      console.error('Las nubes nuevas no andan en esta placa', gl.getShaderInfoLog(q.f), gl.getProgramInfoLog(q.p));
      NUEVAS.va = false;
      soltarNota();
      return false;
    }
    return listar(q);
  }
  // cuál toca dibujar ahora
  function nubeDe(o, original) {
    if (!NUEVAS.va) return original();
    const base = original(),
      cual = k >= 0.5 ? 'tormenta' : 'comun',
      H = (o.nuevas ||= {});
    if (!TEXTO) return base;
    if (!H[cual]) {
      // de a uno por vez
      if (Object.values(H).some(q => !q.listo)) return base;
      poner('clima-nubes', 'probando');
      NUEVAS.t = 4;
      NUEVAS.desde = performance.now();
      try {
        H[cual] = encargar({ vs: o.texto.vs, fs: aplicar(o.texto.fs, cual === 'comun' ? NUBE_COMUN : NUBE_TORMENTA) });
      } catch (e) {
        console.error(e);
        NUEVAS.va = false;
        soltarNota();
        return base;
      }
    }
    return revisar(H[cual]) ? H[cual] : base;
  }
  function engancharNubes() {
    for (const o of PROGS) {
      if (o.nombre !== 'icaro nubes' || o.dibujos) continue;
      const p = Object.getOwnPropertyDescriptor(o, 'p').get,
        u = Object.getOwnPropertyDescriptor(o, 'u').get,
        original = () => {
          const r = { p: p.call(o), u: u.call(o) };
          o.texto ||= TEXTO;
          return r;
        };
      let q = null;
      o.dibujos = true;
      // se elige una vez por cuadro, al pedir el programa
      Object.defineProperty(o, 'p', { get: () => (q = nubeDe(o, original)).p });
      Object.defineProperty(o, 'u', { get: () => (q || original()).u });
    }
  }
  MOTOR.pase('', 404, engancharNubes);
  MOTOR.cuando('cuadro', dt => {
    if (OJO[1] < 440 || !NUEVAS.va) return;
    // ya se vio unos segundos sin problemas
    if (NUEVAS.t > 0 && PROGS.some(o => o.nuevas && Object.values(o.nuevas).every(q => q.listo)) && (NUEVAS.t -= dt) <= 0)
      soltarNota();
    // si con estas va muy lento, vuelven las de siempre hasta que se reabra el juego
    NUEVAS.mal = dt > 0.11 ? NUEVAS.mal + dt : Math.max(0, NUEVAS.mal - dt);
    if (NUEVAS.mal > 6) {
      NUEVAS.va = false;
      soltarNota();
      aviso('Tu compu no llega con las nubes nuevas: vuelven las de siempre');
      MOTOR.pintar('clima');
    }
  });
  const nubesDeIcaro = () => MOTOR.tiene('icaro');
  MOTOR.pase('', 99, v => (OJO = [v.eye[0] + WR.x, v.eye[1], v.eye[2] + WR.z]));
  const cargarRayos = u => {
    U_RE.fill(0);
    if (k > 0.05)
      [...RAYOS]
        .filter(R => R.luz > 0.01)
        .sort((a, b) => b.luz * b.fuerza - a.luz * a.fuerza)
        .slice(0, N)
        .forEach((R, i) =>
          U_RE.set([R.x - OJO[0], R.z - OJO[2], R.radio, R.luz * R.fuerza * 1.35 * paso01(0.05, 0.5, k)], i * 4),
        );
    gl.uniform4fv(u.uTorR, U_RE);
  };
  MOTOR.luz(u => {
    if (u.uNub) gl.uniform2f(u.uNub, u.uAr ? Math.min(0.26, nubes()) : nubes(), C.alt - 1); // con volumen, más que eso las aplasta contra el techo
    if (u.uTo2) gl.uniform1f(u.uTo2, k);
    if (u.uVen) gl.uniform1f(u.uVen, Math.max(ll * 0.7, k * 0.8));
    if (u.uTorT) gl.uniform1f(u.uTorT, techoVa && C.te >= 1 && OJO[1] < 430 ? 1 : 0);
    if (u.uTorR) cargarRayos(u);
  });

  // ---------- en cada cuadro ----------
  const CADA = [
    ['Pocos', 13],
    ['Normal', 6.5],
    ['Muchos', 2.8],
  ];
  let ritmo = 1,
    falta = 3;
  const manda = () => !NET.on || NET.host,
    acercar = (q, a, paso) => (C[q] = C[q] < a ? Math.min(a, C[q] + paso) : Math.max(a, C[q] - paso));
  let cambio = 0; // cuánto falta para que cambie solo
  const espera = () => (cual >= 5 ? azar(150, 260) : azar(180, 420));
  function cambiarSolo() {
    cambio = espera();
    // de a un paso: nunca de despejado a tormenta de golpe
    elegir(clamp(cual === 0 ? 1 : cual === ELEC ? cual - 1 : cual + (Math.random() < 0.5 ? 1 : -1), 0, ELEC), true);
  }
  MOTOR.cuando(
    'paso',
    dt => {
      // el viento de la tormenta: las nubes corren más
      if (k > 0) CT += dt * 1.5 * k;
    },
    11,
  );
  MOTOR.cuando(
    'cuadro',
    dt => {
      reloj += dt;
      const antes = movido(),
        Q = CIELOS[cual];
      if (solo && manda() && (cambio -= dt) < 0) cambiarSolo();
      acercar('nub', Q.nub, (dt * (Math.abs(C.nub) > 0.25 || Math.abs(Q.nub) > 0.25 ? 0.5 : 0.22)) / TARDA);
      acercar('alt', Q.alt, dt / TARDA);
      acercar('fijo', Q.fijo, dt / TARDA);
      // para cerrarse, primero se junta la nube; para abrirse, al revés
      acercar('te', Q.te, dt / TARDA);
      acercar('to', Q.to, C.te > 0.2 || !Q.to ? (dt * 1.2) / TARDA : 0);
      k = C.to;
      // empieza cuando ya está cerrado, y para antes de que se abra
      const q = C.te > 0.85 || LLUVIAS[LLUEVE[cual]][1] < ll ? LLUVIAS[LLUEVE[cual]][1] : ll;
      ll = ll < q ? Math.min(q, ll + dt / 14) : Math.max(q, ll - dt / 9);
      // con la lluvia fuerte se moja en medio minuto
      agua = clamp(agua + (ll > 0.02 ? dt * (0.012 + 0.03 * ll) * (agua < 0.35 + 0.65 * ll ? 1 : -0.4) : -dt / 90), 0, 1);
      sonarLluvia(dt);
      sacude = Math.max(0, sacude - dt * 1.4);
      LUZ.f = 0;
      let mejor = 0;
      for (let i = RAYOS.length - 1; i >= 0; i--) {
        const R = RAYOS[i];
        R.t += dt;
        if (R.t > R.dura + 0.6) {
          soltar(R);
          RAYOS.splice(i, 1);
          continue;
        }
        R.luz = brilloDe(R);
        const dx = R.x - OJO[0],
          dz = R.z - OJO[2],
          d = Math.hypot(dx, dz),
          f = (R.luz * R.fuerza * (R.tipo === 1 ? 1 : 0.62)) / (1 + (d / 1500) ** 2);
        LUZ.f += f;
        if (f > mejor) {
          mejor = f;
          LUZ.dir = norm([dx, Math.max(R.tipo === 1 ? 420 : BASE, d * 0.3), dz]);
        }
      }
      LUZ.f = Math.min(1.15, LUZ.f) * k;
      if (cual === ELEC && k > 0.35 && manda() && (falta -= dt) < 0) {
        falta = -Math.log(1 - Math.random() * 0.98) * CADA[ritmo][1] * (1.6 - 0.6 * k);
        // a veces vienen de a dos o tres
        if (Math.random() < 0.3) falta = azar(0.15, 0.7);
        sortear();
      }
      for (let i = TRUENOS.length - 1; i >= 0; i--)
        if (reloj >= TRUENOS[i].en) {
          trueno(TRUENOS[i]);
          TRUENOS.splice(i, 1);
        }
      if (movido()) nublar();
      else if (antes) reponer();
    },
    90,
  );
  function sortear() {
    const a = Math.random(),
      alto = OJO[1] > 650, // volando entre las nubes: más rayos que corren de una a otra
      tipo = k < 0.7 ? 0 : a < 0.5 ? 0 : a < (alto ? 0.6 : 0.84) ? 1 : 2,
      // la mitad cae más o menos para donde se está mirando: si no, uno se pierde lo mejor
      g = Math.random() < 0.55 ? casa.P.yaw + azar(-0.75, 0.75) : azar(0, 6.283),
      d = tipo === 1 ? 350 + 4200 * Math.random() ** 1.5 : tipo === 2 ? azar(300, 2600) : azar(300, 6500);
    lanzar(
      tipo,
      OJO[0] + Math.sin(g) * d,
      OJO[2] - Math.cos(g) * d,
      tipo === 2 && alto ? Math.round(clamp(OJO[1] + azar(-170, 190), BASE, 1450)) : BASE,
    );
  }
  function lanzar(tipo, x, z, y = BASE) {
    const s = (Math.random() * 2 ** 31) | 0;
    x = Math.round(x);
    z = Math.round(z);
    caer(tipo, x, z, s, y);
    if (NET.on && NET.host) enviar(['cli-rayo', tipo, x, z, s, y]);
  }
  MOTOR.vista(c => {
    if (c.j !== casa || sacude < 0.01) return;
    const a = sacude * sacude * 0.02;
    c.yaw += Math.sin(reloj * 71) * a;
    c.pitch = clamp(c.pitch + Math.sin(reloj * 57 + 1) * a, -1.5, 1.5);
  });

  // ---------- el trueno ----------
  // ruido grave que va y viene; cerca, además, el latigazo
  let RUI = null,
    TOPE = null; // para que dos truenos cerca no saturen
  function salida(C) {
    if (TOPE && TOPE.context === C) return TOPE;
    TOPE = C.createDynamicsCompressor();
    TOPE.threshold.value = -14;
    TOPE.ratio.value = 12;
    TOPE.attack.value = 0.002;
    TOPE.release.value = 0.35;
    TOPE.connect(C.destination);
    return TOPE;
  }
  function ruidos(C) {
    if (RUI) return RUI;
    const n = C.sampleRate * 5,
      g = C.createBuffer(1, n, C.sampleRate),
      b = C.createBuffer(1, C.sampleRate, C.sampleRate),
      G = g.getChannelData(0),
      B = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < n; i++) {
      v = (v + (Math.random() * 2 - 1) * 0.06) / 1.006;
      G[i] = v * 2.6;
    }
    for (let i = 0; i < B.length; i++) B[i] = Math.random() * 2 - 1;
    return (RUI = { g, b });
  }
  // la lluvia: un murmullo parejo (ruido rosa) y miles de gotas por segundo encima. Cada gota es un chasquido de ruido y no una nota:
  // con notas suena a plástico. Dos capas: la de todos lados, y la de cerca, más grave, que es la que pega en el piso
  let LLS = null,
    llT = 0,
    armando = null,
    hechos = null; // [C, aire, piso]
  function* armarSonido(C) {
    const a = yield* hacerLluvia(C, 6, 1700, 0.55, 1);
    hechos = [C, a, yield* hacerLluvia(C, 5, 600, 0.8, 0.45)];
  }
  // Se arma de a pedacitos (cada yield es una pausa), así no frena el juego
  function* hacerLluvia(C, segundos, porSegundo, fuerza, opaco) {
    const R = C.sampleRate,
      pega = (R * 0.4) | 0,
      n = R * segundos,
      b = C.createBuffer(2, n, R);
    for (let c = 0; c < 2; c++) {
      const d = new Float32Array(n + pega);
      let b0 = 0,
        b1 = 0,
        b2 = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.05;
        if (!(i & 4095)) yield;
      }
      for (let q = (segundos + 0.4) * porSegundo; q > 0; q--) {
        // casi todas son muy suaves; pocas, un poco más marcadas
        const f = fuerza * (0.12 + 0.88 * Math.random() ** 7),
          dura = R * azar(0.0012, 0.0045),
          k = azar(0.12, 0.6) * opaco,
          largo = (dura * 5) | 0,
          a = (Math.random() * (d.length - largo)) | 0;
        let y = 0;
        for (let i = 0; i < largo; i++) {
          y += (Math.random() * 2 - 1 - y) * k;
          d[a + i] += y * f * Math.min(1, i / 12) * Math.exp(-i / dura);
        }
        if (!((q | 0) & 31)) yield;
      }
      // el final se funde con el principio: no se nota dónde empieza de nuevo
      const o = b.getChannelData(c);
      for (let i = 0; i < n; i++) o[i] = i < pega ? d[i] * Math.sqrt(i / pega) + d[n + i] * Math.sqrt(1 - i / pega) : d[i];
    }
    return b;
  }
  function sonarLluvia(dt) {
    // desde que se elige un cielo con lluvia, un ratito por cuadro
    if (AJ.lluVol > 0 && (LLUEVE[cual] || ll > 0)) {
      try {
        const C = MOTOR.audio();
        if (!hechos || hechos[0].sampleRate !== C.sampleRate) {
          armando ||= armarSonido(C);
          for (const t = performance.now(); performance.now() - t < 2.5;) if (armando.next().done) break;
          if (hechos) armando = null;
        }
      } catch (_) {}
    }
    if ((llT -= dt) > 0) return;
    llT = 0.2;
    const m = document.hidden ? 0 : mojado(OJO[1]) * AJ.lluVol;
    if (!hechos || (!LLS && m < 0.01)) return;
    try {
      const C = MOTOR.audio();
      if (C.state !== 'running') return;
      if (!LLS || LLS.C !== C) {
        const capa = (buf, corte) => {
          const s = C.createBufferSource(),
            alta = C.createBiquadFilter(),
            baja = C.createBiquadFilter(),
            g = C.createGain();
          s.buffer = buf;
          s.loop = true;
          alta.type = 'highpass';
          alta.frequency.value = corte;
          alta.Q.value = baja.Q.value = 0.4;
          baja.type = 'lowpass';
          g.gain.value = 0;
          s.connect(alta).connect(baja).connect(g).connect(C.destination);
          s.start(0, Math.random() * 3);
          return { s, baja, g };
        };
        LLS = { C, aire: capa(hechos[1], 380), piso: capa(hechos[2], 110), racha: 1 };
      }
      const cerca = 1 - paso01(6, 200, OJO[1]),
        t = C.currentTime,
        { aire, piso } = LLS;
      // el viento la sube y la baja apenas
      LLS.racha += (azar(0.72, 1.28) - LLS.racha) * 0.12;
      aire.g.gain.setTargetAtTime(m * (0.3 + 0.2 * cerca) * LLS.racha, t, 0.4);
      aire.baja.frequency.setTargetAtTime(1500 + (3200 + 3800 * ll) * (0.25 + 0.75 * cerca), t, 0.5);
      piso.g.gain.setTargetAtTime(m * 0.55 * cerca * (0.4 + 0.6 * ll), t, 0.4);
      piso.baja.frequency.setTargetAtTime(2600, t, 0.5);
      if (m < 0.01 && ll === 0) {
        for (const q of [aire, piso]) q.s.stop(t + 2);
        LLS = null;
      }
    } catch (_) {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && LLS) for (const q of [LLS.aire, LLS.piso]) q.g.gain.setTargetAtTime(0, LLS.C.currentTime, 0.1);
  });
  function trueno({ d, x, z, tipo }) {
    const lejos = clamp(d / 6800, 0, 1),
      vol = AJ.torVol * (1 - lejos) ** 1.4 * (tipo === 1 ? 1 : 0.62) * k;
    if (vol < 0.015) return;
    try {
      const C = MOTOR.audio(),
        t = C.currentTime + 0.01;
      if (C.state !== 'running') return;
      const { g, b } = ruidos(C),
        sal = C.createGain(),
        pan = C.createStereoPanner ? C.createStereoPanner() : null,
        dx = x - OJO[0],
        dz = z - OJO[2],
        l = Math.hypot(dx, dz) || 1;
      sal.gain.value = vol;
      if (pan) {
        pan.pan.value = clamp((dx * Math.cos(casa.P.yaw) + dz * Math.sin(casa.P.yaw)) / l, -1, 1) * 0.6;
        sal.connect(pan).connect(salida(C));
      } else sal.connect(salida(C));
      // el retumbo: varios golpes que se pisan, cada vez más bajos
      const largo = azar(3.6, 5.2) + lejos * 3.5,
        E = new Float32Array(180),
        golpes = Array.from({ length: 5 + ((Math.random() * 5) | 0) }, (_, i) => [
          i ? Math.random() ** 1.6 * 0.72 : lejos * 0.1,
          i ? azar(0.25, 0.8) : 1,
          azar(0.05, 0.16),
        ]);
      for (let i = 0; i < 180; i++) {
        const u = i / 179;
        let e = 0;
        for (const [a, f, w] of golpes)
          if (u >= a) e += f * Math.min(1, (u - a) / (0.004 + lejos * 0.05)) * Math.exp(-(u - a) / w);
        E[i] = Math.min(1.5, e) * (1 - u) ** 0.8 * (0.8 + 0.2 * Math.random());
      }
      E[0] = E[179] = 0;
      const s = C.createBufferSource(),
        f = C.createBiquadFilter(),
        e = C.createGain();
      s.buffer = g;
      s.loop = true;
      s.playbackRate.value = azar(0.75, 1.1);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1500 * (1 - lejos) ** 2 + 130, t);
      f.frequency.exponentialRampToValueAtTime(95, t + largo * 0.8);
      e.gain.value = 0;
      e.gain.setValueCurveAtTime(E, t, largo);
      s.connect(f).connect(e).connect(sal);
      s.start(t, Math.random() * 4);
      s.stop(t + largo + 0.1);
      s.onended = () => sal.disconnect();
      if (d < 1500 && tipo === 1) {
        const c = 1 - d / 1500;
        for (let i = 0, a = t; i < 7; i++, a += azar(0.012, 0.06)) {
          const q = C.createBufferSource(),
            h = C.createBiquadFilter(),
            w = C.createGain();
          q.buffer = b;
          h.type = 'bandpass';
          h.Q.value = 0.5;
          h.frequency.value = azar(900, 3800);
          w.gain.setValueAtTime(0.0001, a);
          w.gain.exponentialRampToValueAtTime(Math.max(0.0002, c * c * azar(0.4, 1.1)), a + 0.003);
          w.gain.exponentialRampToValueAtTime(0.0001, a + azar(0.05, 0.16));
          q.connect(h).connect(w).connect(sal);
          q.start(a, Math.random() * 0.7);
          q.stop(a + 0.2);
        }
      }
    } catch (_) {}
  }

  // ---------- elegir el cielo. En línea lo maneja quien creó la partida ----------
  const guardar = () => poner('clima', JSON.stringify({ c: CIELOS[cual].id, solo, ritmo, ll: LLUEVE.slice(4) })),
    estado = () => [
      'cli',
      cual,
      solo ? 1 : 0,
      ritmo,
      ...['nub', 'alt', 'fijo', 'te', 'to'].map(q => Math.round(C[q] * 1000) / 1000),
      Math.round(ll * 100) / 100,
      ...LLUEVE.slice(4),
    ],
    contar = () => NET.on && NET.host && enviar(estado());
  function elegir(i, callado) {
    if (!manda()) return aviso('El clima lo maneja quien creó la partida');
    if (i === ELEC && cual !== ELEC) falta = 2;
    cual = i;
    if (!callado) cambio = espera();
    guardar();
    contar();
    MOTOR.pintar('clima');
  }
  MOTOR.mensaje('cli', (m, de) => {
    if (de !== 0 || NET.host || m.length < 9 || !m.slice(1, 9).every(Number.isFinite)) return;
    cual = clamp(m[1] | 0, 0, ELEC);
    solo = !!m[2];
    ritmo = clamp(m[3] | 0, 0, 2);
    // si uno recién entra, lo encuentra como está para los demás
    const v = [clamp(m[4], -0.7, 0.5), clamp(m[5], 0, 1.3), clamp(m[6], 0, 1), clamp(m[7], 0, 1), clamp(m[8], 0, 1)];
    if (['nub', 'alt', 'fijo', 'te', 'to'].some((q, i) => Math.abs(C[q] - v[i]) > 0.12)) [C.nub, C.alt, C.fijo, C.te, C.to] = v;
    if (m.length > 12 && m.slice(9, 13).every(Number.isFinite)) {
      if (Math.abs(ll - m[9]) > 0.2) ll = clamp(m[9], 0, 1);
      for (const q of [4, 5, 6]) LLUEVE[q] = clamp(m[q + 6] | 0, 0, 2);
    }
    MOTOR.pintar('clima');
  });
  MOTOR.mensaje('cli-rayo', (m, de) => {
    if (de !== 0 || NET.host || !m.slice(1, 6).every(Number.isFinite) || ![0, 1, 2].includes(m[1])) return;
    caer(m[1], m[2], m[3], m[4], clamp(m[5], BASE, 1500));
  });
  MOTOR.cuando('bienvenida', mandarle => mandarle(estado()));
  MOTOR.cuando('red', () => MOTOR.pintar('clima'));
  // el que quedó elegido la última vez ya está puesto al entrar
  try {
    const g = JSON.parse(leer('clima') || 'null'),
      i = g ? CIELOS.findIndex(c => c.id === g.c) : -1;
    if (i >= 0) {
      const { nub, alt, te, to, fijo } = CIELOS[i];
      cual = i;
      C = { nub, alt, te, to, fijo };
      k = to;
      solo = !!g.solo;
      ritmo = clamp(g.ritmo | 0, 0, 2);
      cambio = espera();
      if (Array.isArray(g.ll) && g.ll.length === 3) for (const q of [4, 5, 6]) LLUEVE[q] = clamp(g.ll[q - 4] | 0, 0, 2);
      ll = LLUVIAS[LLUEVE[cual]][1];
      if (movido()) nublar();
    }
  } catch (_) {}

  // ---------- la app ----------
  MOTOR.estilo(
    '#clil,#clir,#cllr{display:flex;flex-wrap:wrap;gap:8px}#clil .b{flex:1 1 44%}#clir .b,#cllr .b{flex:1 1 auto}#clil .b[aria-pressed=true],#clir .b[aria-pressed=true],#cllr .b[aria-pressed=true]{outline:2px solid #ffc56b;color:#ffc56b}#clit[hidden],#cll[hidden]{display:none}#clil,#clir,#cllr{margin-top:8px}#cliu{margin-top:10px}',
  );
  MOTOR.panel('clima', {
    titulo: 'Clima',
    orden: 59,
    icono: [
      '...####....',
      '..######.#.',
      '.#########.',
      '###########',
      '.#########.',
      '.....##....',
      '....##.....',
      '...#####...',
      '.....##....',
      '....##.....',
      '....#......',
    ],
  });
  MOTOR.seccion(
    'clima',
    10,
    `<div id="clil">${CIELOS.map((c, i) => `<button class="b" type="button" data-v="${i}">${c.n}</button>`).join('')}</div><p id="clid"></p><label class="f"><span>Que vaya cambiando solo</span><input type="checkbox" id="clis"></label><p id="cliv" hidden>Una parte del clima trabó el juego, así que quedó apagada: se ve más simple. <button class="b" type="button" id="cliw">Probarla otra vez</button></p><div id="cll"><p>Lluvia</p><div id="cllr">${LLUVIAS.map(([t], i) => `<button class="b" type="button" data-v="${i}">${t}</button>`).join('')}</div></div><div id="clit"><p>Relámpagos</p><div id="clir">${CADA.map(([t], i) => `<button class="b" type="button" data-v="${i}">${t}</button>`).join('')}</div><button class="b" type="button" id="cliu">Que caiga uno adelante mío</button></div>`,
    () => {
      const m = manda();
      $('clid').textContent = m ? CIELOS[cual].dice : 'Lo elige quien creó la partida.';
      for (const b of $('clil').children) {
        b.setAttribute('aria-pressed', String(+b.dataset.v === cual));
        b.disabled = !m;
      }
      $('clis').checked = solo;
      $('clis').disabled = !m;
      $('cliv').hidden = NUEVAS.va && FONDO.va;
      $('clit').hidden = !m || cual !== ELEC;
      $('cll').hidden = !m || cual < 4;
      for (const b of $('cllr').children) b.setAttribute('aria-pressed', String(+b.dataset.v === LLUEVE[cual]));
      for (const b of $('clir').children) b.setAttribute('aria-pressed', String(+b.dataset.v === ritmo));
    },
  );
  $('clil').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    b.blur();
    elegir(+b.dataset.v);
  });
  $('clis').addEventListener('change', e => {
    solo = e.target.checked;
    e.target.blur();
    cambio = espera();
    guardar();
    contar();
  });
  $('clir').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    b.blur();
    ritmo = +b.dataset.v;
    falta = Math.min(falta, 2);
    guardar();
    contar();
    MOTOR.pintar('clima');
  });
  $('cliw').addEventListener('click', e => {
    e.currentTarget.blur();
    poner('clima-nubes', null);
    poner('clima-piso', null);
    FONDO.va = true;
    NUEVAS.va = true;
    NUEVAS.mal = 0;
    MOTOR.pintar('clima');
  });
  $('cllr').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    b.blur();
    LLUEVE[cual] = +b.dataset.v;
    guardar();
    contar();
    MOTOR.pintar('clima');
  });
  $('cliu').addEventListener('click', e => {
    e.currentTarget.blur();
    if (k < 0.5) return aviso('Esperá a que se cierre el cielo');
    const a = casa.P.yaw + azar(-0.25, 0.25),
      d = azar(280, 700);
    lanzar(1, OJO[0] + Math.sin(a) * d, OJO[2] - Math.cos(a) * d);
  });
  MOTOR.ayuda(
    68,
    'El cielo y la tormenta se eligen en el celular, app Clima',
    'El cielo y la tormenta se eligen en la app Clima',
  );

  // ---------- para otros mods ----------
  // CLIMA.cielo: el elegido. CLIMA.tormenta y CLIMA.lluvia: de 0 a 1. CLIMA.elegir('despejado' | 'pocas' | 'parcial' | 'nublado' | 'cubierto' | 'tormenta' | 'electrica'). CLIMA.rayo(x, z): cae uno ahí
  window.CLIMA = {
    get cielo() {
      return CIELOS[cual].id;
    },
    get tormenta() {
      return k;
    },
    get lluvia() {
      return ll;
    },
    elegir: id => {
      const i = CIELOS.findIndex(c => c.id === id);
      if (i >= 0) elegir(i);
    },
    rayo: (x, z) => manda() && lanzar(1, x, z),
  };
})();
