// MEDIDOR: cuadros por segundo y cuánto tarda cada pase en la placa de video. Tecla F.
MOTOR.pieza('medidor', ['graficos', 'interfaz']);

MOTOR.estilo(
  `#md{position:fixed;left:12px;top:66px;margin:0;color:#fff;background:#05090fd0;padding:10px 12px;border-radius:8px;font:12px/1.45 ui-monospace,Consolas,monospace;pointer-events:none}`,
);
const md = MOTOR.html('<pre id="md" hidden></pre>');
const TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2'),
  // cuál placa usa el navegador: en una compu con dos, puede ser la chica
  PLACA = (() => {
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
      .replace(/^ANGLE \([^,]*, *| Direct3D.*$|\)$/g, '')
      .slice(0, 46);
  })(),
  MD = { on: false, q: null, p: [], ms: {}, n: 0, t: 0, cpu: 0 };
tick = k => {
  if (!MD.on || !TQ) return;
  if (k && VI) k += ' J2';
  if (MD.q) {
    gl.endQuery(TQ.TIME_ELAPSED_EXT);
    MD.p.push(MD.q);
    MD.q = null;
  }
  if (k && MD.p.length < 64) {
    MD.q = [k, gl.createQuery()];
    gl.beginQuery(TQ.TIME_ELAPSED_EXT, MD.q[1]);
  }
};
function medir(ms, cpu) {
  if (!MD.on) return;
  MD.n++;
  MD.cpu += cpu;
  const bad = TQ && gl.getParameter(TQ.GPU_DISJOINT_EXT);
  while (MD.p.length && gl.getQueryParameter(MD.p[0][1], gl.QUERY_RESULT_AVAILABLE)) {
    const [k, q] = MD.p.shift(),
      v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
    if (!bad) MD.ms[k] = MD.ms[k] === undefined ? v : MD.ms[k] * 0.9 + v * 0.1;
    gl.deleteQuery(q);
  }
  if (ms - MD.t > 500) {
    const f = (MD.n * 1000) / (ms - MD.t),
      L = [
        'FPS ' + f.toFixed(0) + ' (' + (1000 / f).toFixed(1) + ' ms)',
        'procesador ' + (MD.cpu / MD.n).toFixed(1) + ' ms',
        'imagen ' + bw + ' x ' + bh,
        PLACA,
      ];
    if (TQ) {
      let s = 0;
      for (const k in MD.ms) s += MD.ms[k];
      L.push('placa ' + s.toFixed(1) + ' ms');
      const l = Object.entries(MD.ms).sort((a, b) => b[1] - a[1]);
      for (const [k, v] of l.filter(q => q[1] >= 0.3)) L.push('  ' + k + ' ' + v.toFixed(1));
    } else L.push('(este navegador no deja medir la placa)');
    md.textContent = L.join('\n');
    MD.t = ms;
    MD.n = 0;
    MD.cpu = 0;
  }
}
MOTOR.cuando('medir', medir);
function medidor(v) {
  MD.on = v;
  md.hidden = !v;
  MD.t = performance.now();
  MD.n = 0;
  MD.cpu = 0;
  MD.ms = {};
}
MOTOR.ajuste({ id: 'med', orden: 90, texto: 'Medidor de rendimiento', tipo: 'si', original: false, alCambiar: medidor });
MOTOR.tecla('KeyF', () => MOTOR.cambiar('med', !AJ.med));
MOTOR.cuando('listo', () => {
  if (AJ.med) medidor(true);
});
