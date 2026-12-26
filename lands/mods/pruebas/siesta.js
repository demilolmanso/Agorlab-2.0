// siesta de día y de noche, dormir desde las 20, que guarde y que se venda en el medio
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace('function viajesDormido(', 'window.__D={c:CUENTA,DIA,DUERMEN};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
const cel = process.argv[2] === 'cel';
(async () => {
  await B.server(8142);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8142, ...(cel ? { cel: { width: 844, height: 390 } } : {}) });
  const W = ms => p.waitForTimeout(ms);
  await p.ir();
  await p.boton('Nueva partida');
  await W(800);
  await p.boton('Empezar');
  await W(3500);
  const cama = cro =>
    p.evaluate(cro => {
      const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'),
        j = JUG[0];
      const x = c.x + 2.6 * Math.sin(c.giro),
        z = c.z + 2.6 * Math.cos(c.giro);
      j.P.x = x - j.WR.x;
      j.P.z = z - j.WR.z;
      j.P.yaw = Math.atan2(c.x - x, z - c.z);
      j.P.pitch = -0.2;
      j.CAM.fp = true;
      j.AC.cro = cro;
    }, cro);
  const e = () =>
    p.evaluate(
      () =>
        'día ' +
        __D.DIA.n +
        ' hora ' +
        HOUR.toFixed(2) +
        ' cred ' +
        __D.c.cred +
        ' gana ' +
        __D.c.gana +
        ' baúl ' +
        PESCA.adentro('m|baul').length +
        ' | guardado ' +
        JSON.stringify(
          (q => [q.dia, q.hora])(
            JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /progresion-mundo/.test(k)))),
          ),
        ),
    );
  const duerme = async (h, cro) => {
    await p.evaluate(h => setHour(h), h);
    await cama(!!cro);
    await W(1300);
    const t = await p.us();
    await p.screenshot({ path: './s' + h + (cro ? 'a' : '') + '.png' });
    await p.E1();
    await W(6000);
    console.log('a las', h, cro ? 'agachado' : '', '|', t, '|', await e());
  };
  await p.evaluate(() => PESCA.poner('m|baul', [['salmon', 5]]));
  await duerme(9);
  await duerme(11.2);
  await p.evaluate(() => PESCA.poner('m|baul', [['salmon', 5]]));
  await duerme(19.5);
  await duerme(21, 1);
  await duerme(23.5, 1);
  await duerme(4.5, 1);
  await duerme(20.3);
  const antes = await e();
  await p.reload();
  await p.listo();
  console.log(
    await p.evaluate(() =>
      [...document.querySelectorAll('#prIni p')]
        .map(x => x.textContent)
        .join(' / ')
        .slice(0, 300),
    ),
  );
  await p.boton0('Mi planeta');
  await W(800);
  await p.boton0('Seguir').catch(() => {});
  await p.boton0('Jugar').catch(() => {});
  await W(6000);
  await duerme(15);
  await p.reload();
  await p.listo();
  await p.boton0('Mi planeta');
  await W(800);
  await p.boton0('Seguir').catch(() => {});
  await p.boton0('Jugar').catch(() => {});
  await W(5000);
  console.log('recargó tras la siesta de las 15:', await e());
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
