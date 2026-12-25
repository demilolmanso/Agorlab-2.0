const B = require('./base');
(async () => {
  await B.server(8150);
  const b = await B.abrir();
  for (const modo of ['Progresión', 'Libre', 'Progresión', 'Libre']) {
    const p = await B.pagina(b, { port: 8150 });
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(200);
    await p.boton0(modo);
    await p.boton('Empezar');
    await p.waitForTimeout(3000);
    await p.listo();
    const med = (k, ms = 6000) =>
      p.evaluate(
        async ([k, ms]) => {
          const R = [];
          if (!window.med_) {
            window.med_ = 1;
            MOTOR.pase('', 1, v => window.reg && window.reg(v));
          }
          const c0 = [];
          window.reg = v =>
            R.push([
              v.eye[0] + WR.x,
              v.eye[1],
              v.eye[2] + WR.z,
              ...v.F,
              JUG[0].P.x + WR.x,
              JUG[0].P.y + JUG[0].P.g,
              JUG[0].P.z + WR.z,
              AGUA.enMapa ? 1 : 0,
            ]);
          if (k) K[k] = true;
          await new Promise(r => setTimeout(r, ms));
          if (k) K[k] = false;
          window.reg = null;
          // cuántas veces cambia de sentido cada número, y cuánto
          return (
            R.length +
            ' cuadros ' +
            ['ojoX', 'ojoY', 'ojoZ', 'Fx', 'Fy', 'Fz', 'pX', 'pY', 'pZ', 'mapa']
              .map((n, i) => {
                let ca = 0,
                  am = 0,
                  s0 = 0;
                for (let q = 1; q < R.length; q++) {
                  const d = R[q][i] - R[q - 1][i];
                  if (Math.abs(d) < 1e-5) continue;
                  const s = Math.sign(d);
                  if (s0 && s !== s0) {
                    ca++;
                    am = Math.max(am, Math.abs(d));
                  }
                  s0 = s;
                }
                return ca > 2 ? n + ':' + ca + 'x' + am.toFixed(4) : '';
              })
              .filter(Boolean)
              .join(' ')
          );
        },
        [k, ms],
      );
    console.log(modo, 'quieto', await med());
    console.log('  camina', await med('KeyW', 5000));
    console.log('  otra vez quieto', await med());
    console.log(
      '  ',
      await p.evaluate(() => [
        JUG[0].P.x + WR.x,
        JUG[0].P.z + WR.z,
        AGUA.costa(JUG[0].P.x + WR.x, JUG[0].P.z + WR.z),
        JSON.parse(leer('planeta')).k,
        JSON.parse(leer('planeta')).lat,
      ]),
      p.E.slice(0, 2),
    );
    await p.context().close();
  }
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
