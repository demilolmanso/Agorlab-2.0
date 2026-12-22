// AJUSTES: el panel que muestra todos los ajustes que declararon las piezas con MOTOR.ajuste. Tecla O.
// No hay que tocarlo para sumar uno nuevo: aparece solo.
MOTOR.pieza('ajustes', ['interfaz']);

MOTOR.estilo(
  `#al{overflow:auto;display:flex;flex-direction:column;gap:16px;padding:2px}.ra{display:grid;grid-template-columns:1fr auto;gap:6px 10px;color:#dfe5ec}.ra output{font-variant-numeric:tabular-nums;color:#ffc56b}.ra input,.ra .se{grid-column:1/-1}.ra input{width:100%;height:24px;margin:0;accent-color:#ffc56b;touch-action:pan-y}.se{display:flex;gap:8px}.se .b{flex:1}.se.par{display:grid;grid-template-columns:1fr 1fr}.ck{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#dfe5ec;min-height:28px}.ck input{width:20px;height:20px;margin:0;accent-color:#ffc56b}#al input:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}`,
);
const panelAjustes = MOTOR.panel('aj', {
  titulo: 'Ajustes',
  tecla: 'KeyO',
  boton: 'ha',
  orden: 60,
  icono: [
    '..#........',
    '.###.......',
    '###########',
    '.###.......',
    '..#.....#..',
    '.......###.',
    '###########',
    '.......###.',
    '...#....#..',
    '..###......',
    '###########',
  ],
  alAbrir: () => document.body.classList.add('ajustando'),
  alCerrar: () => document.body.classList.remove('ajustando'),
});
MOTOR.ayuda(140, 'O ajustes');

MOTOR.cuando(
  'listo',
  () => {
    const lista = MOTOR.ajustes.filter(a => !a.celular || MOBILE).sort((a, b) => a.orden - b.orden),
      pinta = [];
    const al = MOTOR.seccion('aj', 10, '<div id="al"></div>', () => pinta.forEach(f => f())).firstChild;
    for (const a of lista) {
      const d = document.createElement(a.tipo === 'opciones' ? 'div' : 'label'),
        id = 'a_' + a.id;
      if (a.tipo === 'rango') {
        d.className = 'ra';
        d.innerHTML = `<span></span><output></output><input id="${id}" type="range" min="${a.min}" max="${a.max}" step="${a.paso}">`;
        const e = d.querySelector('input');
        e.addEventListener('input', () => MOTOR.cambiar(a.id, +e.value));
        e.addEventListener('change', () => e.blur());
        // si el dedo empezó acá pero era para deslizar el panel, el valor vuelve a como estaba
        let antes = 0;
        e.addEventListener('pointerdown', () => (antes = AJ[a.id]), true);
        e.addEventListener('pointercancel', () => {
          e.blur();
          MOTOR.cambiar(a.id, antes);
        });
        pinta.push(() => {
          if (document.activeElement !== e || +e.value !== AJ[a.id]) e.value = AJ[a.id];
          d.querySelector('output').textContent = a.mostrar ? a.mostrar(AJ[a.id]) : AJ[a.id];
        });
      } else if (a.tipo === 'si') {
        d.className = 'ck';
        d.innerHTML = `<span></span><input id="${id}" type="checkbox">`;
        const e = d.querySelector('input');
        e.addEventListener('change', () => {
          e.blur();
          MOTOR.cambiar(a.id, e.checked);
        });
        pinta.push(() => (e.checked = AJ[a.id]));
      } else {
        d.className = 'ra';
        d.innerHTML = `<span id="l_${a.id}"></span><div class="se" role="group" aria-labelledby="l_${a.id}"></div>`;
        if (a.opciones.length > 3) d.querySelector('.se').classList.add('par');
        a.opciones.forEach((t, i) => {
          const b = document.createElement('button');
          b.className = 'b';
          b.type = 'button';
          b.dataset.c = i;
          b.textContent = t;
          b.addEventListener('click', () => {
            b.blur();
            MOTOR.cambiar(a.id, i);
          });
          d.querySelector('.se').append(b);
          pinta.push(() => b.setAttribute('aria-pressed', String(AJ[a.id] === i)));
        });
      }
      d.querySelector('span').textContent = a.texto;
      al.append(d);
    }
    const r = document.createElement('button');
    r.id = 'ar';
    r.className = 'b';
    r.type = 'button';
    r.textContent = 'Volver a lo original';
    al.append(r);
    r.addEventListener('click', () => {
      r.blur();
      for (const a of lista) if (AJ[a.id] !== a.original) MOTOR.cambiar(a.id, a.original);
    });
  },
  90,
);
MOTOR.cuando('ajuste', () => panelAjustes.pintar());
