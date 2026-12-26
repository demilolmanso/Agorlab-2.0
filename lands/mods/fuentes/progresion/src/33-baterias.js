
// ==================== las baterías en la mano ====================
// Una batería del mod Electrical se agarra (agachado) y se lleva: a otra base, o al barco. Lo que tiene de carga va con ella, en CUENTA.bat
const BATE = 'electrical:bateria',
  LUGAR_B = 10, // cuántas entran en un barco
  libreB = l => Array.from({ length: LUGAR_B }, (_, i) => i).findIndex(i => !l.some(q => q[2] === i)),
  RAYA_B = n => (n < 0.02 ? 0 : Math.min(4, Math.ceil(n * 4 - 0.02))),
  // con sus rayitas prendidas: n, de 0 a 4
  mallaBate = n =>
    malla('bate' + n, () => {
      let i = 0;
      return conColores(
        pegar(
          ...(window.ELECTRICAL?.PARTES_B || []).map(([x, y, z, w, h, d, c]) => {
            const raya = c === '#4dd07a' ? i++ >> 1 : -1;
            return cajaB([x, y, z], [w, h, d], Math.min(w, h, d) * 0.12, c === 'c' ? '#f1eee6' : raya >= n ? '#23272c' : c);
          }),
        ),
      );
    }),
  cargaMano = k => (CUENTA.bat[k] || 0) / 1e4;
window.PESCA.llevar('bateria', {
  mueble: BATE,
  nombre: 'Batería',
  radio: 0.2,
  detalle: k => 'al ' + Math.round(cargaMano(k) * 100) + ' %',
  enMano: k => {
    const c = MOTOR.cosa({ malla: mallaBate(0), sombra: false });
    return {
      mover: (x, y, z, giro) => Object.assign(c, { malla: mallaBate(RAYA_B(cargaMano(k))), x, y: y - 0.3, z, giro }),
      quitar: () => c.quitar(),
    };
  },
});
if (window.ELECTRICAL)
  Object.assign(window.ELECTRICAL, {
    antes: {
      texto: () => (progresion() && agachado() && T.manoLibre() ? 'Agarrar' : ''),
      hacer(m) {
        pedir('bat', m.clave);
        T.tomar(m);
      },
    },
    trae(k) {
      const c = CUENTA.bat[k];
      if (!progresion() || visita() || c === undefined) return;
      delete CUENTA.bat[k];
      contarCuenta();
      return c / 1e4;
    },
  });
