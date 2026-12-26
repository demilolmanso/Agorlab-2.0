const B = require('./base');
(async () => {
  await B.server(8203);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8203 });
  await p.ir();
  const lista = () =>
    p.evaluate(() => {
      const i = document.getElementById('prIni');
      return i.hidden
        ? '(jugando)'
        : [...i.querySelectorAll('.prP b,h2,.prC>button')].map(e => e.innerText.split('\n')[0]).join(' / ');
    });
  const f11 = async n =>
    console.log(
      'F11 en',
      n,
      '| la deja pasar:',
      await p.evaluate(() => {
        const e = new KeyboardEvent('keydown', { key: 'F11', code: 'F11', cancelable: true, bubbles: true });
        document.body.dispatchEvent(e);
        return !e.defaultPrevented;
      }),
    );
  console.log('al abrir |', await lista());
  await f11('inicio');
  const crea = async () => {
    await p.boton('Nueva partida');
    await p.waitForTimeout(200);
    await p.boton('Empezar');
    await p.waitForTimeout(3000);
    await p.listo();
    await p.waitForTimeout(3000);
  };
  await crea();
  await p.reload();
  await p.listo();
  console.log('con una nueva |', await lista());
  const opc = () => p.evaluate(() => [...document.querySelectorAll('#prIni .prM')].map(b => b.getAttribute('aria-label')));
  console.log(await opc());
  const borra = async i => {
    await p.evaluate(i => document.querySelectorAll('#prIni .prM')[i].click(), i);
    await p.waitForTimeout(200);
    console.log('opciones |', await lista());
    await p.evaluate(() => [...document.querySelectorAll('#prIni button')].find(b => b.innerText == 'Borrarla').click());
    await p.waitForTimeout(200);
    await p.evaluate(() => [...document.querySelectorAll('#prIni button')].find(b => /Sí, borrarla/.test(b.innerText)).click());
    await p.waitForTimeout(3500);
    await p.listo();
    console.log(
      'después |',
      await lista(),
      '|',
      await p.evaluate(() => [ACTUAL_?.(), localStorage.length].join()).catch(() => ''),
    );
  };
  await borra(0);
  await borra(0);
  await p.screenshot({ path: B.foto('b1.png') });
  await p.reload();
  await p.listo();
  console.log('vacío, recargado |', await lista());
  await crea();
  console.log('nueva después de borrar todo |', await lista(), await p.evaluate(() => CONSTRUIR.muebles().length));
  await p.reload();
  await p.listo();
  console.log(await lista());
  await p.boton('planeta').catch(() => {});
  await p.waitForTimeout(4000);
  console.log(await lista());
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  await f11('pausa');
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
