// AHORRO: tope de cuadros por segundo, para que la compu no se caliente ni gaste batería de más.
// En automático: 30 con batería, 60 enchufada. En el celular, sin tope. Si se saca, el juego va siempre a todo lo que dé.
MOTOR.pieza('ahorro', ['interfaz']);

MOTOR.ajuste({
  id: 'fps',
  orden: 42,
  texto: 'Cuadros por segundo (menos calienta menos)',
  tipo: 'opciones',
  opciones: ['Automático', '30', '60', 'Sin tope'],
  original: 0,
});
const AHO = { bateria: false, sigue: 0 };
MOTOR.cuando('listo', () => {
  if (MOBILE || !navigator.getBattery) return;
  navigator
    .getBattery()
    .then(b => {
      const ver = () => {
        AHO.bateria = !b.charging;
        if (!AHO.bateria || AJ.fps || leer('aviso-bateria')) return;
        poner('aviso-bateria', '1');
        aviso('Con batería va a 30 cuadros, para que no se caliente. Se cambia en Ajustes', 6000);
      };
      b.addEventListener('chargingchange', ver);
      ver();
    })
    .catch(() => {});
});
const topeCuadros = () => [MOBILE ? 0 : AHO.bateria ? 30 : 60, 30, 60, 0][AJ.fps];
// ¿este cuadro se dibuja o se saltea? El margen es porque la pantalla nunca avisa justo a tiempo
MOTOR.saltear = ms => {
  const f = topeCuadros();
  if (!f) return false;
  const cada = 1000 / f;
  if (ms < AHO.sigue - 3) return true;
  AHO.sigue = ms > AHO.sigue + cada ? ms + cada : AHO.sigue + cada;
  return false;
};
