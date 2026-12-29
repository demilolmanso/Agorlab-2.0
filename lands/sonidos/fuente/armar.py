# Arma lands/sonidos/ con grabaciones de verdad. Uso: python3 armar.py <carpeta con filmcow/, moodist/ y blanket/>
#   git clone --depth 1 https://github.com/mcdoolz/filmcow-recorded-sounds filmcow ; .../remvze/moodist ; .../rafaelmardojai/blanket
# Salen: banco.bin (todos los golpes, uno atrás del otro, en mp3), banco.json (dónde está cada uno) y bucles/*.mp3 (los que se repiten).
# Cada receta: (cuántas tomas, segundos como mucho, capas). Una capa es (grabación, cuánto en dB, y a qué velocidad, cuándo entra, filtros).
import sys, os, re, glob, json, subprocess
from onda import *
F, A = sys.argv[1], os.path.dirname(os.path.abspath(__file__)) + '/..'
FC = {}
for f in glob.glob(F + '/filmcow/?/*.wav'): FC.setdefault(re.sub(r'[ _-]*\d*\.wav$', '', os.path.basename(f)), []).append(f)
from scipy.signal import butter, sosfilt, resample
def filtro(x, lp=None, hp=None):
    if hp: x = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), x)
    if lp: x = sosfilt(butter(2, lp, 'low', fs=SR, output='sos'), x)
    return x
def ritmo(x, r): return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), filtro(x, lp=min(SR * .45, SR * .45 / max(1, r))))
def tope(x, ms=10):
    e, _ = env(x, ms); return e.max()
memo = {}
SECAS = {'gun fired no bullets', 'gun hit', 'body hits metal', 'metal hit', 'wood and metal cabinet opened', 'gas canister dropped', 'plate placed on shelf'}
# las tomas de una grabación: las más limpias y de largo parecido, siempre las mismas
def tomas(q, desde):
    k = (q, desde)
    if k in memo: return memo[k]
    if q.startswith('@'):  # un archivo largo con muchos pasos o golpes: se corta en cada uno
        ruta, largo = q[1:].split('|'); x = abrir(F + '/' + ruta); largo = float(largo); e, n = env(x, 10); s = np.convolve(e, np.ones(5) / 5, 'same'); l = []; i = 5
        u = np.percentile(s, 80)
        while i < len(s) - largo * 100:
            if s[i] > u and s[i] == s[max(0, i - 12):i + 12].max(): l.append(x[max(0, i * n - int(.07 * SR)):int(i * n + (largo - .07) * SR)]); i += int(largo * 90)
            i += 1
        l.sort(key=lambda y: -tope(y)); l = l[len(l) // 10:][:14]
    elif q.startswith('='):  # pedazos elegidos a mano: archivo|desde|largo;desde|largo
        ruta, resto = q[1:].split('|', 1); x = abrir(F + '/' + ruta); l = [x[int(a * SR):int((a + b) * SR)] for a, b in (map(float, z.split('|')) for z in resto.split(';'))]
    else:
        assert q in FC, q
        l = []
        for f in sorted(FC[q]):
            y = recortar(abrir(f), desde); l.append((medir(y), y))
        md = np.median([m['dura'] for m, _ in l]); l.sort(key=lambda t: abs(np.log(t[0]['dura'] / md)) + t[0]['piso'] / 40); l = [y for _, y in l]
    if q in SECAS:  # sin las que quedan zumbando en una nota
        def nota(y): S = np.abs(np.fft.rfft(y * np.hanning(len(y)))); return S.max() / np.sort(S)[int(len(S) * .98)]
        l = sorted(l, key=nota)[:max(6, len(l) // 2)]
    sanas = [y for y in l if (np.abs(y) > np.abs(y).max() * .985).sum() <= 12]  # sin las que ya vienen reventadas de origen
    if len(sanas) >= 3: l = sanas
    memo[k] = [y / tope(y) for y in l]
    return memo[k]
def c(q, g=0, r=1, t=0, lp=None, hp=60, desde=-20, i=0, max=None, cae=None): return dict(q=q, g=g, r=r, t=t, lp=lp, hp=hp, desde=desde, i=i, max=max, cae=cae)
# los que tienen que caer justo con lo que se ve (un pie que apoya): arrancan en el golpe, sin el roce de antes
def pegar(o):
    e, n = env(o, 5); i = max(0, int(np.argmax(e > e.max() * .6)) * n - int(.008 * SR)); return o[i:]
def mezclar(capas, k, largo, justo=False, denso=False):
    o = np.zeros(int(SR * (largo + .02)))
    for a in capas:
        l = tomas(a['q'], a['desde']); y = filtro(ritmo(l[(k + a['i']) % len(l)], a['r'] * (1 + .03 * ((k % 3) - 1))), a['lp'], a['hp'])
        if a['max']: y = y[:int(a['max'] * SR)] * np.minimum(1, np.linspace(a['max'] / .05, 0, min(len(y), int(a['max'] * SR))))
        if a['cae']: y = y * np.exp(-np.arange(len(y)) / SR / a['cae'])
        y = y / tope(y) * 10 ** (a['g'] / 20); i = int(a['t'] * SR); y = y[:len(o) - i]; o[i:i + len(y)] += y
    o = recortar(o, -34, -48)
    if justo: o = pegar(o)
    n = min(len(o), int(largo * SR)); o = o[:n]; f = min(n, int(.03 * SR if n < SR * .3 else .09 * SR)); o[-f:] *= np.linspace(1, 0, f) ** 1.5; o[:40] *= np.linspace(0, 1, 40)
    if denso:  # un tiro: el golpe seco queda arriba y el cuerpo sube hasta alcanzarlo, para que sea lo más fuerte del juego
        e = np.sqrt(np.convolve(o ** 2, np.ones(441) / 441, 'same')) + 1e-4; o = o * (e.max() / e) ** .35
        o[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR)); o /= np.abs(o).max(); return np.tanh(o * 2.6) / np.tanh(2.6) * .8
    # parejos de volumen, sin achatar nunca un golpe: si el pico no entra, baja el sonido entero
    return o * min(.3 / tope(o), .85 / np.abs(o).max())
R = {
  # ---- pisar ----
  'pasoPasto': (8, .5, [c('footstep grass', lp=7000, hp=120), c('footstep dirt', -7, lp=900)]),
  'pasoHojas': (8, .55, [c('footstep leaves', lp=9000, hp=150), c('footstep dirt', -8, lp=800)]),
  'pasoTierra': (7, .45, [c('footstep dirt', lp=5000, hp=90)]),
  'pasoArena': (7, .42, [c('footstep dirt', lp=2600, hp=160, r=.92), c('footstep grass light step', -8, lp=3500, hp=700)]),
  'pasoNieve': (8, .5, [c('@moodist/public/sounds/nature/walk-in-snow.mp3|.5', hp=110)]),
  'pasoPiedra': (7, .35, [c('punch soft thud', r=1.25, lp=2500), c('rocks handle', -13, max=.2, hp=500), c('footstep dirt', -12, hp=900)]),
  'pasoMadera': (7, .32, [c('wood hit', r=.62, lp=1500), c('punch soft thud', -3, r=.9, lp=700), c('chair squeak', -26, r=.7, i=2)]),
  'pasoPiso': (7, .28, [c('punch soft thud', r=1.15, lp=1800), c('wood hit', -14, r=.9, lp=2600)]),
  'pasoChapa': (6, .4, [c('body hits metal', lp=1700, max=.35), c('punch soft thud', -4)]),
  'pasoAgua': (7, .7, [c('water splashing small', hp=150), c('splash small', -9, lp=5000)]),
  'pasoLuna': (5, .3, [c('footstep dirt', r=.6, lp=420, hp=50)]),
  'caePasto': (5, .6, [c('land in grass', hp=70), c('body fall', -8, lp=300)]),
  'caeTierra': (4, .6, [c('land in dirt', hp=70), c('body fall', -6, lp=300)]),
  'caeHojas': (5, .65, [c('land in leaves', hp=90), c('body fall', -7, lp=300)]),
  'caeDuro': (5, .5, [c('body fall', lp=1500), c('punch soft thud', -3)]),
  'cuerpo': (7, .7, [c('body fall', lp=2600, hp=50), c('punch soft thud', -6)]),
  'salto': (5, .4, [c('clothing movement', max=.35, hp=200, desde=-8), c('footstep dirt', -8, lp=900)]),
  'arrastre': (4, .8, [c('footstep grass', r=.6, lp=3500), c('clothing movement', -6, max=.7, desde=-8)]),
  'mata': (8, .8, [c('bushes', hp=200)]),
  # ---- la camioneta ----
  'choqueArbol': (5, 1.5, [c('car sedan door shut', r=.7, lp=1400, hp=35), c('body fall with lots of bass', -4, hp=32, max=.6), c('wood hitting tree', -5, r=.72, lp=3800), c('crashing through debris', -13, t=.03, lp=4500), c('bushes', -11, t=.07, i=3)]),
  'choqueDuro': (5, 1.1, [c('car sedan door shut', r=.66, lp=1600, hp=35), c('body fall with lots of bass', -5, hp=32, max=.6), c('gas canister dropped', -13, r=.7, lp=1500), c('crashing through debris', -14, t=.02, lp=3500)]),
  'suspension': (4, .8, [c('car sedan door shut', r=.6, lp=700, hp=32), c('cardboard box hit', -8, r=.8, lp=900), c('chair squeak', -18, t=.09, r=.6)]),
  'atropella': (4, .9, [c('body fall', lp=1800, hp=45), c('car sedan door shut', -3, r=.8, lp=1300), c('clothing movement', -14, t=.05, max=.5)]),
  'autoAbre': (4, .8, [c('car sedan door open', hp=45)]),
  'autoCierra': (5, .6, [c('car sedan door shut', hp=40)]),
  # ---- el revólver ----
  'gatillo': (8, .4, [c('gun fired no bullets', hp=120, lp=4200, desde=-7), c('wood hit', -9, r=1.3, lp=2200, max=.09)]),
  'traba': (6, .16, [c('clicky button', r=.8, lp=6500, hp=250, max=.12), c('gun hit', -12, r=1.3, max=.08, desde=-10)]),
  'revAbre': (4, .7, [c('gun movement', hp=120, desde=-18, max=.65), c('metal latch', -8, lp=5500, max=.4, desde=-12)]),
  'revCierra': (4, .6, [c('gun hit', hp=90, desde=-12, max=.5), c('gun movement', -10, i=5, max=.3)]),
  'revMete': (5, .3, [c('metal button', r=.95, lp=6000, max=.25, desde=-12), c('gun movement', -10, max=.2, i=9, desde=-10)]),
  'revSaca': (5, .35, [c('metal button pop up', lp=6000, max=.3), c('gun movement', -9, max=.2, i=14, desde=-10)]),
  'tiro': (4, 1.9, [c('=moodist/public/sounds/rain/thunder.mp3|.92|3;21.2|3;47.35|3', -2, r=1.7, hp=45, max=1.7), c('car sedan door shut', 0, r=.8, hp=40), c('slap', 1, r=.8, hp=700), c('anvil hit', -15, r=1.5, hp=1200, max=.3), c('match', -8, r=1.6, t=.01, hp=1500, max=.5)]),
  # ---- talar y picar ----
  'hacha': (7, .7, [c('wood hitting tree', r=.92, lp=5500, hp=80, desde=-10), c('cleaver', -5, r=.75, lp=5000), c('punch soft thud', -3, r=.8)]),
  'crujeArbol': (4, 2.6, [c('chair squeak', r=.3, lp=2600, hp=70), c('wood scrape', -12, r=.55, lp=2600, max=2.4), c('wood break', -6, r=.7, t=.5), c('wood break', -4, r=.55, t=1.25), c('wood break', -9, r=.85, t=1.8), c('wood bark friction', -9, r=.5, t=.9)]),
  'caeArbol': (4, 3, [c('body fall with lots of bass', 0, r=.8, hp=30), c('wood large landing on grass', -1, r=.6, lp=3500, hp=45), c('crashing through debris', -8, r=.75, lp=4500), c('wood falling into bush', -7, r=.85, t=.02), c('wood landing in fronds', -10, t=.12), c('leaves rustle', -14, t=.6)]),
  'rama': (6, .8, [c('wood break', r=1.25, hp=200), c('branch moved', -5, max=.7, desde=-12), c('bushes', -8)]),
  'pico': (7, .7, [c('rock', r=.9, hp=70), c('anvil hit', -9, r=1.35, lp=7000, max=.35), c('rocks handle', -13, t=.05, max=.5), c('punch soft thud', -5, r=.8)]),
  'parteRoca': (4, 2, [c('rock', 0, r=.6, hp=40), c('ceramic statue breaking', -4, r=.55, lp=3800), c('rocks handle', -5, r=.8, t=.12), c('rocks handle', -7, r=.95, t=.45, i=4), c('rocks handle', -11, t=.85, i=9), c('body fall with lots of bass', -4, hp=35, max=.5)]),
  'piedrita': (6, .5, [c('rocks handle', max=.45, hp=200)]),
  'tala_aire': (5, .4, [c('swoosh', hp=150)]),
  # ---- materiales ----
  'madera': (7, .45, [c('wood hit', lp=5000), c('wood hitting ground', -9, max=.35)]),
  'tronco': (6, .7, [c('wood hitting ground', r=.75, lp=3500, max=.6), c('wood hit', -4, r=.6), c('punch soft thud', -5, r=.8)]),
  'pesado': (5, .7, [c('suitcase dropped to floor', hp=45, lp=2500), c('wood hit', -7, r=.7)]),
  'sordo': (5, .22, [c('punch soft thud', r=.95, lp=900)]),
  'loza': (6, .6, [c('plate placed on shelf', max=.36, lp=7000)]),
  'vidrio': (5, .5, [c('glass set down on wood', max=.45)]),
  'hierro': (6, .7, [c('metal hit', lp=4500, max=.6), c('wood hit', -9, r=.8)]),
  'chapa': (6, .8, [c('gas canister dropped', lp=2800, max=.7), c('metal hits metal', -14, lp=3000, max=.5)]),
  'plastico': (6, .4, [c('plastic device set down on wood', max=.35, desde=-8), c('punch soft thud', -9)]),
  'baldeSuena': (4, .7, [c('cardboard box hit', r=1.3, lp=2500, max=.5), c('plastic device set down on wood', -6, desde=-8, max=.3)]),
  'rueda': (5, .6, [c('scraping across floor', lp=1400, hp=80, max=.55, r=.8, desde=-10), c('footstep dirt', -4, lp=1500)]),
  'cuchillo': (6, .4, [c('knife', lp=9000, desde=-14)]),
  'corte': (6, .35, [c('cleaver', lp=7500, hp=90)]),
  'hoja': (6, .35, [c('paper being cut', lp=5000, max=.3, desde=-12), c('fish', -9, max=.25)]),
  'hueso': (5, .3, [c('paper crunchy', r=.75, lp=5500, max=.25, desde=-12), c('wood break', -6, r=1.3)]),
  'tijera': (5, .35, [c('scissors', max=.32)]),
  'carne': (7, .5, [c('fish', hp=70, max=.45), c('punch soft thud', -7)]),
  'coletazo': (6, .4, [c('fish', hp=80, max=.35), c('slap', -8, lp=3500)]),
  'mastica': (5, 1, [c('cereal falling on table', -4, r=.7, lp=3200, max=.12, desde=-8), c('squishy and wet', -3, lp=2200, max=.25, desde=-8), c('cereal falling on table', -8, r=.65, lp=2600, max=.12, t=.36, i=1, desde=-8), c('squishy and wet', -5, lp=1800, max=.25, t=.38, i=1, desde=-8)]),
  'mano': (7, .4, [c('clothing movement', max=.3, hp=180, desde=-6), c('punch soft thud', -10, r=1.2, t=.08, lp=900)]),
  'tela': (6, .7, [c('clothes ruffle', max=.65, hp=130, desde=-10)]),
  'cierre': (5, .6, [c('zipper', max=.55, desde=-14)]),
  'papel': (6, .7, [c('paper picked up', max=.6, desde=-12)]),
  'libro': (4, .6, [c('book throw', max=.5, lp=3500), c('book handled', -8, max=.5)]),
  'caja': (5, 1.2, [c('cardboard box open', max=1.1, desde=-14)]),
  'cajaMueve': (5, .8, [c('cardboard box handled', max=.7, desde=-12)]),
  # ---- puertas ----
  'puertaAbre': (4, 1, [c('wood and metal cabinet opened', lp=1600, max=.8), c('wood drawer opened', -8, max=.6)]),
  'puertaCierra': (4, .6, [c('wood and metal cabinet closed', lp=3500, desde=-9)]),
  'casaAbre': (5, 1, [c('door open', max=.95, desde=-22)]),
  'casaCierra': (6, .8, [c('door close', max=.75, desde=-14)]),
  'cajonAbre': (3, .9, [c('wood drawer opened', max=.85)]),
  'cajonCierra': (5, .7, [c('wood drawer closed', desde=-9)]),
  'heladeraAbre': (3, .9, [c('medicine cabinet opening', r=.8, lp=2500, max=.8), c('juice bottle set down', -15, t=.2, max=.4)]),
  'heladeraCierra': (3, .7, [c('medicine cabinet closing', r=.75, lp=1500), c('cardboard box hit', -4, r=.8, lp=800), c('glass clink', -21, t=.05, max=.3)]),
  'baul': (4, 1.1, [c('metal hatch', max=1, lp=3500)]),
  # ---- perillas y fuego ----
  'interruptor': (2, .22, [c('light switch on')]),
  'interruptorNo': (2, .22, [c('light switch off')]),
  'hornalla': (3, 1.5, [c('metal switch', -4, max=.3), c('match', 0, t=.18, lp=6000, max=1.2)]),
  'sisea': (4, .8, [c('=moodist/public/sounds/rain/rain-on-umbrella.mp3|5|1.2;9|1.2;14|1.2;19|1.2', hp=2600, r=1.3, cae=.2)]),
  'raspa': (6, .3, [c('metal sliding', lp=6000, max=.25, desde=-10)]),
  'apagaGas': (3, .5, [c('metal switch', max=.35), c('air duster', -14, r=.6, max=.35, desde=-10)]),
  'prendeMotor': (2, 1.4, [c('metal switch', -2, max=.3), c('gas canister shaking', -6, r=.6, t=.15, lp=900, max=.9)]),
  # ---- agua ----
  'agua': (7, .9, [c('object dropped in water', hp=90), c('splash small', -10)]),
  'zambulle': (6, 1.6, [c('splash', hp=70)]),
  'zambulleGrande': (5, 2.8, [c('splash big', hp=45), c('body fall with lots of bass', -7, hp=35, max=.7)]),
  'brazada': (7, .8, [c('water moving through', max=.75, desde=-12)]),
  'saca': (5, 1.7, [c('splash', hp=90), c('fish', -4, t=.5, max=.4), c('fish', -6, t=.75, max=.4, i=4), c('fish', -8, t=1.05, max=.4, i=8)]),
  'pique': (4, .9, [c('object dropped in water', -1), c('measuring tape extend', -6, r=1.15, t=.12, max=.32, desde=-8), c('measuring tape extend', -8, r=1.25, t=.55, max=.3, i=2, desde=-8)]),
  'tira': (4, 1.4, [c('swoosh', hp=120), c('measuring tape extend', -7, r=1.1, t=.16, max=1.05, desde=-14)]),
  'riega': (5, 1.3, [c('water pouring into glass', r=1.1, hp=350, max=1.2, desde=-10), c('footstep leaves', -16, r=1.4)]),
  'llena': (4, 1.4, [c('filling up a cup at the sink', max=1.3, desde=-10)]),
  # ---- la huerta ----
  'ara': (5, .6, [c('land in dirt', hp=60, lp=3500), c('rocks handle', -14, max=.3), c('footstep dirt', -6)]),
  'planta': (5, .6, [c('footstep dirt', lp=2500, r=.8), c('leaves rustle', -7, max=.5, desde=-10)]),
  'cosecha': (5, .7, [c('branch moved', max=.6, desde=-12), c('bushes', -6), c('wood break', -12, r=1.6)]),
  # ---- el celular, la plata y lo demás ----
  'boton': (6, .12, [c('clicky button', lp=6000, max=.1)]),
  'celular': (4, .5, [c('plastic device lifted off wood', max=.45, desde=-12), c('clothing movement', -8, max=.3, desde=-6)]),
  'celularNo': (4, .4, [c('plastic device set down on wood', max=.35, lp=4500, desde=-8)]),
  'cobro': (3, 1.4, [c('ding', max=1.3, lp=9000), c('metal button pop up', -9, max=.2)]),
  'compra': (3, .7, [c('metal button', -2, lp=5000, max=.3), c('paper picked up', -4, t=.12, max=.5, desde=-12)]),
  'imprime': (3, .75, [c('laser printer printing', lp=5000, max=.7, desde=-10), c('plastic grinding', -10, max=.6)]),
  'trueno': (3, 14, [c('=moodist/public/sounds/rain/thunder.mp3|.9|14;21.18|11;47.3|14', hp=30)]),
  'chispa': (3, .5, [c('match', r=1.8, hp=1800, max=.4)]),
}
# lo que se repite: (grabación, segundos, filtros, velocidad)
M = 'moodist/public/sounds/'
B = {
  # animales no: en el juego no hay ninguno de estos, y él pidió que no suene lo que no está (29/12/2026)
  'arboles': (M + 'nature/wind-in-trees.mp3', 45, {}, 1),
  'viento': (M + 'nature/howling-wind.mp3', 45, {}, 1), 'mar': (M + 'nature/waves.mp3', 50, {}, 1), 'lluvia': (M + 'rain/heavy-rain.mp3', 30, {}, 1),
  'lluviaHojas': (M + 'rain/rain-on-leaves.mp3', 30, {}, 1), 'lluviaTecho': (M + 'rain/rain-on-tent.mp3', 30, {}, 1), 'lluviaAuto': (M + 'rain/rain-on-car-roof.mp3', 30, {}, 1), 'fuego': (M + 'nature/campfire.mp3', 40, {}, 1),
  'abajoAgua': (M + 'places/underwater.mp3', 30, {}, 1), 'freir': (M + 'rain/rain-on-umbrella.mp3', 12, dict(hp=2600), 1.25), 'casco': (M + 'transport/sailboat.mp3', 35, {}, 1),
  'turbina': (M + 'transport/airplane.mp3', 25, {}, 1), 'aspas': (M + 'things/ceiling-fan.mp3', 14, {}, 1), 'ralenti': ('filmcow/A/ambience - car sedan idling.wav', 9, dict(hp=35), 1),
  'andar': ('filmcow/A/ambience - car sedan inside.wav', 14, dict(hp=35), 1), 'motorcito': ('filmcow/A/ambience - small motor and water dripping 1.wav', 9, {}, 1), 'heladera': ('filmcow/C/cold storage fan.wav', 10, dict(lp=2500), 1),
  'motor': ('motor.mp3', 6, {}, 1), 'dron': ('filmcow/R/rc car sounds assorted 1.wav', 1.6, dict(hp=300, lp=5500), 1.5),
  'patina': ('filmcow/S/scraping across floor 1.wav', 2.2, dict(hp=150), .8),
}
def mp3(x, ruta, kbps):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(SR), '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', ruta], input=x.astype(np.float32).tobytes()); assert not p.returncode
def main():
    solo = set(sys.argv[2:])
    bin_, ind, tot = b'', {}, 0
    for n, (k, largo, capas) in R.items():
        if solo and n not in solo: continue
        l = []
        for i in range(k):
            y = mezclar(capas, i, largo, n.startswith('paso') or n in ('caePasto', 'caeTierra', 'caeHojas', 'caeDuro', 'cuerpo', 'ara', 'planta'), n == 'tiro'); mp3(y, '/tmp/_g.mp3', 64); b = open('/tmp/_g.mp3', 'rb').read(); l.append([len(bin_), len(b)]); bin_ += b; tot += len(y) / SR
            if os.environ.get('WAV'): np.save(f'/tmp/son/wav_{n}_{i}.npy', y)
        ind[n] = l
    if not solo:
        open(A + '/banco.bin', 'wb').write(bin_); json.dump(ind, open(A + '/banco.json', 'w'), separators=(',', ':')); print(len(R), 'sonidos', sum(map(len, ind.values())), 'tomas', round(tot), 's', len(bin_) // 1024, 'KB')
    os.makedirs(A + '/bucles', exist_ok=True); L = {}
    for n, (ruta, s, fl, r) in B.items():
        if solo and n not in solo: continue
        x = ritmo(filtro(abrir(F + '/' + ruta), **fl), r); X = min(2, s * .25); w = int((s + X) * SR)
        if len(x) < w: w = len(x) - 10; X = min(X, w / SR * .25)
        # el pedazo más parejo
        e, m = env(x, 250); q = w // m; ini = min(range(0, max(1, len(e) - q), max(1, len(e) // 60)), key=lambda i: e[i:i + q].std() / e[i:i + q].mean()) * m if n not in ('mar', 'dron', 'patina') else (min(range(0, len(e) - q), key=lambda i: e[i:i + q].std() * 2 - e[i:i + q].mean()) * m if n in ('dron', 'patina') else 0)
        y = x[ini:ini + w]; c_ = int(X * SR); t = np.linspace(0, 1, c_); o = y[c_:].copy(); o[-c_:] = o[-c_:] * np.sqrt(1 - t) + y[:c_] * np.sqrt(t)
        o *= min(.1 / np.sqrt((o ** 2).mean()), .9 / np.abs(o).max()); L[n] = round(len(o) / SR, 4); mp3(np.concatenate([o, o[:int(.35 * SR)]]), f'{A}/bucles/{n}.mp3', 64)
    if not solo:
        json.dump({'golpes': ind, 'bucles': L}, open(A + '/banco.json', 'w'), separators=(',', ':')); print('bucles', L, sum(os.path.getsize(f) for f in glob.glob(A + '/bucles/*')) // 1024, 'KB')
main()
