# Relevo: para la IA que sigue

En Lands trabajan dos IA, a veces una después de la otra y a veces a la vez. Cada una ve solo su propia charla con Demián: **lo que no esté escrito acá, la otra no lo sabe.** Leé esto entero antes de tocar algo, y dejalo al día antes de irte.

Después de esto: `mods/LEEME.md` (cómo se cambian los mods), `LEEME.md` (el motor) y `mods/pruebas/LEEME.md` (cómo se prueba).

## Al empezar

1. Bajá lo último de `main` y leé la sección **Ahora mismo**.
2. Preguntale a Demián qué quiere hacer. La lista de pendientes no es un permiso para arrancar.
3. Anotate en **Ahora mismo**: qué vas a tocar. Subí solo ese cambio, antes de empezar.

## Para no pisarse

- Dos IA no tocan el mismo mod a la vez. Si la otra está en Pesca, elegí otra cosa o esperá.
- Subí seguido y de a poco. Antes de subir, bajá lo último otra vez.
- Si las dos cambiaron el mismo mod, no lo pises con tu copia: juntá los dos cambios, subile el número a la versión, armá y probá de nuevo.
- `mods/lista.json` y los mods que se arman (`construir.landsmod`, `progresion.landsmod`) nunca se arreglan a mano. Se rehacen con `armar.mjs` y `listar.mjs`.
- Nunca subir a la fuerza ni borrar historia.

## Antes de irte, o si te estás por quedar sin límite

1. Subí lo que esté probado. Lo que quedó por la mitad va en una rama aparte, nunca en `main`: `main` es lo que juega la gente.
2. Actualizá **Ahora mismo**, **Pendiente** y **Historial**. Que se entienda sin haber leído tu charla.
3. Si Demián decidió algo nuevo sobre cómo quiere el juego, sumalo en **Decidido**.

## Cómo tratar con Demián

- Rioplatense, de vos. Palabras simples: no programa. Muchas veces habla por voz, así que las respuestas tienen que entenderse escuchadas.
- No empezar nada que no pidió. Una pregunta puede ser solo una pregunta, y si está charlando, se charla.
- De a una pregunta por vez.
- Decir siempre qué no se probó.
- Los mods se suben sin pedir permiso. **El motor (todo lo que está en `lands/` afuera de `mods/`) solo con un sí suyo.** Fuera de `lands/` no se toca nada: hay otros proyectos.
- Al catálogo de mods de la comunidad (Firebase) solo sube él.
- Ojo: al actualizar en medio de un día de progresión, si recarga sin dormir pierde ese día. Avisarle.

## Decidido

El resto de las reglas del juego está en `mods/LEEME.md`, en "Cómo quiere Demián que sea el juego".

- **Dos modos.** Libre y progresión. Se puede pasar de progresión a libre, no al revés.
- **Cada partida es un planeta** que se pinta, en los dos modos. "Mi mundo" y las partidas viejas quedan como están, con su ruta.
- **Progresión arranca sin nada:** carpa, fogón con una parrillita, baúl, leña, caña y balde. Ni tabla, ni cuchillo, ni sartén.
- **Días de 24 minutos.** Se guarda al dormir. Se puede dormir a cualquier hora. Con amigos, el día termina cuando se acuestan todos. Cada día amanece despejado.
- **Plata.** Se llama créditos. La camioneta voladora pasa a las 12 y a las 20 y se lleva el pescado fresco del baúl, crudo o bien cocinado. Cocinar es para vender más caro: hasta la mitad más. Se cobra a la mañana. Lo que se compra llega en una caja al otro día. Lo que se construye se paga, y al sacarlo se devuelve todo.
- **Trampas.** Pescan solas lo mismo que uno, algo cada 3 horas del juego, y lo que cae queda vivo. Van enganchadas al borde de cualquier piso que esté arriba del agua, que es lo que justifica hacer un muelle: cuanto más hondo, más grandes y más caros. Sin límite de cantidad. Todas cuestan lo mismo: pidió no modificarlas. El precio, 1.500, lo elegí yo: a ajustar cuando juegue.
- **El muelle** es el que ya trae Construir. No agregar otro.
- **Sin energía.** Se sacó entera: le resultó poco intuitiva y poco cómoda. Nadie se cansa ni tiene que comer. Cocinar sirve para vender más caro. No volver a ponerla.
- **En progresión no se vuela.** El celular tiene solo la hora, la Tienda, Pesca y Música, y Mensajes si hay alguien conectado. Lo demás va en la pausa. Desde el 26/12/2026 también está el Mapa.
- **La pausa** se abre con Escape y congela el juego de verdad. No es el celular.
- **Pique:** de 5 a 30 segundos en progresión, como en Minecraft (antes, 15 a 60). En libre queda como estaba.
- **En el menú principal el mundo no anda de fondo.**
- La camioneta que vuela es una pista de lo que viene: el espacio.
- Los muebles de guardar son blancos con celeste, medio futuristas. Nada de cofres de madera.
- Contenedores: todos los que quiera, en fila, y la camioneta pasa de uno en uno.
- La carretilla es de plástico gris oscuro, 800 créditos, cuatro baldes.
- Pasto: en todos los niveles. En Liviano volvió el 26/12/2026 a pedido suyo: matas más anchas, menos y sin sombras encima. En los demás, bajarle la calidad antes que cortarlo cerca: no tiene que verse un círculo alrededor de uno.
- Al cerrar cualquier menú el mouse vuelve solo al juego, sin otro clic (`hayMenu`, en `controles/teclado.js`). Un mod nuevo con ventana propia: usar `CONSTRUIR.ocupado` o un `MOTOR.panel`, y ya queda.
- Las cosas no se atraviesan. Lo chato que se lleva en la mano (caña, leña, sartén, tabla, cuchillo) se puede pisar.
- Quiere más automatización: que durmiendo varios días seguidos la plata crezca sola. Dron a 3.000, 100 % automático. Trampas a 1.500 y sin límite.

- **El cuaderno es solo guía:** cómodo, fácil de entender, lindo, y explica todo, incluso construir, pero nada se controla desde ahí. Lo de construir es aparte. Referencia: el libro de The Forest. Tocar afuera lo cierra: con algo tapando la pantalla, la cámara no se tiene que mover.
- Los drones reparten parejo entre todos los contenedores y no paran mientras quede pescado: no tiene que haber un tope a lo que se gana por eso.

- **Los drones necesitan electricidad** (25/12/2026): sin baterías cargadas no salen, tampoco los que ya tenía. La base se enchufa a la batería con un cable que se ve, y el dron vuelve solo a cargarse. Las trampas siguen sin necesitar nada.
- **El Gremio Orbital de Comercio (GOC)** es quien compra y el dueño de la Tienda. Se lo nombra sutil, sin chistes de marcas reales. En la camioneta y los baúles va su logo y no un pescado, porque se va a poder vender de todo.
- **Talar es la pesca de quien prefiere la tierra** (27/12/2026, palabras suyas): tiene que rendir parecido. Hacha a 150, unos diez golpes por árbol y el doble los grandes, hasta seis troncos, y maderas más caras bosque adentro.
- **Construir es un servicio del Gremio** (27/12/2026): su impresora arma en el lugar lo que uno pone. Le gusta construir como en los Sims y sentía que no encajaba: "eso es lo que le falta", una explicación. **Sigue siendo instantáneo**: descartó levantar con materiales ("muy aburrido") y que lo arme un dron ("muy tonto, y cada cambio tarda su tiempo").
- **Historia de fondo:** antes no estaba convencido; el 27/12/2026 la charló y lo que quedó en 3e le copa. Sigue sin arrancar. No meter restos de alguien que vivió antes.
- **Jugar con otros queda abierto desde el principio**, en los dos modos. La nave habilita viajar a los planetas de otros.
- **Construir, Pesca, Cocina, Electrical, Chat, Waypoints y Progresión son parte del juego** (26/12/2026), no mods. Cambiarlos sigue sin necesitar permiso; el resto del motor, sí.
- **El barco** (26/12/2026): lo maneja uno y la red se tira a mano. Nada de gente tripulándolo. Sirve para explorar, llegar a otras costas y, más adelante, para el invierno. Tiene su propia bodega, que **no se vende sola**, y una cucheta para dormir (y guardar) en el mar.
- **Otras bases** (26/12/2026): una cama y un contenedor cerca ya son una base, y el juego la reconoce solo. Lo que esté en un baúl o contenedor del Gremio se vende **esté donde esté**, sin plataformas ni nada extra. Lo que se compra llega a la base donde se durmió. Cada base es un waypoint. Cualquier cama sirve para dormir. La idea que le entusiasma: dejar una base automática trabajando e irse a armar otra.
- **El barco gasta batería** (26/12/2026). Las baterías se agarran con la mano y se llevan a un cajón del barco donde entran diez. Una llena es más o menos una salida de pesca; las diez, media vuelta al planeta. Rápido gasta mucho, despacio poco, sin carga no anda.
- **Mejoras del barco** (charlado el 26/12/2026): que no se sientan como magia. Se ven puestas en el barco. El barco de ahora es el inicial; más adelante, uno grande donde duerman hasta cuatro.
- La pesca tiene que terminar siendo una parte chica del juego (1 a 5 %), pero con su ciclo cerrado.
- **Dormir** (26/12/2026): hasta la mañana se puede desde las 20, para que nadie haga pasar los días volando. A cualquier hora, siesta de 2 horas, que guarda. De noche se elige entre las dos. Dormir es siempre opcional.
- **El menú principal es lo primero que se ve.** Nada antes: solo la pantalla de carga con el título.
- **La nave es una camioneta con dos modos** (27/12/2026, idea suya): en tierra, camioneta común "para conducir tranqui", con la conducción que tenía en `proyect` ("estaba genial": no cambiarle los números sin preguntarle); volando, las ruedas acostadas para abajo como la del Gremio, y **la de auxilio como propulsor fuerte**. En progresión se llega al espacio con ella; a pie sigue sin volarse.
- **El espacio es un lugar, no un fondo** (27/12/2026, "como lo haga No Man's Sky"): planeta, luna y sol son bolas con lugar y tamaño, y se va hasta ellas. El planeta queda chico (13 km): del otro lado es de noche, y no se lo disimula. **Un solo reloj, el del lugar donde uno está**; dos relojes a la vista le pareció raro. Cada base vive en su hora, y la plata llega a la mañana de donde uno esté. En la nave se duerme (Z), estacionada o en el espacio, y se despierta ahí.
- El juego nuevo se va a llamar **Astrágora** (26/12/2026). Por ahora es solo el nombre: no renombrar nada en el juego ni en el motor hasta que él lo pida.

- **Biomas** (charlado el 26/12/2026). Cinco para empezar: costa, pradera con lomas, bosque, montaña con nieve arriba y desierto. Primero solo el paisaje; recursos y vida, después. **De a uno, rápido, para que él los vaya probando.** En progresión el planeta sale al azar y la costa donde se arranca la elige uno; en libre se pinta. El relieve es como en The Forest: el terreno sube y baja, no se cava, y las cuevas van aparte, hechas a mano. Que nada quede parejo: "poco natural" fue su queja del primer bosque. Los modelos son de Quaternius (Stylized Nature MegaKit, CC0), que mandó él.
- **Charlado y para más adelante, no empezar sin su sí:** piratas espaciales que bajan a robar cuando ya hay algo que valga la pena (la primera vez lo ayuda el Gremio), armas y defensas; dinosaurios en vez de animales comunes, la mayoría tranquilos; una nave chica y manejable (se habló de 100.000, y después de tenerla desde el principio y fabricarle el combustible); un vehículo de tierra; diálogos y visitantes; un pueblo que vivía ahí antes. A sus amigos no les copa la parte técnica: quiere más acción y cosas para hacer juntos.

- **El oxígeno no existe** (27/12/2026: "que no exista el concepto del oxígeno"): ni barra, ni casco, ni quedarse sin aire en la luna o en el espacio.

## Ahora mismo

Claude, en Progresión 65 (`54-nave.js`): que la camioneta voltee al que está parado, dos asientos fijos en el techo, y subirse al lugar que se señala.

(Para anotarse: `Fecha, qué IA, qué mod, qué estoy haciendo`.)

## Pendiente

- **Estructuras para el juego:** guardar en un archivo ya está (Construir 46). **Falta, sin arrancar:** que el juego las use. La idea: los archivos que pasen Demián o su novia van a una carpeta `lands/estructuras/`, y de ahí salen los pueblos y las que aparecen al azar. Los jugadores **no pueden modificar** esas estructuras, pero sí amueblar (lo que compren o alquilen).
- **Charlado el 27/12/2026, sin arrancar:** un modo historia y la libertad igual, como el GTA (la historia la dice él, no se la inventa nadie); planetas que sean biomas de la Tierra (el segundo, un desierto; otro de mar congelado, nieve y montañas); pueblos adentro de los planetas, hechos a mano por él con Construir.
   - Cómo lo resume él: "una mezcla de GTA con No Man's Sky". Preguntó por historia **en capítulos** y por **elegir cómo arrancar** (ideas suyas: un pueblerino cualquiera, un milico espacial); nada decidido.
   - **Minijuegos** que salgan de lo que ya se hace (pescar, talar, recolectar, cocinar, escalar, nadar, la camioneta, la electricidad). Idea suya: atender un bar en la luna. No quiere lo predecible.
   - Si construir va a costar plata cuando haya pueblos: lo preguntó, sin decidir.
   - Le gustaría probarlo en realidad virtual (piensa comprarse unas Quest 2).
Lo que Demián ya dijo que quiere. El orden lo dice él.

- **Cocinar más intuitivo**, por color, sonido y humo, sin carteles: se charló, falta su sí.

1. **Más mejoras para lo ya hecho:**
   - **Más mejoras del barco.** Paneles y mini molino ya están. Propuesto y sin confirmar: motor más rápido; red más grande; heladera a bordo; módulos de cubierta que dan lugar pero ocupan espacio.
2. **Capitán robot para el barco.** Ojo: el nombre le pareció infantil. La idea ahora son robots como empleados, a los que uno les asigna un trabajo: 100.000 créditos cada uno y mucho gasto de batería. Todavía se está planeando: no empezar. Le gustó el 26/12/2026 (antes había dicho que nada de robots a bordo: cambió de idea). Más adelante. Se compra caro y se pone al timón: sale solo, tira y sube la red, vuelve al muelle y descarga en el contenedor. Rinde menos que uno y se carga en una batería entre viajes. Lo del invierno lo ve después.
3. **Agricultura**, cerca del campamento y sobre pasto. A mano al principio (azada, semillas, balde), de a poco automática. Una planta sin regar no se muere: deja de crecer, como en Stardew. Lechuga, papa, tomate, zapallo y trigo para harina. Después, ganado y talar.
   - **Estaciones** de 14 días (tiene que ser múltiplo de 7), nieve, guerra de bolas de nieve y precios por estación. En invierno la costa y las trampas casi no dan: ahí salvan el barco con la red, o vender leña.
   - **Biomas:** bosque, lomas y montañas ya están. Faltan pradera propia, desierto, pintarlos en libre y el planeta al azar en progresión. Terreno que se cava, quizás después del concurso.
3b. **Hecho el 27/12/2026: talar árboles** (Progresión 47). Falta, sin charlar: más usos para la madera.
3c. **Hecho el 27/12/2026: escalar y tirarse** (Progresión 44). **Charlado, sin arrancar** (charlarlo antes): **ríos** que bajen de la montaña al mar, con **cascadas** ("me gusta que haya cascadas también"); las **grietas para entrar a las cuevas al pie de la montaña**, entre las rocas grandes, como en The Forest. **El trineo, todavía no** (lo dijo él).
3d. **Charlado el 27/12/2026, sin arrancar:**
   - Siente el mundo "medio vacío": lindo para pasear, pero sin para qué. Cada lugar tiene que dar una razón para ir.
   - **Base subterránea del Gremio** (idea suya): se le encuentra una entrada secreta, y resulta que lo vienen vigilando.
   - **Estructuras como en Minecraft** (idea suya): las construye él en una partida libre, y el juego las planta solas en el mundo. Es una herramienta para hacer el juego, no para los jugadores.
   - **Vida, sin barra:** le copa que se note en cómo se ve y en cómo camina el personaje, porque las skins son todas distintas. **La comida cocinada cura; la cruda no.** Sin hambre ni energía.
   - Le gusta la idea de un viaje de pesca con amigos. Peces propios de mar abierto (atún, pez espada) harían falta modelos con licencia.
3e. **La historia, charlada el 27/12/2026, sin arrancar** (no empezar sin su sí):
   - El Gremio no puede tocar un planeta que tenga habitantes. A uno, que anda justo de plata, le **vende** uno barato como deshabitado y le compra lo que produzca para que pueda ahorrar. Parece un favor. Ni regalado, ni prestado, ni empleado: eso no le cerró.
   - Por eso el Gremio **nunca ordena: ofrece trabajos por plata**, y se puede decir que no. Una app de mensajes en el teléfono, con avisos de precios y misiones: le gusta, pero dijo "todavía no".
   - Un trabajo es ir a buscar un **satélite caído** (idea suya), que resulta que apuntaba a tu campamento. Después aparecen señales de gente que vive ahí, y el Gremio lo niega. "Me copa."
   - Lo cursi no va ("lo único tuyo es lo que construiste con tus amigos": "muy boludo"). El final no está decidido.
   - Una **moto**: preguntó a cuánto y para qué. Los **dinosaurios** (y montarlos) lo entusiasman, pero primero el mundo se tiene que sentir vivo sin animales, y que ellos sumen.
3f. **Escaleras de mano en cualquier lado** (idea suya, 27/12/2026; dijo "mejor después lo vemos", no arrancar): hoy solo cuelgan del borde de un piso, muelle o pileta. Propuesto: contra una pared, abriendo un agujero de un metro al piso de arriba, y contra la roca de la montaña. Falta probar también las escaleras comunes afuera, sobre la ladera.
4. **Pasarse cosas de mano en mano** entre jugadores.
5. **Rutas y calles** en el mod Construir.
6. **Espacio:** la primera nave habilita jugar en línea en progresión, se viaja a los planetas de otros, y portales.
6b. **Un juego más libre, charlado el 27/12/2026, sin arrancar** (no empezar sin su sí): menos progresión y más *immersive sim*. En el planeta principal, un pueblito habitado tipo Hawkins, con sheriff y gente; uno es alguien cualquiera que anda dando vueltas y viajando por el espacio, como en Cowboy Bebop. Muchas formas de hacer plata y ninguna obligatoria. Ejemplos suyos: ir a un bar, charlar con alguien random, jugar al pool; pasar por la luna y tomarse un café. "El pueblo no es el corazón": no exagerarlo. El HUD de todo el juego, minimalista.
7. **Al final de todo, empaquetar el juego en Tauri**, que ande sin internet. Internet solo para actualizar mods y jugar con otros.

Descartado, no volver a proponer: la verdulería atendida por un amigo; y el 25/12/2026, el ahumador, juntar cosas en la playa (almejas, caracoles) y arrancar en una balsa en los planetas de puro agua; el 26/12/2026, tesoros o restos hundidos (uno es el primero en el planeta), y plataformas de aterrizaje para la camioneta. Bucear por perlas o corales y una app del Gremio con cada base se charlaron, sin confirmar.

Él nota que el juego anda cada vez más lento (25/12/2026). Falta averiguar si es a medida que se juega o con cada versión. Medido sin placa de video: lo que más cuesta es el pasto, y los mods casi nada. Aligerarlo es tocar el motor: esperar su sí.

Mandó el medidor de su compu en Liviano: 14 a 30 cuadros, con la imagen en 360 x 203; se van en sombra de nubes (7 a 11 ms), arena y mar (hasta 10 cada uno) y pasto (4 a 6). En compu, Liviano solo achica la imagen: usa los mismos dibujos pesados. Los livianos de verdad se prenden solo en celulares (`CALIDAD`, en `motor/graficos.js`: falta el `true`). Probado sin placa de video prendiéndolos en compu: de 136 a 80 ms por cuadro en el mar y de 132 a 79 en el pasto, y se ve casi igual. El comentario de ahí avisa que prepararlos de golpe podía voltear una placa floja; ya hay vuelta atrás automática. **No prenderlos todos juntos:** contó que antes, al pasar su compu al liviano de celular, se le trababa el navegador entero. Se le propuso ir de a uno, primero la sombra de las nubes (es el mismo dibujo, solo más chico: `mundo/nubes.js`), después mar y arena por separado, preparándolos de fondo. **Dijo que sí solo a la sombra de las nubes y ya está** (`mundo/nubes.js`): 18 veces menos puntos por cuadro, y dijo que anda un poco mejor. Después dijo que sí al mar y a la arena: hechos **sin preparar shaders nuevos** (`enLiviano`, en `motor/graficos.js`): la malla con un cuarto de triángulos, y el mar sin reflejos de lo cercano ni la imagen torcida del fondo. Medido sin placa: orilla de 148 a 113 ms por cuadro, adentro del agua de 137 a 114, arena de 111 a 99. Con los shaders de celular de mar y arena daba 106, 110 y 97: no vale el riesgo. Después pidió el pasto: en Liviano no se dibuja (campo: cerca de la mitad de tiempo por cuadro) y la tierra de cerca queda igual de clara que la de lejos (`uPa`); en los demás llega a 100 m (70 en celular) en vez de 40, con menos matas y más anchas, y se pierde de a manchones: 10 a 19 % menos que antes. Falta que cuente cómo le anda. Los rayos: falta su sí.

Ideas que se charlaron y **no** confirmó: ver los planetas de las otras partidas en el cielo de noche.

Dijo que el juego "se siente aburrido" (25/12/2026): todo el día es pescar, esperar y vender. Falta que haya varias cosas para hacer a la vez. Los precios de venta quedan como están hasta ver cómo se siente con las trampas. Más tarde ese día, con trampas, drones y contenedores, contó que tiene 72.000 créditos. De la lista eligió hacer el librito de la guía.

## Sin comprobar

- La nave: nadie escuchó su sonido, ni se sabe cuánto pesa en la compu de Demián (tampoco los dibujos nuevos de la luna y el sol), y falta saber la licencia del modelo de la SUV.
- Nada de lo último se probó en un teléfono de verdad: solo con la pantalla de uno simulada.
- No se escuchó ningún sonido: se sabe que suenan, no cómo.
- Cuánto gasta el barco sale de cuentas hechas con el juego, no de jugar días enteros: hay que ver cómo se siente.
- El barco: el sonido del motor está hecho a mano y nadie lo escuchó. Dar la vuelta al planeta navegando está escrito y no se probó.
- Los precios son una primera propuesta, a ajustar cuando él juegue varios días.
- En el planeta, dos jugadores justo a los dos lados de la "costura" (a 20 km del campamento) no se ven entre sí.
- Del motor, sin tocar: en un planeta, si se cae volando justo donde estaba la carretera (x cerca de 0), el pozo y el polvo salen grises, de asfalto (`personaje/icaro.js`, `calle`).
- Falta averiguar la licencia del modelo del salmón, del que salen 5 de los 10 peces.

## Historial

- **28/12/2026** — Progresión 64, pedido por él: **la camioneta es maciza** (`54-nave.js`, `FORMAS_N`). El muñeco tirado la choca y queda apoyado en el capó o el techo; saltando se sube al capó y de ahí al techo; se camina arriba, y lleva al que va parado, también volando (si se inclina mucho o sube de 2400 m, se cae). Al que está tirado en el piso le pasa por arriba, porque es alta: lo corre un poco. Que atropelle al que está parado no está. Otras cosas macizas que se muevan se suman en `ESCALAR.chocan`. En la luna el muñeco cae despacio. Pruebas: `nave-maciza.js`, `nave-arriba-de-a-dos.js`, `nave-atropella.js`.
- **28/12/2026** — Construir 46, pedido por él: **guardar lo construido en un archivo** (`76-taller.js`), en el modo libre y no en progresión. Con la mano, en "Una casa" o "Una zona": se levanta, se le pone nombre y "Guardar esta" baja un `.json`; sin nada levantado, guarda todo lo construido. "Abrir archivo" la trae en la mano y se pone como cualquier copia (también torcida, y en el piso que se esté mirando). Es para hacer el juego con su novia, que arma casas y no programa: propuso él que fuera una opción del modo libre y no una herramienta aparte. El formato está explicado arriba de todo en el archivo. Si algún mueble es de un mod que no está, no abre. Prueba: `archivo.js`.
- **27/12/2026** — Progresión 63, pedido por él: **el mapa por capas** (`49-mapa.js`). Arranca por donde uno está. De cerca es plano; alejando, la bola entera (con su lado de noche); más lejos, un esquema con el sol, el planeta, la luna y un puntito que es uno. La luna tiene su mapa, con los cráteres de verdad y lo construido, sin niebla. Tocando un astro se ve su mapa o se marca el rumbo (`RUMBO`): un circulito encima, o una flecha en el borde si queda fuera de la pantalla; se va solo al llegar. `MAPA.cu` es de cuál es el mapa y `MAPA.sis` si se mira todo el espacio: un planeta nuevo se suma en `CUERPOS`. También se ven las camionetas estacionadas. Prueba: `mapa-espacio.js` (`cel` para el celular).
- **27/12/2026** — Progresión 62, pedido por él: **bajar en la luna** (`55-luna.js`, y la geometría en `28-espacio.js`): estacionar, manejar, caminar con gravedad baja (salto de 3 m que dura unos dos segundos y medio) y construir igual que en la Tierra. Es **otro pedazo del mismo mapa plano**, con centro en x = 204.800 (`enL(x)` dice si algo queda ahí), así pisar, construir, guardar y jugar de a dos andan sin nada especial. Da la vuelta cada 12.288 m. La nave pasa de un mapa al otro a los 700 m de altura y vuelve a los 900 (`pasarLuna`). El fondo es el del espacio, visto desde ahí (`ojoLuna`, `BOLA.luna`): el sol y el planeta están donde les toca. Siempre le da el sol del mismo lado; del otro es de noche. Sin nubes, lluvia, pasto ni bruma. Los llanos quedan en altura 0. Pruebas: `luna.js` y `luna-de-a-dos.js`.
- **27/12/2026** — Construir 45 y Progresión 61, pedido por él: **casas en cualquier ángulo** (`36-giradas.js` y `73-giradas.js`), para que pueda armar pueblos a mano que no se vean cuadriculados. Con la mano, "Una casa": se levanta, y con Alt y la rueda (o Alt con `,` y `.`, o los botones de 5°) gira de a poco; con Alt también se deja fuera de la grilla. Si queda derecha y se suelta sin Alt, vuelve a la grilla de siempre. **Los muebles también:** con Alt van sueltos y giran de a 5°. Adentro de una casa girada se sigue construyendo igual, con la grilla de ella. Cómo está hecho: el contenido se guarda derecho en un lugar apartado de la grilla (x desde 1.048.576, 256 m cada una) y la clave `g|lugar` = `[x, z, ángulo]` dice dónde va. Lo que mira el mundo pasa los puntos con `alMundoG` y `aLaCasaG`; se dibuja con el mismo shader, girando la vista (`uGi`). Otros mods: `CONSTRUIR.obras()` da lo construido en el lugar del mundo donde cae; `exportar()` es solo para guardar. No se puede girar con sótano, pileta o tubos: lo avisa. Hasta 110 m. Pruebas: `casa-girada.js` y `casa-girada-de-a-dos.js`.
- **27/12/2026** — Progresión 60 y motor, pedido por él: **acompañante en la nave** (E al lado cuando otro ya maneja; mira y no maneja; duermen los dos; `N.acomp`, mensaje `progresion-nave-lado`). **W y S son un acelerador que queda puesto** (`N.mando`), y en cero flota quieta. **HUD mínimo** al volar: velocidad y una raya. **A y D solas doblan; con el clic derecho apretado, ruedan.** Lo del clic derecho pidió sacarlo y enseguida dejarlo: queda. Sacado el temblor del turbo. Vuela al ras y **el agua reacciona como con Ícaro** (`j.rasante = { vx, vz, y, ancho }`, en `playa.js`). **La camioneta del Gremio se veía entrecortada para la visita**: la hora le llegaba una vez por segundo y no corría sola; ahora corre y se corrige de a poco (`FALTA`, en `hora.js`), y con ella drones, sol y viento.
- **27/12/2026** — Progresión 59, pedido por él: volando, **el mouse solo gira la vista alrededor de la nave**, y **con el clic derecho apretado la dirige** (la vista vuelve atrás; un toque la centra). Reemplaza al Alt. En el celular y con control la dirigen siempre, como antes. Lo demás de los controles le gusta: no cambiarlo. Dice que todavía hay detalles distintos de No Man's Sky, sin precisar cuáles.
- **27/12/2026** — Progresión 58, Electrical 11, Waypoints 6 y motor, pedido por él: **el espacio de verdad** (`28-espacio.js`). La posición sigue siendo x, z del mapa más la altura real (`N.y`); el motor ve como mucho 12.000 m y lo que sobra va en `ESPACIO.extra`. Arriba de 7000 m la nave se mueve en 3D alrededor del centro del planeta, y de 7000 a 20.000 deja de girar con él. Luna: radio 2100 m, a 61 km. Sol: radio 24 km, a 912 km. No se atraviesan; todavía no se baja en la luna. El motor suma ganchos que solo usa este mod: `MUNDO.astros`, `cuerpos`, `marco`, `bola`, `husos`; sin ellos queda como antes. **`HOUR` sigue siendo la hora del campamento original**: para la de un lugar, `horaAca()` u `horaEn(x, z)`. Camioneta, drones y paneles usan la de su base. El día se cuenta por horas pasadas (`delDia`), para que viajando no se cobre dos veces. Partidas de antes: la hora guardada se toma como la de su cama. Dormir en la nave: `DUERMEN` con `nave`, y `progresion-mundo` guarda `nave`. En el celular falta un botón para el pulso y para rodar.
- **27/12/2026** — Progresión 57, pedido por él: **el vuelo de la nave, de nuevo** ("incomodísimo"; quiere el manejo de vuelo de No Man's Sky, su favorito: solo los controles). El mouse mueve una palanca que se suelta sola; W acelera, S frena, A y D ruedan, Shift la de auxilio, Espacio el pulso (arriba de 1900 m), Alt mira a los costados, E o R aterriza sola. Nunca queda quieta en el aire ni se estrella. **La conducción en tierra le parece perfecta: no tocarla.** El que maneja se dibuja al 80 % y fluido (`CUADROS.subido`, en el motor), y el pasto no crece adentro (`uNv`). Prueba: `nave-vuelo.js`.
- **27/12/2026** — Progresión 56, pedido por él: **la nave** (`54-nave.js`). Se compra en la Tienda (100.000: precio elegido por mí, de lo charlado antes) y amanece cerca. E sube y baja, R cambia de modo, Shift es la de auxilio, Espacio sube (en tierra, freno de mano) y C baja. No gasta nada: la batería del tablero es un dibujo, falta que él decida. El modelo es la SUV con cabina de `proyect` (borrada el 16/12, recuperada del historial), con la franja, la cola, los espejos y el tablero arreglados: `horno/nave.py`. Lleva a uno solo. Falta: a dónde ir allá afuera, acompañante, vidrios.
- **27/12/2026** — Progresión 55, pedido por él con prioridad: **las partidas en la cuenta de Google** de cada uno, opcional, desde la pantalla de inicio. **Falta publicar las reglas nuevas de `firestore.rules` en la consola de Firebase** (con su permiso): hasta entonces dice que la cuenta no tiene permiso, y todo sigue guardándose en el navegador. Probado solo con un Firebase de mentira.
- **27/12/2026** — Progresión 54, pedido por él: lo que se deja para vender queda **al costado** del baúl o contenedor, a la vista (antes atrás, tapado). Cualquiera de los dos lados, y si hay una carpa, una pared u otra cosa busca otro lugar.
- **27/12/2026** — Progresión 53, pedido por él: las partidas nuevas arrancan con **un hacha en el campamento**, la misma de la Tienda ("la misma default"), donde se pueden comprar más. Cada uno que entra trae la suya, como la caña. Las partidas de antes no cambian.
- **27/12/2026** — Progresión 52, Pesca 26, Construir 44, pedido por él: **cosas para encontrar** en la orilla, el bosque y la montaña, cada una con su precio (solo de la naturaleza); los atados de ramas se venden a 10; la E dice **"Vender por N"** antes de vender; y **la madera vale la mitad** ("tampoco que sea tan barato"). Se charló acortar los días y dijo que no: "perdería el chiste de la siesta".
- **27/12/2026** — Progresión 51: las partidas nuevas arrancan **sin leñera** (pedido por él: "al pedo al principio"). La primera leña son las ramas de la orilla. La fogata queda; se le ofreció arrancar con un hacha vieja y no lo contestó: no hacerlo sin su sí.
- **27/12/2026** — Progresión 49, pedido por él: **sacar el tocón** a golpes, que da un tronco más (y ahí ya no crece); hasta **cuatro troncos por mano**, apilados como en The Forest, y **dieciséis en la carretilla**. Al talar ya no camina en el lugar.
- **27/12/2026** — Progresión 48: el árbol **se va afinando donde se pega** hasta separarse (idea suya: la muesca pegada encima le pareció fea), astillas en el piso, **su hacha** (AxeV1), y el golpe rehecho: va siempre al corte y se lleva igual en primera y en tercera.
- **27/12/2026** — Progresión 47: **talar**. Hacha, árboles que caen, troncos a mano o en carretilla, montones al lado del contenedor que se lleva la camioneta, y capítulo en el cuaderno.
- **27/12/2026** — Construir 43 y Progresión 46: **la impresora del Gremio**. Lo que se pone sale de abajo para arriba en menos de un segundo, con una línea de luz y su sonido. Solo para ver: no hace esperar. Explicado en el cuaderno y en la app Construir.
- **27/12/2026** — Progresión 45, Construir 42 y motor (`playa.js`), pedido por él: **construir en toda la montaña**, con casas metidas en la roca; la **escalada rehecha** (la primera era "ridículamente antinatural"); el cuerpo flojo ya no atraviesa paredes ni deja trabado (se trabó en la esquina de su pileta); los cuartos submarinos muestran el cielo arriba del agua; **el barco rinde mucho más** ("incluso teniendo muchísimos automáticos, que valga mucho más la pena").
- **27/12/2026** — Progresión 44: **escalar** las paredes de la montaña y **soltar el cuerpo** con doble Espacio cuando no se puede volar (`51-escalar.js`). El murallón: una pared que da la vuelta, así a la cima se llega escalando. En el cuaderno, la hoja "La montaña".
- **27/12/2026** — Progresión 43 y motor (`playa.js`): la luz del cielo sin cuadraditos, **huellas en la nieve** iguales a las de la arena, y sin sombras de árboles donde no hay árboles.
- **26/12/2026** — Progresión 42: la montaña con filos, barrancos, paredones, piedras sueltas y nieve de a manchones (antes "un montículo raro"); la cámara no se mete adentro de las lomas; los rayos del bosque sin cuadraditos; los árboles pasan de una versión a la otra de a poco; sin el corte entre los árboles y el bosque lejano visto desde el aire.
- **26/12/2026** — Progresión 41, Construir 41 y motor: **lomas y montañas** (`49-relieve.js`), en los planetas. `alturaNat(x, z)` es la única fuente de la altura; de ahí salen los pies, la cámara, el pasto, los árboles y el dibujo. Se ve hasta 3 km, con el bosque de lejos como manchas oscuras. Siempre hay una montaña cerca del campamento si entra (`RE.centro`). Lo construido manda: alrededor el suelo queda a la altura de su piso (`obrasRelieve`). Se construye hasta el nivel 4 (unos 11 m): más arriba avisa que todavía no. Del motor: `pasto.js` pregunta `MUNDO.alto` y `icaro.js` cuenta la altura del pasto desde el suelo. Falta: cuevas, poder construir en la montaña, y su medida con la F.
- **26/12/2026** — Progresión 40: el pasto desaparecía al caminar por el bosque. La lista de matas se arma de a poco (`rala`, en `pasto.js`) y mientras tanto se dibujaba todo. Regla: **lo que decide si algo se ve va en el dibujo; la lista de la compu solo saca lo que seguro no se ve.** `RALEA` (dibujo) y `MUNDO.mata` (`deja`) tienen que decir lo mismo: correr `salta.js` (0 %) y `matas.js` (0 distintos). El pasto del bosque va en matas y de lejos toma el color del piso. Al construir ya no se rehacen todos los árboles, y los de atrás se preparan de antemano. `listar.mjs` ahora frena si un mod no carga.
- **26/12/2026** — Progresión 39: Demián dijo que lo denso ya se siente real y que los bordes parecían falsos ("es raro ver un árbol suelto en medio de la nada"). Ningún árbol grande crece sin otros al lado (`acompanado`); bordes con pinitos y arbustos, bosquecitos en el campo, y el bosque empieza más cerca del campamento. Cada árbol tira su silueta en el suelo según el sol (`ALTO_B`): son dibujos chatos, casi no pesan; no caen sobre el pasto ni los personajes. Le gusta que al construir desaparezca lo que había. Idea suya sin confirmar: ver muy lejos con versiones simples, como Distant Horizons (se habló de hacerlo después de las lomas).
- **26/12/2026** — Progresión 38: el bosque rehecho según dos imágenes que mandó Demián (`fuentes/progresion/referencias/`): "que se sienta un bosque real". Pinos altos y abedules hechos en `horno/bosque.py` (`abeto`, `abedul`), piso de hojas y musgo, troncos caídos, y la luz de adentro: `GLSL_BOS`, en `50-bosque.js`, le pone manchas de sol a todo lo que usa `cloudSun` y rayos al aire. Sin senderos: lo pidió. En los planetas el pasto es más corto y desparejo, con peladuras de tierra. Falta: su medida con la F, lomas, y sonido de bosque.
- **26/12/2026** — Progresión 35 a 37: el bosque, primer bioma (`50-bosque.js`). Sale de un azar fijo por planeta: no guarda ni manda nada. No crece sobre lo construido. Modelos horneados con `horno/bosque.py` en tres niveles de detalle, todos con una sola imagen. En esta compu sin placa pesa unos 55 ms y el pasto baja 15: falta ver la medida en la de Demián.
- **26/12/2026** — Cielo de noche y rendimiento, Construir 40. Las estrellas y la Vía Láctea del espacio se ven también desde el suelo (`icaro.js` las dibuja, `VIA_LACTEA` y `GIRO` están en `cielo.js`): más suaves, giran con las horas, titilan y las nubes las tapan. El cielo deja en la transparencia cuánto está despejado. El pasto arma una vez por parcela la lista de matas que crecen (`rala` en `pasto.js`, `MUNDO.mata` en `playa.js`): si se cambia `plMata` hay que cambiar `MUNDO.mata` igual, y correr `matas.js` (tiene que dar 0 distintos). Construir y cine leen las imágenes con `textureGrad`/`textureLod` adentro de los `if`. El medidor muestra lo más pesado arriba. En la placa de Demián (Intel UHD 600) falta medir: esperar su foto.
- **26/12/2026** — Progresión 33 y Waypoints 5: el mapa, app del celular (tecla M), con niebla en progresión y waypoints tocando.
- **26/12/2026** — **Progresión 34: se perdió su partida principal (Calmaland, día 55) y se recuperó.** Causa, error nuestro: `36-dron.js` definía otra función `juntar` y le ganaba, en silencio, a la `juntar` de `10-partidas.js` que arma la copia de la partida. Desde Progresión 16 (25/12, 21:23), cambiar de partida o entrar guardaba `undefined` encima de la copia; al volver, quedaba en blanco. Arreglado: nombre cambiado; `listar.mjs` no arma nada si hay dos funciones con el mismo nombre; nunca se guarda algo vacío encima de una partida con algo; quedan 6 respaldos por partida (`id~0` a `id~5`); si el navegador quedó vacío, vuelve sola del respaldo; se comprueba la copia antes de poner otra partida; dormir en una pestaña vieja no pisa a otra partida; los guardados van en fila. Prueba: `mods/pruebas/pisada.js`, **correrla siempre que se toque el guardado**. `lands/rescate.html` recupera versiones viejas leyendo una copia de los archivos de Chrome (no carga el juego). En su navegador quedó además `rescate-calmaland-dia55`, en la base `ruta-partidas`: no borrarla.
- **26/12/2026** — Motor y Construir 39. Pasó lo que marca el medidor de su compu, en Normal y en la playa: **arena 24 ms, mar 10, pasto 8 o 9 sin verse ninguna mata**, "un poquito más fluido, sigue un poco trabado". (1) El pasto que cae en la arena o el mar ya no se manda (mirando al mar, de 585 parcelas a 1). (2) En Windows, un `texture()` adentro de un `if` o de un `for` obliga a la placa a hacer siempre todas las ramas: en las piezas compartidas, la arena y el mar van `textureLod` o `textureGrad` (sin placa casi no se nota la diferencia; en la suya debería ser mucho). (3) Construir recalculaba la forma de la playa varias veces en cada punto para saber si estaba al aire libre: en arena y mar ya no. (4) Distancia a la orilla, pendiente y alcance de la ola, en la malla. (5) Dijo "se siguen viendo pixeladas las olas": la espuma de la orilla nunca es más angosta que un punto y las olitas de lejos se promedian. Medido sin placa, contra la versión anterior: mar 196 a 138, tarde 164 a 109, nadando 225 a 167. **Esperando los números nuevos.** Si la arena sigue pesada, lo charlado es pintarla una vez en una imagen y pegarla (dijo "bueno"). Dijo "capaz que quiero sacarle el filtro de pixel art": sin decidir. Lo que pide: "que se vea lindo y que tenga buen frame rate".
- **26/12/2026** — Motor: quiere jugar en **Normal** fluido y sin bajar la calidad ("Quiero que ande en serio bien esto"). Medido sin placa, el cuadro entero en Normal baja de 25 a 33 % (mar 265 a 192, campamento 193 a 142, nadando 295 a 220 ms). Cada cambio se comparó punto por punto con la escena quieta (`mods/pruebas/dif.js`; probarlo siempre también con nubes): rayos con 28 pasos en vez de 44, 12 capas de nubes en vez de 18 y ninguna si está despejado, filtro del agua 4 en vez de 8 (8 en Detallado), el mar no busca reflejos que no se van a ver, el pasto de más de 18 m con 3 puntas y sin las cuentas de lo que pasa cerca, y la sombra de las nubes se corre con el viento y se rehace cada 1,2 s. Con 20 pasos los rayos sí se notan con cielo parcial. Se pide la placa potente (`powerPreference`; Chrome en Windows lo suele ignorar: hay que ponerlo en Configuración, Pantalla, Gráficos) y el medidor muestra cuál usa. Más de la mitad de lo que cuesta el pasto en Normal es calcular la forma de las matas, no pintarlas: ahí queda por ganar. **Esperando la foto del medidor de su compu en Normal.**
- **26/12/2026** — Motor, pedido por él ("hay que optimizarlo de otra manera"; contó tirones en Rápido y 20 cuadros o menos en Liviano): el mapa de pisadas (1024 x 1024) y las ondas del agua (512 x 512, hasta 4 veces por cuadro) se rehacían enteros en cualquier nivel de gráficos. Ahora se calcula solo el pedazo que cambia (`porPedazos`, `zonaDe`, `rehacer`, en `mundo/playa.js`). Medido sin placa: caminar por la arena, de golpes de 39 ms a 4; ondas nadando, de 41 a 7 ms por cuadro. Se ve igual. El medidor (F) se los cargaba a "sombra de nubes": ahora salen con su nombre (olitas, ondas del agua, pisadas). La arena saltea cuentas donde no hay pasto ni llega la ola (2 a 3 %). Las versiones de los dos días anteriores costaban lo mismo por cuadro, y una partida llena unos 15 ms más de 128. Lo que más pesa ahora: pasto, arena, cielo, mar, rayos. Falta que cuente cómo le anda.
- **26/12/2026** — Motor: se probó calcular la arena y el mar a la mitad de tamaño en Liviano (9fcf540) y **se sacó**: "se pixelea demasiado todo". No volver a proponer bajarles la resolución. En la orilla ahorraba un 16 % por cuadro, medido sin placa.
- **26/12/2026** — Construir 38: sin la línea que quedaba en el vidrio a la altura del cielorraso de antes, ni la rayita adentro donde se juntan dos techos.
- **26/12/2026** — Construir 37, pedido por él: casa que es todo techo (Techo, "Desde el piso"), con piso y puerta. Las que ya se habían hecho desde el subsuelo se convierten solas.
- **26/12/2026** — Construir 36, pedido por él: con un techo inclinado ya no hay cielorraso plano en el medio; el cuarto llega hasta arriba, las lámparas suben solas y "Techo de adentro" pinta el inclinado.
- **26/12/2026** — Construir 34: el pedazo de pared de abajo del techo sigue a la pared: pintura, textura y material, también vidrio, sin línea en el medio.
- **26/12/2026** — Motor, pedido por él: en Liviano el pasto llega a 120 m (80 en celular) en vez de 40, y cuesta lo mismo: de lejos va en parcelas de 16 m, más ralo, más ancho y con triángulos simples (`mundo/pasto.js`).
- **26/12/2026** — Pesca 25: los peces se ven nadar en el mar, en cardúmenes, y se escapan.
- **26/12/2026** — Motor, pedido por él: pasto también en Liviano, sin sombras propias y con menos matas (cuesta cerca de la cuarta parte que el pesado, medido sin placa de video).
- **26/12/2026** — Construir 33: los filos de las paredes (puntas, costados y arriba) llevan la pintura de la pared. Antes salían siempre blancos.
- **26/12/2026** — Progresión 32 y Electrical 10: dos paneles y un mini molino para el barco, que cargan sus baterías.
- **26/12/2026** — Progresión 31 y Electrical 9: las baterías se llevan en la mano (modelo nuevo, más chico), van en un cajón del barco, y el barco las gasta.
- **26/12/2026** — Progresión 30 y Construir 32: sombra de sol para el barco y las cosas sueltas, sin la mancha negra; saltar sobre el agua ya no manda al fondo; la red sale por tramos y no se achica.
- **26/12/2026** — Progresión 29: dormir hasta la mañana, desde las 20; siesta de 2 horas a cualquier hora, que también guarda.
- **26/12/2026** — Progresión 28, Construir 31 y Pesca 24: carrito para cancelar compras, el día en el celular, aviso de que algo quedó en Construir, y los baldes ya no tiemblan.
- **26/12/2026** — Progresión 27 y Construir 30: se duerme en la cucheta del barco, en medio del mar.
- **26/12/2026** — Progresión 26: bodega del barco de 450 kilos. La pidió él: quería que el barco rinda un poco más.
- **26/12/2026** — Progresión 25, Pesca 23, Construir 29 y Waypoints 4: el barco con su red, otras bases, la camioneta pasa por todos los contenedores, las bases como waypoints.
- **26/12/2026** — Los siete mods pasan a ser parte del juego, pantalla de carga, capítulo de electricidad en el cuaderno (Progresión 24, Electrical 8).
- **26/12/2026** — Progresión 23 y Pesca 22: la heladera y el freezer se enchufan a una batería y gastan luz.
- **25/12/2026** — Progresión 22: el logo del Gremio en el dron y su base. El balde y la carretilla quedan con el pescado.
- **25/12/2026** — Progresión 21: el logo del Gremio Orbital de Comercio en la camioneta, baúles y cajas, y en la guía.
- **25/12/2026** — Progresión 20 y Electrical 7: los drones se enchufan a una batería y se cargan solos.
- **25/12/2026** — Progresión 19: tocar afuera del cuaderno lo cierra.
- **25/12/2026** — Progresión 18, Pesca 21 y Construir 28: el cuaderno (la guía), y los drones usan todos los contenedores.

Lo más nuevo arriba. Una línea por tanda.

- **25/12/2026** — Progresión 17: las trampas se dibujan todas juntas, para que tener muchas no pese. Entre esto y agrandarlas (una que valga por cinco) eligió esto.
- **25/12/2026** — Progresión 16: el dron que vacía las trampas, trampas sin tope a 1.500, borrar cualquier partida, F11 en el menú.
- **25/12/2026** — Progresión 15, Pesca 20 y Construir 27: choques del balde, la carretilla, la trampa suelta y la camioneta.
- **25/12/2026** — Motor: sin pasto en Liviano, más largo y más liviano en los demás; el mouse vuelve solo al cerrar un menú.
- **25/12/2026** — Motor: en Liviano, también en compu, el mar y la arena más livianos, sin shaders nuevos.
- **25/12/2026** — Motor: en Liviano, también en compu, la sombra de las nubes es más chica y se rehace menos seguido.
- **25/12/2026** — Progresión 14, Pesca 19 y Construir 26: carretilla, balde nuevo, y contenedores sin tope, en fila, con la camioneta parando en cada uno.
- **25/12/2026** — Progresión 13 y Pesca 18: el contenedor de 2.200 que reemplaza al baúl, y el baúl del comienzo más futurista. De paso: quien entraba a veces veía vacíos los muebles.
- **25/12/2026** — Progresión 12: la pausa, y el celular con lo justo.
- **25/12/2026** — Progresión 11: se sacó la energía.
- **25/12/2026** — Progresión 10 y Pesca 17: trampas, y el pescado cocinado vale más.
- **25/12/2026** — Progresión 9: el pique tarda de 5 a 30 segundos.
- **25/12/2026** — Progresión 8: ya no tiembla todo al pararse en los médanos (era del motor, se arregló desde el mod en `46-piso.js`); la carretera ya no se ve desde el aire ni en el fondo del celular.
- **25/12/2026** — Progresión 7 y Pesca 16: amanece despejado, el mundo no anda detrás del menú, tacho para tirar cosas. Este documento y las pruebas.
- **25/12/2026** — Progresión 6 y Pesca 15: planetas para pintar; la camioneta ya no deja el pescado que apenas tocó el fuego.
- **25/12/2026** — Progresión 5 y Pesca 14: sin vuelo en progresión, apps de a poco, pique más rápido.
- Antes — Progresión 1 a 4: partidas, campamento, dormir, plata, energía.
