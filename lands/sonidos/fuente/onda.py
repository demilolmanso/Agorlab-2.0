# Abrir, limpiar y medir grabaciones. Lo usa armar.py
import subprocess, numpy as np
SR = 44100
def abrir(ruta, canales=1):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-ac', str(canales), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(b, np.float32).astype(np.float64)
    return x if canales == 1 else x.reshape(-1, canales)
def env(x, ms=5):
    n = max(1, int(SR * ms / 1000)); m = len(x) // n
    return np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-14), n
# corta el silencio: arranca 3 ms antes de que pase algo y termina cuando ya no se oye
def recortar(x, piso=-42, cola=-50):
    e, n = env(x); p = e.max(); d = 20 * np.log10(e / p)
    i = np.argmax(d > piso); f = len(d) - np.argmax(d[::-1] > cola)
    return x[max(0, i * n - 130): f * n + 400]
def medir(x):
    e, n = env(x); p = e.max(); d = 20 * np.log10(e / p)
    S = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
    return dict(dura=len(x) / SR, ataque=np.argmax(d > -3) * .005, centro=float((S * f).sum() / S.sum()), piso=float(np.percentile(d, 5)))
