
// ==================== sin ruta ====================
// Las partidas nuevas son un lugar donde todavía no hizo nada nadie: no hay ruta. La de antes la conserva, porque ya hay cosas al costado.
// uSr corre la ruta lejísimos en cada dibujo que la tiene en cuenta: 0 está, 99 no está
const sinRuta = () => (visita() ? !!REMOTO?.sinRuta : !!ACTUAL && (ACTUAL.modo === 'progresion' || !!ACTUAL.sinRuta));
let rutaAfuera = false;
{
  const declarar = t => t.replace(/^(#version 300 es\n)/, '$1uniform highp float uSr;\n'),
    correr = (t, que) => (t && t.includes(que) ? t.split(que).join('(' + que + '+uSr)') : t),
    // cambia los dos textos, y solo pide el dato en el que lo usa
    listo = (vs, fs) => ({ vs: vs.includes('uSr') ? declarar(vs) : vs, fs: fs.includes('uSr') ? declarar(fs) : fs });
  for (const n of ['suelo', 'suelo liviano'])
    MOTOR.shader(n, ({ vs, fs }) => {
      for (const q of ['abs(vW.x)', 'abs(w.x)', 'abs(p.x)', 'abs(w.x+uSunK.x*y)']) fs = correr(fs, q);
      return listo(vs.replaceAll('sign(aP.x)*6.95', 'sign(aP.x)*max(0.,6.95-uSr)'), fs);
    });
  for (const n of ['pasto', 'pasto liviano']) MOTOR.shader(n, ({ vs, fs }) => listo(correr(vs, 'abs(bp.x)'), fs));
  // desde el espacio era un hilo
  MOTOR.shader('icaro planeta', ({ vs, fs }) => listo(vs, fs.replace('rl*.85*', 'rl*.85*step(uSr,1.)*')));
  // ni charcos ni salpicaduras donde estaba el asfalto
  MOTOR.shader('*', ({ vs, fs }) =>
    /float ax=abs\(m\.x\);/.test(fs) || vs.includes('step(abs(w.x+uA.w),7.)')
      ? listo(vs.replace('step(abs(w.x+uA.w),7.)', 'step(abs(w.x+uA.w)+uSr,7.)'), fs.replace('float ax=abs(m.x);', 'float ax=abs(m.x)+uSr;'))
      : {},
  );
  MOTOR.luz(u => {
    if (u.uSr) gl.uniform1f(u.uSr, rutaAfuera ? 99 : 0);
  });
  // con sinRuta el motor tampoco dibuja el suelo del campo, y acá sí hace falta
  MOTOR.reemplazar('suelo', antes => v => {
    const s = MUNDO.sinRuta;
    if (rutaAfuera) MUNDO.sinRuta = false;
    antes(v);
    MUNDO.sinRuta = s;
  });
  const camara_ = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const s = MUNDO.sinRuta;
    if (rutaAfuera) MUNDO.sinRuta = false;
    const y = camara_(x, z);
    MUNDO.sinRuta = s;
    return y;
  };
}
function verRuta() {
  const q = sinRuta();
  if (q === rutaAfuera) return;
  rutaAfuera = MUNDO.sinRuta = q;
}
// desde el aire, Ícaro la dibujaba igual
MOTOR.reemplazar('ruta', antes => v => (rutaAfuera ? undefined : antes(v)));
// y en el celular del juego: donde no hay ruta, el fondo es una playa
MOTOR.reemplazar('fondo', antes => () => {
  antes();
  if (!rutaAfuera) return;
  const c = $('fo'),
    g = c.getContext('2d'),
    W = c.width,
    A = c.height,
    y0 = Math.round(A * 0.68),
    im = g.createImageData(W, A - y0),
    luz = [0, 1, 2].map(i => Math.min(1.1, AMB[i] + SUNC[i] * 0.8));
  for (let y = 0; y < A - y0; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        d = y / (A - y0),
        n = azar(x, y),
        orilla = 0.44 + 0.05 * Math.sin(x * 0.07) + 0.025 * Math.sin(x * 0.19 + 1);
      let q;
      if (d < orilla) {
        const k = Math.floor((d / orilla) * 4 + n * 0.8) / 4;
        q = [0.07 + 0.16 * k, 0.24 + 0.24 * k, 0.36 + 0.14 * k];
        if (n > 0.965) q = [0.55, 0.7, 0.74];
      } else if (d < orilla + 0.035) q = [0.92, 0.95, 0.95];
      else if (d < orilla + 0.12) q = [0.5, 0.42, 0.29];
      else q = n < 0.3 ? [0.72, 0.62, 0.43] : [0.78, 0.68, 0.48];
      for (let k = 0; k < 3; k++) im.data[i + k] = Math.min(255, q[k] * luz[k] * 255);
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, y0);
});
