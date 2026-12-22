// Carga las piezas que pide juego/juego.js, en orden. No es una pieza: lo llama index.html.
for (const p of JUEGO.piezas) document.write(`<script src="${p}.js"><\/script>`);
