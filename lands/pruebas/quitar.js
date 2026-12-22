// saca de a una cada pieza opcional y mira que el juego siga andando
const RAIZ = require('path').join(__dirname, '..');
const { chromium } = require('playwright'),
  fs = require('fs'),
  vm = require('vm');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const src = fs.readFileSync(RAIZ + '/juego/juego.js', 'utf8');
  const L = [...src.matchAll(/'([\w-]+\/[\w-]+)', *(\/\/ \*)?/g)].map(m => [m[1], !!m[2]]);
  const op = L.filter(x => !x[1]).map(x => x[0]);
  console.log('opcionales:', op.join(' '));
  const pr = async (sac, mob) => {
    const p = await b.newPage(
      mob ? { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true } : { viewport: { width: 500, height: 320 } },
    );
    const E = [];
    p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    p.on('console', m => {
      if (m.type() === 'error' || (/WebGL.*(ERROR|INVALID|WARNING)/.test(m.text()) && !/ReadPixels/.test(m.text())))
        E.push(m.text().slice(0, 200));
    });
    await p.route('**/juego/juego.js', r =>
      r.fulfill({ contentType: 'text/javascript', body: sac.reduce((s, q) => s.replace(new RegExp(`'${q}',`), ''), src) }),
    );
    await p.goto('http://127.0.0.1:9790/index.html');
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      try {
        for (const k of [
          'KeyW',
          'KeyK',
          'KeyJ',
          'KeyO',
          'Escape',
          'KeyF',
          'KeyF',
          'KeyV',
          'KeyC',
          'KeyC',
          'KeyR',
          'Digit1',
          'KeyT',
          'KeyT',
          'KeyG',
          'KeyH',
        ])
          dispatchEvent(new KeyboardEvent('keydown', { code: k }));
        if (MOBILE) {
          AJ.gra = 0;
          fit();
        }
        for (let i = 0; i < 40; i++) step(1 / 60);
        MOTOR.avisar('cuadro', 0.016);
        for (let i = 0; i < 9; i++) draw(5 + i);
        const c = document.createElement('canvas');
        c.width = c.height = 8;
        const g = c.getContext('2d');
        draw(20);
        g.drawImage(cv, 0, 0, 8, 8);
        const d = g.getImageData(0, 0, 8, 8).data;
        let s = 0;
        for (let i = 0; i < 256; i++) s += d[i];
        return ['luz', (s / 256) | 0, 'gl', gl.getError()];
      } catch (e) {
        return e.message;
      }
    });
    console.log(
      (sac.join('+') || 'todas').padEnd(46),
      mob ? 'celu' : 'compu',
      JSON.stringify(r),
      E.length ? E.slice(0, 3) : 'ok',
    );
    await p.close();
  };
  const http = require('http'),
    path = require('path');
  http
    .createServer((q, r) => {
      try {
        const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
        r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html');
        r.end(fs.readFileSync(f));
      } catch (e) {
        r.statusCode = 404;
        r.end();
      }
    })
    .listen(9790, '127.0.0.1');
  await pr([]);
  await pr([], true);
  for (const q of op) for (const celu of [false, true]) await pr([q], celu);
  const red = op.filter(x => x.startsWith('red/'));
  await pr(red);
  await pr([
    ...red,
    'pantalla/guardarropa',
    'pantalla/ajustes',
    'motor/medidor',
    'controles/gestos',
    'controles/tactil',
    'controles/joystick',
  ]);
  await pr(op);
  await pr(op, true);
  await pr(['controles/gestos'], true);
  await pr(red, true);
  await b.close();
  process.exit();
})();
