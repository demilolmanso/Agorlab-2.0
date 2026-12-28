// comprar el barco, amanece en el muelle, subir del agua, bajar al muelle, otra base: se vende allá, los paquetes llegan allá, waypoint
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace(
    'function viajesDormido(',
    'window.__D={am:()=>amanecer(),c:CUENTA,vender,DIA,filasDe,get B(){return BARCOS},cargas:p=>cargasEntre(p,HOUR,24)};function viajesDormido(',
  );
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  await B.server(8133);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8133 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  const ev = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    foto = n => p.screenshot({ path: `./m-${n}.png` });
  const barco = () =>
    ev(() =>
      [...__D.B.values()].map(q => ({
        k: q.clave,
        x: +q.x.toFixed(1),
        y: +q.y.toFixed(2),
        z: +q.z.toFixed(1),
        g: +q.giro.toFixed(2),
      })),
    );
  const yo = () =>
    ev(() => {
      const j = JUG[0];
      return [
        (j.P.x + j.WR.x).toFixed(2),
        (j.P.y + j.P.g).toFixed(2),
        (j.P.z + j.WR.z).toFixed(2),
        AGUA.nada(j) ? 'nada' : '',
        j.paso ? j.paso.name : '',
      ].join(' ');
    });
  // sin muelle
  await ev(() => {
    __D.c.cred = 80000;
    __D.c.pide.push('progresion:barco', 'cama1');
    setHour(6.1);
    __D.am();
  });
  await W(1500);
  console.log('sin muelle', await barco(), await ev(() => __D.c.pide + ' cajas ' + Object.values(__D.c.cajas)));
  await ev(() => {
    const k = [...__D.B.keys()][0];
    CONSTRUIR.cambiar([[k, null]]);
  });
  await W(800);
  await ev(() => {
    const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'),
      x0 = Math.floor(b.x),
      z0 = Math.floor(b.z) - 8,
      ops = [];
    for (let i = 0; i < 70; i++)
      for (let w = 0; w < 2; w++) {
        const x = x0 + i,
          z = z0 + w;
        if (AGUA.costa(x, z) > -6 && AGUA.nivel - AGUA.piso(x + 0.5, z + 0.5) < 3)
          ops.push(['s|0|' + x + '|' + z, ['tablas', 0]]);
      }
    window.__ops = ops.length;
    CONSTRUIR.cambiar(ops);
  });
  await ev(() => {
    __D.c.pide.push('progresion:barco');
    setHour(6.1);
    __D.am();
  });
  await W(1500);
  const q = (await barco())[0];
  console.log('con muelle', q, 'tablas', await ev(() => __ops));
  // desde el muelle se baja caminando
  const pone = (lx, lz, y, tx, tz) =>
    ev(
      ([lx, lz, y, tx, tz]) => {
        const m = [...__D.B.values()][0],
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          w = (a, b) => [m.x + a * c + b * s, m.z - a * s + b * c],
          [x, z] = w(lx, lz),
          [X, Z] = w(tx, tz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = y;
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = -0.3;
        j.CAM.fp = true;
      },
      [lx, lz, y, tx, tz],
    );
  await ev(() => {
    MOTOR.mandos.push({
      orden: 99,
      fn: (i, o) => {
        if (!i && window.MM) {
          o.f = MM[0];
          o.s = MM[1];
        }
      },
    });
  });
  const lado = await ev(() => {
    const m = [...__D.B.values()][0];
    const f = l => {
      const c = Math.cos(m.giro),
        s = Math.sin(m.giro);
      return CONSTRUIR.suelo(m.x + l * c, m.z - l * s, 0.3);
    };
    return f(2) > -0.5 ? 1 : -1;
  });
  await pone(lado * 2.3, -1, 0.2, 0, -1);
  await W(1200);
  console.log('en el muelle', await yo());
  await foto(1);
  await ev(() => {
    window.MM = [1, 0];
  });
  await W(900);
  await ev(() => {
    window.MM = [0, 0];
  });
  await W(600);
  console.log('bajó al barco', await yo());
  await foto(2);
  await pone(lado * 0.6, -1, 0, lado * 4, -1);
  await W(900);
  console.log('cartel', await p.E1());
  await W(1800);
  console.log('subió al muelle', await yo());
  // al agua, y por la escalerita
  await pone(0.78, -7, 0, 0.78, -3);
  await W(1800);
  console.log('agua', await yo());
  await ev(() => {
    window.MM = [1, 0];
  });
  for (let i = 0; i < 6; i++) {
    await W(900);
    console.log(' ', await yo());
  }
  await ev(() => {
    window.MM = [0, 0];
  });
  await pone(-lado * 3.2, 0.3, 0, 0, 0.3);
  await W(1800);
  console.log('agua al costado', await yo());
  await ev(() => {
    window.MM = [1, 0];
  });
  await W(1200);
  console.log(' contra el casco', await yo());
  await ev(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })));
  await W(2500);
  await ev(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })));
  await ev(() => {
    window.MM = null;
  });
  console.log(' con espacio', await yo());
  // otra base, a 3 km
  console.log(
    await ev(() => {
      const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
      let q;
      for (let i = 1; i < 200 && !q; i++)
        for (const s of [1, -1]) {
          const z = b.z + s * (2500 + i * 20);
          for (let x = b.x - 400; x < b.x + 400; x += 4)
            if (Math.abs(AGUA.costa(x, z) + 14) < 3) {
              q = [x, z];
              break;
            }
          if (q) break;
        }
      const [x, z] = q.map(v => +v.toFixed(2)),
        y = +AGUA.piso(x, z).toFixed(2);
      window.Q = [x, z];
      const r = CONSTRUIR.cambiar([
        ['m|conte2', ['progresion:contenedor', 0, x, y, z, 2, 0, 0, 0]],
        ['m|conte3', ['progresion:contenedor', 0, x, y, +(z - 1.9).toFixed(2), 2, 0, 0, 0]],
        ['m|camax2', ['cama1', 0, x - 8, +AGUA.piso(x - 8, z).toFixed(2), z, 0, 0, 0, 0]],
      ]);
      PESCA.poner('m|conte2', [
        ['lubina', 3],
        ['salmon', 5],
      ]);
      PESCA.poner('m|baul', [['lubina', 3]]);
      return [
        q,
        r,
        __D.filasDe(CONSTRUIR.muebles()).map(f => f.map(m => m.clave)),
        __D.cargas(12).map(q => q[0].toFixed(2) + q[1].clave),
      ];
    }),
  );
  await W(3000);
  console.log(
    'waypoints',
    await ev(
      () =>
        localStorage.getItem('ruta-waypoints') ||
        Object.keys(localStorage)
          .filter(k => /waypoints/.test(k))
          .map(k => localStorage[k])
          .join(),
    ),
  );
  await ev(() => {
    const j = JUG[0];
    j.P.x = Q[0] - 6 - j.WR.x;
    j.P.z = Q[1] - 7 - j.WR.z;
    j.P.y = 1;
    j.P.yaw = Math.PI * 0.8;
    j.P.pitch = 0;
    j.CAM.fp = true;
    setHour(12);
  });
  await W(3500);
  await foto(3);
  await W(9000);
  console.log(
    'vendido',
    await ev(() => JSON.stringify([__D.c.ventas, PESCA.adentro('m|conte2').length, PESCA.adentro('m|baul').length])),
  );
  // dormir allá
  await ev(() => {
    const j = JUG[0],
      m = CONSTRUIR.muebles().find(m => m.clave === 'm|camax2');
    j.P.x = m.x + 1.6 - j.WR.x;
    j.P.z = m.z - j.WR.z;
    j.P.y = 0;
    j.P.yaw = Math.atan2(-1.6, 0);
    j.P.pitch = -0.6;
    __D.c.pide.push('progresion:barco', 'heladera');
  });
  await W(1500);
  console.log('cama:', await p.E1());
  await W(7000);
  console.log(
    'despierta',
    await yo(),
    await ev(() => [
      Q,
      __D.DIA.n,
      HOUR.toFixed(1),
      __D.c.pide,
      CONSTRUIR.muebles()
        .filter(m => /caja|barco/.test(m.mueble))
        .map(m => m.mueble + ' ' + m.x.toFixed(0) + ' ' + m.z.toFixed(0)),
    ]),
  );
  await foto(4);
  await ev(() => {
    const j = JUG[0],
      m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
    j.P.x = m.x - 6 - j.WR.x;
    j.P.z = m.z - j.WR.z;
    j.P.y = 1;
    j.P.yaw = Math.atan2(Q[0] - m.x, m.z - Q[1]);
    j.P.pitch = 0;
  });
  await W(2500);
  await foto(5);
  console.log(p.E.slice(0, 6));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
