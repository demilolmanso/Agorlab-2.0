// Lo que comparten las pruebas: un servidor chiquito, el navegador sin ventana y atajos para jugar. Ver LEEME.md
const { chromium } = require('playwright'),
  fs = require('fs'),
  http = require('http'),
  path = require('path');
const R = path.join(__dirname, '../../..');
exports.server = (port = 8130) =>
  new Promise(ok =>
    http
      .createServer((q, s) => {
        const u = decodeURIComponent(q.url.split('?')[0]);
        let f = path.join(R, u);
        if (f.endsWith('/')) f += 'index.html';
        if (!fs.existsSync(f)) {
          s.statusCode = 404;
          return s.end('no');
        }
        const e = path.extname(f);
        s.setHeader(
          'content-type',
          { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' }[e] ||
            'application/octet-stream',
        );
        s.end(fs.readFileSync(f));
      })
      .listen(port, ok),
  );
exports.abrir = async (o = {}) => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: [
      '--use-gl=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-features=WebRtcHideLocalIpsWithMdns',
    ],
  });
  return b;
};
exports.pagina = async (b, o = {}) => {
  const c = await b.newContext(
    o.cel
      ? { viewport: o.cel, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }
      : { viewport: { width: 1000, height: 600 } },
  );
  const p = await c.newPage();
  p.E = [];
  p.on('pageerror', e => p.E.push('PE ' + e.message + (e.stack || '').slice(0, 300)));
  p.on('console', m => m.type() === 'error' && !/ERR_|404|TUNNEL/.test(m.text()) && p.E.push(m.text().slice(0, 400)));
  if (o.peer)
    await c.route('https://cdnjs.cloudflare.com/**', r =>
      r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(require.resolve('peerjs/dist/peerjs.min.js'), 'utf8') }),
    );
  const mods = (o.mods || [])
    .filter(n => !/^(construir|pesca|cocina|electrical|chat|waypoints|progresion)$/.test(n))
    .map(n => fs.readFileSync(R + '/lands/mods/' + n + '.landsmod', 'utf8'));
  await p.addInitScript(
    ([m, mundo, peer, nom]) => {
      if (!localStorage.getItem('puse')) {
        localStorage.setItem('puse', '1');
        localStorage.setItem('ruta-ajustes', '{"gra":0}');
        localStorage.setItem('ruta-nombre', nom);
        localStorage.setItem('ruta-mods', JSON.stringify(m.map(t => ({ t, on: true }))));
        for (const k in mundo) localStorage.setItem('ruta-' + k, mundo[k]);
      }
      if (peer) window.RUTA_PEER = { host: '127.0.0.1', port: peer, path: '/', secure: false, config: { iceServers: [] } };
    },
    [mods, o.mundo || {}, o.peer || 0, o.nom || 'Demi'],
  );
  p.listo = async (ms = 60000) => {
    await p.waitForFunction(
      () => typeof MODS !== 'undefined' && typeof T0 !== 'undefined' && (T0 > 0 || !document.getElementById('prIni')?.hidden),
      null,
      { timeout: ms },
    );
    await p.waitForTimeout(1500);
  };
  p.ir = async () => {
    await p.goto(`http://127.0.0.1:${o.port || 8130}/lands/` + (o.hash || ''));
    await p.listo();
  };
  p.fallas = () => p.evaluate(() => MODS.puestos.map(x => [x.id, x.version, x.falla || 'ok']));
  p.boton = async t => {
    if (t === 'Empezar') {
      await p.boton0('Seguir');
      await p.waitForTimeout(500);
      await p.boton0('Listo');
      await p.waitForTimeout(700);
      await p.boton0('Empezar acá');
      // las pruebas de la camioneta ponen la suya y vuelan. Con { deCero: true } queda lo que trae la partida nueva
      // (recién a los dos segundos y medio: al arrancar, a quien no tiene camioneta se le da una)
      if (!o.deCero) await p.waitForTimeout(2500);
      if (!o.deCero)
        await p.evaluate(() => {
          if (!window.TALAR || !window.CONSTRUIR) return;
          CONSTRUIR.cambiar([['m|camioneta', null]]);
          for (const k of ['nave1', 'nave2', 'nave3', 'nave9']) TALAR.cuenta.av['m|' + k] = 1;
        });
      return;
    }
    return p.boton0(t);
  };
  p.boton0 = t =>
    p.evaluate(t => {
      const b = [...document.querySelectorAll('#prIni button')].find(b => b.textContent.includes(t));
      if (!b) throw new Error('no hay ' + t);
      b.click();
    }, t);
  p.mirar = (x, y, z, ox, oz) =>
    p.evaluate(
      ([x, y, z, ox, oz]) => {
        const j = JUG[0];
        j.P.x = ox - j.WR.x;
        j.P.z = oz - j.WR.z;
        j.P.yaw = Math.atan2(x - ox, oz - z);
        j.P.pitch = Math.atan2(y - 1.535, Math.hypot(x - ox, z - oz));
        j.CAM.fp = true;
        j.CAM.c = 0;
      },
      [x, y, z, ox, oz],
    );
  p.us = () =>
    p.evaluate(() => {
      const b = document.getElementById('coUsa');
      return b.hidden ? null : b.textContent;
    });
  p.E1 = async () => {
    const t = await p.us();
    await p.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
      dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
    });
    await p.waitForTimeout(900);
    return t;
  };
  return p;
};

const FOTOS = path.join(require('os').tmpdir(), 'lands-fotos');
fs.mkdirSync(FOTOS, { recursive: true });
exports.foto = n => path.join(FOTOS, n);
