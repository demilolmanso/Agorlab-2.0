// PANTALLA DIVIDIDA: dos jugadores en la misma compu. El 2 usa flechas (o joystick, con la pieza "joystick").
MOTOR.pieza('dividida', ['multijugador', 'andar', 'piel']);

function dividir(v) {
  if (v === DIV) return;
  if (v) {
    MOTOR.avisar('dividir');
    const j = nuevoJug(false);
    DIV = true;
    usarSkin(skinDe(1), j);
  } else sacarJug();
  MOTOR.avisar('dividida', DIV);
  MOTOR.pintar('p2');
}
MOTOR.cuando('conectando', () => dividir(false)); // en línea no se divide
MOTOR.mando((i, o, dt) => {
  if (!DIV || i !== 1) return;
  o.f += (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0);
  P.yaw += ((K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0)) * 2.3 * dt;
  o.run = o.run || !!K.ShiftRight;
});
const salta2 = () => {
  if (DIV && !PANELES.p2.el.contains(document.activeElement)) JUG[1].P.jq = true;
};
MOTOR.tecla('Enter', salta2);
MOTOR.tecla('NumpadEnter', salta2);

const secDiv = MOTOR.seccion(
  'p2',
  30,
  `<button id="pd" class="b g" type="button">Pantalla dividida</button>
<p id="pt" hidden>Jugador 1: WASD y mouse. Jugador 2: joystick, o flechas para moverse y girar, Shift derecho para correr, Enter para saltar y 7 a 0 para los gestos.</p>
<button id="ps" class="b" type="button" hidden>Skin del jugador 2</button>`,
  () => {
    $('pd').textContent = DIV ? 'Volver a un jugador' : 'Pantalla dividida';
    $('pd').hidden = MOBILE || NET.on || !!NET.cod;
    $('pt').hidden = !DIV;
    $('ps').hidden = !(DIV && PANELES.sk);
  },
);
$('pd').addEventListener('click', () => {
  dividir(!DIV);
  $('pd').blur();
});
$('ps').addEventListener('click', () => PANELES.sk.abrir(1));
