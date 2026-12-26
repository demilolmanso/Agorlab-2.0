// Junta todas las piezas en un solo archivo .html, para compartirlo o subirlo a Claude.
// Uso: node armar.mjs [salida.html]     (no hace falta para jugar: index.html ya anda solo)
import { readFileSync as leer, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = dirname(fileURLToPath(import.meta.url)),
  ctx = { document: {} };
const juego = leer(join(raiz, 'juego/juego.js'), 'utf8');
vm.runInNewContext(juego + ';globalThis.J=JUEGO', ctx);
const faltan = ctx.J.piezas.filter(p => !existsSync(join(raiz, p + '.js')));
if (faltan.length) {
  console.error('No encuentro estas piezas: ' + faltan.join(', '));
  process.exit(1);
}
const meter = (nombre, t) => `<script>\n/* === ${nombre} === */\n${t.trim().replace(/<\/script/gi, '<\\/script')}\n</script>`;
const todo = [meter('juego/juego', juego), ...ctx.J.piezas.map(p => meter(p, leer(join(raiz, p + '.js'), 'utf8')))].join('\n');
// las partes que están en mods/ van adentro, como texto
const partes = (ctx.J.partes || []).map(id => ({ id, h: '', t: leer(join(raiz, 'mods', id + '.landsmod'), 'utf8') })),
  trae = 'JUEGO.trae = Promise.resolve(' + JSON.stringify(partes).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--') + ');';
const html = leer(join(raiz, 'index.html'), 'utf8').replace(
  '<script src="juego/juego.js"></script>\n<script src="motor/cargar.js"></script>',
  () => todo.replace('\n</script>', () => '\n' + trae + '\n</script>'),
);
const salida = process.argv[2] || join(raiz, ctx.J.titulo + '.html');
writeFileSync(salida, html);
console.log(`${ctx.J.piezas.length} piezas en ${salida} (${Math.round(html.length / 1024)} KB)`);
