// dormir en el barco: se guarda, se despierta a bordo, recargar vuelve al barco, y las compras van a la última base
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace('function viajesDormido(', 'window.__D={c:CUENTA,DIA,DUERMEN,get B(){return BARCOS}};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
const cel = process.argv[2] === 'cel';
(async () => {
  await B.server(8137);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8137, ...(cel ? { cel: { width: 844, height: 390 } } : {}) });
  const W = ms => p.waitForTimeout(ms),
    foto = n => p.screenshot({ path: `./c${n}.png` });
  await p.ir();
  await p.boton('Nueva partida');
  await W(800);
  await p.boton('Empezar');
  await W(3500);
  await p.evaluate(() => CONSTRUIR.cambiar([['m|barco1', ['progresion:barco', 0, 420, AGUA.nivel, -640, 0, 0, 900, 0]]]));
  await W(1000);
  const H = () =>
    p.evaluate(() => {
      window.PON = (lx, lz, ty, tx, tz) => {
        const m = [...__D.B.values()][0],
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          w = (a, b) => [m.x + a * c + b * s, m.z - a * s + b * c],
          [x, z] = w(lx, lz),
          [X, Z] = w(tx, tz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = 0;
        CONSTRUIR.apoyar(m.y + 0.6);
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = Math.atan2(ty - 2.25, Math.hypot(X - x, Z - z));
        j.CAM.fp = true;
      };
      window.EST = () => {
        const m = [...__D.B.values()][0],
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          x = j.P.x + j.WR.x - m.x,
          z = j.P.z + j.WR.z - m.z;
        return JSON.stringify({
          dia: __D.DIA.n,
          hora: HOUR.toFixed(1),
          barco: [m.x, m.z, m.giro].map(v => v.toFixed(2)).join(' '),
          bordo: [x * c - z * s, x * s + z * c, j.P.g + j.P.y - m.y].map(v => v.toFixed(2)).join(' '),
          nada: AGUA.nada(j),
          paso: j.paso?.name,
          ocupado: CONSTRUIR.ocupado,
          cama: __D.DIA.cama,
          base: __D.DIA.base,
          bodega: PESCA.adentro(m.clave)
            .map(q => PESCA.estado(q))
            .join(),
          cajas: CONSTRUIR.muebles()
            .filter(m => /caja/.test(m.mueble))
            .map(m => m.x.toFixed(0) + ' ' + m.z.toFixed(0))
            .join(),
        });
      };
    });
  await H();
  const e = async t => console.log(t, await p.evaluate(() => EST()));
  await p.evaluate(() => {
    setHour(21);
    PESCA.poner('m|barco1', [['salmon', 5]]);
    __D.c.pide.push('heladera');
    PON(-1, 0.95, 0.9, -0.1, 1.8);
  });
  await W(1500);
  await foto(1);
  await e('parado');
  const us = await p.us();
  await foto(2);
  console.log('cartel', us, await p.E1());
  await p
    .evaluate(() => {
      NOCHE_ = document.getElementById('prNoche');
      NOCHE_.style.display = 'none';
    })
    .catch(() => {});
  await W(300);
  await foto(3);
  await e('acostado');
  await W(6500);
  await e('amaneció');
  await foto(4);
  await W(500);
  await p.evaluate(() => PON(0, -1.6, 1.2, 0, 2));
  await W(1200);
  await p.evaluate(() => {
    JUG[0].CAM.fp = false;
  });
  await W(1500);
  await foto(5);
  await p.reload();
  await p.listo();
  await p.boton0('Mi planeta');
  await W(800);
  await p.boton0('Seguir').catch(() => {});
  await p.boton0('Jugar').catch(() => {});
  await W(10000);
  await H();
  await e('recargó');
  await foto(6);
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
