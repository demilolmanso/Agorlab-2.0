// ==================== 9. para que otros mods sumen piezas ====================
const listaDe = m => [...m.values()].map(q => q.id);
window.CONSTRUIR = {
  version: 1,
  mar: 1, // sabe convivir con la arena y el agua
  acabado: sumarAcabado,
  pared: sumarPared,
  puerta: sumarPuerta,
  ventana: sumarVentana,
  techo: sumarTecho,
  mueble: sumarMueble,
  uso: sumarUso,
  algo: () => HAY, // ¿hay algo construido? Si no, de a qué altura se pisa se ocupa el motor
  // construyendo: dónde mira y a qué altura está el piso elegido. Si no, null
  obra: () => (ED.on ? { x: ED.fx, z: ED.fz, n: ED.nivel, y: altoDe(ED.nivel) } : null),
  // ¿ese lugar, a esa altura, es adentro de un cuarto? Y cuántos cuartos hay
  cuarto(x, z, y) {
    [x, z] = enCasaG(x, z, y);
    return !!NIV[Math.floor((y + 0.3) / H)]?.cuarto.has(claveC(Math.floor(x), Math.floor(z)));
  },
  cuartos: () => CUARTOS.size,
  // de qué es el piso puesto que se pisa ahí ('parquet', 'laja'...), o undefined si no hay
  pisoEn(x, z, y) {
    if (!HAY) return;
    [x, z] = enCasaG(x, z, y);
    const n = Math.round(y / H);
    return Math.abs(y - n * H) < 0.4 ? NIV[n]?.piso.get(claveC(Math.floor(x), Math.floor(z)))?.f : undefined;
  },
  altura: H, // de piso a piso
  // ¿ese punto cae adentro de una pared, un piso, la tierra sin cavar o el borde de una pileta?
  solido: (x, y, z) => HAY && hayAlgo(x, y, z),
  // ¿entra alguien parado ahí, con los pies en y?
  cabe(x, z, y) {
    if (!HAY) return true;
    const q = { x, z, ax: x, az: z };
    chocar(q, y, false);
    return Math.hypot(q.x - x, q.z - z) < 0.04 && tope(x, z, y) - 1.7 >= sueloFijo(x, z, y) - 0.03;
  },
  sentado: () => estaSentado(),
  pararse: () => pararse(),
  ocupado: false, // un mod con una ventana abierta: no se apunta a nada
  // muebles que se abren (las heladeras): cuánto, de 0 a 1, y qué estantes tienen
  puertas: moverPuertas,
  // cómo suena algo: 'madera', 'loza', 'chapa', 'agua'... y qué tan fuerte
  suena,
  seAbre: id => !!GABINETES[id],
  frente: frenteDe,
  gabinete: estantesDe,
  // arriba de qué mueble cae la mirada, y a cuántos metros hay una pared
  apoyo: apoyoEn,
  // alguien parado ahí, ¿adónde lo corre lo que hay? Para lo que se lleva adelante (una carretilla): devuelve [x, z]
  correr(x, z, pie) {
    const q = { x, z };
    chocar(q, pie, false);
    chocar(q, pie, false);
    return [q.x, q.z];
  },
  hayPared(o, d, max = 3) {
    const l = [rayoPared(o, d, max, 0), ...cercaG(o[0], o[2], max).map(G => { const [x, z] = aLaCasaG(G, o[0], o[2]); return rayoPared([x, o[1], z], dirG(G, d), max, 0); })].filter(Boolean).map(b => b.t);
    return l.length ? Math.min(...l) : null;
  },
  // la foto de un mueble, para mostrarla en una lista. null si todavía no se puede
  // lado: de cuántos puntos (112 si no se dice)
  foto(id, color, lado = 112) {
    const d = MUEBLES.get(id);
    if (!d || !GEO || !CO.listo) return null;
    const c = COL(color) && color ? color : d.colores[0] || '#ffffff',
      k = 'mueble/' + id + '/' + c + (lado === 112 ? '' : '#' + lado);
    if (!FOTOS.has(k)) {
      const f = sacarFoto(d, c, d.vista, lado);
      if (!f) return null;
      FOTOS.set(k, f);
    }
    return FOTOS.get(k);
  },
  blancos: [], // para que se pueda apuntar a cosas que no son muebles
  pisos: [], // para que se pueda pisar algo que se mueve: (x, z, pie) => altura o null
  fijo: null, // lo que dice el cartel mientras se maneja algo
  // a qué altura se pisa en un lugar viniendo con los pies en y, sin contar lo que se mueve
  suelo: (x, z, y) => sueloFijo(x, z, y),
  // al aparecer en otro lado, a qué altura quedan los pies: si no, se sigue contando desde la de antes
  apoyar(y) {
    const j = JUG[0],
      e = pies(j);
    e.g = j.P.g = y;
    e.v = 0;
    [e.x, e.y, e.z] = [j.P.x + j.WR.x, y + j.P.y, j.P.z + j.WR.z];
  },
  // correr un mueble sin guardarlo, para uno que se mueve en cada cuadro. Donde queda se guarda con cambiar()
  mover(clave, x, y, z, giro) {
    const m = MUE.get(clave);
    if (m) [m.x, m.y, m.z, m.a] = [x, y, z, giro];
  },
  abrir: () => construir(true),
  // un mueble que uno tiene levantado en Construir: por dónde lo está llevando, para el mod que lo dibuja. Si no, null
  // para que otro mod saque el pasto de una celda de un metro: ver hacerTapa. repelar(x, z) avisa que ahí cambió algo
  sinPasto: null,
  repelar(x, z) {
    for (const i of [-1, 1]) for (const j of [-1, 1]) casilla(Math.floor((x + 0.5 + i) / TR), Math.floor((z + 0.5 + j) / TR)).tapa = true;
  },
  // lo mismo con uno nuevo que se está por poner: { mueble, x, y, z, giro }
  poniendo() {
    const v = ED.on && ED.herr === 'mueble' && ED.pone?.ops?.[0]?.[1];
    return v ? { mueble: v[0], x: v[2], y: v[3], z: v[4], giro: angulo(v[5]) } : null;
  },
  levantado(k) {
    const v = ED.on && ED.oculto === k && ED.va?.ops?.[0]?.[1];
    return v ? { x: v[2], y: v[3], z: v[4], giro: angulo(v[5]) } : null;
  },
  // el id de un mueble: la próxima vez que se abra, ya está elegido para poner
  porUbicar: null,
  hay: () => ({ paredes: listaDe(PAREDES), aberturas: listaDe(ABERTURAS), techos: listaDe(TECHOS), muebles: listaDe(MUEBLES) }),
  // lo construido, para mods que quieran usarlo (un mapa, un trabajo, un servidor)
  muebles: () => [...MUE.values()].filter(m => m.def).map(contextoDe),
  parcelas: () => parcelas().map(([clave, v]) => ({ clave, x0: v[0], z0: v[1], x1: v[2], z1: v[3], nombre: v[4], dueño: v[6], tuya: esSuya(v, YO) })),
  // cuántos trozos del mundo falta armar (se arman de a poco)
  faltan: () => (sucio ? 1 : 0) + SUCIOS.size,
  exportar: () => JSON.stringify([...DATOS]),
  // lo mismo pero para mirar por dónde hay cosas: lo de las casas giradas, en el metro del mundo donde cae. No sirve para guardar
  obras() {
    const l = [];
    for (const [k, v] of DATOS) {
      const q = partir(k),
        x = q[0] === 'm' ? v[2] : q[2];
      if (!(typeof x === 'number' && enGiro(x))) {
        l.push([k, v]);
        continue;
      }
      const G = casaG(lugarGiro(x)),
        en = (t, x, z) => {
          const w = alMundoG(G, x, z);
          l.push([[t, q[1], Math.floor(w[0]), Math.floor(w[1]), ...q.slice(4)].join('|'), v]);
        };
      if (!G) continue;
      if (q[0] === 'm') {
        const [x, z] = alMundoG(G, v[2], v[4]);
        l.push([k, [v[0], v[1], x, v[3], z, ...v.slice(5)]]);
      } else if (q[0] === 't') {
        for (let x = q[2]; x <= q[4]; x += 2) for (let z = q[3]; z <= q[5]; z += 2) en('h', x, z);
      } else if (q[0] !== 'd') en(q[0], q[2] + 0.5, q[3] + 0.5);
    }
    return l;
  },
  // para mods que construyen solos: una lista de [clave, valor], como la de exportar(). Respeta las parcelas; devuelve si se pudo
  cambiar: ops => Array.isArray(ops) && ops.every(vale) && hacer(ops, window.CONSTRUIR.caja ? { gratis: true, recordar: false } : {}),
  carnet: YO,
  // ---------- para un mod que le ponga precio a construir ----------
  // caja.guarda() -> true si lo que se saca vuelve al inventario
  // caja: null, o { cobrar(cambios) -> true o un texto que dice por qué no; muestra(id) -> si ese mueble está para poner;
  //   rotulo('mueble' | 'pared' | 'puerta' | 'ventana', id) -> lo que se agrega al nombre; pista(herramienta) -> lo que va adelante de la ayuda }
  //   cambios: [[clave, lo que había o null, lo que queda o null], ...]. Lo que ponen los mods con cambiar() no se cobra
  caja: null,
  // alMover(mueble, valor, giro) -> [[clave, valor], ...]: lo que cambia de lugar junto con un mueble que se deja con Mover. Se deshace todo junto
  alMover: null,
  ficha(que, id) {
    const d = { mueble: MUEBLES, pared: PAREDES, abertura: ABERTURAS }[que]?.get(id);
    return d ? { id, nombre: d.nombre, categoria: d.categoria, luz: d.luz !== undefined, caja: d.caja, ancho: d.ancho, baja: !!d.dibujar, escondido: !!d.escondido, colores: d.colores, asiento: d.asiento } : null;
  },
  marco,
  // lo que se maneja y abre los portones al acercarse: funciones que devuelven los puntos [x, y, z] por donde está y por donde va a pasar
  // enseguida, cada 2 metros o menos. Se abre lo que tenga más de 2,2 m de paso
  manejan: [],
  // en un mundo que se ve redondo: cuántos metros baja lo que está a esa distancia. Lo pone otro mod
  hunde: null,
};
CONSTRUIR.guia = String.raw`GUÍA PARA HACER UN PACK DE CONSTRUCCIÓN (mod de Lands que suma piezas al mod "construir")

Es un archivo .landsmod: un solo archivo de texto con JavaScript, sin import ni export. Entregalo completo. Los renglones con @ van arriba de todo:

    // @mod casas-ciber
    // @nombre Casas cyberpunk
    // @version 1
    // @autor Demián
    // @necesita construir
    // @descripcion Paredes con neón, puertas que se deslizan y muebles futuristas.

    MOTOR.pieza('casas-ciber', ['construir']);

Todo se suma con window.CONSTRUIR. Medidas en metros. Colores '#rrggbb'. En las piezas, el color 'c' es "el que elige el jugador", y 'vidrio' es vidrio. Los id: minúsculas y números; cada pack tiene los suyos y no chocan con los de otros.

ACABADOS (lo que se pinta o se pisa): una hoja de 64 x 64 píxeles que cubre 1 metro y se repite. Conviene dibujarla en grises claros, porque se multiplica por el color elegido.
    CONSTRUIR.acabado({ id: 'neon', para: 'pared', nombre: 'Panel con neón', colores: ['#22d3ee', '#f472b6'],
      dibujar: (g, L) => { g.fillStyle = '#333'; g.fillRect(0, 0, L, L); g.fillStyle = '#fff'; g.fillRect(0, 30, L, 3); } });
  para: 'pared', 'piso', 'techo' o una lista: dónde aparece primero, porque cualquier acabado se puede usar en cualquier lado. En vez de dibujar(g, L) puede llevar imagen: 'data:image/png;base64,...'. luz: true hace que brille entero. Cómo responde a la luz (opcional): aspereza de 0 (espejo) a 1 (mate), metal de 0 a 1, relieve de 0 a 1 (lo oscuro queda hundido) y desgaste de 0 a 1.

PAREDES: CONSTRUIR.pared({ id, nombre, alto: 1, colores: ['#fff'], dibujar: B => { ... } }) para cercas y barandas.
  B(u0, u1, y0, y1, w0, w1, color, brilla) hace una caja. u: a lo largo de la pared, de 0 a 1. y: altura desde el piso. w: a lo ancho, con 0 en el medio (la pared entera va de -0.07 a 0.07).
  Sin dibujar y con cierra: true es una pared maciza que hace cuartos (alto: 3 llega al techo; grosor: 0.14).

PUERTAS Y VENTANAS: CONSTRUIR.puerta({...}) y CONSTRUIR.ventana({...})
    CONSTRUIR.puerta({ id: 'deslizante', nombre: 'Puerta deslizante', ancho: 1, hueco: [0.06, 0.94, 0, 2.2], colores: ['#334155'],
      dibujar: B => CONSTRUIR.marco(B, 0.06, 0.94, 0, 2.2, 0.05, false),
      hojas: [{ eje: 0.1, desliza: 0.8, dibujar: B => { B(0, 0.8, 0.01, 2.14, -0.03, 0.03, 'c'); B(0.1, 0.7, 1, 1.05, -0.04, 0.04, '#22d3ee', true); } }] });
  ancho: metros de pared (1 a 4, entero). hueco: [desde, hasta, abajo, arriba]. dibujar: lo quieto. hojas: lo que se abre solo al acercarse; adentro de una hoja, u empieza en 0 en su eje. Sin nada más gira como puerta; desliza: metros la corre; sube: metros la levanta; reves: true si va para el otro lado.
  En una ventana, poner el vidrio con color 'vidrio'.

TECHOS: CONSTRUIR.techo({ id, nombre, forma: (a, b, p) => ({ caras: [[[x, y, z], ...], ...], alto: (x, z) => y }) })
  a y b: el largo y el ancho; p: la pendiente (0.35 a 0.95). El 0 está en una esquina. caras: polígonos planos. alto: la altura en un punto, para poder caminarle por arriba. hastiales: true cierra con pared los triángulos de los costados.

MUEBLES:
    CONSTRUIR.mueble({ id: 'cartel', nombre: 'Cartel de neón', categoria: 'deco', en: 'w', colores: ['#f472b6'], luz: 0, colorLuz: '#f472b6',
      partes: [[0, 1.6, 0, 1.2, 0.4, 0.05, '#1f2937'], [0, 1.6, 0.03, 1, 0.08, 0.02, 'c', true]] });
  partes: cajas [x, y, z, ancho, alto, fondo, color, brilla], con y = 0 en el piso y el frente hacia +z. brilla: true, o 'pantalla' para una pantalla animada.
  Para otras formas: modelo: { puntos: [x, y, z, ...] de a triángulos, colores: [uno por triángulo] }. Con suelto: true, ya puesto no se dibuja: lo dibuja el mod con MOTOR.cosa.
  en: 'p' en el piso, 'w' colgado de la pared (la espalda en -z, y la altura va en las partes), 't' del cielorraso (que está a 2.8), 's' apoyado sobre otro mueble, 'a' chato, se camina por encima.
  sup: 0.75 deja apoyar cosas encima a esa altura. asiento: 0.45 deja sentarse. luz: altura de la lámpara (se prende sola de noche; colorLuz, fuerza, alcance). pasa: true no choca.
  pantalla: { x, y, z, ancho } (con prende: 'tele') la vuelve una pantalla de verdad: se le puede poner un video de YouTube desde la app Tele. Es el centro del vidrio, 16 a 9, mirando a +z; poné ahí una parte que brilla 'pantalla'.
  pelado: metros sin pasto alrededor.
  escondido: true no lo muestra en el catálogo (lo pone otro mod).
  categoria: 'living', 'comedor', 'cocina', 'dormitorio', 'baño', 'luces', 'deco', 'jardín', o una nueva.

COSAS QUE SE USAN: usos en un mueble, o CONSTRUIR.uso('heladera', uso) para uno que ya existe.
    usos: [{ texto: m => m.estado ? 'Apagar' : 'Prender', hacer: m => m.cambiar(m.estado ? 0 : 1) }]
  Aparece "E: Prender" al mirarlo de cerca. m trae: clave, mueble, estado (un entero de 0 a 99 que se guarda y ven todos), cambiar(n), x, y, z, giro, nivel, altoLuz (a qué altura alumbra, si es una lámpara), jugador. Las partes que brillan se ven prendidas si estado es 1.

NO CAMBIAR el id de una pieza cuando ya hay casas hechas con ella: es lo que se guarda.`;
cargar();
