// cuánto se corre el balde respecto de la cámara (primera) o del cuerpo (tercera), corriendo y girando
const B = require('./base.js');
(async () => {
  await B.server(8139);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8139 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  await p.evaluate(() => {
    PESCA.poner('m|bp', [['lubina', 2]]);
    PESCA.taller().cambiarManos(JUG[0], [['balde', 'm|bp'], 0]);
    MOTOR.mandos.push({
      orden: 99,
      fn: (i, o) => {
        if (!i && window.MM) {
          o.f = 1;
          o.run = MM > 1;
        }
      },
    });
    MOTOR.pase('', 250, v => {
      if (!window.RG) return;
      const j = JUG[0],
        X = j.P.x + j.WR.x,
        Z = j.P.z + j.WR.z;
      const c = COSAS.filter(c => Math.hypot(c.x - X, c.z - Z) < 1.6 && c.y - j.P.g > 0.1).sort((a, b) => a.y - b.y)[0];
      if (!c) return;
      const o = RG === 1 ? [v.eye[0], v.eye[1], v.eye[2]] : [j.BN[48 + 3] ?? 0, j.BN[48 + 7], j.BN[48 + 11]];
      const d = [c.x - j.WR.x - o[0], c.y - o[1], c.z - j.WR.z - o[2]];
      const yw = RG === 1 ? j.P.yaw : j.AC.by;
      REG.push([d[0] * Math.cos(yw) + d[2] * Math.sin(yw), d[1], d[0] * Math.sin(yw) - d[2] * Math.cos(yw)]);
    });
  });
  for (const [n, fp, m] of [
    ['primera caminando', 1, 1],
    ['primera corriendo', 1, 2],
    ['tercera caminando', 0, 1],
    ['tercera corriendo', 0, 2],
  ]) {
    await p.evaluate(
      ([fp]) => {
        const c = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'),
          j = JUG[0];
        j.P.x = c.x - 20 - j.WR.x;
        j.P.z = c.z - 10 - j.WR.z;
        j.P.yaw = 0;
        j.CAM.fp = !!fp;
        j.CAM.d = 4;
      },
      [fp],
    );
    await p.waitForTimeout(1500);
    const r = await p.evaluate(
      async ([fp, m]) => {
        window.MM = m;
        await new Promise(r => setTimeout(r, 1200));
        window.REG = [];
        window.RG = fp ? 1 : 2;
        const t = setInterval(() => {
          JUG[0].P.yaw += 0.03;
        }, 50);
        await new Promise(r => setTimeout(r, 4000));
        clearInterval(t);
        window.RG = 0;
        window.MM = 0;
        const R = REG;
        return (
          R.length +
          ' cuadros; se corre (cm) costado/alto/adelante: ' +
          [0, 1, 2]
            .map(i => {
              const s = R.map(q => q[i]);
              return ((Math.max(...s) - Math.min(...s)) * 100).toFixed(1);
            })
            .join(' / ')
        );
      },
      [fp, m],
    );
    console.log(n, r);
  }
  await p.evaluate(() => {
    JUG[0].CAM.fp = true;
  });
  await p.waitForTimeout(700);
  await p.screenshot({ path: './bb.png' });
  console.log(p.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
