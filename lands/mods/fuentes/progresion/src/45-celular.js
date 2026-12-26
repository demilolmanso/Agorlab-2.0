
// ==================== qué se ve en el celular ====================
// En progresión las apps van apareciendo cuando hacen falta. Los Mensajes, en cualquier modo, solo si se juega con alguien
const guardadoDe = k => (DEL_DIA.has(k) ? DEL_DIA.get(k) : leer(k)) || '',
  hayMueble = r => C.muebles().some(m => r.test(m.mueble)),
  SE_VE = {
    // un mundo con ruta no tiene planeta que mostrar
    mapa: () => !!MUNDO_P,
    chat: () => NET.on || !!NET.cod,
    playa: () => !progresion(),
    clima: () => !progresion(),
    // cuando entra la primera plata
    construir: () => !progresion() || CUENTA.cred > 0 || Object.keys(CUENTA.inv).length > 0 || /\["[psat]\|/.test(C.exportar()),
    // con el primer plato que se come
    cocina: () => !progresion() || visita() || guardadoDe('cocina-recetas').length > 4,
    tele: () => !progresion() || hayMueble(/tele|lona|pantalla|proyector/),
    electrical: () => !progresion() || hayMueble(/^electrical:/),
  };
MOTOR.estilo('body.progre #hr,body.progre #hp,body.progre .ac>p{display:none}#tl button[hidden]{display:none!important}');
function verApps() {
  for (const id in PANELES) {
    const p = PANELES[id],
      // en progresión el celular tiene la hora, la Tienda, Pesca y Música, y Mensajes si hay alguien. Lo demás está en la pausa
      si = !p.app || ((!progresion() || EN_CEL.includes(id)) && (!SE_VE[id] || !!SE_VE[id]()));
    if (p.app && p.app.hidden === si) {
      p.app.hidden = !si;
      if (!si && p.abierto) PANELES.ini.abrir();
    }
  }
}
MOTOR.cuando('panel', () => verApps());
MOTOR.cuando('red', () => verApps());
let appsT = 9; // la primera vez, enseguida
MOTOR.cuando('cuadro', dt => {
  if ((appsT += dt) < 1.2) return;
  appsT = 0;
  verApps();
  window.PESCA.espera = progresion() ? [5, 30] : null;
});

// ---------- qué día es, abajo de la hora ----------
MOTOR.seccion('ini', 11, '<p id="prDia" hidden></p>', () => {
  const p = $('prDia');
  p.hidden = !progresion();
  p.textContent = 'Día ' + DIA.n;
});
MOTOR.estilo('body.progre #prDia{position:relative;margin:6px auto auto;font:700 24px/1.2 system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #0007;text-align:center}');
let diaVisto = 0;
MOTOR.cuando('cuadro', () => {
  if (diaVisto === DIA.n) return;
  diaVisto = DIA.n;
  MOTOR.pintar('ini');
});

// ---------- en progresión no se vuela ----------
// El ajuste de cada uno queda como estaba: solo se lee apagado mientras se juega así
if ('vuelo' in AJ) {
  let mio = AJ.vuelo,
    era = null;
  Object.defineProperty(AJ, 'vuelo', {
    configurable: true,
    // sin enumerar: así, al guardar otro ajuste, este no se pisa
    enumerable: false,
    get: () => (progresion() ? false : mio),
    set: v => {
      mio = v;
      AJG.vuelo = v;
    },
  });
  MOTOR.cuando('cuadro', () => {
    const q = progresion();
    if (q === era) return;
    era = q;
    MOTOR.avisar('ajuste', 'vuelo', AJ.vuelo);
  });
}
// ni avisos ni perillas de algo que no está
MOTOR.tecla('KeyX', () => (progresion() ? 'alto' : undefined), 5);
MOTOR.estilo('body.progre label:has(#a_vuelo),body.progre #vuq{display:none!important}');
