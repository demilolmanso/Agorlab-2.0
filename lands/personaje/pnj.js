// PNJ: personajes que no son jugadores. Caminan con el mismo cuerpo, llevan cualquier skin y tiran sombra.
// const p = MOTOR.personaje({ skin, x, z, nombre }); p.ir = { x, z, vel }; p.mirar = { x, z }; p.alLlegar = () => ...; p.quitar()
// En línea no se comparten solos: el mod los crea en cada aparato y manda por mensajes a dónde van.
MOTOR.pieza('pnj', ['jugadores', 'andar', 'animar', 'piel']);

MOTOR.personaje = ({ skin, x = 0, z = 0, giro = 0, nombre = '', paso } = {}) => {
  const j = nuevoJug(false, true);
  Object.assign(j, { pnj: true, nom: nombre, id: -1, ir: null, mirar: null, alLlegar: null, paso: paso || pasoPNJ });
  Object.assign(j.P, { x: x - j.WR.x, z: z - j.WR.z, yaw: giro, pitch: 0 });
  j.AC.by = giro;
  j.quitar = () => {
    const i = PNJ.indexOf(j);
    if (i < 0) return;
    PNJ.splice(i, 1);
    SOM = SOM.filter(q => q !== j);
    gl.deleteTexture(j.P.tx);
  };
  usarSkin(skin || SKINS[0].u, j).catch(e => {
    console.error('Skin de un personaje: ' + e);
    usarSkin(SKINS[0].u, j);
  });
  PNJ.push(j);
  return j;
};
// camina hasta p.ir y mira a p.mirar. Otra pieza puede poner p.paso para moverlo a su manera
function pasoPNJ(j, dt) {
  let tx = 0,
    tz = 0;
  const hacia = q => [q.x - P.x - WR.x, q.z - P.z - WR.z];
  if (j.ir) {
    const [a, b] = hacia(j.ir),
      l = Math.hypot(a, b),
      v = j.ir.vel || VEL.caminar;
    if (l < 0.3) {
      j.ir = null;
      if (j.alLlegar) j.alLlegar(j);
    } else {
      const k = Math.min(v, l * 2.5 + 0.4) / l; // frena al llegar
      tx = a * k;
      tz = b * k;
      if (!j.mirar) P.yaw += wrap(Math.atan2(a, -b) - P.yaw) * (1 - Math.exp(-dt * 6));
    }
  }
  if (j.mirar) {
    const [a, b] = hacia(j.mirar);
    P.yaw += wrap(Math.atan2(a, -b) - P.yaw) * (1 - Math.exp(-dt * 6));
  }
  AC.ts = Math.hypot(tx, tz);
  AC.td = Math.atan2(tx, -tz);
  if (AC.roll > 0) rodando(dt, 0, 0);
  if (!(AC.roll > 0)) andar(dt, tx, tz, 0, 0);
  envolver();
  animar(dt);
}
MOTOR.cuando(
  'paso',
  dt => {
    if (!PNJ.length) return;
    for (const j of PNJ.slice()) {
      con(j);
      try {
        j.paso(j, dt);
      } finally {
        con(JUG[0]);
      }
    }
  },
  22,
);
