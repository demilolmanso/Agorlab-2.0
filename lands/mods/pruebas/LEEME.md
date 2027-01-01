# Pruebas de los mods

Abren el juego en un navegador sin ventana, juegan solas y cuentan lo que pasó. No dicen "bien" o "mal": hay que leer lo que imprimen y mirar las fotos, que quedan en la carpeta temporal `lands-fotos`.

Hace falta Node, Chrome y, en otra carpeta cualquiera: `npm i playwright peer peerjs`. Después, con esa carpeta en `NODE_PATH`:

    node baul.js

| Prueba | Qué mira |
|---|---|
| `menu.js` | La pantalla de inicio, que el mundo no ande de fondo, crear una partida y volver |
| `plata.js` | Baúl, camioneta, créditos, Tienda, cajas, conservadora |
| `baul.js` | Sacar y tirar cosas, en compu y en celular |
| `de-a-dos.js` | Entrar a la partida de otro, dormir juntos, irse y volver |
| `contenedor.js`, `contenedor-de-a-dos.js` | Comprarlo, que reemplace al baúl con lo de adentro, y que el otro lo vea |
| `carretilla.js`, `carretilla-de-a-dos.js` | Comprarla, empujarla, pescar con ella, dormir y volver, y que el otro la vea |
| `contenedores-en-fila.js` | Comprar varios, la fila, y la camioneta de a uno |
| `mouse.js` | Que el mouse vuelva solo al cerrar el celular, un mueble, la pausa o Construir |
| `choques.js` | Caminar contra cada cosa, a pie y con la carretilla. Lo chato (caña, leña, sartén, tabla) se pisa |
| `dron.js`, `dron-de-a-dos.js` | Un viaje entero, dormir tres días, comprarlo, y que el otro lo vea en el mismo lugar |
| `cuaderno-clic-afuera.js` | Que un toque afuera lo cierre y el mouse vuelva al juego, y que adentro no (`cel` para celular) |
| `drones-enchufados.js`, `drones-enchufados-de-a-dos.js` | Enchufar, volar, volver, cargarse, y que el otro lo vea |
| `drones-energia.js` | Cuánto se gana por día según los paneles y baterías |
| `frio.js`, `frio-de-a-dos.js` | Enchufar la heladera y el freezer, que gasten, y que sin batería se pase lo de adentro |
| `carga.js` | Que nada se vea antes del menú principal, cuadro por cuadro |
| `partes-del-juego.js` | Quien tenía los mods instalados a mano, entrar por el enlace, y que lo propio no cambie |
| `electricidad.js` | Postes, y conectar cables desde la pausa |
| `drones-y-contenedores.js` | Con 6 y 6, cuánto se gana por día con 10, 30 y 60 trampas, y a cuál va cada uno |
| `borrar-partidas.js` | Borrar la puesta, todas, y volver a crear. Y que F11 pase |
| `muchas-trampas.js` | Cuánto pesan 10, 60 y 150 trampas, y que una se levante sola |
| `cuaderno.js`, `cuaderno-de-a-dos.js` | Todas las páginas (`cel` para verlo en celular): que nada se salga, que estén los dibujos, abrir con E, Q y desde la pausa, y que haya uno solo de a dos |
| `clima.js` | Que amanezca despejado, de a dos |
| `vuelta-al-mundo.js` | Dar la vuelta al planeta, los polos y otras costas |
| `pausa.js`, `pausa-de-a-dos.js` | Que Escape congele todo, los paneles, salir, y con otros en línea |
| `trampas.js`, `trampas-de-a-dos.js` | Engancharlas, que pesquen, vaciarlas con el balde, dormir y volver |
| `tiembla.js` | Que nada se sacuda solo al aparecer, quieto y caminando |
| `barco.js`, `barco-costado.js`, `barco-de-a-dos.js`, `barco-tienda.js` | Comprarlo, manejarlo, la red, subir del agua, pasajeros, y que quede guardado |
| `salto.js` | Saltar de un muelle a otro con agua en el medio: que la altura haga una curva |
| `sombra.js`, `mancha.js`, `red.js` | Fotos de las sombras y de la red saliendo y volviendo |
| `siesta.js` | Siesta de día y de noche, dormir desde las 20, y que guarde |
| `carrito.js`, `balde.js` | Cancelar compras, ubicar lo que trae una caja; y que lo de la mano no tiemble |
| `baterias.js [cel]`, `baterias-de-a-dos.js` | Llevarlas en la mano con su carga, el cajón del barco, cuánto gasta, y que quede guardado |
| `peces.js [cel, dos]` | Los peces del mar: buceando, desde arriba, el susto, y que dos vean los mismos |
| `mapa.js [cel, dos]` | El mapa: tocar, marcar, acercar, la niebla, el compañero, y que quede guardado |
| `linea.js`, `linea2.js` | Casa de vidrio en L: sin línea a la altura del cielorraso viejo, desde afuera a seis horas y desde adentro |
| `perfil.js [llena]`, `escon.js`, `escon2.js`, `pisa.js tag` | Qué cuesta cada parte del cuadro; caminar por la arena, nadar y lluvia; fotos de pisadas y estelas |
| `total.js [gra]`, `dif.js`, `pas.js`, `cierre.js [cel]` | El cuadro entero en varios lugares; cuánto cambia la imagen cada ajuste; en qué se va el pasto; cielos y niveles |
| `pasto3.js`, `olas.js tag`, `dif4.js`, `desarma.js` | Pasto según para dónde se mira; fotos de olas; arena y mar contra los de otra versión (`VIEJO=` carpeta); la arena parte por parte |
| `pisada.js` | **Que una partida no se pierda**: dormir, vaciar el navegador, vaciar la copia, crear otra, volver y borrar |
| `casat.js [cel]` | La casa que es todo techo: hacerla con el mouse, entrar, chocar, y convertir la del subsuelo |
| `aguas.js` | Una casa en ele con dos techos: sin cielorraso, lámparas, tabique y pintar por adentro |
| `subida.js <nombre> <tierra o luna> alturas…` | Fotos a cada altura: que el planeta no se estire, y que en la luna nada flote |
| `libre-luna.js [tienda o luna]` | El modo libre: la Tienda gratis, y volar uno mismo hasta la luna, bajar y volver |
| `espacio-flota.js [flota, luna o derrape]` | Soltarse volando en la Tierra, en el medio y en la luna; ir derecho sobre la luna; el fondo del celular ahí; las marcas de derrape |
| `salto-cel.js` | Los botones del teléfono: tocar la pantalla no salta, el de saltar sí (y dos toques sueltan el cuerpo), la mano agarra y apoya, y que ninguno se encime, también en zurdo, parado y agrandados |
| `inventario-cel.js` | El inventario en el teléfono: la mochila lo abre, un toque cambia de herramienta y mantenido la guarda o la saca |
| `inventario.js` | El inventario del jugador: X, guardar y sacar, la ruedita, la F, y la cámara con el clic derecho |
| `una-tierra.js con SALIDA [alturas] [gra]` | La subida de la Tierra al espacio, una foto por altura (`GI` y `CB`: para dónde mira); tiene que ser el mismo planeta todo el camino |
| `psx-nubes.js con` | El estilo del juego: sube volando hacia una nube, de 20 a 1300 m; tiene que ser la misma nube todo el camino |
| `psx.js con [cel]`, `psx-lugares.js` | El estilo del juego: fotos y tiempos; en una casa, en el agua, con tormenta, volando, en el espacio y en la luna |
| `luna-una.js <nombre> <cabeceo> alturas…` | La luna mirada desde cada altura: tiene que ser siempre la misma |
| `porton.js` | El portón se abre solo con la camioneta: despacio, a fondo, marcha atrás, en una casa torcida |
| `entrepiso.js` | Abajo de un techo inclinado no queda entrepiso (salvo altillo o algo arriba), y la pared de arriba choca. También en la luna |
| `techos.js` | Techos sobre vidrio, pared negra, ladrillo y mezclas |
| `filos.js` | Una casa negra: que no quede ningún filo blanco |
| `mejoras.js [cel]`, `mejoras-de-a-dos.js`, `mejoras-sacar.js` | Paneles y molino del barco: comprarlos, ponerlos, lo que cargan, sacarlos, y que queden guardados |
| `cucheta.js`, `cucheta-de-a-dos.js` | Dormir en el barco, recargar, y que uno maneje con el otro acostado |
| `otra-base.js` | El muelle, vender en otra costa, los paquetes donde se durmió y el waypoint |
| `espacio.js` | Subir volando y ver el planeta |
| `nave-vuelo-dos.js` | El vuelo de "Dos planetas": despega sola, velocidad, puntito, flechas, rodar, nivelarse, turbo, salir, fijar un astro, llegar, dar la vuelta y estacionar (tarda unos 4 minutos) |
| `nave.js`, `nave-campo.js [cel]`, `nave-de-a-dos.js` | La camioneta voladora: manejar, derrapar, cambiar de modo, ir al espacio y volver, y que el otro la vea |
| `universo.js [libre]`, `universo-cortes.js`, `universo-vista.js [cel]` | El universo de todos: volar a lo de otro, entrar y volver sin recargar; que el dueño duerma o se vaya de golpe con alguien de visita, y que lo guardado quede igual; cómo se ven las estrellas de noche y en el espacio, y dar la vuelta al sol (los dos primeros tardan de 4 a 6 minutos) |
| `universo-juntos.js [1\|2\|3\|4]` | De a tres: el dueño se va y el que se queda sigue jugando, y al volver está lo que hizo; y viajar de acompañante, de ida y de vuelta, también llevando al dueño |
| `nave-espacio.js`, `nave-espacio-de-a-dos.js`, `nave-hora-del-lugar.js [cel]` | Ir a la luna y al sol y volver, que los dos se vean en el mismo lugar allá arriba, la hora según dónde se esté, y dormir en la nave (en tierra y en órbita) y despertar ahí al recargar |
| `nave-tienda.js`, `motor-de-a-dos.js` | La camioneta del principio, comprar el motor antigravedad, ponerlo y volar, que siga al recargar, y las partidas de antes; y que lo ponga y vuele un invitado. `base.js` saca la camioneta del principio y da el motor a `m\|nave1` y `m\|nave2`, salvo con `{ deCero: true }` |
| `nave-al-lado.js` | Dos en la misma nave, y que a la visita le corra la hora pareja |
| `bosque.js`, `bosque2.js` | El bosque: fotos y cuánto pesa; y que no crezca sobre lo construido y los troncos frenen |
| `mapab.js` | Un mapa de dónde hay bosque y borde, y cuántos árboles grandes quedaron casi solos |
| `ruta3.js` | El mundo con ruta sigue sin árboles |
| `salta.js` | Que nada aparezca ni desaparezca solo al entrar al bosque: tiene que dar cerca de 0 % |
| `arriba.js` | El bosque con la cámara lejos, mirando para abajo |
| `lomas.js` | Mapa de alturas, fotos y cuánto pesa el relieve |
| `lomas2.js`, `lomasdos.js` | Caminar, saltar y construir en una loma; y que dos se vean bien parados |
| `revolver.js`, `revolver-tienda.js`, `revolver-apunta.js`, `revolver-cel.js`, `revolver-de-a-dos.js` | El revólver: comprarlo y agarrarlo; tirar con y sin carga, abrirlo, sacar y poner de a una, girarlo fuerte, cargar las gastadas al lado de una batería, que quede guardado; apuntar con el clic derecho y romper un arbusto; los botones del teléfono; y lo que ve el otro |
| `revolver-mira.js`, `revolver-pasajero.js` | Que la punta de la mira quede en el centro y el tiro pegue ahí, en primera y en tercera persona, quieto y caminando; y de a dos, el revólver yendo de pasajero |
| `dedos.js`, `dedos-construir.js`, `dedos-varios.js` | Los controles del celular: qué botones hay en cada momento, que no se encimen ni se salgan, y que hagan lo suyo; construir con los dedos y el editor de botones. Aceptan ancho y alto: `node dedos.js 360 660` |
| `camara.js` | La V a 60 cuadros por segundo: atrás, de frente y primera, con el revólver y caminando, y que la ruedita no mueva la cámara. Va con el tiempo del juego más lento, porque acá se dibuja despacio y así no se veía que quedaba trabada |
| `sonidos.js`, `sonidos-camioneta.js` | Qué suena con cada cosa y qué tan fuerte sale en total: pasos por piso, el bosque de día y de noche, la lluvia, el mar, la camioneta contra un árbol, el revólver, el celular y la plata |
| `grietas.js` | Las grietas de las rocas golpe por golpe, con fotos: una mediana y una grande de la Tierra, y las dos de la luna |
| `piedras.js` | Picar las rocas de la Tierra: cuántas hay, qué dan según el tamaño, y que el hacha no las toque. De a dos: `mineria-de-a-dos.js tierra` |
| `mineria.js`, `mineria-de-a-dos.js` | Las rocas de la luna: cuántas hay, picar las dos clases, el baúl de la camioneta con su peso, vender en un contenedor puesto en la luna, que sigan rotas al recargar; y que pique un invitado |
| `matas.js` | El pasto con la lista de matas y sin ella: tiene que decir 0 distintos |
| `estre.js`, `nubla.js` | El cielo de noche: despejado, nublado, con tormenta y subiendo |
| `camara.js` | Gira la vista en laderas paradas: la cámara nunca adentro del suelo. Fotos de la piedra y del bosque desde el aire |
| `rayitos.js` | Fotos mirando al sol desde el bosque |
| `postales.js` | Fotos de la playa, el campo, la ladera, la cima, el bosque y la noche |
| `pesa.js` | Cuánto tarda un cuadro, sin placa. Con `RAIZ=` se compara contra otra versión |
| `nieve.js` | Camina por la nieve y saca fotos de las huellas |
| `tela.js` | El cielo desde la cima con el tiempo quieto, para comparar cambios en los rayos |
| `escalar.js` | Escala una pared, se suelta y se tira por la nieve |
| `escalados.js` | De a dos: uno escala y se tira, el otro lo mira. Llegar arriba, y el doble Espacio |
| `arranque.js` | Con qué se empieza, y prender la fogata con las ramas de la orilla |
| `cargar.js` | Cuatro troncos por mano, dieciséis en la carretilla, y dejarlos para vender |
| `tajo.js f abedul` | El golpe y el tronco afinándose, de costado y en primera persona |
| `talar.js f` | Talar cuadro por cuadro, llevar los troncos, la carretilla y la venta |
| `hachacamp.js` | La partida nueva arranca con un hacha en el campamento, y cada uno que entra trae la suya |
| `mover-baul.js` | Al mover el baúl con Construir, lo que se vende al lado va con él; deshacer, con otro baúl cerca, y que se venda donde quedó |
| `costado.js`, `costadopared.js` | Lo que se vende queda al costado del baúl o del contenedor, sin meterse en una carpa, otro contenedor ni una pared |
| `nombre-fijo.js` | El nombre atado a la cuenta de Google: se elige una vez, aparece solo en otro aparato, no se puede cambiar, y al salir de la cuenta vuelve a ser libre |
| `nube.js` | Las partidas en la cuenta de Google, con un Firebase de mentira: dos aparatos, sin internet, la misma partida cambiada en los dos, borrar, otra persona, sin permiso |
| `hallar.js` | Dónde aparecen las cosas para encontrar, juntarlas y venderlas; el cartel con precio para un pescado y un balde |
| `hallados.js` | Lo mismo de a dos: junta y vende un invitado desde el celular |
| `ramas.js` | Los atados de la orilla se venden a 10 |
| `matas.js`, `matas-de-a-dos.js` | Romper arbustos y pinitos sin tronco, a mano y con el hacha; que los rompa un invitado, los dos lo vean, quede un solo atado y no vuelvan |
| `talados.js` | Tala un invitado desde el celular: los dos ven lo mismo, y el que entra después también |
| `talag.js` | Que lo talado se guarde, y vuelva a crecer |
| `imprime.js` | Cuadros de un cuarto, un mueble y un techo saliendo de la impresora |
| `imprimedos.js` | Uno construye y el otro mira: les queda lo mismo, también al deshacer |
| `refugio.js` | Una casa metida en la montaña: entrar, salir, caminar por arriba, y la vista de obra |
| `trepar.js` | La escalada cuadro por cuadro, de atrás y de costado |
| `trabado.js` | Tirarse 48 veces contra paredes y bordes de pileta: nunca del otro lado ni trabado |
| `cristalera.js` | Un cuarto de vidrio medio hundido, con la cámara arriba y abajo del agua |
| `nave-maciza.js`, `nave-arriba-de-a-dos.js`, `nave-atropella.js` | Tirarse contra la camioneta, subirse y caminar arriba; ir parado en el techo mientras otro maneja; y pasarle por arriba al que está tirado o voltear al que está parado |
| `cocinar.js [fogon]`, `cocinar-de-a-dos.js` | Cocinar de cerca con la espátula, en la hornalla o en el fogón; y que el otro vea lo mismo |
| `huerta.js`, `huerta-de-a-dos.js` | Arar, plantar, regar, crecer, la lluvia, cosechar y vender; y que el otro vea lo mismo |
| `guardar-todo.js`, `guardar-de-a-dos.js` | Levantar, mover y guardar cualquier cosa en el inventario de Construir, y volver a ponerla con lo suyo |
| `nave-baul.js` | El baúl de la camioneta: abrir, guardar, llevarlo a otro lado y a la luna, y que el otro lo vea |
| `nave-techo.js` | De a tres: cada lado de la camioneta ofrece su lugar, y los dos del techo no se caen ni dada vuelta (tarda unos 2 minutos) |
| `archivo.js` | Guardar una casa en un archivo desde el modo libre y ponerla en otro lado, derecha y girada; en progresión no aparece |
| `mapa-espacio.js` | El mapa por capas: plano, la bola, el espacio entero y el de la luna; y la marca que dice para dónde volar. `cel` para el celular |
| `mapa-sistema.js` | El sistema que se gira, las fichas y la galaxia con mundos de mentira. `cel` para el celular |
| `domus.js` | Volar a Domus Vermium, bajar, el cielo, una meseta, la noche y su mapa (sobre todo, mirar las fotos) |
| `gusanos.js`, `gusanos-de-a-dos.js` | Despertar un gusano, pegarle en la boca y en el cuerpo, lo que deja, la barra, el reloj y morir; y de a dos: el mismo gusano, el tiro del que no lo maneja, morir con gente, y que siga si uno se va |
| `morir.js`, `universo-muerte.js` | Morir después de dormir vuelve a ese momento; y morir de visita en otro mundo vuelve a lo propio |
| `nave-sonido.js` | Qué volumen se le pide a cada sonido de la camioneta: en tierra, volando, con turbo y en el espacio |
| `dormir-libre.js` | Dormir en modo libre: cama, camioneta en Domus y en el espacio, volver a abrir, morir, y de a dos |
| `telepuerto.js` | Comprar y usar teletransportadores: Tierra, Domus y luna, y un invitado |
| `nave-al-azar.js`, `nave-teclas.js` | Muchas salidas al espacio al azar mirando la cámara; y teclas al azar arriba y abajo de la camioneta, buscando que uno quede trabado |
| `luna.js`, `luna-de-a-dos.js` | Ir a la luna, bajar, manejar, saltar, construir, dar la vuelta y despegar; dos allá, y dormir en la camioneta y volver a abrir la partida |
| `casa-girada.js`, `casa-girada-de-a-dos.js` | Una casa a 30 grados: chocar, entrar, adentro es adentro, moverla y torcerla con el mouse, volverla a la grilla, una pared y un mueble adentro; y la visita la ve igual |
| `casa.js` | Cuánto cuesta cada cosa adentro de una casa de vidrio en la playa |
| `interior.js`, `ventanas.js` | Cuánto cuesta cada cosa adentro de una casa en tamaño de celular; y que desde adentro no falte nada de lo que se ve por las ventanas (se le puede pasar el giro de la casa: `node ventanas.js 0.6`) |

La última línea son los errores: tiene que ser `[]`. Avisos de que no se pudo llegar a Google o a Firebase son de la red, no del juego.
