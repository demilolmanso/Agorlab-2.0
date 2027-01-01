# Mods de Lands

**Si sos una IA que recién llega, empezá por [`../RELEVO.md`](../RELEVO.md):** quién está trabajando en qué, qué falta y qué está decidido.

Acá va la **última versión** de cada mod, uno por archivo: `nombre-corto.landsmod`. Este archivo explica todo lo que hace falta para seguir desde acá, sea una persona o una IA.

## Cómo llegan a los jugadores

1. El juego lee `lista.json` (qué mods hay, en qué versión y con qué huella).
2. En la app Mods del celular del juego aparecen con un botón Activar. Si uno necesita a otro, se activan juntos.
3. Al abrir el juego, los que cada uno ya tiene puestos se cambian solos por los de acá, **solo si el `@version` de acá es mayor**.

Lo hacen `motor/mods.js` y `motor/carpeta.js`. En línea, el que creó la partida les pasa sus mods a los demás.

## Para cambiar un mod

1. Bajar lo último de la rama `main`: puede haber otra IA trabajando a la vez.
2. Cambiarlo. Todos se editan directo en su `.landsmod`, **menos Construir y Progresión**: ver abajo.
3. Subirle el número a `// @version`, arriba de todo. Si no sube, a nadie se le actualiza.
4. Probarlo en el juego: jugando solo, de a dos en línea y con la pantalla de un celular.
5. Correr `node listar.mjs` en esta carpeta, que rehace `lista.json`. Si se saltea, el juego no acepta el archivo nuevo porque no coincide la huella.
6. Guardar y subir a `main` juntos el mod y `lista.json`.

**Construir se arma con los pedazos de `fuentes/construir/`.** Se cambia ahí (la versión está en `src/00-cabecera.txt`) y después se corre `node fuentes/construir/armar.mjs`. No editar `construir.landsmod` a mano: la próxima vez que se arme, se pierde.

**Progresión** igual, con `fuentes/progresion/`: los pedazos en `src/`, los modelos ya horneados en `horno/modelos.json`, y se arma con `node fuentes/progresion/armar.mjs`.

Para un mod nuevo: la guía es `motor/guia-mods.js` y hay un ejemplo en `ejemplo/conos.landsmod`. El archivo se llama igual que su `// @mod`.

## Qué hay

| Mod | Necesita | Qué hace |
|---|---|---|
| Construir | nada | Casas, muebles, piletas, muelles y sótanos (tecla B). El puntito del centro para apuntar, sentarse, muebles que se abren, teles con YouTube, y los sonidos por material |
| Pesca | Construir | Caña, balde, pescar, cortar, llevar cosas en las manos, y guardar en muebles, heladeras y freezer |
| Cocina | Construir y Pesca | Hornallas, parrilla, sartén, platos, comer y recetas |
| Progresión | Construir, Pesca y Cocina | Varias partidas (libres o de progresión) con pantalla de inicio. El campamento en la playa, la leña, el fogón, los días de 24 minutos, dormir para guardar, la camioneta voladora, los créditos, la Tienda, las cajas y las trampas |
| Electrical | Construir | Interruptores, sensores, cables, paneles, molinos, generador, baterías y tendido |
| Chat | nada | Mensajes en la partida, con globitos (tecla I) |
| Waypoints | nada | Marcar lugares (P) y verlos u ocultarlos (L) |

## Lo que se ofrecen entre ellos

- `window.CONSTRUIR`: la guía para sumar muebles, paredes y usos es el texto `CONSTRUIR.guia`; todo lo que ofrece está al final de `fuentes/construir/src/90-packs.js`. Lo que más se usa: `muebles()`, `cambiar()`, `mueble()`, `uso()`, `blancos` (apuntar a cosas que no son muebles), `puertas()` y `suena('loza')`.
- `window.PESCA`: comentado adentro del mod. `llevar()` suma cosas que se agarran, y `taller()` les presta a otros lo de adentro.
- `PESCA.guarda(mueble, {...})` suma un mueble donde se guardan pescados, y `COCINA.fogon(mueble, {...})` un fuego donde se cocina. Están comentados adentro de cada mod.
- **Las partidas.** Progresión cambia de partida cambiando lo que está guardado en el navegador y recargando. Si un mod nuevo guarda algo que es del mundo, su nombre tiene que entrar en `ES_MUNDO` (`fuentes/progresion/src/10-partidas.js`), o se mezclaría entre partidas. En progresión, lo que se escribe con `poner` queda en memoria hasta que el jugador duerme.
- **La frescura** está en Pesca (`PESCA.frescura`, `pasarHoras`, `estado`): cuánto vivió cada pescado va escondido en los decimales de sus kilos. No redondear los kilos al copiarlo.
- **Los precios.** `CONSTRUIR.caja` deja que un mod cobre lo que se construye. Los de la Tienda y la obra están en `src/32-creditos.js` de Progresión. Lo que un mod pone con `cambiar()` no se cobra.
- **No hay energía ni hambre.** La hubo hasta Progresión 10 y se sacó. `pesca-esfuerzo`, `PESCA.sinFuerza` y `cocina-bocado` siguen, para otros mods.
- **La ruta.** Las partidas nuevas no la tienen (`src/25-planeta.js` de Progresión); la que cada uno ya tenía la conserva. No dar por hecho que está en x = 0.
- **No ponerle a una función nueva un nombre que ya exista en `CONSTRUIR`.** Ya pasó con `pared`: pisó la que suma paredes y dejó congelado el juego.
- Las claves de los muebles son `m|` y de 4 a 24 letras minúsculas o números. Si una está mal, `cambiar()` devuelve `false` y no pone nada.

## Cómo quiere Demián que sea el juego

- **Nada de textos ni barras en pantalla.** Las cosas se entienden mirando el juego. Lo escrito va en el celular del juego. Las excepciones que aceptó: el cartelito de la E, el puntito para apuntar y la ventanita de lo que hay adentro de un mueble.
- **La tecla E sirve para interactuar**, y solo con lo que se apunta. Estar cerca no alcanza.
- **Todo se agarra y se lleva con la mano**, una cosa en cada una. Nada se traslada solo y no hay inventarios inventados.
- Al dejar algo, queda donde se apunta.
- Modelos realistas, no cubos. Sonidos de cosas de verdad, no pitidos.
- Sentado se puede usar todo lo que haya cerca. Para pararse, moverse.
- Todo es opcional y tiene que andar de a dos y en el celular.
- Por ahora, sin personajes que no sean jugadores.
- Los textos van en español rioplatense, con palabras simples.

## De dónde salen los modelos

- Muebles de Construir: threejs-sims-house-builder, de Bassem Chagra, licencia MIT (`fuentes/construir/LICENSE-muebles`).
- La lubina de Pesca: DeepLure 3D. Se puede usar y modificar adentro de un juego, pero **no repartir sus archivos sueltos**.
- El salmón de Pesca: no dice qué licencia tiene. Hay que averiguarlo antes de usarlo en otro lado o vender algo.
- Carpa y bolsa de dormir de Progresión: Campsite Environment, de 3Dexter. Su Readme dice que la licencia CC0 está en la página de descarga.
- Fogón, baúl y leñera de Progresión: Bamboo Survival Base, muestra gratis, de Nusa Forge. Se puede usar en juegos, pero **no repartir sus archivos sueltos**.
- La camioneta: PSX Style Cars, de GGBot, licencia CC0 (https://ggbot.itch.io/psx-style-cars), con pintura propia. De ahí sale también el ruido del motor.
- El contenedor y el baúl del comienzo: hechos con `fuentes/progresion/horno/contenedor.py`, que toma las proporciones y la curva de la tapa del contenedor de Retro PSX Street Furniture, de Kkryy, licencia CC0 (https://kkryy.itch.io/streetfurniture). La pintura es propia.
- La carretilla: **3D Models by PensamientoAzul** (https://pensamientoazul.itch.io), licencia CC BY 4.0: hay que nombrarlo siempre, y no repartir sus archivos sueltos. `fuentes/pesca-herramientas.py` le cambia las medidas, la alivia, la pinta de nuevo y la mete en `pesca.landsmod`, junto con el balde, que es propio. El fbx no está en el repositorio.
- Los demás peces se hicieron estirando y repintando esos dos.

### Los sonidos (29/12/2026)

Son **grabaciones**, no cuentas: pidió que nada suene "a juguete". No volver a fabricar sonidos con osciladores ni ruido: si falta uno, se suma una receta en `lands/sonidos/fuente/armar.py`, se corre y se sube `JUEGO.sonidos`. Lo que los toca es `mundo/ruidos.js` (`MOTOR.ruido`, `MOTOR.bucle`). El ambiente, los pasos y lo que no tiene dueño, en Progresión `59-ambiente.js`.

- Golpes, pasos, puertas, armas: **FilmCow Royalty Free Sound Effects Library** (https://filmcow.itch.io/filmcow-sfx). Gratis para cualquier proyecto, también comercial, sin tener que nombrarlo. No repartir los archivos como colección de sonidos.
- Viento, lluvia, truenos, mar, fuego, pasos en la nieve: las del proyecto **Moodist** (https://github.com/remvze/moodist), que vienen de Pixabay (Pixabay Content License) y CC0. Las dos dejan usarlas en juegos, también pagos.
- El motor exigido: de PSX Style Cars, de GGBot (CC0).

### Progresión 33 y Waypoints 5: el mapa (26/12/2026)

- `49-mapa.js`, panel `mapa`, tecla M. Solo donde hay planeta (`MUNDO_P`). El terreno se calcula con `pl.en()` en un lienzo chico (un punto cada 3 de pantalla) y arriba van las marcas. El norte siempre arriba: `aPlaneta` y `deCorrida` hacen las cuentas de ida y vuelta.
- **Niebla**, solo en progresión: `MAPA.visto`, un byte por casillero de 80 m, apretado con lo mismo que el planeta y guardado en la clave `mapa` de la partida. Se descubren 5 casilleros a la redonda, más si se está alto. De visita no se guarda.
- Waypoints ofrece `WAYPOINTS.lista()`, `marcar(x, y, z)`, `cambiar(id, { n, c, v })`, `sacar(id)` y `COLORES`.

### Progresión 34: las partidas no se pisan (26/12/2026)

- Todos los archivos de `src/` de un mod comparten nombres: dos funciones que se llaman igual se pisan sin avisar. `listar.mjs` ahora lo revisa y corta.
- `archivar`, `respaldar` y `traer`, en `10-partidas.js`: copias en fila, 6 respaldos por partida, y nunca algo vacío encima de algo.

### Progresión 49: el tocón y la carga (27/12/2026)

- `PEDIDOS.tocon`: el tocón se afina por la base (`uT2`) y deja un tronco. `SIN_TOC`: ahí no vuelve a crecer; se guarda con lo talado.
- `EN_MANO` (4) y `EN_CARRO` (16). `manoTronco` elige la mano: la libre o la que lleve menos. En primera persona el montón cuelga más abajo, para ver.
- `AC.fin` es para el final de la rodada y le da velocidad: usado para girar a alguien, lo hace caminar. Para girar, `AC.L.body.state.heading`.
- Prueba: `cargar.js`.

### Progresión 48: el tronco que se come (27/12/2026)

- `tajoDe` arma, para un árbol a medio cortar, su misma malla con el tronco en rodajas alrededor del corte. `P_TAJO` es el shader del bosque con un agregado que lo afina ahí (`uTj`) y pinta de madera lo comido. A los demás árboles no les cuesta nada: solo pasan por ahí los heridos, los que caen y los tocones.
- La malla va en dos partes: la de abajo es el tocón y la de arriba la que cae. Por eso no se nota el cambio.
- De qué lado se pegó se guarda (`LADO_TA`), así el tocón queda igual al volver.
- El golpe: `puntoH` es el corte en los ejes del cuerpo y `pegaEn` acomoda manos y mango para que el filo llegue. Dura `DURA_G`; son menos golpes que antes, y tarda parecido.
- El hacha: `horno/hacha.py` la convierte del FBX que pasó. Falta saber de qué paquete es, por la licencia.
- La corteza con musgo se tomaba por hoja y de muy cerca desaparecía. Ahora se la reconoce por su lugar en la imagen.
- Prueba: `tajo.js f abedul`.

### Progresión 47: talar (27/12/2026)

- Todo en `52-talar.js`. Cada árbol lleva su número (`q[9]`, el casillero). `TALADOS` (en `50-bosque.js`): número -> día en que cayó. Lo lleva quien creó la partida, se guarda en `progresion-mundo` (`tala`) y se manda al entrar. A los cuatro días vuelve a crecer, y en doce está como antes.
- **Los montones:** un solo mueble, `progresion:troncos`. Qué tiene cada uno está en `CUENTA.tro` (una letra por tronco, ver `MADERAS`), también cuando se lleva en la mano. Se pasan con `PEDIDOS.pasaT`.
- **La caída:** `moverCaidas` es un palo que se va de costado. Se dibuja con el shader del bosque (`uCa`, `uCh`), una llamada por árbol que cae: a los demás no les cuesta nada.
- **El golpe:** `HACHA_P` son los momentos (mano, mango, filo, torso) y los brazos salen de ahí (`BOS.ik`, de `51-escalar.js`). En primera persona se usa lo mismo, delante de la cámara.
- **La venta:** `maderaDeLosDe(b)`, los montones a menos de 6 m de cada baúl o contenedor.
- Cuentas: pino 20 por tronco, abedul 22, pino de montaña 30, roble 40, arce rojo 100, seca 10 (la mitad que antes, dicho por él; bajados el 27/12/2026 porque pagaban mucho más que pescar en la costa: el pino valía 40). Un pino grande son 120 créditos en unos 10 segundos de hacha, más el acarreo: 8 por viaje a mano, 16 en la carretilla.
- Lo suelto (`SUELTO_B`) no cuenta como obra: alrededor de un tronco sigue creciendo el pasto.
- Pruebas: `talar.js`, `talados.js`, `talag.js`.

### Progresión 55: las partidas en la cuenta de Google (27/12/2026)

- `41-nube.js`. Firestore, proyecto `lands-f3fb5`: `jugadores/{uid}/partidas/{id}` (nombre, modo, día, huella) y `.../partes/{huella}-{n}` (el contenido en gzip, en pedazos). Las reglas, en `lands/firestore.rules`: hay que publicarlas a mano en la consola.
- El navegador sigue siendo lo primero. Se sube al dormir (progresión) o cada 3 minutos y al dejar la pestaña (libre). Se baja solo en la pantalla de inicio, nunca jugando.
- En `ruta-nube` se anota cómo era cada partida la última vez que acá y allá había lo mismo. Si cambió de un solo lado, gana ese; si cambió en los dos, quedan las dos: la de este aparato pasa a llamarse "(copia)".
- Borrar deja una marca (`borrada`), para que el otro aparato no la vuelva a subir. Que falte en la cuenta nunca borra nada de acá.
- `sola`: el "Mi mundo" que aparece en un navegador nuevo. No se sube ni se muestra si hay otras, hasta que se juega.
- Una partida lleva la cuenta con la que se guardó (`cuenta`): si en ese navegador entra otra persona, no se la lleva.
- Prueba: `nube.js`.

### Progresión 101: Domus Vermium, los gusanos, la vida y el mapa (1/1/2027)

- **Otro cuerpo es otro pedazo del mismo mapa plano.** La luna está en x ≈ 204.800 y Domus en 512.000 (`X_DOMUS`, `enD(x)`, `cuL(x)`, en `28-espacio.js`); miden lo mismo. `enLuna()` da sí en los dos; `enDomus()`, solo ahí. El centro queda a un múltiplo justo de la vuelta y de 4096: si se suma otro, respetarlo, que de eso dependen los dibujos que se repiten.
- `61-domus.js`: el relieve está dos veces (JS y placa, `alturaDomus` y `ALTURA_D`): si se toca uno, se toca el otro. El suelo y la bola usan la misma piel. La bola y el cielo son un solo pase. `luzDomus` pone la luz **y el color de la bruma (VB, VF, VS)**: en negro, el motor oscurece todo lo que está lejos.
- `62-vida.js`: `VIDA.pegar(cuánto, dx, dz, fuerte, quién)` es lo único que hay que llamar para lastimar. Rodando no pega, y deja 1,3 s de respiro. Morir solo en lo propio abre la partida de nuevo desde lo guardado; con gente, aparece en la cama y no se pierde nada del mundo.
- `63-gusanos.js`: lo maneja uno solo (`G.arb`, quien lo despertó; manda `gus-e` unas 9 veces por segundo) y los demás lo siguen; si se va, lo toma otro. Cada uno decide si lo agarró a él. Lo que deja lo anota `PEDIDOS.gusano`. `GUSANOS.cambiar('muerde', {...})` sirve para probar.
- **Ojo con los nombres:** una `function` adentro de un bloque `{ }` pisa a la de afuera que se llame igual. `armar.mjs` corta si pasa.
- `64-teletransporte.js`: `TELEP.cerca(x, z, r)` y `TELEP.todos()`. Para llegar a cualquier lado hay que correr también `WR`, de a 4096.
- `49-mapa.js`: `MAPA.sis` es el sistema y `MAPA.gal` la galaxia; `lugaresSis().de(lugar)` pone cualquier punto del espacio en el dibujo. Las fichas, en `datosM`.

### Progresión 98: el universo de todos (31/12/2026)

- `60-universo.js`: la galaxia (quiénes están, de mano en mano, sala `lands-universo-1` en PeerJS), los lugares, el viaje, las estrellas y el botón de público o privado. La partida sigue siendo la de `red.js`: al ser público se abre sola una sala, y el código viaja en la "ficha" de cada uno.
- **Lugares:** `[A, B, C] = ejesU()` son los ejes del universo, los mismos en todos los mundos sea la hora que sea. `ejesLuna()` no sirve para eso: el sol del juego no gira parejo. `sis` es el sistema donde está uno, y de ahí se cuenta todo.
- **Cambiar de mundo sin recargar:** `ponerPlaneta` llama a `UNIVERSO.cambia()` antes y a lo que devuelve después, y la nave queda en el mismo lugar del universo. A mitad de camino los dos planetas son un puntito, por eso no se nota.
- **La foto** (`sacarFoto`, `reponer`): lo propio queda en la memoria al irse y se repone al volver. `abreElDia` hace que cada mod lea lo del día y no lo de la mañana. **Lo que se agregue a progresión y no viva en `CUENTA`, `DIA`, la tala o el guardado de cada mod, hay que sumarlo ahí.** Entre salir de una partida y entrar a otra se esperan 3 segundos (`salio`): Pesca y Cocina abren lo suyo recién a los 1,2, y si se entrara antes guardarían vacío.
- La nave del que viene se anota en el mundo de llegada con una clave que empieza con `m|v`; se borra cuando se va, y `barrer` saca las que hayan quedado. `DE_PASO`: los que vinieron volando. No se los espera para dormir.
- **Entrar por código** también saca la foto (`conectando`), y al volver uno aparece donde estaba, sin recargar. El que abrió el juego con un link y no llegó a jugar lo suyo usa lo guardado (`fotoGuardada`).
- **El mundo abierto sin el dueño** (Progresión 100): `dejarAbierto` guarda aparte sus conexiones (`K`), les pasa los mensajes de uno a otro y anota los que cambian el mundo (`QUEDA`); `reabrir` las devuelve y aplica el diario. **Un mensaje nuevo que cambie algo guardado hay que sumarlo a `QUEDA`.** Lo que solo resolvía el dueño lo resuelve el que lo hizo: usar `decido()` y no `!visita()` para lo que "sale" de una acción (troncos, piedras), y `anotarT` para decir qué hay en un montón.
- **Ir juntos:** el que maneja manda `universo-vamos` (a dónde, con qué código y cómo se va a llamar la nave) y cada uno cambia de mundo por su lado. Mientras tanto, al acompañante la nave lo lleva sola (`N.auto`, `UNIVERSO.llevar`) hasta que llegan los datos del que maneja.

### Progresión 52, Pesca 26 y Construir 44: cosas para encontrar, y el precio antes de vender (27/12/2026)

- `53-hallazgos.js`: un solo mueble, `progresion:hallado`; qué hay va en `CUENTA.tro` como los troncos, con una letra **mayúscula** por cosa (`HALLAZGOS`: nombre, créditos, dónde, cada cuánto sale). Los modelos están hechos en código (`FORMA_H`), 1,75 veces más grandes que de verdad para que se vean desde parado.
- Aparecen con `traerHallazgos()`, desde `traerRamas()`: 9 en la orilla, 9 en el bosque y 7 en la montaña. Buscar en la montaña cuesta medio segundo, por eso es un generador que avanza 5 ms por cuadro. La montaña queda a distinta distancia en cada partida: se busca cada vez más lejos.
- **Vender:** el cartel frente al baúl dice "Vender por N" (`C.blancos.push` en `52-talar.js`, `valeMano` en `34-camioneta.js`) con troncos, ramas, hallazgos, un pescado, o un balde o carretilla con pescados. Agachado, se abre el baúl. Adentro, cada pescado dice cuánto vale y arriba está el total (`PESCA.precio`, `PESCA.total`).
- Dónde queda lo que se deja: `COSTADOS` (los lugares, en orden) y `huecoAl` (si entra ahí: muebles por su caja, paredes, agua y desniveles), en `52-talar.js`.
- Un texto de la E que termina en `\u200b` no lleva el nombre del mueble atrás (Construir).
- Pruebas: `hallar.js`, `hallados.js`, `ramas.js`.

### Construir 43: la impresora del Gremio (27/12/2026)

- `42-imprimir.js`: `imprimir(nuevas)` arma una caja por cada cosa nueva y junta las pegadas (`juntarCajas`, hasta 8). El shader de la casa no dibuja lo que está en una caja más arriba de la línea (`uImB.z`), y le da luz a lo recién hecho. Los datos, los choques y los cuartos ya están desde el primer momento.
- Se imprime solo lo que antes no estaba: ni pintar, ni mover, ni cargar una partida.
- El shader de jugar (`P_CASA_J`) no lo lleva, para no perder velocidad (las líneas con `/*IMP*/` se le sacan). Si un amigo construye y uno ya entró a construir alguna vez, mientras dura se usa el otro. Si no, le aparece de golpe.
- Más de 8 cajas, o más de 900 cosas (una casa entera pegada): aparece de golpe.
- Pruebas: `imprime.js` e `imprimedos.js`.

### Progresión 45 y Construir 42 (27/12/2026)

- **Construir alto:** `NIVELES` pasó de 5 a 150 (450 m). `TOPN` es el piso más alto con algo: los recorridos llegan hasta ahí. El mapa de techos (`TAPA`) pasó a `RGBA32F`, porque en 8 bits las alturas se cortaban a los 25 m.
- **Metida en la roca:** arriba de 13 m de terreno no se aplana alrededor. Adentro de un cuarto la montaña no se dibuja (`coCuarto`), no se pisa (`metido`, en `sueloFijo`) y no estorba a la cámara (`enCueva`). Un piso al aire libre excava justo lo suyo (`OBRA_M`).
- **La obra:** construyendo de un piso para arriba, el terreno se rebaja a esa altura en 46 m a la redonda (`uReC`, `RE.corte`). Es solo para ver.
- Cada piso mide 3 m (`CONSTRUIR.altura`). El relieve usaba 2,7: en las lomas, lo que estaba en pisos altos quedaba con la tierra unos centímetros más abajo.
- **Escalada:** `poseEscalar` arma el cuerpo en tres ejes con `codoDe` (codos y rodillas) y `giroDe`. Una mano y el pie contrario por vez; lo agarrado queda quieto en la piedra. `CICLO` es lo que se sube por vuelta. La cámara se despega de la pared (orden 94).
- **Cuerpo flojo:** `noAtravesar` devuelve cada punto al último lugar libre. `lugarLibre` busca dónde pararse.
- **Barco:** la red saca hasta 50 (`RED`), y mar adentro elige los más valiosos (`loQueCae(h, true)`). Por tirada: 2.600 créditos con 2,5 m de agua, 5.200 con 4, unos 10.000 de 6 m para arriba. Cada pez de adentro vale unos 200, contra 40 a 50 de uno de la costa. Bodega llena: unos 50.000. La red se llena en 450 m navegados. Lo automático, en la simulación con muchas trampas y drones, anda por los 28.000 por día.
- **Cuartos submarinos:** al dibujo de bucear no le llegaban los cuartos secos (`uSn`).
- Pruebas: `refugio.js`, `trepar.js`, `trabado.js`, `cristalera.js`.

### Progresión 44: escalar y soltar el cuerpo (27/12/2026)

`51-escalar.js`, todo adentro de una llave para no chocar nombres.

- **Escalar:** `casa.paso = escalando`. Se agarra yendo contra una pendiente de más de 1,03 (paso 26, con la altura ya acomodada). Manos y pies apoyan de verdad (`poseEscalar`). No hay aguante: lo que decide es dónde. `nieveEn` repite en JS la cuenta de la nieve del dibujo; ahí se sube apenas, y quieto se resbala.
- **Caminando** no se sube nada de más de 1,05, tampoco en zigzag (`49-relieve.js`). `muro` es el murallón.
- **El trapo:** 13 puntos unidos por palitos, a 100 pasos por segundo (`simular`), y de ahí las poses (`poseFloja`). Lo que roza depende del piso: nieve 0,035, pasto y piedra 0,42, arena 0,6. Construir empuja la cadera fuera de las paredes; las manos y los pies las pueden pasar.
- **De a dos:** `progresion-escala` (sí o no) y `progresion-trapo` (los puntos, 12 veces por segundo).
- Pruebas: `escalar.js`, `escalados.js`.

### Progresión 43: la luz y las huellas en la nieve (27/12/2026)

- **Rayos:** `P_EMP` empareja la imagen chica de los rayos (a lo ancho y a lo alto), sin mezclar cerca con lejos. Queda igual que con 180 pasos. Solo en los planetas y fuera de Liviano.
- **Huellas:** el mapa de pisadas es el de `playa.js`. `AGUA.nieve(x, z)` le dice dónde hay nieve, y el suelo del relieve lo lee (`uHu`, `uHc`).
- **Sombra de copas:** `FB` se apaga entre 130 y 200 m de altura, donde ya no hay árboles.
- Pruebas: `nieve.js`, `tela.js` (el tiempo quieto y los shaders cambiados sobre la misma vista).

### Progresión 42: la montaña y los árboles de cerca y de lejos (26/12/2026)

- **Forma:** `alturaNat` suma filos (`FILOS_R`), un pico con aristas y paredones cortados. `montesEn` dice cuánto de montaña tiene un lugar. `hondoR` queda con lo hondo que está el último punto calculado (0 barranco, 1 filo) y viaja en el cuarto dato de la foto del relieve.
- **Piedra y nieve:** en el shader del suelo. `triR` dibuja lo parado de costado: desde arriba quedaba estirado. Lo fino se apaga con la distancia. La hojarasca del bosque va abajo de la piedra.
- **Bosque lejano:** solo está en la foto grande. Sacarlo de la chica dejaba una franja vacía entre los 265 y los 300 m.
- **Cámara:** corre última (orden 95) y repite la cuenta del motor con el corrimiento al hombro. Primero sube un poco, después se acerca.
- **Árboles:** las tres versiones salen del mismo azar, y en la franja de cambio van las dos: las hojas de una se achican (el corte de transparencia viaja en `aG.z`, de a 4) mientras crecen las de la otra.
- **Rayos:** adentro del bosque, más pasos cerca (`pB`).
- Pruebas: `camara.js`, `rayitos.js`, `postales.js`, `pesa.js`.

### Progresión 41: el relieve (26/12/2026)

- `49-relieve.js`. Para saber la altura del suelo: `AGUA.piso(x, z)`, como siempre. En la placa: `reH(lugar)`, de `GLSL_RE`.
- Nada nuevo tiene que dar por hecho que el suelo está a 0. Lo que se dibuja apoyado, sumarle esa altura.
- Las alturas están cada 4 m cerca y cada 32 m lejos, en pedazos que se hacen de a poco. Al construir se rehacen solo los que cambian.

### Progresión 38: el bosque (26/12/2026)

- `50-bosque.js`. `bosqueEn(x, z)` dice cuánto bosque hay (0 a 1) y `parcelaB` qué crece en cada casillero de 6,4 m. Cerca del campamento siempre hay uno.
- Para otra planta: sumarla en `horno/bosque.py`, volver a hornear, y anotarla en `D` y en `parcelaB`.
- La foto de cuánto bosque hay (`FB`, unidad 27, un punto cada 4 m) la leen el suelo, el pasto, los personajes y los rayos. Se rehace de a poco al caminar.
- Adentro el pasto es más ralo: envuelve a `MUNDO.mata`, del motor.

### Construir 40: texturas adentro de los `if` (26/12/2026)

En `40-dibujo.js`, adentro de un `if` o un `for` va `textureGrad` (con las derivadas sacadas afuera) o `textureLod`, nunca `texture`: en Windows la placa termina haciendo siempre todas las ramas.

### Construir 39: más liviano en la playa (26/12/2026)

- En los dibujos de la arena y del mar, `coPl` contesta siempre que sí: ya se sabe que están al aire libre (`enPlaya`, en `40-dibujo.js`).

### Construir 38: el vidrio sin líneas (26/12/2026)

- En planta baja la pared está levantada 6 cm (`PISO0`): el vidrio llegaba a 3,06 m y el del techo arranca en 3. Esa franja de vidrio doble se veía como una línea. Ahora la pared que sigue hasta el techo termina justo en 3 (`sigue` y `lim`, en `pared`).
- Donde un techo sube desde otro, la pared del escalón arranca 7 cm más arriba, adentro del espesor del techo de abajo (`base`, en `muro`): antes los pies asomaban por el cielorraso.

### Construir 37: una casa que es todo techo (26/12/2026)

- En Techo, "Desde el piso". Es un techo de ese nivel con 4 sumado al sentido (`esCasaT`): su base es el piso. Abajo hay paredes comunes en los cuatro lados, así todo lo demás (cuarto, luz, choques, pintar, vidrio, puertas) funciona sin saber nada. `bajoTecho` recorta la malla de cada pared con los planos del techo.
- `armarCasaT` pone piso, paredes y la puerta más centrada que entre. `entraEnCasa` no deja poner una abertura que se salga por la pendiente. La caída elige cuánto sube, no la pendiente (`ALTO_CASA`). Solo formas con frente (`hastiales`).
- La puerta `centrada` ocupa dos metros y va en el medio: es para frentes de ancho par.
- Un techo a -1 sin nada cavado abajo pasa a ser una de estas al salir de construir, sin cobrar.
- No se gira ya puesta: la puerta quedaría contra la caída.

### Construir 36: el cuarto llega hasta el techo inclinado (26/12/2026)

- `fijarPiso` ya no pone la losa sola donde `aguasEn` encuentra un techo inclinado. Un piso puesto a mano arriba sigue estando.
- `abiertoArriba(n, x, z)` da el techo al que llega esa celda, o null. Lo usan la luz (la parte de abajo del techo va metro por metro con la del cuarto), el mapa de lo techado, las paredes (los tabiques suben hasta el techo) y `colgarDe`, que cuelga lo de `en: 't'` del techo inclinado sin cambiar lo guardado.
- Donde se juntan dos techos, el escalón se cierra con lo que tenga la pared más cercana, y el alero de uno no se mete en el cuarto del otro (`tapado_`).
- `mirarCielo` pinta por adentro todos los techos inclinados del cuarto.

### Construir 34: el techo sigue a la pared de abajo (26/12/2026)

- `muro` y `vidriera`, adentro de `techo()` en `30-malla.js`. Metro por metro toma la pared que tiene abajo (`laDe`): cada cara con su acabado y su color. Si es de vidrio, siguen el vidrio, los parantes y la viga, que queda inclinada contra el techo; esa pared se dibuja sin su viga (`sube`, en `20-catalogo.js`).
- Donde no hay pared usa la más cercana de ese lado; si no hay ninguna, revoque.
- Pintar o cambiar una pared rehace el techo que tiene encima (`marcar`, en `30-indice.js`).

### Pesca 25: los peces a la vista (26/12/2026)

- Al final de `pesca.landsmod`. El mar se parte en pedazos de 22 m; qué cardumen hay en cada uno sale del lugar y del reloj de las nubes (`CT`), así que todos ven los mismos sin mandar nada por la red. Cambian cada 20 minutos, nunca mientras se los mira.
- Mismas reglas que la pesca: cada uno desde su hondura. Son para mirar: lo que pica sigue saliendo de `elegirPez`.
- Cada pez tiene 8 poses dobladas (`posesDe`), sin shaders nuevos. Hasta 34 a la vez, 14 en celular. Se apartan de cualquiera que pase cerca y vuelven de a poco.
- En celular, desde arriba del agua no se los distinguió en la prueba: buceando, sí.

### Construir 33: los filos de las paredes van pintados (26/12/2026)

- `pared()`, en `30-malla.js`: las puntas sueltas, el espesor de puertas y ventanas y el borde de arriba usan el acabado y el color de la pared. Si de un lado es afuera, el de afuera; si no, mitad y mitad. Los marcos siguen con su propia pintura.

### Progresión 32 y Electrical 10: paneles y mini molino para el barco (26/12/2026)

- `39-mejoras.js`. `progresion:panelbarco` (1.500, entran dos) y `progresion:molinobarco` (2.200, entra uno). Llegan en caja, van plegados en la mano y se ponen con la E mirando el techo o el arco. Agachado, se sacan. `CUENTA.mb[barco] = [panel, panel, molino]`.
- Dan 72 W a pleno sol cada panel y hasta 90 W el molino, según el cielo (`ELECTRICAL.sol()` y `.viento()`). Es menos que los de tierra. Llenan primero la batería que más tiene. También cargan mientras se duerme (`cargarDurmiendo`), con el barco donde esté.
- El molino se orienta solo contra el viento, contando lo que avanza el barco, pero eso no suma carga.
- Para sumar otra mejora: un lugar en `VAN_B`, su malla y su cable.

### Progresión 31 y Electrical 9: baterías en la mano, y el barco las gasta (26/12/2026)

- `33-baterias.js`. La batería se agarra agachado (de pie, la E muestra la energía). El modelo es uno solo (`ELECTRICAL.PARTES_B`), del tamaño de lo que se puede llevar, con las rayitas también arriba. Se conectan por distancia, así que las bases viejas siguen igual.
- **La carga viaja con la batería.** Mientras alguien la lleva está en `CUENTA.bat[clave]` (diezmilésimos). La anota quien lleva la cuenta (`PEDIDOS.bat`), antes de que se saque el mueble. Al apoyarla queda con `estado` 0, y Electrical le pide la carga a `ELECTRICAL.trae(clave)` antes de hacer cuentas.
- **El barco**: `CUENTA.bb[barco] = [[clave, carga, lugar, pintura], ...]`, hasta `LUGAR_B` (10). Uno nuevo, o de antes, viene con dos cargadas (`verBarcos`). El cajón está a estribor y se apunta con `rayoBarco`.
- **El gasto** (`gastarB`, en `38-barco.js`): por metro, `0,12 + 0,88 × (velocidad / 18)²`, y por 1,5 con la red. Medido: a fondo 2 km por batería, a la mitad 6. Lo cuenta el que maneja y lo avisa cada 3 segundos (`gastaBarco`). Se vacía primero la que menos tiene.
- Con menos de `RESERVA` (15 % de una) no pasa de 4 m/s: rinde algo más de un kilómetro. En 0 no anda. El reloj del tablero tiene una rayita por batería y titila en rojo en la reserva.
- En libre, o sin Electrical, no gasta.

### Progresión 5: el celular y el vuelo

- En progresión no se vuela. El ajuste de cada uno no se toca: `AJ.vuelo` se lee apagado mientras dura la partida.
- Las apps aparecen cuando hacen falta (`SE_VE`, en `45-celular.js`): Construir con la primera plata, Cocina con el primer plato, Tele y Electrical con el primer aparato. Clima y Playa no están.
- Mensajes, en cualquier modo, solo si hay alguien conectado.
- `PESCA.espera = [5, 30]`: de cuántos a cuántos segundos tarda en picar. Progresión lo pone; en modo libre queda como siempre.

### Progresión 6: el planeta pintado

- Cada partida nueva, libre o de progresión, es un planeta: se pinta (`41-pintar.js`), se toca una costa y se arranca ahí. Las de antes quedan como estaban.
- Mide 40.960 m de vuelta y 20.480 m de polo a polo. Lo pintado son 512 x 256 casilleros de tierra o agua, guardados en la clave `planeta`: `{ t, lon, lat, k }`.
- `26-mapa.js` saca de ahí a cuánto está la orilla y se lo da al motor con `AGUA.mapear`. El campamento está siempre en el mismo lugar del mundo: lo que se corre y se gira es el planeta.
- Al dar toda la vuelta se vuelve al mismo lugar. Todo lo que se corre es múltiplo de 4096 m.
- Desde el espacio se ve el mismo mapa, redondo (`icaro planeta`). Cambia la altura en radios: a los 7000 m ya es la bola de verdad.
- A quien entra se le manda con `progresion-planeta`, en pedazos.
- Para saber dónde hay mar, siempre `AGUA.costa(x, z)` y `AGUA.haciaElMar(x, z)`: no dar por hecho que queda para el lado de x.

La camioneta compra el pescado fresco que apenas tocó el fuego (hasta 0,6 sumando los dos lados). Más que eso, Pesca 15 lo llama "a medio cocinar".

Progresión 7: cada día empieza despejado (`despejar`, en `30-dias.js`). El clima elegido para el modo libre no se toca.
En la pantalla de inicio el mundo no se dibuja ni se mueve (`MOTOR.saltear`): se prende al elegir la partida.

Pesca 16: en la ventanita de cualquier lugar donde se guardan cosas hay un tacho en cada una, también en las de las manos. Se toca dos veces y se destruye. Un balde lleno primero se vacía.

### Progresión 10: las trampas

- `35-trampas.js`. Qué cae y cuánto pesa está en `loQueCae(hondura)`: los mismos pescados y precios que la caña, y con la hondura crece el peso. Lo cuenta quien creó la partida (`pescarSolas`), también mientras se duerme.
- Cuánto falta para la próxima está en `CUENTA.tr`. Lo de adentro, en Pesca, como un baúl más.
- `PESCA.guarda(..., { soloSacar: true })`: un lugar donde uno no puede meter nada. Con un balde se pasa todo de una.
- `valeCred` (`34-camioneta.js`): bien cocinado vale hasta 1,5 veces. Ni quemado, ni a medias, ni mordido.

### Progresión 30 y Construir 32: sombras, el salto sobre el agua y la red

- **La mancha negra:** el motor dibuja la sombra de abajo de cada cosa a la altura del pasto, así que en la arena y en el agua flotaba. `46-sombras.js` la apaga ahí y dibuja una apoyada en la arena.
- **Sombra de sol de las cosas sueltas:** `MOTOR.cosa({ proyecta: 1 })` entra en el dibujo de sombras de Construir (`mirarCosas`, `sombraDeCosas`). Con 2, algo que se hamaca sin irse no lo rehace en cada cuadro. Los drones volando no la tienen, para no rehacerlo todo el tiempo.
- **Saltar sobre el agua:** la altura del que salta está en `AC.L.root.position`; `human.position` es una copia. Construir corregía solo la copia y uno aparecía en el fondo (`subirCuerpo`). Y el que da contra el canto de un piso ya no pasa para abajo. Lo mide `pruebas/salto.js`.
- **La red** es una cadena de tramos de un metro (`ESLABONES`, `dibujarRed`), siempre del mismo tamaño. Qué pescados vienen se decide al empezar a subirla (`elegirPesca`).

### Progresión 29: la siesta

- `30-dias.js`. Desde las 20 se duerme hasta las 6 (`amanecer`); a cualquier hora, 2 horas (`dormirSiesta`). De noche, parado es dormir y agachado es siesta. Las dos guardan, así que la partida puede abrirse a cualquier hora, no solo a la mañana.
- `pasarDurmiendo(horas)`: lo que sigue andando (camioneta, trampas, drones, luz, frío, fuego). De a dos, si uno eligió siesta, es siesta. Una siesta que pasaría de las 6 despierta a las 6.
- **Las pruebas viejas que duermen de día** ahora hacen la siesta: poner `setHour(21)` antes.

### Progresión 28, Construir 31 y Pesca 24: el carrito, el día y los baldes

- **Carrito** (`verCarro`, en `32-creditos.js`): lo que hay en `CUENTA.pide`. `PEDIDOS.cancela(id)` devuelve lo que sale. Comprar sigue siendo un solo toque.
- **El día** se ve en el celular, abajo de la hora (`45-celular.js`).
- Al abrir una caja con algo que va en Construir se avisa, y por 25 segundos el cartel dice "Ubicar" (`avisarUbicar`). `CONSTRUIR.porUbicar = id`: la próxima vez que se abra, eso ya está elegido.
- **Lo que se lleva en la mano temblaba** porque se acomodaba con la cámara y los huesos del cuadro anterior: corriendo se corría hasta 70 cm. Ahora va en un pase, justo antes de dibujar (`MOTOR.pase('', 1)`, en Pesca). Cualquier cosa que siga a la cámara o a una mano tiene que ir ahí y no en `cuadro`. Lo mide `pruebas/balde.js`.

### Progresión 27 y Construir 30: la cucheta del barco

- Se duerme en la proa. `DIA.cama` es la última cama; `DIA.base`, la última en tierra: ahí llegan las compras si se durmió lejos de todo. `d.sigue` lleva al que duerme si otro maneja.
- Antes de guardar el día, `anclarBarcos()` anota dónde quedó cada uno. Al abrir la partida, `pararEnBarco`.
- `CONSTRUIR.apoyar(y)`: después de aparecer en otro lado, a qué altura quedan los pies.
- Mientras carga la partida uno queda quieto (`espera`, en `40-inicio.js`): donde arranca el motor puede haber mar.

### Progresión 26: la bodega del barco pasa de 300 a 450 kilos

- `BODEGA`, en `38-barco.js`: entran cinco tiradas llenas en vez de tres. Lo que da cada tirada no cambió. Un viaje lleno deja unos 9.000 créditos (cuenta, no medido jugando).

### Progresión 25, Pesca 23, Construir 29 y Waypoints 4: el barco y otras bases (26/12/2026)

- **El barco**, 25.000 créditos (`38-barco.js`, modelo propio en `horno/barco.py`: el cero es la línea del agua, la proa va a +z). Es un mueble (`progresion:barco`) guardado con su lugar y, en `estado`, para dónde mira en décimas de grado. Mientras se mueve vive en `BARCOS` y Construir lo corre con `C.mover`; se guarda cuando queda quieto después de soltar el timón.
- Se pisa con `CONSTRUIR.pisos`, y `AGUA.sumar` avisa que en la cubierta no hay agua. El que está a bordo se corre con el barco en el paso 18, antes de caminar. Los demás se dibujan por su lugar en la cubierta (`progresion-abordo`).
- Al caminar, el motor lleva `P.g` a cero y Construir la corrige en el paso 25: lo que mire la altura en el medio tiene que usar la de antes (`pisaba`).
- **La red:** un pescado cada 22 metros con 2 m de agua o más, hasta 18 o 90 kilos (`RED`). Qué cae sale de `loQueCae`, con la hondura promedio. Una tirada llena vale unos 1.500 a 2.000 créditos.
- Llega con `amarrarBarcos()`: contra un muelle, o en el agua más cercana. Si no hay dónde, queda esperando en `CUENTA.pide`.
- **Bases:** `lasBases` y `elBaul`, en `20-campamento.js`. Contenedor y cama a menos de 80 metros. `elBaul` ahora es el de la base donde se durmió.
- **Camionetas:** `filasDe` arma las filas de todo el mundo y baja una por fila. Se dibujan las que están a menos de 700 metros.
- Pesca: `PESCA.guarda(..., { llenaCubos: true })`, un balde o una carretilla vacíos se llenan de ahí. Construir: `pisos`, `mover`, `suelo`, `fijo`. Waypoints: `WAYPOINTS.bases([[x, y, z]])`.

### Parte del juego, Progresión 24 y Electrical 8 (26/12/2026)

- Los siete dejaron de ser mods opcionales: ver "Las partes del juego" en `../LEEME.md`. Se siguen editando igual, acá.
- El cuaderno tiene un capítulo de **Electricidad** (`48-libro.js`). Los números salen de Electrical, `36-dron.js` y `37-frio.js`: si cambian, revisar ahí.
- Conectar cables desde la pausa no andaba: la pausa quedaba abierta, y un aviso atrasado del mouse cortaba el modo. Ahora un mod que llama a `MOTOR.menu(true)` también cierra la pausa.
- Logo sin letras (`goc-dibujo.png`) donde es chico: el dron, el baúl y las cajas.

### Progresión 23 y Pesca 22: la heladera y el freezer gastan luz

- `37-frio.js`. Con Electrical puesto y en progresión, se enchufan a una batería a menos de 20 metros con el mismo cable que los drones. `estado`: 0 sin enchufar, 1 anda, 2 sin energía. Lo escribe quien creó la partida. En libre, o sin Electrical, andan como siempre.
- Gastan 10, 15 y 20 watts (heladera, doble, freezer): 240, 360 y 480 por día. Un panel da unos 1.000. Sin energía, lo de adentro dura lo mismo que afuera. Luz celeste si enfría, roja que titila si no.
- Pesca: `PESCA.sinFrio(clave)` y `PESCA.antes = { texto, hacer }`, para poner algo antes de abrir. Durmiendo, el tiempo pasa de a una hora.

### Progresión 21: el Gremio Orbital de Comercio

- Es quien compra lo que uno produce y el dueño de la Tienda (sigla GOC). Su logo, hecho por Demián, está en `fuentes/progresion/horno/goc.png` (`goc.py` lo saca del original). Negro y celeste.
- Está en la camioneta (los dos costados y atrás), el baúl, el contenedor y las cajas. Va como calcomanía aparte porque la camioneta usa la misma pintura espejada en los dos costados. Para rehacerlos: `camioneta.py`, `contenedor.py`, `goc-caja.py`.
- Progresión 22: también en la base del dron (en blanco, porque es oscura) y arriba del dron, solo el dibujo sin las letras (`dron.py`). El balde y la carretilla siguen con su pescado: así lo quiso.
- El cuaderno lo nombra de pasada en Lo primero, La camioneta, La Tienda y Ganar durmiendo.

### Progresión 20 y Electrical 7: los drones se cargan con baterías

- La base se enchufa con la E a la batería más cercana, hasta 20 metros (`estado` 1 en el mueble; el cable va a la que esté más cerca). Sin enchufar, o con la batería vacía, el dron no sale: luz roja que titila. Al volver se carga 15 segundos (`CARGA_D`) y sale de nuevo. Agachado, la E lo agarra aunque haya una batería para enchufar. Si no está el mod Electrical, andan sin nada.
- Cada viaje gasta 80 (`GASTA_D`); un panel da unos 1.000 por día y una batería guarda 3.000. O sea, un panel por dron. Medido durmiendo, 60 trampas, 6 drones y 6 contenedores: sin batería 0; 1 panel 5.500 créditos por día; 3 paneles 17.000; 6 paneles y 2 baterías 28.600; con 10, igual.
- Electrical ofrece `window.ELECTRICAL`: `bateria(x, z, radio)`, `hay(b)`, `gastar(w, b)`, `red(b)` y `pasarHoras(desde, horas)`. Con eso, mientras uno duerme los paneles cargan y las luces gastan. Es lo que hay que usar para que la heladera y el freezer gasten luz.
- Las barritas de la batería muestran la carga (`ponerNiveles`).

### Progresión 18, Pesca 21 y Construir 28: el cuaderno, y drones que reparten

- **El cuaderno** (`48-libro.js`): la guía de todo, incluso construir. Solo explica, no controla nada. Se abre con Q, con E en el que está al lado del fogón (`m|cuaderno`, aparece solo también en partidas viejas) o desde la pausa. El mundo sigue mientras se lee. Los textos están en `CAPITULOS`: si cambia una regla o un precio, revisar ahí.
- Un toque afuera lo cierra (Progresión 19): `#prLib` ocupa toda la pantalla y no deja pasar nada al juego.
- Los dibujos son retratos de las mallas de verdad (`retratar`): color, y una raya de tinta donde pega un salto la profundidad o la cara. Para sumar uno, agregarlo en `HECHOS`. Los muebles salen de `CONSTRUIR.foto(id, color, lado)`, que ahora acepta el tamaño.
- Pesca: `PESCA.taller().mallasDe('balde' | 'carretilla' | 'cana')` y `fotoPez`.
- **Drones:** cada uno va al contenedor más vacío de la fila contando lo prometido (`haceLugar`), y vuelve a salir mientras queden 8 kilos o más y llegue antes de la camioneta (`TURNOS`, `OTRO`). Antes hacían un solo viaje cada tres horas y llenaban de a uno. Medido durmiendo, con 6 drones y 6 contenedores: con 30 trampas pasó de unos 14.300 a 19.600 créditos por día; con 60, de 14.400 a 35.000.

### Progresión 17: muchas trampas

- Las trampas quietas de cada cuadrado de 16 metros son una sola malla (`juntarTrampas`, en `35-trampas.js`), y sus boyas, otra. Cuando una se levanta, se borran sus puntos de ahí adentro (`taparTramo`) y se dibuja aparte, entera. Con 150 a la vista: de 560 cosas y 494 mil caras a 41 y 107 mil.

### Progresión 16: el dron, trampas sin tope, y borrar partidas

- **Dron**, 3.000 créditos (`36-dron.js`, modelo propio en `horno/dron.py`). Sale a la 1, 4, 7, 10, 13 y 16 (`SALE`), pasa por las trampas con pescado, junta hasta 15 kilos y los deja en un contenedor de la fila. A las 19 y a las 22 no sale: ese pescado se pasaría antes de la camioneta del mediodía, y en la trampa sigue vivo. El viaje lo arma quien creó la partida (`repartir`) y viaja en el mensaje `progresion-dron`; el lugar sale de la hora. Dormido, `amanecer` ordena por hora los viajes y las pasadas de la camioneta.
- **Trampas**: 1.500 créditos y sin tope. De lejos se dibujan con menos detalle.
- Se puede borrar cualquier partida, también la puesta. Si se borran todas, `ACTUAL` es null y la pantalla de inicio ofrece crear una.
- En la pantalla de inicio y en la pausa, F11 y las demás teclas del navegador andan (`delNavegador`).

### Progresión 15, Pesca 20 y Construir 27: choques

- El balde, la carretilla y la trampa suelta ya no se atraviesan. Tampoco la camioneta mientras está abajo.
- Empujando la carretilla, lo de adelante también choca (`CONSTRUIR.correr(x, z, pie)`).
- Construir: un mueble puede traer `choque`, una caja distinta de `caja` para chocar.

### Progresión 14, Pesca 19 y Construir 26: la carretilla y los contenedores en fila

- **Carretilla**, 800 créditos: lo mismo que un balde, con 60 kilos (`CUBOS`, en Pesca). Llega en una caja y sale a las manos. Va siempre en el primer lugar de `MANOS` y ocupa las dos manos; lo que se lleve en el otro viaja arriba. Con la caña arriba, tocar el agua la apoya y deja la caña lista. La E la suelta. Un balde lleno se vuelca adentro con la E.
- **Balde** nuevo: plástico blanco y celeste, con textura.
- **Contenedores** sin tope. El primero reemplaza al baúl; los demás amanecen en fila al lado (`ponerEnFila`). La camioneta para en cada uno (`filaDe`, `cargas`), unos seis segundos, y vende lo de ese. A los que se llevan a otro lugar desde Construir no llega.
- Construir: un mueble con `suelto: true` no se dibuja ya puesto, lo dibuja el mod que lo trajo. Hay sonidos nuevos: `plastico` y `rueda`.

### Progresión 13: el contenedor

- En la Tienda, 2.200 créditos, uno por partida. A la mañana siguiente reemplaza al baúl en el mismo lugar, con todo lo que tenía adentro (es el mismo mueble, `m|baul`, con otro modelo). Entran 160 cosas y 160 kilos. Está en `33-contenedor.js`.
- El baúl del comienzo cambió de aspecto: es una caja de transporte blanca y celeste. Le entra lo mismo que antes.
- Pesca 18: guarda hasta 160 cosas en un mueble. Y quien entra a la partida de otro se vacía apenas se conecta, no un cuadro después: si el mundo llegaba antes, veía vacíos el baúl y las trampas.

### Progresión 12: la pausa

- `47-pausa.js`. Con la lista abierta no se dibuja ni avanza nada (`MOTOR.saltear`). Con un panel abierto se dibuja, pero sin `paso` y con `cuadro` casi en cero. En línea el mundo sigue.
- Los paneles son los mismos del celular: se mudan a la pausa mientras se usan. En progresión, `PANELES[id].abrir()` de cualquiera que no esté en `EN_CEL` abre la pausa.
- Un mod que suelte el mouse tiene que usar `document.exitPointerLock()`: si se suelta solo, se toma como Escape.
