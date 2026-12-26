// la pantalla de carga: que nada se vea antes del menú. Una foto cada 100 ms. node carga.js
const B = require('./base');
(async () => {
  await B.server(8281);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8281 });
  await p.setViewportSize({ width: 1366, height: 640 });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 30,
    downloadThroughput: 900000,
    uploadThroughput: 900000,
  });
  const F = [];
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, everyNthFrame: 1 });
  cdp.on('Page.screencastFrame', f => {
    F.push(Buffer.from(f.data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  const t = Date.now();
  await p.goto('http://127.0.0.1:8281/lands/', { waitUntil: 'commit' });
  await p.waitForFunction(() => document.getElementById('prIni')?.hidden === false && !document.getElementById('carga'), null, {
    timeout: 60000,
  });
  console.log('menú a los', Date.now() - t, 'ms');
  await p.waitForTimeout(1500);
  await cdp.send('Page.stopScreencast');
  const n = F.length;
  console.log(n, 'cuadros');
  for (let i = 0; i < 9; i++) {
    const k = Math.round((i * (n - 1)) / 8);
    require('fs').writeFileSync(B.foto('carga' + i + '.jpg'), F[k]);
  }
  console.log(JSON.stringify(await p.fallas()), p.E.slice(0, 3));
  await p.evaluate(() => PANELES.mods.abrir());
  await p.waitForTimeout(800);
  console.log('app Mods:', await p.evaluate(() => PANELES.mods.el.innerText.replace(/\n+/g, ' | ').slice(0, 400)));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
