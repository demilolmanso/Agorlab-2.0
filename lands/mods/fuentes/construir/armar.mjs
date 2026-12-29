// Junta los pedazos de src/ y los muebles de horno/ en ../../construir.landsmod. Uso: node armar.mjs [salida.landsmod]
// Necesita internet la primera vez: npx baja prettier, que acomoda el código
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const A = import.meta.dirname,
  S = A + '/src/',
  H = A + '/horno/',
  out = process.argv[2] || A + '/../../construir.landsmod';
const lic = fs
  .readFileSync(A + '/LICENSE-muebles', 'utf8')
  .trim()
  .split('\n')
  .map(l => ('// ' + l).trimEnd())
  .join('\n');
let t = fs.readFileSync(S + '00-cabecera.txt', 'utf8').replace('/*LICENCIA*/', () => lic) + '\n';
for (const f of ['10-datos', '20-catalogo', '30-indice', '30-malla', '35-agua', '36-giradas', '40-dibujo', '42-imprimir', '44-afuera', '45-disenos', '55-estado', '50-cuerpo', '57-tele', '58-gabinetes', '59-sonidos', '60-editor', '70-barra', '72-obras', '73-giradas', '75-grafitis', '76-taller', '77-dedos', '80-ejemplo', '90-packs']) t += fs.readFileSync(S + f + '.js', 'utf8') + '\n';
const cat = JSON.parse(fs.readFileSync(H + 'muebles.json')); t = t.replace('/*MUEBLES_JSON*/', () => 'const HORNEADOS = /* prettier-ignore */ ' + JSON.stringify(cat) + ',\n  MUEBLES_BIN = "' + fs.readFileSync(H + 'muebles.bin').toString('base64') + '";');
fs.writeFileSync(out, t);
execFileSync('npx', ['-y', 'prettier@3', '--write', '--parser', 'babel', '--print-width', '128', '--single-quote', '--arrow-parens', 'avoid', out], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
console.log((fs.statSync(out).size / 1024) | 0, 'KB');
