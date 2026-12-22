// CÁMARA: atrás, de frente o en primera persona, con zoom. Tecla V.
// Da: girar(dx, dy, sensibilidad), zoom(k), camara() y armarVista (los datos con los que se dibuja cada cuadro).
MOTOR.pieza('camara', ['jugadores', 'graficos']);

const pct = v => Math.round(v * 100) + '%';
MOTOR.ajuste({
  id: 'sen',
  orden: 10,
  texto: 'Sensibilidad de la cámara',
  tipo: 'rango',
  min: 0.2,
  max: 3,
  paso: 0.05,
  original: 1,
  mostrar: pct,
});
MOTOR.ajuste({ id: 'inv', orden: 20, texto: 'Invertir arriba y abajo', tipo: 'si', original: false });
MOTOR.ajuste({
  id: 'fov',
  orden: 30,
  texto: 'Campo de visión',
  tipo: 'rango',
  min: 50,
  max: 95,
  paso: 1,
  original: 65,
  mostrar: v => v + '°',
});

const girar = (dx, dy, s) => {
  s *= AJ.sen;
  if (AJ.inv) dy = -dy;
  P.yaw += dx * s;
  P.pitch = clamp(P.pitch - dy * s, -1.4, 1.4);
};
function zoom(k) {
  if (CAM.fp) {
    if (k > 1) {
      CAM.fp = false;
      CAM.d = 1.6;
    }
  } else {
    CAM.d = clamp(CAM.d * k, 1.2, 9);
    if (CAM.d < 1.3 && k < 1) {
      CAM.fp = true;
      return true;
    }
  }
  return false;
}
function camara() {
  if (CAM.fp) CAM.fp = CAM.fr = false;
  else if (CAM.fr) {
    CAM.fr = false;
    CAM.fp = true;
  } else CAM.fr = true;
}
MOTOR.tecla('KeyV', camara);
MOTOR.ayuda(80, 'V cambia la cámara: atrás, de frente o primera persona');

function armarVista(t, vi, ox, oy) {
  const vY = CAM.fr ? P.yaw + Math.PI : P.yaw,
    vP = CAM.fr ? -P.pitch : P.pitch,
    cp = Math.cos(vP),
    F = [Math.sin(vY) * cp, Math.sin(vP), -Math.cos(vY) * cp],
    R = [Math.cos(vY), 0, Math.sin(vY)],
    U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  let eye = [P.x, P.y + P.g + 1.65 + (AC.eb + (AC.ey - AC.eb) * 0.45) * clamp(1 - CAM.c, 0, 1), P.z];
  if (CAM.c > 0.02) {
    const lo = MUNDO.camaraMin(P.x, P.z),
      cs = Math.min(1, CAM.c / 2) * 0.42,
      py = P.y + P.g + 1.52;
    let cd = CAM.c;
    if (F[1] > 0.01) cd = Math.min(cd, Math.max(1.05, (py - lo) / F[1]));
    const w = Math.min(1, CAM.c);
    eye = [P.x + (R[0] * cs - F[0] * cd) * 1, eye[1] * (1 - w) + (py - F[1] * cd) * w, P.z + (R[2] * cs - F[2] * cd) * 1];
  }
  const ty = Math.tan((clamp((bw / bh < 0.75 ? 80 : bw / bh < 1.2 ? 72 : 65) + AJ.fov - 65, 40, 115) * Math.PI) / 360),
    asp = bw / bh,
    n = 0.1,
    f = 1500;
  const e = dot(R, eye),
    g = dot(U, eye),
    h = dot(F, eye),
    a = 1 / (ty * asp),
    b = 1 / ty,
    c = (f + n) / (n - f),
    d = (2 * f * n) / (n - f);
  const VP = new Float32Array([
    R[0] * a,
    U[0] * b,
    -F[0] * c,
    F[0],
    R[1] * a,
    U[1] * b,
    -F[1] * c,
    F[1],
    R[2] * a,
    U[2] * b,
    -F[2] * c,
    F[2],
    -e * a,
    -g * b,
    h * c + d,
    -h,
  ]);
  return { t, vi, ox, oy, eye, R, U, F, ty, asp, a, b, n, f, VP, imagen: 5, mostrado: false };
}
