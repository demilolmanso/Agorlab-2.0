
// ==================== el contenedor: la mejora del baúl ====================
// El primero, a la mañana siguiente, está en el lugar del baúl, con todo lo que había adentro: es el mismo mueble, con otro tipo.
// Los demás, todos los que se quiera, amanecen puestos en fila al lado, y la camioneta para en cada uno
/*CONTENEDOR*/
const mallaCont = (n, brilla) =>
  malla('cont-' + n, () => {
    const I = new Int16Array(Uint8Array.from(atob(CONTENEDOR.t[n]), c => c.charCodeAt(0)).buffer),
      puntos = [],
      uv = [];
    for (let i = 0; i < I.length; i += 5) {
      puntos.push(I[i] / 10000, I[i + 1] / 10000, I[i + 2] / 10000);
      uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
    }
    return MOTOR.modelo(brilla ? { puntos, color: [150, 226, 255], brilla: 1 } : { puntos, uv, imagen: CONTENEDOR.im });
  });
// con un color por cara: así se ve en Construir. Ya puesto lo dibuja PARTES
const contTonos = () => {
  const puntos = [],
    colores = [];
  for (const [n, y, z] of [
    ['cuerpo', 0, 0],
    ['tapa', 0.7965, -0.4635],
  ]) {
    const I = new Int16Array(Uint8Array.from(atob(CONTENEDOR.t[n]), c => c.charCodeAt(0)).buffer),
      c = Uint8Array.from(atob(CONTENEDOR.c[n]), c => c.charCodeAt(0));
    for (let i = 0; i < I.length; i += 5) puntos.push(I[i] / 10000, I[i + 1] / 10000 + y, I[i + 2] / 10000 + z);
    for (let i = 0; i < c.length; i += 3) colores.push('#' + [0, 1, 2].map(e => c[i + e].toString(16).padStart(2, '0')).join(''));
  }
  return { puntos, colores };
};
mueble({ id: 'contenedor', nombre: 'Contenedor', suelto: true, modelo: contTonos(), pelado: 1.5, caja: [-0.8, 0.8, 0, 1.02, -0.48, 0.5] });
window.PESCA.guarda('progresion:contenedor', {
  nombre: 'Contenedor',
  kg: 160,
  n: 160,
  suena: 'puerta',
  dura: [12, 12, 24, 12],
  hueco: { l: [0.115, 0.27, 0.42, 0.57].map(y => [-0.7, 0.7, y, 0.15, -0.39, 0.39, 4]), sale: 0 },
});
PARTES['progresion:contenedor'] = m => [
  [mallaCont('cuerpo')],
  [mallaCont('tapa'), 0, 0.7965, -0.4635, 0, -1.2 * window.PESCA.abierto(m.clave)],
  [mallaCont('luz', true)],
];
// si todavía está el baúl del comienzo
const hayBaul = () => C.muebles().some(m => m.mueble === 'progresion:baul');
function mejorarBaul() {
  const i = CUENTA.pide.indexOf('progresion:contenedor');
  const q = i >= 0 && JSON.parse(C.exportar()).find(([k, v]) => k[0] === 'm' && v[0] === 'progresion:baul');
  if (!q) return;
  CUENTA.pide.splice(i, 1);
  C.cambiar([[q[0], ['progresion:contenedor', ...q[1].slice(1)]]]);
}
// los que siguen, uno al lado del otro a lo largo de la orilla. El que no encuentra lugar llega en una caja, como lo demás
const PASO_FILA = 1.9;
function ponerEnFila() {
  const b = elBaul(C.muebles()),
    ops = [];
  if (!b || !CUENTA.pide.includes('progresion:contenedor')) return;
  const M = C.muebles().map(m => [m.x, m.z]),
    obra = new Set(
      (C.obras ? C.obras() : JSON.parse(C.exportar()))
        .filter(([k]) => /^[sqt]\|/.test(k))
        .map(([k]) => k.split('|').slice(2, 4).join()),
    );
  let i = 0;
  for (let j = 0; j < CUENTA.pide.length; j++) {
    if (CUENTA.pide[j] !== 'progresion:contenedor') continue;
    let p = null;
    while (!p && ++i < 200) {
      const [x, , z] = alMundo(b, -i * PASO_FILA, 0, 0),
        y = AGUA.piso(x, z);
      if (y < AGUA.nivel + 0.1 || Math.abs(y - b.y) > 2 || M.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.3)) continue;
      if ([-0.8, 0, 0.8].some(e => [-0.8, 0, 0.8].some(f => obra.has(Math.floor(x + e) + ',' + Math.floor(z + f))))) continue;
      p = [x, y, z];
    }
    if (!p) break;
    M.push([p[0], p[2]]);
    ops.push([claveNueva(), ['progresion:contenedor', b.nivel, num(p[0]), +p[1].toFixed(3), num(p[2]), (((Math.round(b.giro / (Math.PI / 4)) % 8) + 8) % 8), 0, 0, 0]]);
    CUENTA.pide.splice(j--, 1);
  }
  if (ops.length) C.cambiar(ops);
}
// su foto para la Tienda: dibujado de tres cuartos
let contFoto = null;
function CONT_FOTO() {
  if (contFoto) return contFoto;
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    p = (x, y, z) => [78 + x * 84 - z * 46, 82 - y * 74 + x * 15 + z * 32],
    cara = (col, ...l) => {
      g.fillStyle = col;
      g.beginPath();
      l.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...p(...q)));
      g.closePath();
      g.fill();
    },
    X = 0.8,
    Z = 0.47,
    H = 0.78;
  c.width = 160;
  c.height = 120;
  cara('#c3d0d8', [X, 0.06, Z], [X, 0.06, -Z], [X, H, -Z], [X, H, Z]);
  cara('#4a93b5', [X, 0.06, Z], [X, 0.06, -Z], [X, 0.22, -Z], [X, 0.22, Z]);
  cara('#eef3f5', [-X, 0.06, Z], [X, 0.06, Z], [X, H, Z], [-X, H, Z]);
  cara('#5cb0d6', [-X, 0.06, Z], [X, 0.06, Z], [X, 0.22, Z], [-X, 0.22, Z]);
  // la tapa curva, de a tiras
  const T = [
    [0.47, 0.8],
    [0.43, 0.89],
    [0.34, 0.955],
    [0.22, 1],
    [0.08, 1.02],
    [-0.08, 1.02],
    [-0.22, 1],
    [-0.34, 0.955],
    [-0.43, 0.89],
    [-0.47, 0.8],
  ];
  cara('#b9c8d1', ...T.map(([z, y]) => [X, y, z]));
  T.slice(1).forEach(([z, y], i) => cara(['#dfe7eb', '#eaf0f3', '#f4f8f9', '#fbfdfd', '#ffffff', '#f7fafb', '#eef3f5', '#e4ebef', '#dbe4e9'][i], [-X, T[i][1], T[i][0]], [X, T[i][1], T[i][0]], [X, y, z], [-X, y, z]));
  for (const s of [-1, 1])
    T.slice(1).forEach(([z, y], i) => cara('#7ac8e8', [s * 0.5 - 0.05, T[i][1], T[i][0]], [s * 0.5 + 0.05, T[i][1], T[i][0]], [s * 0.5 + 0.05, y, z], [s * 0.5 - 0.05, y, z]));
  cara('#56aad4', [-X, H - 0.04, Z], [X, H - 0.04, Z], [X, H + 0.02, Z], [-X, H + 0.02, Z]);
  cara('#458fb2', [X, H - 0.04, Z], [X, H - 0.04, -Z], [X, H + 0.02, -Z], [X, H + 0.02, Z]);
  cara('#c8f2ff', [-X * 0.9, H - 0.09, Z], [X * 0.9, H - 0.09, Z], [X * 0.9, H - 0.065, Z], [-X * 0.9, H - 0.065, Z]);
  return (contFoto = c.toDataURL());
}
