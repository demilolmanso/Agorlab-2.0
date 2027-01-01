// ==================== el revólver ====================
// (29/12/2026, charlado con Demián.) Rústico por fuera y otra cosa por dentro: en lugar de balas lleva seis baterías chiquitas, y cada una es un tiro
// de luz azul, seco y corto. Se abre de verdad: el tambor sale para un costado, se ven las seis, se sacan y se ponen de a una, y girado con fuerza da
// vueltas un rato y frena solo donde cae. Las gastadas no se tiran: se cargan paradas al lado de una batería. Todavía no lastima a nadie.
// Todo en metros y en los ejes del revólver: x a la izquierda del que lo lleva, y arriba, z para el caño. El tambor gira alrededor de EJE
{
  const LLENAS_V = 12, // las de repuesto con que viene
    MAX_V = 60,
    LLEVA_V = 24, // hasta cuántas de repuesto completa la camioneta
    LUZ_V = 15, // lo que gasta cargar una, de los 3000 de una batería
    SEXTO = Math.PI / 3,
    EJE = [0, 0.055],
    RECAMARA = 0.0165, // del eje a cada batería
    GOZNE = [0.01, 0.022], // sobre esto se abre
    ABRE_V = 1.75,
    Z_TAMBOR = 0.014,
    BOCA = [0, 0.072, 0.264],
    MANGO = [0, -0.016, -0.034], // donde va la palma
    LINEA_V = 0.1015, // la altura de la mira: la punta de adelante y los dos dientes de atrás llegan justo ahí
    { cruz: crz, sumaV } = BOS.ik,
    { tono, az } = HACER_H,
    AZUL = '#58b4ff80',
    AZUL2 = '#c4e8ff80';

  // ---------- cómo está hecho ----------
  // una cara, siempre mirando para donde dice n
  const cara = (l, p, q, r, col, n) => {
      const a = q.map((v, i) => v - p[i]),
        b = r.map((v, i) => v - p[i]),
        c = crz(a, b);
      l.push([c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0 ? [p, r, q] : [p, q, r], col]);
    },
    // un tubo a lo largo de z: los radios de cada punta, y si lleva tapas
    tubo = (l, [z0, r0], [z1, r1], [x, y], n, col, { tapa0, tapa1, hueco, sal = 0 } = {}) => {
      const p = (i, r, z) => [x + Math.sin((i / n) * 6.2832) * r, y + Math.cos((i / n) * 6.2832) * r, z];
      for (let i = 0; i < n; i++) {
        const k = hueco ? -1 : 1,
          a = ((i + 0.5) / n) * 6.2832,
          N = [Math.sin(a) * k, Math.cos(a) * k, 0],
          c = tono(col, 0.86 + 0.28 * az(i * 7 + sal + n));
        cara(l, p(i, r0, z0), p(i + 1, r0, z0), p(i + 1, r1, z1), c, N);
        cara(l, p(i, r0, z0), p(i + 1, r1, z1), p(i, r1, z1), c, N);
        if (tapa0) cara(l, [x, y, z0], p(i, r0, z0), p(i + 1, r0, z0), n === 14 ? ['#625f5b', '#57504a', '#6a4d3a', '#5b5a58'][(i * 5) % 4] : tapa0, [0, 0, -1]);
        if (tapa1) cara(l, [x, y, z1], p(i, r1, z1), p(i + 1, r1, z1), tapa1, [0, 0, 1]);
      }
    },
    // una caja, inclinada en el plano del costado
    bloque = (l, [x, y, z], [w, h, d], col, incl = 0) => {
      const b = cajaB([0, 0, 0], [w, h, d], Math.min(w, h, d) * 0.22, col),
        s = Math.sin(incl),
        c = Math.cos(incl);
      for (let i = 0; i < b.colores.length; i++) {
        const v = [0, 1, 2].map(k => {
          const [X, Y, Z] = b.puntos.slice(i * 9 + k * 3, i * 9 + k * 3 + 3);
          return [x + X, y + Y * c - Z * s, z + Y * s + Z * c];
        });
        l.push([v, tono(col, 0.88 + 0.22 * az(i * 3 + h * 900 + z * 700))]);
      }
    },
    HIERRO = '#4f5154',
    OXIDO = '#6e4c37',
    CLARO = '#7b7e80',
    COBRE = '#a8683a',
    BRONCE = '#a9853f',
    MADERA = '#7d5230';
  const cuerpoV = () => {
      const l = [];
      // el caño, en tramos: unos más oxidados que otros, y la boca gastada
      const T_ = [0.1, 0.132, 0.17, 0.205, 0.236, 0.264];
      for (let i = 0; i < 5; i++) tubo(l, [T_[i], 0.0112], [T_[i + 1], i === 4 ? 0.0116 : 0.0112], [0, 0.072], 8, [OXIDO, HIERRO, '#5a5450', HIERRO, CLARO][i], { sal: i * 9 });
      tubo(l, [0.2, 0.0068], [0.2645, 0.0068], [0, 0.072], 8, '#15161a', { hueco: true, tapa0: '#0b0c0f' });
      for (let i = 0; i < 8; i++) {
        const p = (k, r) => [Math.sin((k / 8) * 6.2832) * r, 0.072 + Math.cos((k / 8) * 6.2832) * r, 0.264];
        cara(l, p(i, 0.0068), p(i + 1, 0.0068), p(i + 1, 0.0116), '#8d9092', [0, 0, 1]);
        cara(l, p(i, 0.0068), p(i + 1, 0.0116), p(i, 0.0116), '#8d9092', [0, 0, 1]);
      }
      // alambre de cobre enrollado, y una abrazadera
      for (let i = 0; i < 6; i++) tubo(l, [0.108 + i * 0.0052, 0.0128], [0.1118 + i * 0.0052, 0.0128], [0, 0.072], 8, COBRE, { sal: i * 5, tapa0: '#6d4123', tapa1: '#6d4123' });
      tubo(l, [0.212, 0.0132], [0.222, 0.0132], [0, 0.072], 8, BRONCE, { tapa0: '#7d6130', tapa1: '#7d6130' });
      bloque(l, [0, 0.0555, 0.15], [0.012, 0.013, 0.1], '#55504c');
      // la mira de adelante: una hoja, con la punta que se ve también de noche
      bloque(l, [0, 0.0905, 0.25], [0.0036, 0.015, 0.014], BRONCE);
      bloque(l, [0, LINEA_V - 0.0024, 0.2435], [0.0046, 0.0048, 0.005], AZUL2);
      // el armazón: abajo, arriba, adelante, y el respaldo redondo
      bloque(l, [0, 0.0195, 0.045], [0.019, 0.013, 0.13], HIERRO);
      bloque(l, [0, 0.0885, 0.045], [0.016, 0.0085, 0.13], '#585a5c');
      bloque(l, [0, 0.052, 0.1005], [0.019, 0.078, 0.0135], OXIDO);
      tubo(l, [-0.008, 0.0275], [0.0095, 0.0295], EJE, 14, HIERRO, { tapa0: '#54504d', tapa1: '#3c3d40' });
      bloque(l, [0, 0.045, -0.016], [0.018, 0.062, 0.026], '#595553');
      // chapa remachada de un lado, y tornillos
      bloque(l, [-0.0105, 0.045, -0.014], [0.003, 0.036, 0.02], '#77604c');
      for (const [y, z] of [[0.06, -0.02], [0.031, -0.008]]) for (const s of [-1, 1]) bloque(l, [s * 0.0118, y, z], [0.003, 0.005, 0.005], CLARO);
      // el alza: dos dientes, y se mira por el medio
      bloque(l, [0, 0.0935, -0.004], [0.0176, 0.004, 0.012], '#3f4043');
      for (const e of [-1, 1]) bloque(l, [e * 0.0064, LINEA_V - 0.0035, -0.004], [0.0048, 0.007, 0.01], '#3f4043');
      // el guardamonte
      const G = [[0.014, 0.068], [-0.004, 0.066], [-0.0145, 0.05], [-0.0145, 0.03], [-0.004, 0.012], [0.012, 0.006]];
      for (let i = 0; i < 5; i++) {
        const [a, b] = [G[i], G[i + 1]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        bloque(l, [0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [0.008, L + 0.002, 0.0035], i % 2 ? '#5f5c58' : BRONCE, Math.atan2(b[1] - a[1], b[0] - a[0]));
      }
      // la empuñadura: madera gastada, dos vueltas de trapo y el talón de bronce
      const E_ = [[0.013, -0.02, 0.034, 0.1], [-0.008, -0.029, 0.034, 0.3], [-0.029, -0.0385, 0.036, 0.38], [-0.049, -0.047, 0.04, 0.4], [-0.066, -0.054, 0.043, 0.4]];
      E_.forEach(([y, z, d, a], i) => bloque(l, [0, y, z], [0.0235 + i * 0.0009, 0.024, d], tono(MADERA, [0.92, 1.1, 0.98, 1.14, 0.95][i]), a));
      for (const [y, z] of [[-0.02, -0.0345], [-0.0275, -0.038]]) bloque(l, [0, y, z], [0.0268, 0.006, 0.0385], '#a08e70', 0.38);
      bloque(l, [0, -0.079, -0.0595], [0.0285, 0.007, 0.046], BRONCE, 0.4);
      return l;
    },
    // el tambor, con el eje en el cero y la cara de atrás en z = 0: seis agujeros de verdad
    tamborV = () => {
      const l = [],
        LARGO = 0.074,
        RH = 0.0072,
        radio = (g, z) => (z < 0.013 ? 0.0272 : 0.0272 - 0.0042 * Math.max(0, (Math.abs(g) - 13) / 17)),
        pol = (g, r, z) => [Math.sin((g * Math.PI) / 180) * r, Math.cos((g * Math.PI) / 180) * r, z];
      for (let k = 0; k < 6; k++) {
        const g0 = k * 60,
          c0 = pol(g0, RECAMARA, 0),
          G = [-30, -20, -10, 0, 10, 20, 30];
        for (const [z, n] of [[0, -1], [LARGO, 1]]) {
          const borde = [...G.map(g => pol(g0 + g, radio(g, z), z)), pol(g0 + 30, 0.014, z), [0, 0, z], pol(g0 - 30, 0.014, z)],
            h = borde.map(p => {
              const d = Math.hypot(p[0] - c0[0], p[1] - c0[1]);
              return [c0[0] + ((p[0] - c0[0]) / d) * RH, c0[1] + ((p[1] - c0[1]) / d) * RH, z];
            });
          borde.forEach((p, i) => {
            const j = (i + 1) % borde.length,
              c = tono(n < 0 ? '#74726e' : '#5c5b59', 0.9 + 0.2 * az(i + k * 11));
            cara(l, p, borde[j], h[j], c, [0, 0, n]);
            cara(l, p, h[j], h[i], c, [0, 0, n]);
            // por adentro del agujero, hasta la mitad
            const m = LARGO / 2,
              N = [c0[0] - (h[i][0] + h[j][0]) / 2, c0[1] - (h[i][1] + h[j][1]) / 2, 0],
              al = q => [q[0], q[1], m];
            (cara(l, h[i], h[j], al(h[j]), n < 0 ? '#26282c' : '#1b1c20', N), cara(l, h[i], al(h[j]), al(h[i]), n < 0 ? '#26282c' : '#1b1c20', N));
          });
        }
        // los costados: un aro atrás, y adelante con las canaletas
        for (let i = 0; i < 6; i++) {
          const [a, b] = [G[i], G[i + 1]],
            N = pol(g0 + (a + b) / 2, 1, 0),
            c = tono(k % 3 === 1 ? '#665243' : '#5b5d60', 0.84 + 0.3 * az(i * 5 + k * 13)),
            Z = [0, 0.0125, 0.0135, LARGO];
          for (let e = 0; e < 3; e++) {
            const p = (g, z) => pol(g0 + g, radio(g, e === 1 && z > 0.013 ? 1 : e === 2 ? 1 : 0), z);
            (cara(l, p(a, Z[e]), p(b, Z[e]), p(b, Z[e + 1]), c, N), cara(l, p(a, Z[e]), p(b, Z[e + 1]), p(a, Z[e + 1]), c, N));
          }
        }
        // una marca de pintura en cada lugar no, solo en uno: así se ve que gira
        if (!k) for (const g of [-5, 5]) cara(l, pol(g0 + g, 0.0275, 0.002), pol(g0 - g, 0.0275, 0.002), pol(g0 + g, 0.0275, 0.0115), '#c9a24a', pol(g0, 1, 0)), cara(l, pol(g0 - g, 0.0275, 0.002), pol(g0 - g, 0.0275, 0.0115), pol(g0 + g, 0.0275, 0.0115), '#c9a24a', pol(g0, 1, 0));
      }
      // la estrella de atrás y la varilla que las saca
      tubo(l, [-0.003, 0.0066], [0, 0.0072], [0, 0], 6, '#8b8a86', { tapa0: '#9b9a95' });
      tubo(l, [LARGO, 0.0032], [0.128, 0.0032], [0, 0], 6, '#85888a', { tapa1: '#9a9d9f' });
      return l;
    },
    // la batería: casquillo de bronce atrás, vidrio adelante. 1 cargada, 2 gastada
    bateriaV = q => {
      const l = [],
        viva = q === 1;
      tubo(l, [-0.0016, 0.0083], [0.0006, 0.0083], [0, 0], 10, viva ? BRONCE : '#6b5c40', { tapa1: '#6b5632' });
      const aro = (r0, r1, col) => {
        for (let i = 0; i < 10; i++) {
          const p = (k, r) => [Math.sin((k / 10) * 6.2832) * r, Math.cos((k / 10) * 6.2832) * r, -0.0016];
          (cara(l, p(i, r0), p(i + 1, r0), p(i + 1, r1), col, [0, 0, -1]), cara(l, p(i, r0), p(i + 1, r1), p(i, r1), col, [0, 0, -1]));
        }
      };
      (aro(0, 0.0026, viva ? AZUL2 : '#1d1f22'), aro(0.0026, 0.0052, viva ? AZUL : '#2b2d31'), aro(0.0052, 0.0083, viva ? '#c49b4b' : '#6f6147'));
      tubo(l, [0.0006, 0.0067], [0.013, 0.0067], [0, 0], 8, viva ? BRONCE : '#6b5c40');
      tubo(l, [0.013, 0.0063], [0.04, 0.0063], [0, 0], 8, viva ? AZUL : '#30343a');
      tubo(l, [0.02, 0.0066], [0.022, 0.0066], [0, 0], 8, '#3a3c40');
      tubo(l, [0.031, 0.0066], [0.033, 0.0066], [0, 0], 8, '#3a3c40');
      tubo(l, [0.04, 0.0067], [0.046, 0.005], [0, 0], 8, viva ? BRONCE : '#6b5c40', { tapa1: viva ? AZUL2 : '#222' });
      return l;
    },
    martilloV = () => {
      const l = [];
      bloque(l, [0, 0.0105, -0.002], [0.0075, 0.025, 0.0115], '#6a6764', -0.12);
      bloque(l, [0, 0.0215, -0.0105], [0.0095, 0.006, 0.02], CLARO, 0.35);
      return l;
    },
    gatilloV = () => {
      const l = [];
      (bloque(l, [0, -0.007, 0.001], [0.006, 0.016, 0.005], CLARO, 0.12), bloque(l, [0, -0.018, 0.0045], [0.006, 0.011, 0.0045], CLARO, 0.5));
      return l;
    },
    gruaV = () => {
      const l = [];
      bloque(l, [-0.005, 0.0165, 0.0915], [0.01, 0.045, 0.006], '#6d6a66');
      return l;
    };
  const MART = [0.066, -0.022], // dónde giran: [y, z]
    GATI = [0.016, 0.036],
    mallaV = {
      cuerpo: () => malla('rv-cuerpo', () => mallaCaras(cuerpoV())),
      tambor: () => malla('rv-tambor', () => mallaCaras(tamborV())),
      martillo: () => malla('rv-martillo', () => mallaCaras(martilloV())),
      gatillo: () => malla('rv-gatillo', () => mallaCaras(gatilloV())),
      grua: () => malla('rv-grua', () => mallaCaras(gruaV())),
      b1: () => malla('rv-b1', () => mallaCaras(bateriaV(1))),
      b2: () => malla('rv-b2', () => mallaCaras(bateriaV(2))),
      nada: () => malla('rv-nada', () => MOTOR.malla([[0, 0, 0, 0.0001, 0.0001, 0.0001, 0]], [[0, 0, 0]])),
    },
    // entero y cerrado, de una sola pieza: para el piso, la Tienda y el cuaderno
    enteroV = () => {
      const l = cuerpoV(),
        mover = (q, y, z) => q.map(([t, c]) => [t.map(p => [p[0], p[1] + y, p[2] + z]), c.slice(0, 7)]);
      return [...l, ...mover(tamborV(), EJE[1], Z_TAMBOR), ...mover(martilloV(), ...MART), ...mover(gatilloV(), ...GATI)];
    },
    S3 = 1.35; // de lejos va un poco más grande que uno de verdad, como las manos
  {
    const l = enteroV();
    mueble({
      id: 'revolver',
      nombre: 'Revólver',
      pasa: true,
      // acostado sobre un lado
      modelo: { puntos: l.flatMap(q => q[0].flatMap(([x, y, z]) => [(y - 0.02) * S3, (0.0295 - x) * S3, (z - 0.09) * S3])), colores: l.map(q => q[1]) },
      caja: [-0.14, 0.14, 0, 0.12, -0.24, 0.26],
      usos: AGARRAR,
    });
  }

  // ---------- qué tiene cada uno ----------
  // CUENTA.rev[clave] = 'seis lugares|cuál está arriba|cargadas de repuesto|gastadas'. En cada lugar: 0 vacío, 1 cargada, 2 gastada
  const FORMA = /^[012]{6}\|[0-5]\|\d{1,2}\|\d{1,2}$/,
    NUEVO = `111111|0|${LLENAS_V}|0`,
    leerV = k => {
      const [a, b, c, d] = (FORMA.test(CUENTA.rev?.[k]) ? CUENTA.rev[k] : NUEVO).split('|');
      return { k, cam: [...a].map(Number), pos: +b, ll: +c, ga: +d };
    },
    escribirV = e => `${e.cam.join('')}|${e.pos}|${e.ll}|${e.ga}`,
    enManoV = j => (MANOS.get(j) || []).find(q => q && q[0] === 'revolver')?.[1],
    libreV = () => !progresion();
  CUENTA.rev ||= {};
  PEDIDOS.rev = (k, s) => {
    if (typeof k !== 'string' || !/^m\|\w{1,30}$/.test(k) || !FORMA.test(s)) return;
    (CUENTA.rev ||= {})[k] = s;
  };
  PEDIDOS.revluz = (x, z) => {
    const b = [x, z].every(Number.isFinite) && window.ELECTRICAL?.bateria(x, z, CABLE_D);
    if (b && !visita()) window.ELECTRICAL.gastar(LUZ_V, b);
  };
  window.PESCA.llevar('revolver', {
    mueble: 'progresion:revolver',
    nombre: 'Revólver',
    usa: 1.5,
    radio: 0.2,
    enMano: () => ({ mover() {}, quitar() {} }),
    detalle: k => {
      const e = MIO?.k === k ? MIO : leerV(k);
      return e.cam.filter(q => q === 1).length + ' de 6';
    },
  });
  PRECIOS['progresion:revolver'] = 3000;
  DE_MANO['progresion:revolver'] = 'revolver';
  QUE_HACE['progresion:revolver'] = `Dispara luz. Lleva seis baterías chiquitas, y trae ${LLENAS_V} de repuesto. ${MOBILE ? 'Con sus dos botones disparás y lo abrís' : 'Clic dispara, clic derecho apunta y la R lo abre'}: el tambor sale, y las ponés, las sacás o lo hacés girar. Al lado de la camioneta se carga solo, y te completa ${LLEVA_V} de repuesto. Las gastadas también se cargan cerca de una batería.`;

  let MIO = null, // el que se lleva
    avisaT = 0;
  const guardaV = ya => {
    if (!MIO) return;
    clearTimeout(avisaT);
    const { k } = MIO,
      s = escribirV(MIO);
    (CUENTA.rev ||= {})[k] = s;
    // se junta todo lo de medio segundo en un solo aviso
    if (ya) pedir('rev', k, s);
    else avisaT = setTimeout(() => pedir('rev', k, s), 500);
  };

  // ---------- los ruidos ----------
  const RUIDOS_V = { tiro: 'tiro', seco: 'gatillo', tic: 'traba', abre: 'revAbre', cierra: 'revCierra', mete: 'revMete', saca: 'revSaca', carga: 'chispa' },
    // el tiro es lo más fuerte del juego: además, por un momento lo demás se oye menos (tapa)
    suenaV = (que, v = 1, ritmo = 1) => MOTOR.ruido(RUIDOS_V[que], v * (que === 'tiro' ? 2 : 1.9), { ritmo, tapa: que === 'tiro' ? Math.min(1, v) : 0 });

  // ---------- el de cada jugador ----------
  // sube: 0 colgando, 1 apuntando. abre: el tambor. ang: cuánto giró. t: desde el último gatillo
  const RV = new Map(),
    nuevoRV = k => ({ k, sube: 0, abre: 0, ang: 0, w: 0, t: 9, cae: true, desde: 0, ret: 0, alto: 0, modo: 0, meta: 0, cosas: {}, bats: [], van: [] }),
    revDe = j => (j === casa ? MIO : (RV.get(j).lee ||= leerV(RV.get(j).k)));
  let AP = false, // clic derecho
    ABIERTO = null; // el modo de cerca

  const wrapA = a => a - 6.2832 * Math.round(a / 6.2832),
    // qué lugar quedó arriba, con el tambor cerrado
    arribaV = ang => (((Math.round(-ang / SEXTO) % 6) + 6) % 6),
    angDe = pos => -pos * SEXTO;

  // ---------- disparar ----------
  // los que van en la camioneta sin manejar también tiran (pedido por él el 29/12/2026): el de al lado y los dos del techo
  const pasajeroV = () => !!window.NAVE?.pasajero?.(),
    puedeV = () =>
      !!MIO && !ABIERTO && (!casa.paso || pasajeroV()) && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !(casa.AC.roll > 0) && !AGUA.nada(casa) && conMango(casa) === undefined && !manos().some(q => q && (q[0] === 'cana' || q[0] === 'carretilla')) && !DUERMEN.has(casa),
    tirarV = () => {
      const g = RV.get(casa);
      if (!g || !puedeV() || g.t < 0.34 || g.abre > 0.02) return;
      // si estaba colgando, primero lo levanta
      gatilloDe(g, -(1 - g.sube) * 0.13);
      MIO.pos = (MIO.pos + 1) % 6;
    },
    gatilloDe = (g, t = 0) => Object.assign(g, { t, cae: false, desde: g.ang, meta: g.ang - SEXTO, alto: 1.3 });
  // con mousedown, y no con pointerdown: ese avisa solo del primer botón, y apuntando con el derecho el izquierdo no tiraba
  addEventListener(
    'mousedown',
    e => {
      if (!document.pointerLockElement || ABIERTO) return;
      if (e.button === 2) AP = !!MIO;
      if (e.button === 0) tirarV();
    },
    true,
  );
  addEventListener('mouseup', e => e.button === 2 && (AP = false), true);
  addEventListener('blur', () => (AP = false));

  // hasta dónde llega la luz, y en qué pega
  function rayoV(o, d, max = 130) {
    let t = max,
      en = null;
    const p = s => [o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s],
      gana = (s, que) => s > 0.2 && s < t && ((t = s), (en = que));
    const w = C.hayPared(o, d, 60);
    if (w !== null && w !== undefined) gana(w, { q: 'pared' });
    for (let s = 0.3; s < t; s += 0.12 + s * 0.012) {
      const [x, y, z] = p(s);
      if (y < AGUA.piso(x, z)) gana(s, { q: 'piso' });
      else if (s < 40 && C.solido(x, y, z)) gana(s, { q: 'cosa' });
    }
    // un palo parado: árboles, matas, rocas y gente
    const palo = (x, z, r, y0, y1, que) => {
      const f = d[0] * d[0] + d[2] * d[2];
      if (f < 1e-5) return;
      const a = ((x - o[0]) * d[0] + (z - o[2]) * d[2]) / f,
        c = Math.hypot(o[0] + d[0] * a - x, o[2] + d[2] * a - z);
      if (a < 0 || c > r) return;
      const s = a - Math.sqrt((r * r - c * c) / f),
        y = o[1] + d[1] * s;
      if (y > y0 && y < y1) gana(s, que);
    };
    if (MUNDO_P)
      for (const P_ of PARCELAS_B.values())
        for (const q of P_.todo) {
          if (TALADOS.has(q[9]) || Math.abs(q[1] - o[0]) > t + 3 || Math.abs(q[2] - o[2]) > t + 3) continue;
          if (MATAS_R[q[0]]) palo(q[1], q[2], Math.min(0.9, MATAS_R[q[0]] * q[3]) * 0.8, q[7], q[7] + altoMata(q), { q: 'mata', m: q });
          else if (ALTO_B[q[0]] && q[9] && !(q[9] > 1e8)) palo(q[1], q[2], radioArbol(q), q[7] - 0.5, q[7] + altoArbol(q) * 0.75, { q: 'arbol' });
        }
    for (const r of rocasEn(o[0], o[2], 45)) palo(r.x, r.z, radioR(r), r.y - 0.2, r.y + 0.85 * r.e, { q: 'roca' });
    for (const j of JUG) if (j !== casa) palo(j.P.x + j.WR.x, j.P.z + j.WR.z, 0.3, (j.P.g || 0) + j.P.y, (j.P.g || 0) + j.P.y + 1.8, { q: 'gente' });
    const g = window.GUSANOS?.rayo(o, d, t);
    if (g) gana(g[0], { q: 'gusano', boca: g[1] });
    return { p: p(t), en };
  }
  // cayó el martillo
  function cayo(g) {
    g.cae = true;
    const viva = MIO.cam[MIO.pos] === 1;
    if (!viva) {
      suenaV('seco', 0.5);
      enviar(['rev-tiro', 0]);
      return;
    }
    MIO.cam[MIO.pos] = 2;
    guardaV();
    const v = MOTOR.ojo;
    if (!v) return;
    // desde el ojo se sabe adónde se apunta, y la luz sale de la boca. Lo que está entre la cámara y uno no cuenta
    const o = [v.eye[0] + casa.WR.x, v.eye[1], v.eye[2] + casa.WR.z],
      ade = CAM.c < 0.75 ? 0 : Math.max(0, (casa.P.x - v.eye[0]) * v.F[0] + (casa.P.y + casa.P.g + 1.3 - v.eye[1]) * v.F[1] + (casa.P.z - v.eye[2]) * v.F[2]),
      r = rayoV(o.map((q, i) => q + v.F[i] * ade), v.F);
    luzV(casa, r.p, r.en?.q);
    enviar(['rev-tiro', 1, ...r.p.map(num), r.en?.q || '']);
    if (r.en?.q === 'gusano') GUSANOS.tiro(r.en.boca, r.p);
    if (r.en?.q === 'mata') pedir('mata', r.en.m[9], num(r.en.m[1]), num(r.en.m[2]));
  }
  const RAYOS = [];
  // lo que ilumina un tiro ("como es láser, debería iluminar", 29/12/2026): la boca, el rayo al pasar, y donde pega, que queda un momento más
  // cada una: alcance en metros, fuerza, y cuánto tarda en apagarse
  const LUCES_V = [
    [14, 3.6, 0.09],
    [11, 2.4, 0.08],
    [9, 4, 0.2],
  ].map(([alcance, f, dura]) => ({ alcance, f, dura, k: 0, foco: null }));
  function luzV(j, p, en) {
    const g = RV.get(j);
    if (!g) return;
    const lejos = oigo(j.P.x + j.WR.x, j.P.z + j.WR.z, 220);
    suenaV('tiro', 0.75 * lejos, 0.96 + Math.random() * 0.08);
    const b = g.boca || [j.P.x + j.WR.x, (j.P.g || 0) + j.P.y + 1.4, j.P.z + j.WR.z];
    RAYOS.push({ a: b, b: p, t: 0, da: !!en, s: Math.random() * 6.283 });
    if (RAYOS.length > 8) RAYOS.shift();
    g.ret = 1;
    const largo = Math.hypot(...p.map((q, i) => q - b[i])),
      d = norm(p.map((q, i) => b[i] - q)),
      a = m => b.map((q, i) => q - d[i] * m);
    // la que pega, apenas despegada de la pared: si no, no la alumbra
    [b, largo > 5 && a(Math.min(9, largo * 0.5)), en && a(largo - 0.35)].forEach((q, i) => {
      if (!q) return;
      const L = LUCES_V[i];
      L.foco ||= MOTOR.foco({ alcance: L.alcance, fuerza: 0, color: [0.3, 0.64, 1] });
      Object.assign(L.foco, { x: q[0], y: q[1], z: q[2] });
      L.k = 1;
    });
    if (en === 'agua') return;
    if (en) {
      MOTOR.chispas({ x: p[0] + d[0] * 0.05, y: p[1] + d[1] * 0.05, z: p[2] + d[2] * 0.05, cuantas: 14, color: [130, 200, 255], color2: [40, 90, 255], vel: 3, dir: [d[0], d[1] + 0.4, d[2]], abre: 0.7, vida: 0.45, tam: 0.035, peso: 7 });
      MOTOR.chispas({ x: p[0] + d[0] * 0.05, y: p[1], z: p[2] + d[2] * 0.05, cuantas: 6, brilla: false, color: [120, 120, 124], color2: [70, 70, 74], vel: 0.5, dir: [0, 1, 0], abre: 0.6, vida: 1.3, tam: 0.07, peso: -0.5, disperso: 0.05 });
    }
  }
  MOTOR.mensaje('rev-tiro', (m, de) => {
    const j = porId(de),
      g = j && j !== casa && RV.get(j);
    if (!g) return;
    gatilloDe(g, 0.08);
    g.cae = true;
    if (m[1] && [m[2], m[3], m[4]].every(Number.isFinite)) g.mira = norm([m[2] - j.P.x - j.WR.x, m[3] - (j.P.g || 0) - j.P.y - 1.2, m[4] - j.P.z - j.WR.z]);
    if (m[1] && [m[2], m[3], m[4]].every(Number.isFinite)) luzV(j, [m[2], m[3], m[4]], typeof m[5] === 'string' ? m[5] : '');
    else suenaV('seco', 0.4 * oigo(j.P.x + j.WR.x, j.P.z + j.WR.z, 18));
  });
  // 0 colgando, 1 apuntando, 2 abierto
  MOTOR.mensaje('rev-modo', (m, de) => {
    const j = porId(de),
      g = j && j !== casa && RV.get(j);
    if (g && [0, 1, 2].includes(m[1])) g.modo = m[1];
    if (g && [m[2], m[3], m[4]].every(Number.isFinite)) g.mira = norm([m[2], m[3], m[4]]);
  });
  MOTOR.mensaje('rev-gira', (m, de) => {
    const g = RV.get(porId(de));
    if (g && g.modo === 2 && Number.isFinite(m[1])) g.w = clamp(m[1], -40, 40);
  });

  // ---------- el tambor suelto ----------
  // roce, y los seis topes: a los saltos cuando va lento, hasta que cae en uno y se queda. Da true si pasó un tope
  function girarTambor(g, dt) {
    let paso = 0;
    if (!g.w && Math.abs(wrapA(g.ang * 6) / 6) < 1e-3) return 0;
    for (let n = Math.ceil(dt / 0.004), h = dt / n; n-- > 0; ) {
      const a0 = Math.floor(g.ang / SEXTO + 0.5),
        s = Math.sin(g.ang * 6);
      g.w -= s * 30 * h;
      g.w -= Math.sign(g.w) * Math.min(Math.abs(g.w), (1.6 + Math.abs(g.w) * (Math.abs(g.w) < 3 ? 2.6 : 0.42)) * h);
      g.ang += g.w * h;
      if (Math.floor(g.ang / SEXTO + 0.5) !== a0) paso = Math.max(paso, Math.min(1, 0.25 + Math.abs(g.w) / 26));
    }
    if (Math.abs(g.w) < 0.12 && Math.abs(Math.sin(g.ang * 3)) < 0.02) ((g.w = 0), (g.ang = Math.round(g.ang / SEXTO) * SEXTO));
    return paso;
  }

  // ---------- abrirlo ----------
  const PANEL = MOTOR.html(
    `<div id="revo" hidden><i id="revP"></i><div id="revL"><b></b><span></span></div>${MOBILE ? '<nav><button type="button" data-q="gira">Girar fuerte</button><button type="button" data-q="llena">Llenar</button><button type="button" data-q="vacia">Vaciar</button><button type="button" data-q="cierra">Cerrar</button></nav>' : ''}</div>`,
  );
  MOTOR.estilo(`#revo{position:fixed;inset:0;z-index:6;pointer-events:none;font:600 14px/1.35 system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000c}#revo[hidden]{display:none}
#revP{position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ffffffd0;border-radius:50%;box-shadow:0 0 0 1px #0006;transition:width .1s,height .1s,margin .1s}#revP.en{width:34px;height:34px;margin:-17px 0 0 -17px;border-color:#7cc4ff}
#revL{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:min(94vw,720px);box-sizing:border-box;background:#101318b8;border-radius:10px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;padding:8px 16px}#revL b{font-size:16px}#revL span{opacity:.86}
body.tactil #revP{display:none}body.tactil #revL{bottom:auto;top:calc(12px + env(safe-area-inset-top))}#revo nav{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;flex-wrap:wrap;gap:8px;pointer-events:auto}
#revo nav button{min-height:46px;padding:0 16px;border:0;border-radius:10px;background:#1a1d22cc;color:#fff;font:600 15px system-ui,sans-serif}#revo nav button:active{background:#3a4654}body.revAbierto #bt,body.revAbierto #coUsa{display:none!important}`);
  const punto = PANEL.querySelector('#revP') || document.getElementById('revP'),
    leyenda = document.getElementById('revL');
  function abrirV() {
    const g = RV.get(casa);
    if (!g || !puedeV() || g.t < 0.34) return;
    if (manos().filter(Boolean).length > 1) {
      suenaV('seco', 0.3);
      return void aviso('Para abrirlo necesitás la otra mano libre', 3000);
    }
    const pas = pasajeroV();
    if (casa.P.y > 0.05 && !pas) return;
    AP = false;
    ABIERTO = { pas, k: 0, sale: false, yaw: casa.P.yaw, pitch: casa.P.pitch, antes: [CAM.fp, CAM.c], x: innerWidth / 2, y: innerHeight / 2, ap: null, t: 0, cola: [] };
    g.ang = angDe(MIO.pos);
    g.w = 0;
    casa.P.vx = casa.P.vz = 0;
    if (!pas) casa.paso = conRevAbierto;
    document.body.classList.add('revAbierto');
    document.getElementById('revo').hidden = false;
    suenaV('abre', 0.6);
    enviar(['rev-modo', 2]);
  }
  function cerrarV(ya) {
    const o = ABIERTO,
      g = RV.get(casa);
    if (!o || (o.sale && !ya)) return;
    if (!o.sale) suenaV('cierra', 0.7);
    o.sale = true;
    // se cierra donde esté: el tope lo frena en el que tenga más cerca
    if (MIO && g) {
      const m = Math.round((g.ang + g.w * 0.05) / SEXTO) * SEXTO;
      ((g.meta = m), (g.w = 0), (g.t = 9));
      MIO.pos = arribaV(m);
      guardaV(true);
      if (ya) g.ang = m;
    }
    document.getElementById('revo').hidden = true;
    if (!ya) return;
    ABIERTO = null;
    if (casa.paso === conRevAbierto) casa.paso = undefined;
    [CAM.fp, CAM.c] = o.antes;
    if (!o.pas) casa.P.pitch = o.pitch;
    document.body.classList.remove('revAbierto');
    enviar(['rev-modo', 0]);
  }
  function conRevAbierto(j, dt) {
    const o = ABIERTO;
    if (!o) return void (j.paso = undefined);
    P.vx = P.vy = P.vz = 0;
    P.jq = false;
    AC.ts = 0;
    animar(dt);
    AC.by = o.yaw;
    P.yaw = o.yaw;
    P.pitch = o.pitch;
    CAM.fp = true;
    CAM.c = 0;
    if (!MIO || MOTOR.menuAbierto?.() || AGUA.nada(casa)) return cerrarV(true);
    o.t += dt;
  }
  // los seis lugares, en puntos de la pantalla
  const lugaresV = () => {
      const g = RV.get(casa);
      return (g.lug || []).map(p => MOTOR.enPantalla(...p));
    },
    cualV = (x, y) => {
      const l = lugaresV(),
        c = l[6];
      if (!c || l.some(q => !q)) return -1;
      const r = Math.hypot(l[0].x - c.x, l[0].y - c.y) * 0.56;
      let m = -1,
        d = r;
      for (let i = 0; i < 6; i++) {
        const e = Math.hypot(l[i].x - x, l[i].y - y);
        if (e < d) [m, d] = [i, e];
      }
      return m;
    },
    listoV = () => ABIERTO && !ABIERTO.sale && RV.get(casa)?.abre > 0.9;
  function tocarV(i, vol = 1) {
    const g = RV.get(casa),
      hay = MIO.cam[i];
    if (g.van.some(q => q.i === i)) return false;
    if (hay) {
      if (MIO.ll + MIO.ga >= MAX_V) return false;
      MIO.cam[i] = 0;
      MIO[hay === 1 ? 'll' : 'ga']++;
      g.van.push({ i, e: hay, t: 0, d: 1 });
      suenaV('saca', 0.55 * vol, 0.94 + Math.random() * 0.12);
    } else {
      if (!MIO.ll && !libreV()) {
        suenaV('seco', 0.3);
        return false;
      }
      MIO.ll = Math.max(0, MIO.ll - 1);
      MIO.cam[i] = 1;
      g.van.push({ i, e: 1, t: 0, d: -1 });
      setTimeout(() => suenaV('mete', 0.6 * vol, 0.94 + Math.random() * 0.12), 170);
    }
    guardaV();
    return true;
  }
  const girarFuerte = () => {
      if (!listoV()) return;
      const g = RV.get(casa);
      g.w = (g.w < -1 || Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 12);
      enviar(['rev-gira', num(g.w)]);
    },
    vaciarV = () => {
      if (!listoV()) return;
      let n = 0;
      for (let i = 0; i < 6; i++) if (MIO.cam[i]) (tocarV(i, n ? 0.35 : 1), n++);
    },
    llenarV = () => listoV() && !ABIERTO.cola.length && (ABIERTO.cola = [0, 1, 2, 3, 4, 5].map(k => (arribaV(RV.get(casa).ang) + k) % 6).filter(i => !MIO.cam[i])),
    unoV = s => {
      if (!listoV()) return;
      const g = RV.get(casa);
      if (Math.abs(g.w) < 4) ((g.w = 0), (g.ang = (Math.round(g.ang / SEXTO) + s) * SEXTO), suenaV('tic', 0.35), (g.salto = -s * SEXTO));
    };
  const baja = (x, y) => {
      const o = ABIERTO;
      if (!listoV()) return;
      [o.x, o.y] = [x, y];
      const l = lugaresV(),
        c = l[6];
      if (!c || !l[0]) return;
      const g = RV.get(casa);
      o.ap = { mov: 0, i: cualV(x, y), en: Math.hypot(x - c.x, y - c.y) < Math.hypot(l[0].x - c.x, l[0].y - c.y) * 2.6, a: null, };
      // apoyar la mano lo frena
      if (o.ap.en && Math.abs(g.w) > 3) ((o.ap.freno = true), (g.w = 0));
    },
    mueveV = (x, y) => {
      const o = ABIERTO;
      if (!o) return;
      const px = o.x,
        py = o.y;
      o.x = clamp(x, 6, innerWidth - 6);
      o.y = clamp(y, 6, innerHeight - 6);
      const q = o.ap;
      if (!q) return;
      q.mov += Math.hypot(o.x - px, o.y - py);
      if (!q.en || q.mov < 7) return;
      const c = lugaresV()[6];
      if (!c) return;
      const an = (X, Y) => Math.atan2(-(Y - c.y), X - c.x),
        g = RV.get(casa),
        dA = wrapA(an(o.x, o.y) - an(px, py)),
        t = performance.now(),
        a0 = Math.round(g.ang / SEXTO);
      if (Math.hypot(o.x - c.x, o.y - c.y) < 8) return;
      g.ang += dA;
      g.w = 0;
      q.gira = true;
      if (Math.round(g.ang / SEXTO) !== a0) suenaV('tic', 0.3);
      // con qué envión viene: lo que giró en el último décimo
      (q.l ||= []).push([t, dA]);
      while (q.l[0][0] < t - 110) q.l.shift();
    },
    subeV = () => {
      const o = ABIERTO,
        q = o?.ap;
      if (!q) return;
      o.ap = null;
      if (!listoV()) return;
      const g = RV.get(casa);
      if (q.gira) {
        // soltado con envión sigue solo
        const l = q.l || [],
          w = l.length > 1 && performance.now() - l.at(-1)[0] < 120 ? l.reduce((s, x) => s + x[1], 0) / Math.max(0.05, (l.at(-1)[0] - l[0][0]) / 1000) : 0;
        if (Math.abs(w) > 2.5) {
          g.w = clamp(w * 1.5, -38, 38);
          if (Math.abs(g.w) > 8) g.w = Math.sign(g.w) * clamp(Math.abs(g.w) + 5 + Math.random() * 6, 16, 38);
          enviar(['rev-gira', num(g.w)]);
        }
      } else if (q.mov < 9 && q.i >= 0 && !q.freno) tocarV(q.i);
    };
  addEventListener(
    'pointerdown',
    e => {
      if (!ABIERTO || e.pointerType === 'mouse' || e.target?.closest?.('#revo nav')) return;
      e.stopImmediatePropagation();
      ABIERTO.dedo = e.pointerId;
      ABIERTO.toque = performance.now();
      baja(e.clientX, e.clientY);
    },
    true,
  );
  addEventListener(
    'mousedown',
    e => {
      // el dedo también manda un mousedown, después de levantarse
      if (!ABIERTO || performance.now() - (ABIERTO.toque || -9e9) < 1500) return;
      if (e.button === 2) return girarFuerte();
      if (e.button) return;
      const con = document.pointerLockElement;
      baja(con ? ABIERTO.x : e.clientX, con ? ABIERTO.y : e.clientY);
    },
    true,
  );
  addEventListener('mouseup', e => ABIERTO && !e.button && subeV(), true);
  addEventListener('pointermove', e => ABIERTO && !document.pointerLockElement && (e.pointerType === 'mouse' || e.pointerId === ABIERTO.dedo) && mueveV(e.clientX, e.clientY), true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => ABIERTO && e.pointerType !== 'mouse' && subeV(), true);
  addEventListener(
    'wheel',
    e => {
      if (!ABIERTO) return;
      e.stopImmediatePropagation();
      if (performance.now() - (ABIERTO.rueda || 0) < 90) return;
      ABIERTO.rueda = performance.now();
      unoV(Math.sign(e.deltaY));
    },
    { capture: true, passive: true },
  );
  // con el mouse tomado por el juego, mueve la mano (la vista queda quieta: conRevAbierto la vuelve a poner)
  addEventListener('mousemove', e => ABIERTO && document.pointerLockElement && mueveV(ABIERTO.x + e.movementX * AJ.sen, ABIERTO.y + e.movementY * AJ.sen), true);
  for (const b of document.querySelectorAll('#revo nav button')) b.addEventListener('click', () => ({ gira: girarFuerte, llena: llenarV, vacia: vaciarV, cierra: () => cerrarV() })[b.dataset.q]());
  MOTOR.tecla('KeyR', e => (ABIERTO ? ((e && e.repeat) || cerrarV(), 'alto') : MIO && (!casa.paso || pasajeroV()) ? ((e && e.repeat) || abrirV(), 'alto') : undefined), 0);
  MOTOR.tecla('Escape', () => (ABIERTO ? (cerrarV(), 'alto') : undefined), 0);
  MOTOR.tecla('KeyE', e => (ABIERTO ? ((e && e.repeat) || llenarV(), 'alto') : undefined), 0);
  MOTOR.tecla('KeyQ', e => (ABIERTO ? ((e && e.repeat) || vaciarV(), 'alto') : undefined), 0);
  for (const k of ['KeyC', 'KeyV', 'KeyZ', 'KeyX', 'KeyF', 'KeyB', 'AltLeft']) MOTOR.tecla(k, () => (ABIERTO ? 'alto' : undefined), 0);
  MOTOR.ayuda(134, 'Con el revólver en la mano: clic dispara, clic derecho apunta y R lo abre (con él en la mano, la R no rueda)');
  // en el teléfono: disparar, apuntar (queda apuntando hasta que se toca de nuevo) y abrir. Van en los botones de la herramienta
  if (MOTOR.tiene('tactil') && MOTOR.accion) {
    MOTOR.accion({
      orden: 20,
      nombre: 'Disparar',
      icono: ['...........', '...........', '#########..', '##########.', '##########.', '#########..', '..####.#...', '.####.##...', '.####......', '####.......', '####.......'],
      puede: puedeV,
      baja: tirarV,
    });
    MOTOR.accion({
      lugar: 2,
      orden: 20,
      nombre: () => (AP ? 'Bajar' : 'Apuntar'),
      icono: ['.....#.....', '.....#.....', '...#####...', '..#.....#..', '..#.....#..', '###..#..###', '..#.....#..', '..#.....#..', '...#####...', '.....#.....', '.....#.....'],
      puede: puedeV,
      baja: () => (AP = !AP),
      puesta: () => AP,
    });
    MOTOR.accion({
      lugar: 3,
      orden: 20,
      nombre: 'Cargar',
      icono: ['...........', '....###....', '..##.#.##..', '..#.....#..', '.##.....##.', '.#...#...#.', '.##.....##.', '..#.....#..', '..##.#.##..', '....###....', '...........'],
      puede: puedeV,
      baja: abrirV,
    });
  }

  // ---------- cada cuadro ----------
  let modoV = 0,
    modoT = 0,
    cargaT = 0,
    cargaN = 0,
    dijoR = false,
    dicho = '';
  MOTOR.cuando('cuadro', dt => {
    // el mío
    const k = enManoV(casa);
    if ((MIO?.k ?? null) !== (k ?? null)) {
      if (ABIERTO) cerrarV(true);
      if (MIO) guardaV(true);
      MIO = k ? leerV(k) : null;
      document.body.classList.toggle('conRev', !!k);
      if (k && !dijoR && !MOBILE) ((dijoR = true), aviso('Clic dispara, clic derecho apunta y R lo abre', 5000));
    }
    for (const j of JUG) {
      const q = enManoV(j),
        g = RV.get(j);
      if (g && (g.k !== q || j.AC.roll > 0 || AGUA.nada(j))) (quitarV(g), RV.delete(j));
      else if (!g && q && !(j.AC.roll > 0) && !AGUA.nada(j)) {
        const n = nuevoRV(q);
        RV.set(j, n);
        n.ang = angDe(revDe(j).pos);
      }
    }
    for (const [j, g] of RV) if (!JUG.includes(j)) (quitarV(g), RV.delete(j));
    for (const [j, g] of RV) {
      const mio = j === casa;
      if (!mio && (g.leeT = (g.leeT || 0) + dt) > 0.5) ((g.leeT = 0), (g.lee = leerV(g.k)));
      g.alto = Math.max(0, g.alto - dt);
      const abierto = mio ? !!ABIERTO && !ABIERTO.sale : g.modo === 2,
        sube = !abierto && (g.alto > 0 || (mio ? AP && puedeV() : g.modo === 1));
      g.sube += ((sube ? 1 : 0) - g.sube) * (1 - Math.exp(-dt * 17));
      const lejosK = mio ? (ABIERTO ? ABIERTO.k : 0) : 1;
      g.abre = clamp(g.abre + (abierto && lejosK > 0.55 ? dt * 4.6 : -dt * 7), 0, 1);
      g.ret = Math.max(0, g.ret - dt * 4.2);
      // el gatillo: levanta el martillo y pasa al siguiente, y cae
      if (g.t < 5) {
        g.t += dt;
        if (g.t < 0.12) g.ang = g.desde + (g.meta - g.desde) * suaveR(0, 1, clamp(g.t / 0.07, 0, 1));
        else if (!abierto && g.ang !== g.meta && g.abre < 0.05) g.ang = g.meta;
        if (mio && !g.cae && g.t >= 0.075 && MIO) cayo(g);
      }
      if (g.abre > 0.3 && abierto && !(mio && ABIERTO.ap?.gira)) {
        const p = girarTambor(g, dt);
        if (p) suenaV('tic', 0.42 * p * (mio ? 1 : oigo(j.P.x + j.WR.x, j.P.z + j.WR.z, 10)), 0.92 + 0.16 * p);
      } else if (!abierto && g.t > 5 && mio && Math.abs(g.ang - g.meta) > 1e-4 && ABIERTO) g.ang += (g.meta - g.ang) * (1 - Math.exp(-dt * 30));
      if (g.salto) g.salto = Math.abs(g.salto) < 0.01 ? 0 : g.salto * Math.exp(-dt * 26);
      for (const q of g.van) q.t += dt / (q.d > 0 ? 0.42 : 0.24);
      g.van = g.van.filter(q => q.t < 1);
      // el cuerpo mira para donde se apunta
      if (g.sube > 0.1 && !j.paso) j.AC.by = wrapA(j.AC.by + wrapA(j.P.yaw - j.AC.by) * (1 - Math.exp(-dt * (mio && HOM > 0.3 ? 60 : 16))) * g.sube);
    }
    const o = ABIERTO;
    if (o) {
      const g = RV.get(casa);
      o.k = clamp(o.k + (o.sale ? (g && g.abre > 0.15 ? 0 : -dt * 4.5) : dt * 4), 0, 1);
      if (o.sale && o.k <= 0) cerrarV(true);
      else if (g && MIO) {
        if (o.cola.length && (o.colaT = (o.colaT || 0) - dt) <= 0) {
          o.colaT = 0.17;
          if (!tocarV(o.cola.shift())) o.cola = [];
        }
        const i = listoV() && !o.ap?.gira ? cualV(o.x, o.y) : -1;
        if (punto) {
          punto.style.transform = `translate(${o.x}px,${o.y}px)`;
          punto.classList.toggle('en', i >= 0);
        }
        const T = MOBILE ? 'tocala y ' : 'clic y ',
          a =
            i < 0 || MOBILE
              ? `${MIO.cam.filter(q => q === 1).length} de 6 cargadas`
              : MIO.cam[i] === 1
                ? `Cargada: ${T}la sacás`
                : MIO.cam[i] === 2
                  ? `Gastada: ${T}la sacás`
                  : MIO.ll || libreV()
                    ? `Vacío: ${T}ponés una`
                    : 'Vacío: no te quedan cargadas',
          b =
            (libreV() ? '' : `De repuesto: ${MIO.ll} cargadas, ${MIO.ga} gastadas. `) +
            (MOBILE ? 'Tocá un lugar para sacar o poner, y deslizá el dedo para girarlo' : 'Clic derecho: girar fuerte · Arrastrar o ruedita: girar · E: llenar · Q: vaciar · R: cerrar');
        if (dicho !== a + b) ((dicho = a + b), ([leyenda.firstChild.textContent, leyenda.lastChild.textContent] = [a, b]));
      }
    }
    if (!o) {
      const m = AP && puedeV() ? 1 : 0;
      // desde la camioneta se apunta para cualquier lado, así que va también para dónde
      const va = m && pasajeroV() && MOTOR.ojo && (modoT += dt) > 0.2;
      if (MIO && (m !== modoV || va)) ((modoV = m), (modoT = 0), enviar(['rev-modo', m, ...(pasajeroV() && MOTOR.ojo ? Array.from(MOTOR.ojo.F, v => +v.toFixed(3)) : [])]));
    }
    // la camioneta siempre tiene: adentro o al lado se cargan las gastadas, también las del tambor, y se completan las de repuesto
    // (1/1/2027, peleando con los gusanos: "no tengo tantas balas", "aparte no tengo cómo cargar nuevas")
    if (MIO && !ABIERTO && !libreV() && (cargaN += dt) > 0.3) {
      cargaN = 0;
      const x = casa.P.x + casa.WR.x,
        z = casa.P.z + casa.WR.z,
        y = casa.P.y + (casa.P.g || 0);
      if (window.NAVE?.conmigo?.() || window.TELEP?.cerca(x, z, 4) || window.NAVE?.todas().some(N => !N.vuela && Math.hypot(N.x - x, N.z - z) < 5 && Math.abs(N.y - y) < 4)) {
        const i = MIO.cam.findIndex(q => q !== 1),
          falta = MIO.ga || i >= 0 || MIO.ll < LLEVA_V;
        if (i >= 0 && !(RV.get(casa)?.t < 0.5)) (MIO.cam[i] === 2 || !MIO.ll ? 0 : MIO.ll--, (MIO.cam[i] = 1));
        else if (MIO.ga) (MIO.ga--, MIO.ll++);
        else if (MIO.ll < LLEVA_V) MIO.ll++;
        if (falta) {
          suenaV('carga', 0.16, 0.9 + 0.05 * (MIO.ll % 6));
          guardaV();
          if (!MIO.ga && MIO.ll >= LLEVA_V && MIO.cam.every(q => q === 1)) aviso('Revólver cargado, con ' + MIO.ll + ' de repuesto', 2500);
        }
      }
    }
    // cerca de una batería, las gastadas de repuesto se cargan de a una
    if (MIO && MIO.ga && (cargaT += dt) > 0.7) {
      cargaT = 0;
      const x = casa.P.x + casa.WR.x,
        z = casa.P.z + casa.WR.z,
        b = !libreV() && window.ELECTRICAL?.bateria(x, z, 3);
      if (libreV() || (b && window.ELECTRICAL.hay(b) >= LUZ_V)) {
        MIO.ga--;
        MIO.ll++;
        if (!libreV()) (pedir('revluz', num(x), num(z)), suenaV('carga', 0.16, 0.9 + 0.05 * (MIO.ll % 6)));
        guardaV();
        if (!MIO.ga && !libreV()) aviso('Baterías del revólver cargadas', 2500);
      }
    }
    for (const L of LUCES_V)
      if (L.k > 0) {
        L.foco.fuerza = L.f * L.k * (0.25 + 0.75 * NIGHT); // de día se nota poco, como cualquier luz: entera quemaba la arena a blanco
        L.k = L.k > 0.02 ? L.k * Math.exp(-dt / L.dura) : 0;
        if (!L.k) L.foco.fuerza = 0;
      }
    for (const r of RAYOS) r.t += dt;
    while (RAYOS[0]?.t > 0.35) RAYOS.shift();
  });
  const quitarV = g => {
    for (const c of Object.values(g.cosas)) c.quitar();
    for (const c of g.bats) c.quitar();
  };

  // ---------- apuntar ----------
  // La mira es la del arma, no hay nada dibujado en la pantalla (él, el 29/12/2026: unas rayitas "como que no encajan con el juego"): por la
  // ranura del alza se ve la punta, y ahí pega. En tercera persona la cámara se pega al hombro y se mira igual. Con el arma en la mano no se ve
  // el puntito de Construir, salvo que haya algo para usar
  MOTOR.estilo('body.armado #coPunto:not(.ya){display:none}');
  const ALTO_V = LINEA_V - MANGO[1], // de la palma a la línea de mira
    DEL_OJO = 0.6; // en tercera: del ojo a la palma
  let HOM = 0, // cuánto está pegada al hombro
    eraFr = false,
    era3 = false,
    fluido = false;
  // dónde va la palma apuntando en tercera, y el ojo atrás de la mira. En coordenadas de P, sin nada que se balancee: si no, tiembla
  function hombroV() {
    const P = casa.P,
      cp = Math.cos(P.pitch),
      D = [Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp],
      R = [Math.cos(P.yaw), 0, Math.sin(P.yaw)],
      U = [-R[2] * D[1], R[2] * D[0] - R[0] * D[2], R[0] * D[1]],
      m = [P.x + R[0] * 0.42 + D[0] * 0.5, P.y + P.g + 1.3 + casa.AC.eb + D[1] * 0.5, P.z + R[2] * 0.42 + D[2] * 0.5];
    return { D, U, m, ojo: m.map((q, i) => q + U[i] * ALTO_V * S3 - D[i] * DEL_OJO) };
  }
  const tapadoV = () => {
    const o = hombroV().ojo,
      x = o[0] + casa.WR.x,
      z = o[2] + casa.WR.z;
    return o[1] < AGUA.piso(x, z) + 0.12 || !!C.solido(x, o[1], z);
  };
  MOTOR.cuando(
    'cuadro',
    dt => {
      const g = MIO && !ABIERTO && RV.get(casa),
        ap = !!g && AP && puedeV();
      document.body.classList.toggle('armado', !!g);
      MOTOR.apunta = ap;
      if (MOBILE && AP && !puedeV()) AP = false;
      // de frente no se puede apuntar: pasa atrás, y al soltar vuelve
      if (ap && casa.CAM.fr) ((casa.CAM.fr = false), (eraFr = true));
      if (!ap && eraFr) ((eraFr = false), (casa.CAM.fr = !casa.CAM.fp));
      // desde la camioneta, apuntando se mira por el arma en primera persona, y al soltar vuelve
      const pas = pasajeroV();
      if (ap && pas && !casa.CAM.fp) casa.CAM.fp = era3 = true;
      if (!ap && era3 && !ABIERTO) ((era3 = false), (casa.CAM.fp = false));
      if (ABIERTO?.pas) {
        casa.CAM.fp = true;
        casa.CAM.c = 0;
        if (!MIO || !pas || MOTOR.menuAbierto?.()) cerrarV(true);
      }
      const va = ap && !pas && !casa.CAM.fp && !tapadoV();
      HOM += ((va ? 1 : 0) - HOM) * (1 - Math.exp(-dt * 13));
      if (HOM < 0.004 && !va) HOM = 0;
      if (HOM > 0 !== fluido) window.CUADROS?.subido?.(casa, (fluido = HOM > 0));
    },
    61,
  );

  // ---------- la cámara ----------
  MOTOR.vista(v => {
    if (v.j !== casa) return;
    const g = RV.get(casa),
      o = ABIERTO;
    if (!g) return;
    if (o) {
      const k = suaveR(0, 1, o.k);
      v.lejos = 0;
      v.cerca = 0.03;
      if (!o.pas) v.yaw = o.yaw;
      const pi = o.pas ? v.pitch : o.pitch;
      v.pitch = pi + (-0.42 - pi) * k;
      v.fov += (42 - v.fov) * k;
      return;
    }
    if (CAM.c < 0.75) v.cerca = Math.min(v.cerca, 0.05);
    // apuntando se acerca un poco, y el tiro patea
    const a = AP ? g.sube : 0;
    v.fov *= 1 - 0.24 * a;
    if (HOM > 0) {
      const w = suaveR(0, 1, HOM),
        l = v.lejos * (1 - w),
        { ojo } = hombroV(),
        P = casa.P,
        base = [P.x, P.y + P.g + 1.65 + (casa.AC.eb + (casa.AC.ey - casa.AC.eb) * 0.45) * clamp(1 - l, 0, 1), P.z];
      v.mover = ojo.map((q, i) => (v.mover?.[i] || 0) * (1 - w) + (q - base[i]) * w);
      v.lejos = l;
      v.cerca = Math.min(v.cerca, 0.04);
    }
    v.pitch += 0.035 * g.ret ** 2;
    v.alabeo += 0.012 * g.ret ** 2;
  });

  // ---------- el brazo, visto de afuera ----------
  const mezQ = (a, b, k) => {
    const g = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1,
      r = a.map((q, i) => q * (1 - k) + b[i] * g * k),
      l = Math.hypot(...r);
    return r.map(q => q / l);
  };
  const brazosV = agarrar;
  agarrar = (Q, J) => {
    brazosV(Q, J);
    if (!RV.size) return;
    const j = JUG.find(j => j.P === P),
      g = j && RV.get(j);
    if (!g || DUERMEN.has(j)) return;
    const X = [-Math.cos(AC.by), 0, -Math.sin(AC.by)],
      Y = [0, 1, 0],
      Z = [Math.sin(AC.by), 0, -Math.cos(AC.by)],
      S = J[5],
      en = (o, a, b, c) => [0, 1, 2].map(i => o[i] + X[i] * a + Y[i] * b + Z[i] * c),
      dir = (a, b, c) => norm(en([0, 0, 0], a, b, c)),
      mez = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k),
      cp = Math.cos(P.pitch),
      sentado = !!window.NAVE?.de?.(j),
      D = (sentado && (j === casa ? MOTOR.ojo && Array.from(MOTOR.ojo.F) : g.mira)) || [Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp],
      // colgando acompaña el paso
      na = qrot(Q[5], 0, -4 * PXL, 0).map((q, i) => q + qrot(Q[6], 0, -6 * PXL, 0)[i]),
      vai = na[0] * Z[0] + na[2] * Z[2],
      ret = g.ret ** 2;
    // sentado, lo lleva sobre las piernas
    let W = sentado ? en(S, 0.06, -0.34, 0.32) : en(S, -0.05, -0.5, 0.12 + vai * 0.45),
      ez = sentado ? dir(0.2, -0.2, 0.95) : dir(0, -0.72, 0.62);
    const al = [0, 1, 2].map(i => S[i] + D[i] * (0.52 - 0.08 * ret) + X[i] * 0.1 + Y[i] * (0.02 + 0.05 * ret));
    W = mez(W, j === casa && HOM > 0 ? mez(al, hombroV().m, HOM) : al, g.sube);
    ez = norm(mez(ez, norm([D[0], D[1] + 0.55 * ret, D[2]]), g.sube));
    const ab = j === casa ? (ABIERTO ? ABIERTO.k : 0) : (g.vk = (g.vk || 0) + ((g.modo === 2 ? 1 : 0) - (g.vk || 0)) * 0.15);
    if (ab > 0.01) {
      W = mez(W, en(S, 0.14, -0.22, 0.34), ab);
      ez = norm(mez(ez, dir(0.25, -0.2, 0.9), ab));
    }
    const [a, b] = doblarBrazo(S, W, [-X[0] * 0.5 - Z[0] * 0.25, -0.8, -X[2] * 0.5 - Z[2] * 0.25], X);
    ((Q[5] = a), (Q[6] = b));
    if (ab > 0.01) {
      const [c, d] = doblarBrazo(J[3], en(W, 0.07, 0.02, 0.06), [X[0] * 0.5 - Z[0] * 0.25, -0.8, X[2] * 0.5 - Z[2] * 0.25], X);
      ((Q[3] = mezQ(Q[3], c, ab)), (Q[4] = mezQ(Q[4], d, ab)));
    }
    const ex = norm(crz(Y, ez)),
      ey = crz(ez, ex);
    g.tercera = { o: [W[0] + WR.x, W[1], W[2] + WR.z], ex, ey, ez, s: S3 };
  };

  // ---------- dibujarlo ----------
  const orientar = (c, p, ex, ey, ez, s) =>
    Object.assign(c, { x: p[0], y: p[1], z: p[2], escala: s, visible: true, giro: Math.atan2(ez[0], ez[2]), cabeceo: -Math.asin(clamp(ez[1], -1, 1)), vuelco: Math.atan2(ex[1], ey[1]) });
  function armarV(g, e, m, cerca) {
    const { o, ex, ey, ez, s } = m,
      en = (x, y, z) => [0, 1, 2].map(i => o[i] + s * (ex[i] * (x - MANGO[0]) + ey[i] * (y - MANGO[1]) + ez[i] * (z - MANGO[2]))),
      cosa = (n, f) => (g.cosas[n] ||= MOTOR.cosa({ malla: f(), sombra: false })),
      // girado alrededor de z, para la izquierda; o alrededor de x
      enZ = a => [ex.map((q, i) => q * Math.cos(a) - ey[i] * Math.sin(a)), ey.map((q, i) => q * Math.cos(a) + ex[i] * Math.sin(a)), ez],
      enX = a => [ex, ey.map((q, i) => q * Math.cos(a) + ez[i] * Math.sin(a)), ez.map((q, i) => q * Math.cos(a) - ey[i] * Math.sin(a))];
    orientar(cosa('cuerpo', mallaV.cuerpo), en(0, 0, 0), ex, ey, ez, s);
    // el gatillo y el martillo
    const t = g.t,
      ap = t < 0 ? 0 : t < 0.07 ? t / 0.07 : Math.max(0, 1 - (t - 0.07) / 0.12),
      ma = t < 0 ? 0 : t < 0.07 ? suaveR(0, 1, t / 0.07) : 0;
    orientar(cosa('martillo', mallaV.martillo), en(0, ...MART), ...enX(-0.75 * ma), s);
    if (cerca) orientar(cosa('gatillo', mallaV.gatillo), en(0, ...GATI), ...enX(-0.35 * ap), s);
    // el tambor, colgado del gozne
    const fi = ABRE_V * suaveR(0, 1, g.abre),
      vx = EJE[0] - GOZNE[0],
      vy = EJE[1] - GOZNE[1],
      cx = GOZNE[0] + vx * Math.cos(fi) + vy * Math.sin(fi),
      cy = GOZNE[1] - vx * Math.sin(fi) + vy * Math.cos(fi),
      an = g.ang + (g.salto || 0) + fi,
      T_ = enZ(an);
    orientar(cosa('tambor', mallaV.tambor), en(cx, cy, Z_TAMBOR), ...T_, s);
    if (cerca || g.abre > 0) {
      const q = enZ(fi);
      orientar(cosa('grua', mallaV.grua), en(GOZNE[0], GOZNE[1], 0), ...q, s).visible = g.abre > 0.01;
    } else if (g.cosas.grua) g.cosas.grua.visible = false;
    if (!cerca && g.cosas.gatillo) g.cosas.gatillo.visible = false;
    const enT = (i, atras = 0) => {
      const a = i * SEXTO + an;
      return en(cx + Math.sin(a) * RECAMARA, cy + Math.cos(a) * RECAMARA, Z_TAMBOR - atras);
    };
    let n = 0;
    const bat = (p, q) => {
      const c = (g.bats[n++] ||= MOTOR.cosa({ malla: mallaV.b1(), sombra: false }));
      c.malla = q === 1 ? mallaV.b1() : mallaV.b2();
      return orientar(c, p, ...T_, s);
    };
    if (g.abre > 0.02) {
      for (let i = 0; i < 6; i++) if (e.cam[i] && !g.van.some(q => q.i === i)) bat(enT(i), e.cam[i]);
      for (const q of g.van) {
        // sale derecho para atrás, y se va para abajo con la mano
        const u = q.d > 0 ? q.t : 1 - q.t,
          a = Math.min(1, u / 0.5),
          b = Math.max(0, (u - 0.4) / 0.6) ** 2,
          p = enT(q.i, 0.052 * a);
        bat([0, 1, 2].map(i => p[i] + s * (-ey[i] * 0.16 * b + ex[i] * 0.05 * b - ez[i] * 0.02 * b)), q.e);
      }
    }
    for (let i = n; i < g.bats.length; i++) g.bats[i].visible = false;
    g.boca = en(...BOCA);
    if (cerca) g.lug = [...[0, 1, 2, 3, 4, 5].map(i => enT(i)), en(cx, cy, Z_TAMBOR)];
    g.en = en;
    g.centro = [cx, cy];
  }
  const mezV = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k);
  MOTOR.pase('', 1.2, v => {
    if (v.vi) return;
    for (const [j, g] of RV) {
      const e = revDe(j);
      if (!e) continue;
      if (!(j === casa && (CAM.c < 0.75 || ABIERTO))) {
        if (g.tercera && j === casa && HOM > 0) {
          // apuntando desde el hombro: clavada a la línea del ojo, y la patada la levanta
          const h = hombroV(),
            k = HOM * g.sube,
            T = g.tercera,
            z0 = norm(h.D.map((q, i) => q + h.U[i] * 0.34 * g.ret ** 2)),
            ez = norm(mezV(T.ez, z0, k)),
            ex = norm(crz([0, 1, 0], ez));
          armarV(g, e, { o: mezV(T.o, [h.m[0] + WR.x, h.m[1] + 0.03 * g.ret ** 2, h.m[2] + WR.z], k), ex, ey: crz(ez, ex), ez, s: S3 }, k > 0.3);
        } else if (g.tercera) armarV(g, e, g.tercera, false);
        continue;
      }
      const { R, U, F } = v,
        ojo = [v.eye[0] + WR.x, v.eye[1], v.eye[2] + WR.z],
        en = (a, b, c) => [0, 1, 2].map(i => R[i] * a + U[i] * b + F[i] * c),
        ret = g.ret ** 2,
        // apuntando no se balancea: la punta tiene que quedar donde pega
        paso = Math.min(1, Math.hypot(casa.P.vx || 0, casa.P.vz || 0) / 4) * (AP ? 1 - g.sube : 1),
        tt = performance.now() / 1000,
        // en la mano: abajo a la derecha. Levantado: al medio. Con clic derecho, la mira queda en el centro
        q = g.sube,
        m = AP ? q : 0;
      let L = mezV(mezV([0.17, -0.2, 0.36], [0.105, -0.155, 0.4], q), [0, -ALTO_V * 0.95, 0.27], m),
        D = norm(mezV(mezV([-0.1, -0.24, 1], [-0.05, 0.012, 1], q), [0, 0, 1], m)),
        s = 0.95;
      L = [L[0] + Math.sin(tt * 7) * 0.006 * paso, L[1] + Math.abs(Math.cos(tt * 7)) * 0.008 * paso + Math.sin(tt * 1.6) * 0.0015 * (AP ? 1 - q : 1) + 0.02 * ret, L[2] - 0.05 * ret];
      D = norm([D[0], D[1] + 0.34 * ret, D[2]]);
      let inc = 0;
      if (ABIERTO) {
        const k = suaveR(0, 1, ABIERTO.k);
        L = mezV(L, [0.062, -0.042, 0.19], k);
        D = norm(mezV(D, [-0.16, -0.12, 1], k));
        inc = -0.1 * k;
        s += 0.12 * k;
      }
      const ez = norm(en(...D)),
        ex0 = norm(crz(norm(en(Math.sin(inc), Math.cos(inc), 0)), ez)),
        ey = crz(ez, ex0);
      armarV(g, e, { o: ojo.map((p, i) => p + en(...L)[i]), ex: ex0, ey, ez, s }, true);
    }
  });
  // los brazos en primera persona
  MOTOR.pase('', 205, v => {
    const g = RV.get(casa);
    if (!g?.en || v.vi || !(CAM.c < 0.75 || ABIERTO)) return;
    con(casa);
    const { R, U, F } = v,
      aca = p => [p[0] - WR.x, p[1], p[2] - WR.z],
      en = (o, a, b, c) => [0, 1, 2].map(i => o[i] + R[i] * a + U[i] * b + F[i] * c),
      // la palma envuelve el mango: el centro de la mano va un poco atrás
      der = aca(g.en(-0.006, 0.004, -0.06)),
      k = ABIERTO ? suaveR(0.4, 1, ABIERTO.k) : 0,
      izq0 = en(v.eye, -0.5, -1.1, 0.1),
      izq1 = en(aca(g.en(g.centro[0] + 0.03, g.centro[1] - 0.075, 0.06)), 0, 0, 0),
      izq = mezV(izq0, izq1, k),
      M = new Float32Array(156);
    M.set([1, 0, 0, 0, 0, 1, 0, -50, 0, 0, 1, 0]);
    brazosEnMano(v, { malla: mallaV.nada() }, M, [der, izq], [en(der, 0.12, -0.3, -0.2), en(izq, -0.2, -0.32, -0.12)], [[0, -50, 0], [0, -50, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  });

  // ---------- la luz ----------
  // una raya que mira siempre a la cámara, con el centro blanco; y en la boca, un destello con puntas desparejas, distinto en cada tiro (uS).
  // Era una estrella de ocho puntas siempre igual, azul oscuro: "el brillo del revólver se siente raro" (29/12/2026)
  const LUZ = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uA,uB,uE;uniform float uW;out vec2 vP;
void main(){vec3 p=mix(uA,uB,aP.x*.5+.5),d=normalize(uB-uA),s=normalize(cross(d,p-uE));vP=aP;gl_Position=uVP*vec4(p+s*aP.y*uW,1.);}`,
      `#version 300 es
precision highp float;in vec2 vP;uniform float uK,uM,uS;out vec4 o;
void main(){float a,b,h=0.,k=min(1.,uK);if(uM<.5){float s=vP.y*vP.y;a=exp(-s*9.)*(1.-s);b=exp(-s*40.);}
else{float r=length(vP),t=atan(vP.y,vP.x)+uS,l=.3+.38*pow(abs(sin(t*2.5+uS*3.)),7.)+.32*pow(abs(sin(t*1.5-uS*5.)),12.);
a=smoothstep(1.,.35,r/l);b=smoothstep(.75,.2,r/l);h=max(0.,1.-r);h*=h*h*.5;}
// lo de adentro tapa, para que de día no se pierda contra la arena; el resplandor de alrededor se suma, como la luz
float q=a*k;o=vec4(mix(vec3(.2,.6,1.2),vec3(.92,1.,1.12),b)*q+vec3(.1,.38,.85)*h*k,q);}`,
      'luz del revolver',
    ),
    PUNTAS = vao([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1], 2);
  MOTOR.pase('', 236, v => {
    if (!RAYOS.length) return;
    const { p, u } = LUZ;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform3f(u.uE, ...v.eye);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(PUNTAS);
    const raya = (a, b, w, k, m, s = 0) => {
      gl.uniform1f(u.uS, s);
      gl.uniform3f(u.uA, a[0] - WR.x, a[1], a[2] - WR.z);
      gl.uniform3f(u.uB, b[0] - WR.x, b[1], b[2] - WR.z);
      gl.uniform1f(u.uW, w);
      gl.uniform1f(u.uK, k);
      gl.uniform1f(u.uM, m);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    for (const r of RAYOS) {
      // seco: el tiro entero dura menos de un décimo
      const k = Math.max(0, 1 - r.t / 0.09);
      if (k > 0) {
        raya(r.a, r.b, 0.028 + 0.016 * k, 2.4 * k, 0);
        const w = 0.2 * (0.55 + 0.45 * k),
          U = v.U.map(q => q * w);
        raya(r.a.map((q, i) => q - U[i]), r.a.map((q, i) => q + U[i]), w, 3 * k, 1, r.s);
      }
      // y donde pegó queda encendido un momento más
      const h = r.da ? Math.max(0, 1 - r.t / 0.35) : 0;
      if (h > 0) {
        const w = 0.22 * h + 0.05,
          U = v.U.map(q => q * w),
          c = r.b.map((q, i) => q + (r.a[i] - q) * (0.06 / (Math.hypot(...r.a.map((z, e) => z - r.b[e])) || 1)));
        raya(c.map((q, i) => q - U[i]), c.map((q, i) => q + U[i]), w, 2 * h * h, 1, r.s + 2);
      }
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  });
  HECHOS.revolver = () => ({ l: [[malla('rv-entero', () => mallaCaras(enteroV()))]], mira: [0.95, 0.25, 0.25] });
  window.REVOLVER = {
    // la camioneta dibuja más chicos a los de adentro de la cabina: el arma va con la mano
    achicar: (j, C0, e) => {
      const T = RV.get(j)?.tercera,
        w = [j.WR.x, 0, j.WR.z];
      if (T) ((T.o = T.o.map((q, i) => C0[i] + w[i] + (q - C0[i] - w[i]) * e)), (T.s = S3 * e));
    },
    get mio() {
      return MIO;
    },
    get abierto() {
      return ABIERTO;
    },
    de: j => RV.get(j),
    abrir: abrirV,
    cerrar: cerrarV,
    tirar: tirarV,
    girar: girarFuerte,
    lugares: lugaresV,
    rayo: rayoV,
    rayos: RAYOS,
  };
}
