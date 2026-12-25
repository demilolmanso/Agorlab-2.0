
// ==================== el contenedor: la mejora del baúl ====================
// Se compra una vez. A la mañana siguiente está en el lugar del baúl, con todo lo que había adentro: es el mismo mueble, con otra clave de tipo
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
mueble({ id: 'contenedor', nombre: 'Contenedor', pelado: 1.5, caja: [-0.8, 0.8, 0, 1.02, -0.48, 0.5] });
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
// 1 si ya está puesto o viene en camino
const hayContenedor = () => CUENTA.pide.includes('progresion:contenedor') || C.muebles().some(m => m.mueble === 'progresion:contenedor');
function mejorarBaul() {
  const i = CUENTA.pide.indexOf('progresion:contenedor');
  if (i < 0) return;
  CUENTA.pide.splice(i, 1);
  const q = JSON.parse(C.exportar()).find(([k, v]) => k[0] === 'm' && v[0] === 'progresion:baul');
  if (q) C.cambiar([[q[0], ['progresion:contenedor', ...q[1].slice(1)]]]);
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
