// Arma lista.json: qué mods hay en esta carpeta y en qué versión. Uso: node listar.mjs, cada vez que cambia uno
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const aca = import.meta.dirname + '/',
  lista = [];
for (const f of readdirSync(aca).sort()) {
  if (!f.endsWith('.landsmod')) continue;
  // igual que como lo lee el juego: los renglones terminan en \n
  const t = readFileSync(aca + f, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'),
    d = {};
  for (const l of t.split('\n').slice(0, 40)) {
    const m = l.match(/^\s*\/\/\s*@([a-zñáéíóú]+)\s+(.+)$/i);
    if (m) d[m[1].toLowerCase()] ??= m[2].trim();
  }
  if (d.mod + '.landsmod' !== f) throw new Error(f + ': el archivo tiene que llamarse como su @mod (' + d.mod + ')');
  // dos funciones con el mismo nombre: la segunda le gana a la primera, en silencio. Así se perdió una partida de 55 días (26/12/2026)
  const vistos = new Set();
  for (const [, n] of t.matchAll(/^(?:async )?function\*? ([\w$]+)/gm)) {
    if (vistos.has(n)) throw new Error(f + ': hay dos funciones que se llaman "' + n + '". Cambiale el nombre a una');
    vistos.add(n);
  }
  // que por lo menos se pueda leer: un nombre repetido o una llave de más, y el juego arranca sin ese mod
  try {
    new Function(t);
  } catch (e) {
    throw new Error(f + ': no carga. ' + e.message);
  }
  lista.push({
    id: d.mod,
    nombre: d.nombre || d.mod,
    version: d.version || '1',
    autor: d.autor || '',
    descripcion: (d.descripcion || '').slice(0, 200),
    necesita: (d.necesita || '').split(/[\s,]+/).filter(Boolean),
    motor: parseInt(d.motor) || 1,
    h: createHash('sha256').update(t).digest('hex'),
  });
}
writeFileSync(aca + 'lista.json', JSON.stringify(lista, null, 2) + '\n');
console.log(lista.map(m => m.nombre + ' ' + m.version).join(', '));
