// Junta los pedazos de src/ y los modelos de horno/ en ../../progresion.landsmod. Uso: node armar.mjs
// Los modelos ya están horneados en horno/modelos.json; para rehacerlos: horno/hornear.py y horno/camioneta.py
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const A = import.meta.dirname,
  out = A + '/../../progresion.landsmod';
let t = fs.readdirSync(A + '/src').sort().map(f => fs.readFileSync(A + '/src/' + f, 'utf8')).join('');
t = t.replace('/*MODELOS*/', () => '// prettier-ignore\nconst MODELOS = ' + fs.readFileSync(A + '/horno/modelos.json', 'utf8') + ';');
t = t.replace('/*CAMIONETA*/', () => '// prettier-ignore\nconst CAMIONETA = ' + fs.readFileSync(A + '/horno/camioneta.json', 'utf8') + ';');
t = t.replace('/*CONTENEDOR*/', () => '// prettier-ignore\nconst CONTENEDOR = ' + fs.readFileSync(A + '/horno/contenedor.json', 'utf8') + ';');
t = t.replace('/*HACHA*/', () => '// prettier-ignore\nconst HACHA_M = ' + fs.readFileSync(A + '/horno/hacha.json', 'utf8') + ';');
t = t.replace('/*DRON*/', () => '// prettier-ignore\nconst DRON = ' + fs.readFileSync(A + '/horno/dron.json', 'utf8') + ';');
t = t.replace('/*BARCO*/', () => '// prettier-ignore\nconst BARCO = ' + fs.readFileSync(A + '/horno/barco.json', 'utf8') + ';');
t = t.replace('/*NAVE*/', () => '// prettier-ignore\nconst NAVE = ' + fs.readFileSync(A + '/horno/nave.json', 'utf8') + ';');
t = t.replace('/*GOC*/', () => '// prettier-ignore\nconst GOC_CAJA = \'' + fs.readFileSync(A + '/horno/goc-caja.txt', 'utf8') + '\';');
t = t.replace('/*BOSQUE*/', () => "// prettier-ignore\nconst BOSQUE = { im: 'data:image/png;base64," + fs.readFileSync(A + '/horno/bosque.png').toString('base64') + "', f: " + fs.readFileSync(A + '/horno/bosque.json', 'utf8') + '};');
fs.writeFileSync(out, t);
execFileSync('npx', ['-y', 'prettier@3', '--parser', 'babel', '--print-width', '130', '--single-quote', '--arrow-parens', 'avoid', '--write', out], { stdio: 'inherit' });
console.log((fs.statSync(out).size / 1024) | 0, 'KB');
