
// ==================== el barco ====================
// Se compra en la Tienda y a la mañana está en el agua. Lo maneja uno, la red se tira y se sube a mano, y tiene su bodega, que no se vende sola.
// Está guardado como un mueble más (dónde quedó y para dónde mira); mientras alguien lo lleva, su lugar es el de acá y se guarda al soltar el timón.
// Medidas propias: el cero es la línea del agua en el medio, la proa va para +z y +x es el lado izquierdo
/*BARCO*/
const BA = 'progresion:barco',
  CUB = 0.6, // la cubierta, sobre el agua
  RED = { max: 50, kg: 420, cada: 9, hondo: 2 }, // cuántos y cuántos kilos entran, cada cuántos metros cae uno, y cuánta agua necesita
  BODEGA = { n: 250, kg: 2000 }, // cinco tiradas llenas. Pedido el 27/12/2026: que rinda más que lo automático, y cada pez de mar adentro al menos el triple. Cuenta en LEEME
  CORRE = 18, // metros por segundo; con la red en el agua, mucho menos
  TIRARLA = 3.4, // segundos en salir entera
  BARCOS = new Map(), // clave -> dónde está, para dónde va y qué hace
  CUCHA = [1.08, 2.92], // de dónde a dónde va la cucheta, en la proa
  // las baterías: una al lado de la otra contra la banda derecha. Una llena alcanza para unos dos kilómetros a fondo; las diez, para media vuelta al planeta
  BANCO = { x: -0.9, y: CUB + 0.04, z: -2.01, paso: 0.198 },
  METROS_B = 2048,
  RESERVA = 1500, // con menos que esto (un 15 % de una), va despacio para llegar
  TIMON = [0, 0.2], // dónde se para el que lo lleva
  tuya = B => B.piloto === casa;
const mallaBar = (n, e = 1) =>
  malla('barco-' + n, () => {
    const I = new Int16Array(Uint8Array.from(atob(BARCO.t[n]), c => c.charCodeAt(0)).buffer),
      puntos = [],
      uv = [];
    // e: el motor deja de dibujar lo que queda atrás según la escala, así que lo grande va achicado y se agranda al ponerlo
    for (let i = 0; i < I.length; i += 5) {
      puntos.push(I[i] / BARCO.u / e, I[i + 1] / BARCO.u / e, I[i + 2] / BARCO.u / e);
      uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
    }
    return MOTOR.modelo({ puntos, uv, imagen: BARCO.im });
  });
const barcoTonos = () => {
  const I = new Int16Array(Uint8Array.from(atob(BARCO.t.casco), c => c.charCodeAt(0)).buffer),
    c = Uint8Array.from(atob(BARCO.c.casco), c => c.charCodeAt(0)),
    puntos = [],
    colores = [];
  for (let i = 0; i < I.length; i += 5) puntos.push(I[i] / BARCO.u, I[i + 1] / BARCO.u, I[i + 2] / BARCO.u);
  for (let i = 0; i < c.length; i += 3) colores.push('#' + [0, 1, 2].map(e => c[i + e].toString(16).padStart(2, '0')).join(''));
  return { puntos, colores };
};
// el mueble es la boca de la bodega: es lo único que se usa como un mueble
mueble({ id: 'barco', nombre: 'Barco', suelto: true, pasa: true, modelo: barcoTonos(), caja: [-0.62, 0.62, 0.55, 0.8, -1.56, -0.42] });
window.PESCA.guarda(BA, {
  nombre: 'Bodega',
  kg: BODEGA.kg,
  n: BODEGA.n,
  suena: 'puerta',
  dura: [24, 12, 36, 12],
  llenaCubos: true,
  hueco: { l: [0.22, 0.36, 0.5].map(y => [-0.5, 0.5, y, 0.14, -1.42, -0.48, 4]), sale: 0 },
});

// ---------- sus medidas ----------
const medioAncho = z => {
    const S = BARCO.S;
    if (z <= S[0][0]) return S[0][1];
    for (let i = 1; i < S.length; i++)
      if (z <= S[i][0]) return S[i - 1][1] + ((S[i][1] - S[i - 1][1]) * (z - S[i - 1][0])) / (S[i][0] - S[i - 1][0]);
    return 0;
  },
  borda = z => 1.12 + Math.max(0, z - 0.4) * 0.12,
  // del mundo al barco, y al revés
  aBordo = (B, x, z) => T.aLaTabla(B, x, z),
  delBarco = (B, x, y, z) => {
    const [a, b, c] = qrot(B.q, x, y, z);
    return [B.x + a, B.y + b, B.z + c];
  },
  enCubierta = (lx, lz, m = 0) => lz > -3.42 - m && lz < 2.95 + m && Math.abs(lx) < medioAncho(lz) - 0.08 + m,
  // a qué altura del mundo está la cubierta en ese lugar. La tapa de la bodega está apenas más arriba
  alturaCub = (B, lx, lz) => B.y + CUB + (Math.abs(lx) < 0.62 && lz > -1.55 && lz < -0.35 ? 0.15 : Math.abs(lx) < 0.6 && lz > CUCHA[0] && lz < CUCHA[1] ? 0.3 : 0) - Math.sin(B.cab) * lz + Math.sin(B.vuelco) * lx,
  pieDe = j => j.P.y + (j.P.g || 0),
  // en qué barco está parado alguien, y dónde
  barcoDe = j => {
    const x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z;
    for (const B of BARCOS.values()) {
      if (Math.abs(B.x - x) > 5 || Math.abs(B.z - z) > 5) continue;
      const [lx, lz] = aBordo(B, x, z),
        y = pieDe(j) - B.y - CUB;
      if (enCubierta(lx, lz, 0.05) && y > -0.35 && y < 2.4) return [B, lx, lz];
    }
    return null;
  };
C.pisos.push((x, z, pie) => {
  let y = null;
  for (const B of BARCOS.values()) {
    if (Math.abs(B.x - x) > 5 || Math.abs(B.z - z) > 5) continue;
    const [lx, lz] = aBordo(B, x, z);
    if (enCubierta(lx, lz)) y = Math.max(y ?? -1e9, alturaCub(B, lx, lz));
  }
  return y;
});
// desde el agua: por la escalerita de atrás alcanza con nadar contra ella; por los costados, con Espacio
function bordeBarco(x, z, dx, dz, s, salta) {
  for (const B of BARCOS.values()) {
    if (Math.abs(B.x - x) > 6 || Math.abs(B.z - z) > 6 || Math.abs(B.v) > 1.5) continue;
    const [lx, lz] = aBordo(B, x, z),
      [ix, iz] = aBordo({ x: 0, z: 0, giro: B.giro }, dx, dz),
      en = (a, b) => {
        const [X, , Z] = T.alMundo(B, a, 0, b);
        return [X, Z];
      };
    if (lz < -3.3 && lz > -4.9 && Math.abs(lx - 0.78) < (salta ? 1.9 : 0.6) && iz > 0.3) {
      const [X, Z] = en(0.78, -2.95),
        [PX, PZ] = en(0.78, -3.75);
      return { x: X, z: Z, g: B.y + 1.14, px: PX, pz: PZ, mano: 1 };
    }
    if (!salta || lz < -3.2 || lz > 2.4) continue;
    const w = medioAncho(lz),
      l = Math.sign(lx);
    if (Math.abs(lx) < w - 0.3 || Math.abs(lx) > w + 1.3 || ix * l > 0.3) continue;
    const [X, Z] = en(l * (w - 0.45), lz),
      [PX, PZ] = en(l * (w + 0.34), lz);
    return { x: X, z: Z, g: B.y + borda(lz), px: PX, pz: PZ };
  }
  return null;
}
AGUA.sumar({
  // parado en la cubierta no hay agua, aunque esté abajo
  en(x, z, y) {
    for (const B of BARCOS.values()) {
      if (Math.abs(B.x - x) > 5 || Math.abs(B.z - z) > 5) continue;
      const [lx, lz] = aBordo(B, x, z);
      if (!enCubierta(lx, lz)) continue;
      const g = alturaCub(B, lx, lz);
      if (y > g - 0.45) return { g, seco: true };
    }
    return null;
  },
  borde: bordeBarco,
});
{
  // desde la cubierta la cámara puede quedar arriba del mar, pero no adentro
  const antes = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const y = antes(x, z);
    if (!ESTOY) return y;
    return Math.max(y, (AGUA.altura(x + casa.WR.x, z + casa.WR.z) ?? AGUA.nivel) + 0.35);
  };
}

// ---------- por dónde puede ir ----------
// cuánto está encallado o metido en algo: 0 es agua libre
const CONTORNO = [-3.5, -2.2, -0.7, 0.8, 2.2, 3.2].flatMap(z => [
  [medioAncho(z), z],
  [-medioAncho(z), z],
]);
CONTORNO.push([0, -3.9], [0, 3.95]);
function traba(x, z, giro, clave) {
  let n = 0;
  const s = Math.sin(giro),
    c = Math.cos(giro);
  for (const [lx, lz] of CONTORNO) {
    const X = x + lx * c + lz * s,
      Z = z - lx * s + lz * c;
    n += Math.max(0, AGUA.piso(X, Z) - (AGUA.nivel - 0.65));
    // los muelles y lo que haya construido arriba del agua
    if (C.suelo(X, Z, 0.25) > AGUA.nivel + 0.45) n += 1;
    for (const o of BARCOS.values()) {
      if (o.clave === clave || Math.abs(o.x - X) > 5 || Math.abs(o.z - Z) > 5) continue;
      const [a, b] = aBordo(o, X, Z);
      if (enCubierta(a, b, 0.25)) n += 1;
    }
  }
  return n;
}
// dónde amanece uno nuevo: contra un muelle si hay, y si no en el agua más cercana
function dondeAmarrar(b, otros) {
  const libre = (x, z, g) => traba(x, z, g) === 0 && !otros.some(o => Math.hypot(o[0] - x, o[1] - z) < 8),
    muelle = [],
    pisos = new Set();
  for (const [k] of C.obras ? C.obras() : JSON.parse(C.exportar())) {
    const q = k.split('|');
    if (q[0] !== 's' || +q[1]) continue;
    pisos.add(q[2] + '|' + q[3]);
    const x = +q[2] + 0.5,
      z = +q[3] + 0.5;
    if (Math.hypot(x - b.x, z - b.z) < 160 && AGUA.costa(x, z) > 0) muelle.push([x, z]);
  }
  muelle.sort((p, q) => Math.hypot(p[0] - b.x, p[1] - b.z) - Math.hypot(q[0] - b.x, q[1] - b.z));
  for (const [x, z] of muelle)
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (pisos.has(Math.floor(x + dx) + '|' + Math.floor(z + dz))) continue;
      const X = x + dx * 2.05,
        Z = z + dz * 2.05,
        // al costado, y con la proa para el lado del mar
        g = [0, Math.PI].map(e => (dx ? 0 : Math.PI / 2) + e).sort((a, c) => AGUA.costa(X + Math.sin(c) * 9, Z + Math.cos(c) * 9) - AGUA.costa(X + Math.sin(a) * 9, Z + Math.cos(a) * 9))[0];
      if (libre(X, Z, g)) return [X, Z, g];
    }
  for (let r = 6; r < 220; r += 3)
    for (let i = 0; i < 28; i++) {
      const x = b.x + Math.cos((i / 28) * 6.283) * r,
        z = b.z + Math.sin((i / 28) * 6.283) * r;
      if (AGUA.costa(x, z) < 3) continue;
      const [a, c] = AGUA.haciaElMar(x, z),
        g = Math.atan2(a, c);
      if (libre(x, z, g)) return [x + a * 2, z + c * 2, g];
    }
  return null;
}
const dato = (x, z, giro) => [BA, 0, num(x), AGUA.nivel, num(z), 0, 0, Math.round((((giro * 1800) / Math.PI) % 3600) + 3600) % 3600, 0];
// en el modo libre se trae desde la Tienda. Devuelve dónde quedó, o null
window.BARCO_TRAER = yo => {
  const q = dondeAmarrar(yo, C.muebles().filter(m => m.mueble === BA).map(m => [m.x, m.z]));
  if (q) C.cambiar([[claveNueva(), dato(...q)]]);
  return q;
};
// los que se compraron: los pone en el agua, y devuelve los que no tuvieron dónde
function amarrarBarcos() {
  const n = CUENTA.pide.filter(id => id === BA).length,
    b = elBaul(C.muebles()) || camaBase(),
    van = [];
  CUENTA.pide = CUENTA.pide.filter(id => id !== BA);
  for (let i = 0; i < n && b; i++) {
    const q = dondeAmarrar(b, van);
    if (!q) break;
    van.push(q);
    C.cambiar([[claveNueva(), dato(...q)]]);
  }
  return Array(n - van.length).fill(BA);
}

// ---------- llevarlo ----------
let ESTOY = null, // { B, x, z }: en cuál está uno, y dónde
  MANDO = { f: 0, s: 0 },
  pisaba = 0, // a qué altura estaba el piso de uno al empezar el paso
  verT = 0;
const guardarBarco = B => !visita() && C.cambiar([[B.clave, dato(B.x, B.z, B.giro)]]),
  dir = B => [Math.sin(B.giro), Math.cos(B.giro)],
  // de dónde sale la red
  popa = B => delBarco(B, 0, CUB + 1.75, -3.2);
function verBarcos() {
  const hay = new Set();
  for (const m of C.muebles()) {
    if (m.mueble !== BA) continue;
    hay.add(m.clave);
    // uno nuevo (o de antes de que gastaran) viene con dos cargadas
    if (conCarga() && !visita() && !CUENTA.bb[m.clave]) {
      CUENTA.bb[m.clave] = [0, 1].map(i => [claveNueva(), 1e4, i, 0]);
      contarCuenta();
    }
    if (!BARCOS.has(m.clave)) {
      const e = (m.estado * Math.PI) / 1800;
      const B = { clave: m.clave, x: m.x, z: m.z, y: AGUA.nivel, giro: e, cab: 0, vuelco: 0, q: [0, 0, 0, 1], v: 0, gira: 0, timon: 0, piloto: null, red: 0, sale: 0, rx: 0, rz: 0, metros: 0, agua: 0, N: null, saltea: 0, t: Math.random() * 9 };
      [B.rx, B.rz] = [m.x - Math.sin(e) * 12, m.z - Math.cos(e) * 12];
      BARCOS.set(m.clave, B);
    }
  }
  for (const [k, B] of BARCOS)
    if (!hay.has(k)) {
      if (tuya(B)) soltarTimon();
      sacarDibujo(B);
      BARCOS.delete(k);
    }
}
// alguien lo dejó guardado en otro lado (el que creó la partida, cuando otro soltó el timón)
const ponerEn = (B, x, z, giro) => Object.assign(B, { x, z, giro, N: null });
// la carga que le queda, en diezmilésimos de batería. Sin el mod Electrical, o jugando libre, no gasta
const conCarga = () => progresion() && !!window.ELECTRICAL,
  bateriasDe = B => CUENTA.bb[B.clave] || [],
  cargaB = B => (conCarga() ? Math.max(0, bateriasDe(B).reduce((s, q) => s + q[1], 0) - (B.gasto || 0)) : 1e9);
// a fondo gasta mucho más por metro que despacio, y arrastrar la red también cuesta
function gastarB(B, dt) {
  if (!conCarga()) return;
  const v = Math.abs(B.v),
    empuja = Math.abs(MANDO.f) > 0.05;
  if (empuja) B.gasto = (B.gasto || 0) + ((v * dt * 1e4) / METROS_B) * (0.12 + 0.88 * (v / CORRE) ** 2) * (B.red ? 1.5 : 1);
  B.gastoT = (B.gastoT || 0) + dt;
  if (B.gastoT > 3 || B.gasto > 400) avisarGasto(B);
}
function avisarGasto(B) {
  const n = Math.floor(B.gasto || 0);
  B.gastoT = 0;
  if (n < 1) return;
  B.gasto -= n;
  pedir('gastaBarco', B.clave, n);
}
function navegar(B, dt) {
  gastarB(B, dt);
  const q = cargaB(B),
    tope = q <= 0 ? 0 : q < RESERVA ? 4 / CORRE : 1;
  const conRed = B.red ? 0.26 + 0.05 * (1 - B.metros / (RED.cada * RED.max)) : 1,
    quiere = MANDO.f > 0 ? MANDO.f * CORRE * Math.min(conRed, tope) : tope && MANDO.f * 3.2 * (B.red ? 0.3 : 1);
  B.v += (quiere - B.v) * (1 - Math.exp(-dt * (Math.abs(quiere) > Math.abs(B.v) ? 0.55 : 0.8)));
  B.timon += (MANDO.s - B.timon) * (1 - Math.exp(-dt * 5));
  // dobla con el agua que le pasa al motor: quieto, apenas
  const g = -B.timon * (0.1 + 0.75 * Math.min(1, Math.abs(B.v) / 5)) * (B.v < -0.2 ? -1 : 1) * (B.red ? 0.55 : 1) * (1 - 0.35 * Math.min(1, Math.abs(B.v) / CORRE));
  B.gira += (g - B.gira) * (1 - Math.exp(-dt * 3));
  const giro = B.giro + B.gira * dt,
    x = B.x + Math.sin(giro) * B.v * dt,
    z = B.z + Math.cos(giro) * B.v * dt,
    antes = traba(B.x, B.z, B.giro, B.clave),
    ahora_ = traba(x, z, giro, B.clave);
  if (ahora_ > 0 && ahora_ >= antes) {
    // encalló, o tocó un muelle
    if (Math.abs(B.v) > 1.2) {
      const [a, , c] = delBarco(B, 0, 0, B.v > 0 ? 3.4 : -3.4);
      suena('madera', Math.min(1, 0.3 + Math.abs(B.v) / 12));
      AGUA.chapuzon(a, c, Math.min(0.4, 0.1 + Math.abs(B.v) / 40));
    }
    B.v = -B.v * 0.12;
    B.gira = 0;
    return;
  }
  const paso = Math.hypot(x - B.x, z - B.z);
  [B.x, B.z, B.giro] = [x, z, giro];
  if (B.red && B.sale > 0.9) {
    const h = hondura(B.rx, B.rz);
    if (h >= RED.hondo) {
      B.agua = (B.agua * B.metros + h * paso) / Math.max(0.01, B.metros + paso);
      B.metros += paso;
    }
  }
}
// cuántos hay adentro de la red, más o menos
const enRed = B => Math.min(RED.max, Math.floor(B.metros / RED.cada));
MOTOR.cuando(
  'paso',
  dt => {
    if ((verT -= dt) <= 0) {
      verT = 0.4;
      verBarcos();
    }
    if (!BARCOS.size) return void (ESTOY = null);
    pisaba = casa.P.g || 0;
    const en = barcoDe(casa);
    ESTOY = en && !AGUA.nada(casa) && !AGUA.trepa(casa) && !(window.ICARO && ICARO.volando) ? { B: en[0], x: en[1], z: en[2] } : null;
    for (const B of BARCOS.values()) {
      const g0 = B.giro;
      if (tuya(B)) navegar(B, dt);
      else if (B.N) {
        // lo lleva otro: hacia donde dice que está, contando lo que avanzó desde que lo dijo
        const e = Math.min(0.5, (performance.now() - B.N.t) / 1000),
          a = B.N.giro + B.N.gira * e,
          x = B.N.x + Math.sin(a) * B.N.v * e,
          z = B.N.z + Math.cos(a) * B.N.v * e,
          k = Math.hypot(x - B.x, z - B.z) > 40 ? 1 : 1 - Math.exp(-dt * 7);
        B.x += (x - B.x) * k;
        B.z += (z - B.z) * k;
        B.giro += wrap(a - B.giro) * k;
        B.v = B.N.v;
        B.gira = B.N.gira;
        B.timon += (B.N.timon - B.timon) * k;
        if (!B.piloto && e >= 0.5 && Math.abs(B.v) < 0.1) B.N = null;
      } else {
        // sin nadie al timón se va frenando
        B.timon *= 1 - Math.min(1, dt * 2);
        if (Math.abs(B.v) > 0.02) {
          const x = B.x + Math.sin(B.giro) * B.v * dt,
            z = B.z + Math.cos(B.giro) * B.v * dt;
          if (traba(x, z, B.giro, B.clave) > traba(B.x, B.z, B.giro, B.clave)) B.v = 0;
          else [B.x, B.z] = [x, z];
          B.v *= Math.exp(-dt * 1.1);
        } else B.v = B.gira = 0;
      }
      flotar(B, dt);
      C.mover(B.clave, B.x, B.y, B.z, B.giro);
      if (ESTOY && ESTOY.B === B) {
        // uno va con él
        const [x, , z] = T.alMundo(B, ESTOY.x, 0, ESTOY.z);
        casa.P.x = x - casa.WR.x;
        casa.P.z = z - casa.WR.z;
        const g = wrap(B.giro - g0);
        casa.P.yaw -= g;
        casa.AC.by = wrap(casa.AC.by - g);
        casa.AC.rd = wrap(casa.AC.rd - g);
      }
      arrastrar(B, dt);
    }
  },
  18,
);
// sube, baja y se inclina con las olas
function flotar(B, dt) {
  const a = (lx, lz) => {
      const [x, , z] = T.alMundo(B, lx, 0, lz);
      return AGUA.altura(x, z) ?? AGUA.nivel;
    },
    [p, q, i, d] = [a(0, 3), a(0, -3), a(1.2, 0), a(-1.2, 0)],
    k = 1 - Math.exp(-dt * 3.5),
    v = Math.min(1, Math.max(0, B.v) / CORRE);
  B.t += dt;
  B.y += ((p + q + i + d) / 4 + 0.1 * v - B.y) * k;
  // acelerando levanta la proa, y se acuesta para adentro al doblar
  B.cab += (clamp(-Math.atan((p - q) / 6) - 0.075 * v * (1.35 - v) - 0.006 * Math.sin(B.t * 1.1), -0.16, 0.16) - B.cab) * k;
  B.vuelco += (clamp(Math.atan((i - d) / 2.4) * 0.6 - B.gira * v * 0.22 + 0.012 * Math.sin(B.t * 0.83), -0.16, 0.16) - B.vuelco) * k;
  B.q = qmul(qmul([0, Math.sin(B.giro / 2), 0, Math.cos(B.giro / 2)], [Math.sin(B.cab / 2), 0, 0, Math.cos(B.cab / 2)]), [0, 0, Math.sin(B.vuelco / 2), Math.cos(B.vuelco / 2)]);
}
// la red va atrás, tirada de las sogas
function arrastrar(B, dt) {
  B.sale = clamp(B.sale + (B.red ? dt / TIRARLA : -dt / (B.tarda || TIRARLA)), 0, 1);
  const [x, , z] = popa(B),
    d = Math.hypot(B.rx - x, B.rz - z) || 1;
  if (!B.sale) return void ([B.rx, B.rz] = [x - Math.sin(B.giro) * 12, z - Math.cos(B.giro) * 12]);
  [B.rx, B.rz] = [x + ((B.rx - x) / d) * 12, z + ((B.rz - z) / d) * 12];
  // que no se meta abajo del barco
  const a = Math.atan2(B.rx - x, B.rz - z),
    m = wrap(a - B.giro - Math.PI);
  if (Math.abs(m) > 0.9) {
    const b = B.giro + Math.PI + Math.sign(m) * 0.9;
    [B.rx, B.rz] = [x + Math.sin(b) * 12, z + Math.cos(b) * 12];
  }
}
// al dar la vuelta al planeta uno pasa de una punta a la otra del mapa: el barco también
let anteVuelta = null;
MOTOR.cuando('paso', () => (anteVuelta = ESTOY && [casa.P.x + casa.WR.x, casa.P.z + casa.WR.z, casa.P.yaw]), 18.9);
MOTOR.cuando(
  'paso',
  () => {
    if (!anteVuelta || !ESTOY) return;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z;
    if (Math.hypot(x - anteVuelta[0], z - anteVuelta[1]) < 500) return;
    const B = ESTOY.B;
    B.giro -= casa.P.yaw - anteVuelta[2];
    const [a, , c] = T.alMundo({ x: 0, y: 0, z: 0, giro: B.giro }, ESTOY.x, 0, ESTOY.z);
    [B.x, B.z, B.N] = [x - a, z - c, null];
    C.mover(B.clave, B.x, B.y, B.z, B.giro);
  },
  19.1,
);

// ---------- chocar con lo que tiene ----------
const MACIZO = [
  // la timonera: el frente con el tablero, y los dos costados
  [-0.84, 0.84, 0.58, 1.02],
  [0.72, 0.85, -0.02, 0.95],
  [-0.85, -0.72, -0.02, 0.95],
  // el cajón de las baterías
  [-1.3, -0.66, -2.14, -0.08],
  // la capota de la cucheta
  [-0.7, 0.7, 2.15, 2.95],
];
MOTOR.cuando(
  'paso',
  () => {
    if (!BARCOS.size || AGUA.trepa(casa) || (casa.paso && !AGUA.nada(casa))) return;
    for (const B of BARCOS.values()) {
      const x = casa.P.x + casa.WR.x,
        z = casa.P.z + casa.WR.z;
      if (Math.abs(B.x - x) > 6 || Math.abs(B.z - z) > 6) continue;
      let [lx, lz] = aBordo(B, x, z);
      const lx0 = lx,
        lz0 = lz,
        // al caminar, el motor va llevando P.g a cero y después Construir la corrige: vale la de antes de moverse
        y = casa.P.y + pisaba - B.y;
      if (ESTOY?.B === B) {
        const r = 0.2;
        for (const [a, b, c, d] of MACIZO) {
          if (lx < a - r || lx > b + r || lz < c - r || lz > d + r || y > CUB + 1) continue;
          const q = [lx - a + r, b + r - lx, lz - c + r, d + r - lz],
            m = Math.min(...q);
          if (m === q[0]) lx = a - r;
          else if (m === q[1]) lx = b + r;
          else if (m === q[2]) lz = c - r;
          else lz = d + r;
        }
        // la borda: no se pasa caminando. Saltando sí, y desde un muelle se baja derecho
        if (y < borda(lz) - 0.12) {
          lz = clamp(lz, -3.16, 2.7);
          const w = medioAncho(lz) - 0.3;
          lx = clamp(lx, -w, w);
        }
      } else if (y < CUB - 0.35) {
        // desde el agua no se lo atraviesa, nadando o haciendo pie: por abajo sí
        const w = medioAncho(lz) + 0.15;
        if (y > -2 && lz > -3.75 && lz < 3.9 && Math.abs(lx) < w) lz < -3.2 ? (lz = -3.75) : (lx = Math.sign(lx || 1) * w);
      }
      if (lx === lx0 && lz === lz0) continue;
      const [X, , Z] = T.alMundo(B, lx, 0, lz);
      casa.P.x = X - casa.WR.x;
      casa.P.z = Z - casa.WR.z;
    }
  },
  24,
);

// ---------- el timón ----------
function agarrarTimon(B) {
  if (B.piloto || casa.paso) return;
  B.piloto = casa;
  B.N = null;
  MANDO = { f: 0, s: 0 };
  casa.paso = timonear;
  casa.AC.cro = false;
  casa.AC.emo = null;
  casa.P.yaw = Math.PI - B.giro;
  casa.P.pitch = -0.08;
  suena('madera', 0.4);
  C.fijo = MOBILE ? { texto: 'Soltar', nombre: 'Timón', hacer: soltarTimon } : { texto: '', hacer() {} };
  enviar(['progresion-timon', B.clave, 1, ...lugarB(B)]);
}
const lugarB = B => [num(B.x), num(B.z), +B.giro.toFixed(3)];
function soltarTimon() {
  C.fijo = null;
  if (casa.paso === timonear) casa.paso = undefined;
  for (const B of BARCOS.values()) {
    if (!tuya(B)) continue;
    B.piloto = null;
    avisarGasto(B);
    enviar(['progresion-timon', B.clave, 0, ...lugarB(B), num(B.v)]);
    B.guarda = 1;
  }
}
function timonear(j, dt) {
  const B = [...BARCOS.values()].find(tuya),
    o = mandos(0, dt);
  if (!B) return void soltarTimon();
  MANDO = { f: clamp(o.f, -1, 1), s: clamp(o.s, -1, 1) };
  const [x, , z] = T.alMundo(B, TIMON[0], 0, TIMON[1]);
  P.x = x - WR.x;
  P.z = z - WR.z;
  P.y = P.vx = P.vy = P.vz = 0;
  if (ESTOY) [ESTOY.x, ESTOY.z] = TIMON;
  AC.ts = 0;
  AC.by = wrap(Math.PI - B.giro);
  animar(dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * (1 - Math.exp(-dt * 9));
  if (P.jq) soltarTimon();
  P.jq = false;
}
MOTOR.tecla('KeyE', e => (casa.paso === timonear ? ((e && e.repeat) || soltarTimon(), 'alto') : undefined), 0);
for (const k of ['KeyR', 'KeyC']) MOTOR.tecla(k, () => (casa.paso === timonear || casa.paso === tirando ? 'alto' : undefined), 0);
let atras = 0;
MOTOR.vista(c => {
  if (c.j !== casa) return;
  // manejando se lo ve entero
  atras += ((casa.paso === timonear && !casa.CAM.fp ? 1 : 0) - atras) * 0.07;
  if (atras < 0.01) return;
  c.lejos += 8.5 * atras;
  c.mover = (c.mover || [0, 0, 0]).map((v, i) => (i === 1 ? v + 2.1 * atras : v));
});

// ---------- la red ----------
const TIRA = { on: null }; // el que está tirando o subiendo la red en este aparato
function tirando(j, dt) {
  mandos(0, dt);
  const q = TIRA.on;
  if (!q || !BARCOS.has(q.B.clave)) return void ((TIRA.on = null), (j.paso = undefined));
  q.t += dt;
  P.jq = false;
  P.vx = P.vz = 0;
  AC.ts = 0;
  // de cara a la popa
  AC.by += wrap(-q.B.giro - AC.by) * (1 - Math.exp(-dt * 9));
  animar(dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * (1 - Math.exp(-dt * 9));
  if (q.t < q.dura) return;
  TIRA.on = null;
  j.paso = undefined;
  if (q.sube) vaciarRed(q.B);
}
const cualRed = B => [B.clave, B.red, Math.round(B.metros), num(B.agua), B.tarda];
function usarRed(B) {
  if (casa.paso) return;
  const sube = !!B.red,
    n = enRed(B);
  B.red = sube ? 0 : 1;
  // llena pesa: cuesta más subirla
  B.tarda = sube ? num(4 + n * 0.14) : TIRARLA;
  if (sube) elegirPesca(B);
  if (!sube) B.metros = B.agua = 0;
  TIRA.on = { B, sube, t: 0, dura: sube ? B.tarda + 0.3 : TIRARLA * 0.75 };
  casa.AC.cro = false;
  casa.paso = tirando;
  enviar(['progresion-red', ...cualRed(B)]);
  sonarRed(B);
}
function sonarRed(B) {
  const p = popa(B);
  if (B.red) {
    suena('tela', 0.8);
    setTimeout(() => AGUA.chapuzon(p[0] - Math.sin(B.giro) * 5, p[2] - Math.cos(B.giro) * 5, 0.42), 1300);
  } else for (let i = 0; i < B.tarda / 0.42; i++) suena(i % 2 ? 'tela' : 'madera', 0.35, i * 0.42);
}
// qué salió: se decide al empezar a subirla, así lo que viene enredado es lo mismo que después cae en la bodega
function elegirPesca(B) {
  B.pesca = [];
  let kg = 0;
  for (let i = enRed(B); i > 0; i--) {
    const q = loQueCae(B.agua, true);
    if (!q || kg + q[1] > RED.kg) continue;
    kg += q[1];
    B.pesca.push(q);
  }
}
// lo que salió va a la bodega. Lo que no entra vuelve al agua
function vaciarRed(B) {
  const l = B.pesca || [],
    hay = window.PESCA.adentro(B.clave);
  let pesa = pesoD(hay);
  B.pesca = null;
  B.metros = B.agua = 0;
  enviar(['progresion-red', ...cualRed(B)]);
  const entran = l.filter(q => hay.length < BODEGA.n && pesa + q[1] <= BODEGA.kg && ((pesa += q[1]), hay.push(q)));
  if (entran.length) window.PESCA.poner(B.clave, hay);
  enviar(['progresion-saca', B.clave, entran.slice(0, 12)]);
  caenEnBodega(B, entran.slice(0, 12));
  const p = popa(B);
  AGUA.chapuzon(p[0] - Math.sin(B.giro) * 1.6, p[2] - Math.cos(B.giro) * 1.6, l.length > entran.length ? 0.4 : 0.2);
}
function caenEnBodega(B, l) {
  if (!l.length) return;
  MOTOR.mensajes['pesca-tapa']?.recibir(['pesca-tapa', B.clave, 1.5 + l.length * 0.13, -1]);
  l.forEach((p, i) => {
    const t = T.trozo(p[0], -0.5, 0.5);
    if (!t) return;
    const [x, y, z] = delBarco(B, (Math.random() - 0.5) * 0.9, 1.7, -2.8),
      a = delBarco(B, (Math.random() - 0.5) * 0.6, 0.35, -1 + (Math.random() - 0.5) * 0.5);
    T.volarA(MOTOR.cosa({ malla: t.malla, sombra: false, escala: Math.min(T.largoPez(p[0], p[1]), 0.9), x, y, z, giro: Math.random() * 6 }), a, 0.8 + i * 0.3);
  });
}

// ---------- lo que se puede hacer a bordo ----------
// a qué distancia toca la mirada una caja del barco
function rayoBarco(B, r, c) {
  const s = Math.sin(B.giro),
    k = Math.cos(B.giro),
    [ox, oz] = aBordo(B, r.o[0], r.o[2]),
    o = [ox, r.o[1] - B.y, oz],
    d = [r.F[0] * k - r.F[2] * s, r.F[1], r.F[0] * s + r.F[2] * k];
  let a = r.desde,
    b = 1e9;
  for (let i = 0; i < 3; i++) {
    const p = (c[i * 2] - o[i]) / (d[i] || 1e-9),
      q = (c[i * 2 + 1] - o[i]) / (d[i] || 1e-9);
    a = Math.max(a, Math.min(p, q));
    b = Math.min(b, Math.max(p, q));
  }
  return a <= b ? a : null;
}
// haciendo pie al lado, se sube con la E. Nadando, por la escalerita o con Espacio: ver borde
C.blancos.push(r => {
  if (ESTOY || casa.paso || !BARCOS.size || r.y > AGUA.nivel + 0.2) return null;
  const h = Math.hypot(r.F[0], r.F[2]) || 1,
    b = bordeBarco(r.x, r.z, r.F[0] / h, r.F[2] / h, AGUA.nivel, true);
  return b && { t: r.desde + 0.8, texto: 'Subir', nombre: 'Barco', hacer: () => AGUA.trepar(casa, b) };
});
C.blancos.push(r => {
  if (!ESTOY || casa.paso) return null;
  const { B, x, z } = ESTOY;
  if (!B.piloto && Math.hypot(x - TIMON[0], z - TIMON[1]) < 1.15 && z < 0.6) {
    const t = rayoBarco(B, r, [-0.75, 0.75, 1.2, 2, 0.3, 0.98]);
    if (t !== null) return { t, texto: 'Manejar', nombre: 'Barco', hacer: () => agarrarTimon(B) };
  }
  if (conCarga() && CUENTA.bb[B.clave]) {
    const t = rayoBarco(B, r, [-1.16, -0.64, 0.6, 1.04, -2.14, -0.08]);
    if (t !== null && t - r.desde < 2.3) {
      const l = bateriasDe(B),
        [, lz] = aBordo(B, r.o[0] + r.F[0] * (t + 0.12), r.o[2] + r.F[2] * (t + 0.12)),
        i = clamp(Math.round((lz - BANCO.z) / BANCO.paso), 0, LUGAR_B - 1),
        en = l.find(q => q[2] === i),
        lleva = manos().findIndex(q => q && q[0] === 'bateria');
      if (lleva >= 0) {
        const donde = en ? libreB(l) : i;
        return { t, texto: donde < 0 ? 'No entran más' : 'Poner', nombre: donde < 0 ? '' : 'Batería', margen: 0.4, hacer: () => (donde < 0 ? suena('sordo', 0.5) : ponerBate(B, lleva, donde)) };
      }
      if (en) {
        const libre = T.manoLibre();
        return { t, texto: libre ? 'Agarrar' : 'Batería', nombre: (libre ? 'Batería ' : '') + 'al ' + Math.round(en[1] / 100) + ' %', margen: 0.4, hacer: () => (libre ? sacarBate(B, en) : suena('sordo', 0.4)) };
      }
      if (!l.length) return { t, texto: 'Sin baterías', nombre: '', margen: 0.4, hacer: () => suena('sordo', 0.4) };
    }
  }
  if (z > 0.7 && progresion()) {
    const t = rayoBarco(B, r, [-0.62, 0.62, 0.6, 1.05, CUCHA[0], CUCHA[1]]),
      m = t !== null && C.muebles().find(m => m.clave === B.clave);
    if (m) return { t, texto: queDormir(), nombre: 'Cucheta', margen: 0.5, hacer: () => acostarse(m) };
  }
  if (z < -1.5) {
    const t = rayoBarco(B, r, [-1.05, 1.05, 0.6, 2.5, -3.6, -2.35]);
    if (t !== null) {
      const texto = B.sale > 0 && B.sale < 1 ? '' : B.red ? 'Subir' : Math.abs(B.v) > 6 ? 'Va muy rápido' : hondura(B.x, B.z) < RED.hondo ? 'Acá está muy playo' : 'Tirar';
      if (texto) return { t, texto, nombre: /^(Subir|Tirar)$/.test(texto) ? 'Red' : '', margen: 0.6, hacer: () => (/^(Subir|Tirar)$/.test(texto) ? usarRed(B) : suena('sordo', 0.5)) };
    }
  }
  // al muelle, que queda más alto
  if (Math.abs(B.v) > 1) return null;
  const h = Math.hypot(r.F[0], r.F[2]) || 1,
    [dx, dz] = [r.F[0] / h, r.F[2] / h],
    y = pieDe(casa);
  for (let s = 0.2; s < 2.1; s += 0.1) {
    const g = C.suelo(r.x + dx * s, r.z + dz * s, y + 1.1);
    if (g < y + 0.45 || g > y + 1.6) continue;
    const en = e => [r.x + dx * (s + e), r.z + dz * (s + e)],
      [X, Z] = en(0.5),
      [PX, PZ] = en(-0.3);
    return { t: r.desde + 1.2, texto: 'Bajar', nombre: '', margen: -0.2, hacer: () => AGUA.trepar(casa, { x: X, z: Z, g: C.suelo(X, Z, g + 0.2), px: PX, pz: PZ }) };
  }
  return null;
});

// ---------- sus baterías ----------
function sonarBate(B) {
  suena('madera', 0.35);
  C.suena?.('interruptor', 0.8, 0.12);
}
function ponerBate(B, mano, lugar) {
  const m = [...manos()],
    [, k, pinta] = m[mano];
  m[mano] = 0;
  T.cambiarManos(casa, m);
  pedir('alBarco', B.clave, k, lugar, pinta || 0);
  sonarBate(B);
}
function sacarBate(B, q) {
  const [a = 0, d = 0] = manos(),
    algo = q[3] ? ['bateria', q[0], q[3]] : ['bateria', q[0]];
  pedir('delBarco', B.clave, q[0]);
  T.cambiarManos(casa, a ? [a, algo] : [algo, d]);
  sonarBate(B);
}
// el reloj del tablero: una rayita por batería llena. La última titila en rojo cuando queda la reserva
const mallaReloj = (n, rojo) =>
  malla('reloj' + n + (rojo ? 'r' : ''), () => {
    const puntos = [];
    for (let i = 0; i < n; i++) {
      // de izquierda a derecha para el que maneja, que mira a proa
      const x = 0.135 - i * 0.03,
        e = 0.0105,
        y = 0.034;
      puntos.push(x + e, -y, 0, x - e, y, 0, x - e, -y, 0, x + e, -y, 0, x + e, y, 0, x - e, y, 0);
    }
    return MOTOR.modelo({ puntos, color: rojo ? [255, 50, 30] : [90, 230, 130], brilla: 1 });
  });
function dibujarBates(B, lejos, pone) {
  const l = conCarga() && lejos < 60 ? bateriasDe(B) : [];
  B.bates ||= [];
  while (B.bates.length > l.length) B.bates.pop().quitar();
  l.forEach((q, i) => {
    const m = mallaBate(RAYA_B(q[1] / 1e4)),
      c = (B.bates[i] ||= MOTOR.cosa({ malla: m, sombra: false }));
    c.malla = m;
    pone(c, BANCO.x, BANCO.y, BANCO.z + q[2] * BANCO.paso);
  });
  const c = conCarga() && lejos < 60 ? cargaB(B) : 0,
    baja = c < RESERVA,
    n = c > 0 ? clamp(Math.ceil(c / 1e4 - 0.02), 1, LUGAR_B) : 0;
  if (!n) return void (B.reloj && (B.reloj.visible = false));
  B.reloj ||= MOTOR.cosa({ malla: mallaReloj(n, baja), sombra: false });
  B.reloj.malla = mallaReloj(n, baja);
  B.reloj.visible = !baja || performance.now() % 900 < 560;
  pone(B.reloj, -0.42, CUB + 1.07, 0.718);
}

// ---------- dormir a bordo ----------
// la cabeza para la proa: el lugar es el de la cadera. lado: -1 o 1 si son dos
const enCucheta = (B, lado) => T.alMundo(B, lado * 0.27, 0, CUCHA[0] + 0.8),
  // al levantarse vuelve a donde estaba parado, con el barco donde esté
  desdeElBarco = B => {
    const x = ESTOY?.x ?? 0,
      z = ESTOY?.z ?? 0,
      g = casa.P.yaw + B.giro;
    return () => {
      const [X, , Z] = T.alMundo(B, x, 0, z);
      return [X, Z, g - B.giro];
    };
  };
// al abrir la partida, uno está parado al lado del timón
function pararEnBarco(m) {
  verBarcos();
  const [x, , z] = T.alMundo(m, 0, 0, -0.15);
  casa.P.x = x - casa.WR.x;
  casa.P.z = z - casa.WR.z;
  casa.P.y = casa.P.vx = casa.P.vy = casa.P.vz = 0;
  C.apoyar(BARCOS.get(m.clave).y + CUB);
  casa.P.yaw = Math.PI - m.giro;
  casa.P.pitch = -0.12;
  casa.AC.fin = true;
  casa.AC.rd = casa.P.yaw;
}
// antes de guardar el día: cada uno queda anotado donde está
function anclarBarcos() {
  for (const B of BARCOS.values()) {
    avisarGasto(B);
    B.v = B.gira = B.guarda = 0;
    guardarBarco(B);
  }
}

// ---------- cómo se paran ----------
const EN_TIMON = new WeakMap(),
  POSE_T = { pecho: [4, 0, 0], brazoI: [-52, 0, 10], antebrazoI: [-74, 0, -6], brazoD: [-52, 0, -10], antebrazoD: [-74, 0, 6] },
  JALAN = new WeakMap(); // jugador -> hasta cuándo está tirando de la red
MOTOR.cuando('pose', (j, T_) => {
  const B = [...BARCOS.values()].find(b => b.piloto === j),
    k = clamp((EN_TIMON.get(j) || 0) + (B ? 0.08 : -0.08), 0, 1);
  EN_TIMON.set(j, k);
  if (k) {
    const t = (B?.timon || 0) * 14;
    MOTOR.posar(T_, { ...POSE_T, brazoI: [-52 - t, 0, 10], brazoD: [-52 + t, 0, -10] }, k);
  }
  const hasta = JALAN.get(j) || 0,
    e = j === casa ? !!TIRA.on : performance.now() < hasta;
  if (!e) return;
  // mano sobre mano
  const s = Math.sin(performance.now() / 135);
  MOTOR.posar(T_, { cadera: [6, 0, 0], pecho: [14 + 6 * s, 0, 0], brazoI: [-62 + 26 * s, 0, 6], antebrazoI: [-84 + 22 * s, 0, 0], brazoD: [-62 - 26 * s, 0, -6], antebrazoD: [-84 - 22 * s, 0, 0] }, 1);
});

// ---------- dibujarlo ----------
const ESC_B = 4;
function sacarDibujo(B) {
  for (const c of [...(B.cosas || []), ...(B.enredados || []), ...(B.bates || []), ...(B.reloj ? [B.reloj] : []), ...(B.mej || [])]) c.quitar();
  B.cosas = B.enredados = B.bates = B.reloj = B.mej = null;
}
// La red es una cadena de tramos de un metro, siempre del mismo tamaño: primero la red recogida y atrás las dos sogas.
// Sale del montón, sube al arco, baja hasta el agua y sigue por arriba de ella. Cuando salió toda, se hunde y se abre.
const ESLABONES = [...Array.from({ length: 8 }, (_, i) => ({ n: 'tramo', i, x: 0 })), ...Array.from({ length: 18 }, (_, i) => ({ n: 'soga', i: 8 + (i >> 1), x: i & 1 ? 1 : -1 }))],
  SUBE_R = 2.1, // del montón al arco
  BAJA_H = 4.6, // a cuántos metros del arco toca el agua
  LARGO_R = 17;
function dibujarRed(B, red, redA, tramos, pone) {
  const s = B.sale,
    fuera = Math.min(1, s / 0.76) * LARGO_R,
    abre = clamp((s - 0.76) / 0.24, 0, 1),
    A = popa(B),
    // para dónde va la red
    h = Math.hypot(B.rx - A[0], B.rz - A[2]) || 1,
    [dx, dz] = [(B.rx - A[0]) / h, (B.rz - A[2]) / h],
    baja = Math.hypot(BAJA_H, A[1] - AGUA.nivel),
    agua = (x, z) => AGUA.altura(x, z) ?? AGUA.nivel,
    // el punto de la cadena que está a esa distancia del montón, corrido al costado
    en = (q, lado) => {
      if (q < SUBE_R) {
        const k = Math.max(0, q / SUBE_R);
        return delBarco(B, lado * 0.72, CUB + 0.25 + (1.5 + 0.1 * Math.sin(k * 3)) * k, -2.62 - 0.58 * k);
      }
      const u = q - SUBE_R,
        m = u < baja ? (u / baja) * BAJA_H : BAJA_H + u - baja,
        ancho = lado * (0.72 + 1.85 * clamp(m / 7, 0, 1)),
        x = A[0] + dx * m - dz * ancho,
        z = A[2] + dz * m + dx * ancho,
        y = agua(x, z) - 0.04;
      // un poco combada, como cuelga una soga
      return [x, u < baja ? A[1] + (y - A[1]) * (u / baja) - 0.35 * Math.sin((u / baja) * Math.PI) : y, z];
    };
  // el montón baja a medida que sale: no se achica, se va gastando
  red.visible = s < 0.74;
  pone(red, 0, CUB - 0.46 * Math.min(1, fuera / 8.5), -2.62);
  const donde_ = [];
  ESLABONES.forEach((e, i) => {
    const c = tramos[i],
      q = fuera - e.i - 0.5,
      esRed = e.n === 'tramo';
    // las sogas van atadas al arco: adentro del barco no se ven
    c.visible = q > (esRed ? 0 : SUBE_R - 0.45) && !(esRed && abre >= 1);
    if (!c.visible) return;
    const a = en(q - 0.5, e.x),
      b = en(q + 0.5, e.x),
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      hunde = esRed ? abre * 2.6 : 0;
    Object.assign(c, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - hunde, z: (a[2] + b[2]) / 2, giro: Math.atan2(b[0] - a[0], b[2] - a[2]), cabeceo: -Math.atan2(b[1] - a[1], l), vuelco: esRed ? e.i * 1.9 : 0 });
    if (esRed) donde_[e.i] = c;
  });
  // ya en el agua, se abre: las boyas salen a flote
  redA.visible = abre > 0;
  if (redA.visible) {
    const x = A[0] + dx * 11,
      z = A[2] + dz * 11,
      e = abre * abre * (3 - 2 * abre);
    Object.assign(redA, { x: A[0], y: agua(x, z) - 0.1 * Math.min(1, B.metros / (RED.cada * RED.max)) - 2.4 * (1 - e), z: A[2], giro: Math.atan2(-dx, -dz), cabeceo: 0, vuelco: 0 });
  }
  // subiendo, los pescados vienen enredados
  const l = !B.red && s > 0 ? (B.pesca || []).slice(0, 10) : [];
  B.enredados ||= [];
  for (let i = 0; i < Math.max(l.length, B.enredados.length); i++) {
    const p = l[i],
      m = donde_[i % 8],
      t = p && m && m.visible && T.trozo(p[0], -0.5, 0.5);
    let c = B.enredados[i];
    if (!t) {
      if (c) c.visible = false;
      continue;
    }
    c ||= B.enredados[i] = MOTOR.cosa({ malla: t.malla, sombra: false });
    const k = i * 2.4;
    Object.assign(c, { malla: t.malla, visible: true, escala: Math.min(T.largoPez(p[0], p[1]), 0.8), x: m.x + Math.sin(k) * 0.16, y: m.y + 0.04 + 0.1 * Math.cos(k), z: m.z + Math.cos(k * 1.7) * 0.16, giro: m.giro + k, cabeceo: 0.5 * Math.sin(k), vuelco: 1.2 });
  }
}
function dibujarBarco(B, dt) {
  const lejos = Math.hypot(B.x - casa.P.x - casa.WR.x, B.z - casa.P.z - casa.WR.z);
  if (lejos > 900) return sacarDibujo(B);
  B.cosas ||= ['casco', 'tapa', 'rueda', 'motor', 'red', 'redA', ...ESLABONES.map(q => q.n)].map(n =>
    MOTOR.cosa({ malla: mallaBar(n, n === 'casco' || n === 'redA' ? ESC_B : 1), escala: n === 'casco' || n === 'redA' ? ESC_B : 1, sombra: false, proyecta: /casco|motor/.test(n) }),
  );
  const [casco, tapa, rueda, motor, red, redA, ...tramos] = B.cosas,
    pone = (c, x, y, z, giro = 0, cab = 0, vue = 0) => {
      [c.x, c.y, c.z] = delBarco(B, x, y, z);
      Object.assign(c, { giro: B.giro + giro, cabeceo: B.cab + cab, vuelco: B.vuelco + vue });
    };
  pone(casco, 0, 0, 0);
  casco.proyecta = motor.proyecta = B.piloto || Math.abs(B.v) > 0.1 ? 1 : 2;
  pone(tapa, 0, CUB + 0.1, -0.42, 0, -1.3 * window.PESCA.abierto(B.clave));
  pone(rueda, 0, CUB + 0.95, 0.52, 0, 0, B.timon * 1.9);
  pone(motor, 0, 0.72, -3.72, -B.timon * 0.42);
  dibujarRed(B, red, redA, tramos, pone);
  dibujarBates(B, lejos, pone);
  dibujarMejoras(B, lejos, pone, dt);
  return lejos;
}
// la estela: manchas de espuma que quedan en el agua, se abren y se van deshaciendo
const ESTELA = [], // { c, x, z, giro, t, lado, k }
  EST_MAX = MOBILE ? 36 : 80,
  DURA_E = 7,
  mallaEspuma = n =>
    malla('espuma' + n, () => {
      const k = document.createElement('canvas'),
        g = k.getContext('2d');
      k.width = k.height = 48;
      const im = g.createImageData(48, 48),
        az = (x, y) => (((Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1) + 1) % 1,
        man = (x, y) => {
          const X = Math.floor(x),
            Y = Math.floor(y),
            u = x - X,
            v = y - Y;
          return (az(X, Y) * (1 - u) + az(X + 1, Y) * u) * (1 - v) + (az(X, Y + 1) * (1 - u) + az(X + 1, Y + 1) * u) * v;
        };
      for (let y = 0; y < 48; y++)
        for (let x = 0; x < 48; x++) {
          const r = Math.hypot(x - 23.5, y - 23.5) / 24,
            m = 0.6 * man(x / 5, y / 5) + 0.4 * man(x / 2.2 + 9, y / 2.2),
            // cada vez más agujereada
            a = m - r * r * 0.5 > 0.18 + n * 0.09 ? 1 : 0,
            i = (y * 48 + x) * 4;
          im.data[i] = 226;
          im.data[i + 1] = 240;
          im.data[i + 2] = 242;
          im.data[i + 3] = a * (200 - n * 38);
        }
      g.putImageData(im, 0, 0);
      const puntos = [],
        uv = [];
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]) {
        puntos.push(a / 2, 0, b / 2);
        uv.push(0.02 + (a + 1) * 0.48, 0.02 + (b + 1) * 0.48);
      }
      return MOTOR.modelo({ puntos, uv, imagen: k });
    });
function dejarEstela(B, k) {
  for (const s of [-1, 1]) {
    if (ESTELA.length >= EST_MAX) ESTELA.shift().c.quitar();
    const [x, , z] = T.alMundo(B, s * 0.7, 0, -4.1);
    ESTELA.push({ c: MOTOR.cosa({ malla: mallaEspuma(0), sombra: false }), x, z, dx: Math.cos(B.giro) * s, dz: -Math.sin(B.giro) * s, giro: Math.random() * 6, t: 0, k });
  }
}
function moverEstela(dt) {
  for (let i = ESTELA.length - 1; i >= 0; i--) {
    const e = ESTELA[i];
    if ((e.t += dt / DURA_E) >= 1) {
      e.c.quitar();
      ESTELA.splice(i, 1);
      continue;
    }
    const v = 0.5 * e.k * (1 - e.t);
    e.x += e.dx * v * dt;
    e.z += e.dz * v * dt;
    Object.assign(e.c, { malla: mallaEspuma(Math.min(4, Math.floor(e.t * 5))), x: e.x, z: e.z, y: (AGUA.altura(e.x, e.z) ?? AGUA.nivel) + 0.05, giro: e.giro, escala: (1.3 + 2.2 * e.t) * (0.55 + 0.45 * e.k) });
  }
}
// la espuma que deja, y la que levanta adelante
function espumar(B, dt, lejos) {
  const v = Math.abs(B.v);
  if (lejos > 260) return;
  const y = (lx, lz) => {
      const [x, , z] = T.alMundo(B, lx, 0, lz);
      return [x, (AGUA.altura(x, z) ?? AGUA.nivel) + 0.05, z];
    },
    pop = (lx, lz, o) => {
      const [x, a, z] = y(lx, lz);
      MOTOR.chispas({ x, y: a, z, color: [240, 247, 250], color2: [206, 226, 232], brilla: false, ...o });
    },
    [fx, fz] = dir(B);
  B.esp = (B.esp || 0) + v * dt;
  if (v > 0.8 && B.esp > 0.9) {
    B.esp = 0;
    const k = Math.min(1, v / 12);
    dejarEstela(B, k);
    if (v > 4)
      for (const s of [-1, 1])
        pop(s * 0.85, 2.2, { cuantas: Math.round(2 + 6 * k), vel: 1.2 + 3.2 * k, abre: 0.4, dir: [fz * s + fx * 0.5, 0.55, -fx * s + fz * 0.5], vida: 0.6, tam: 0.035 + 0.03 * k, peso: 8, disperso: 0.5 });
  }
  // con la red llena, atrás el agua hierve
  const n = enRed(B);
  if (B.red && n && Math.random() < dt * (0.4 + n * 0.45)) {
    const a = Math.random() * 6.28,
      r = Math.random() * 2,
      x = B.rx + Math.sin(a) * r,
      z = B.rz + Math.cos(a) * r;
    MOTOR.chispas({ x, y: (AGUA.altura(x, z) ?? AGUA.nivel) + 0.05, z, cuantas: 7, color: [235, 244, 247], vel: 2.2, abre: 0.35, vida: 0.7, tam: 0.05, peso: 8, disperso: 0.25, brilla: false });
    if (Math.random() < 0.3) T.ruido(0.12, 700 + Math.random() * 500, 0.05 * clamp(1 - lejos / 40, 0, 1), 0.02);
  }
}
// el motor: explosiones parejas y un soplido, en un sonido que se repite. Más rápido, más agudo
let RONCA = null;
function roncar(v, cuanto) {
  if (!RONCA && !cuanto) return;
  try {
    if (!RONCA) {
      const a = MOTOR.audio(),
        n = Math.round(a.sampleRate * 1.6),
        bu = a.createBuffer(1, n, a.sampleRate),
        d = bu.getChannelData(0),
        f = a.createBiquadFilter(),
        g = a.createGain(),
        s = a.createBufferSource(),
        golpes = 48;
      let r = 0;
      for (let i = 0; i < n; i++) {
        const u = ((i / n) * golpes) % 1,
          c = Math.floor((i / n) * golpes),
          fuerte = 0.75 + 0.25 * Math.sin(c * 2.4);
        r = r * 0.8 + (Math.random() * 2 - 1) * 0.2;
        d[i] = fuerte * Math.exp(-u * 5) * (0.55 * Math.sin(u * 14) + 0.9 * r) + r * 0.1;
      }
      s.buffer = bu;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.value = 700;
      g.gain.value = 0;
      s.connect(f).connect(g).connect(a.destination);
      s.start();
      RONCA = { a, g, s, f };
    }
    const t = RONCA.a.currentTime;
    RONCA.g.gain.setTargetAtTime(cuanto * 0.3, t, 0.12);
    RONCA.s.playbackRate.setTargetAtTime(0.75 + 1.7 * v, t, 0.15);
    RONCA.f.frequency.setTargetAtTime(420 + 1300 * v, t, 0.15);
  } catch (_) {}
}
let diceT = 0,
  bordoT = 0,
  basesT = 0;
MOTOR.cuando('cuadro', dt => {
  let fuerte = 0,
    v = 0;
  for (const B of BARCOS.values()) {
    const lejos = dibujarBarco(B, dt);
    if (lejos === undefined) continue;
    espumar(B, dt, lejos);
    const f = B.piloto ? clamp(1 - lejos / 130, 0, 1) ** 2 : 0;
    if (f > fuerte) [fuerte, v] = [f, Math.min(1, Math.abs(B.v) / CORRE)];
    if (window.PESCA.abierto(B.clave) > 0 && (B.v || ESTOY?.B === B)) T.mirarMuebles();
    // recién soltado: se guarda dónde quedó, ya frenado
    if (B.guarda && !B.piloto && Math.abs(B.v) < 0.05) {
      B.guarda = 0;
      guardarBarco(B);
      T.mirarMuebles();
    }
  }
  moverEstela(dt);
  roncar(v, MOTOR.menuAbierto?.() ? 0 : fuerte);
  // las bases, para los waypoints
  if ((basesT -= dt) <= 0) {
    basesT = 2;
    if (progresion()) window.WAYPOINTS?.bases(lasBases(C.muebles()).map(b => [b.m.x, b.m.y, b.m.z]));
  }
  if (!NET.on) return;
  if ((diceT -= dt) <= 0) {
    diceT = 0.1;
    for (const B of BARCOS.values()) if (tuya(B)) enviar(['progresion-barco', B.clave, ...lugarB(B), num(B.v), +B.gira.toFixed(3), num(B.timon), Math.round(B.metros), num(B.agua)]);
  }
  if ((bordoT -= dt) <= 0) {
    bordoT = 0.1;
    if (ESTOY) enviar(['progresion-abordo', ESTOY.B.clave, num(ESTOY.x), num(ESTOY.z)]);
    else if (SALUDE) enviar(['progresion-abordo', 0]);
    SALUDE = !!ESTOY;
  }
});
let SALUDE = false;

// ---------- con otros ----------
const sonNum = l => l.every(Number.isFinite),
  ABORDO = new Map(); // el otro -> { B, x, z, t }: dónde está parado en el barco
MOTOR.mensaje('progresion-barco', (m, de) => {
  const B = BARCOS.get(m[1]);
  if (!B || tuya(B) || !sonNum(m.slice(2, 10)) || m.length < 10) return;
  B.piloto = porId(de) || B.piloto;
  B.N = { x: m[2], z: m[3], giro: m[4], v: clamp(m[5], -30, 30), gira: clamp(m[6], -3, 3), timon: clamp(m[7], -1, 1), t: performance.now() };
  B.metros = m[8];
  B.agua = m[9];
});
MOTOR.mensaje('progresion-timon', (m, de) => {
  const B = BARCOS.get(m[1]),
    j = porId(de);
  if (!B || !sonNum(m.slice(3, 6))) return;
  if (m[2]) {
    // los dos a la vez: se lo queda el de número más bajo
    if (tuya(B) && j && j.id > NET.yo) return;
    if (tuya(B)) soltarTimon();
    B.piloto = j || null;
    return;
  }
  if (B.piloto === j) B.piloto = null;
  B.N = null;
  ponerEn(B, m[3], m[4], m[5]);
  B.v = clamp(+m[6] || 0, -30, 30);
  B.guarda = 1;
});
MOTOR.mensaje('progresion-red', (m, de) => {
  const B = BARCOS.get(m[1]);
  if (!B || !sonNum(m.slice(3, 6))) return;
  const antes = B.red;
  B.red = m[2] ? 1 : 0;
  B.metros = m[3];
  B.agua = m[4];
  B.tarda = clamp(m[5], 0.5, 9);
  if (antes === B.red) return;
  // los demás ven unos pescados parecidos: los de verdad los cuenta quien la sube
  B.red ? (B.pesca = null) : elegirPesca(B);
  const j = porId(de);
  if (j) JALAN.set(j, performance.now() + (B.red ? 1.5 : B.tarda) * 1000);
  if (Math.hypot(B.x - casa.P.x - casa.WR.x, B.z - casa.P.z - casa.WR.z) < 60) sonarRed(B);
});
MOTOR.mensaje('progresion-saca', m => {
  const B = BARCOS.get(m[1]);
  if (B && Array.isArray(m[2])) caenEnBodega(B, m[2].filter(q => Array.isArray(q) && T.PEZ.has(q[0]) && Number.isFinite(q[1])).slice(0, 12));
});
MOTOR.mensaje('progresion-abordo', (m, de) => {
  const j = porId(de),
    B = BARCOS.get(m[1]);
  if (!j) return;
  if (!B || !sonNum([m[2], m[3]])) return void ABORDO.delete(j);
  const q = ABORDO.get(j);
  ABORDO.set(j, { B, x: q && q.B === B ? q.x : m[2], z: q && q.B === B ? q.z : m[3], a: m[2], b: m[3], t: performance.now() });
});
// los demás van parados en el barco como se lo ve acá: si no, con la demora de la red patinarían por la cubierta
MOTOR.cuando(
  'paso',
  dt => {
    for (const [j, q] of ABORDO) {
      if (performance.now() - q.t > 1500 || !BARCOS.has(q.B.clave) || !JUG.includes(j)) {
        ABORDO.delete(j);
        continue;
      }
      const k = 1 - Math.exp(-dt * 10);
      q.x += (q.a - q.x) * k;
      q.z += (q.b - q.z) * k;
      const [x, , z] = T.alMundo(q.B, q.x, 0, q.z);
      j.P.x = x - j.WR.x;
      j.P.z = z - j.WR.z;
      if (j === q.B.piloto) j.AC.by = wrap(Math.PI - q.B.giro);
    }
  },
  24.1,
);
MOTOR.cuando('saleJugador', j => {
  ABORDO.delete(j);
  for (const B of BARCOS.values())
    if (B.piloto === j) {
      B.piloto = B.N = null;
      B.guarda = 1;
    }
});
MOTOR.cuando('bienvenida', mandarle => {
  for (const B of BARCOS.values()) {
    if (B.red) mandarle(['progresion-red', ...cualRed(B)]);
    if (B.piloto || B.v) mandarle(['progresion-barco', B.clave, ...lugarB(B), num(B.v), 0, 0, Math.round(B.metros), num(B.agua)]);
  }
});
