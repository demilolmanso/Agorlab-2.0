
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
