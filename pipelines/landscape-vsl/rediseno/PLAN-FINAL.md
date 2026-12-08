# VSL de Volanta: plan final de gráficos y movimiento (v3)

Cuadros de estilo: `dir/final/` (hoja con todos: `final/hoja.jpg`; tira del tachado: `final/tira_tachado.jpg`; chequeo en celular: `final/chequeo_360.png`). Se generan con `python3 dir/final/estilo.py`.

---

## Para Volanta: qué cambia y por qué

**Chau tarjetas blancas.** Los textos van directo sobre el video, en blanco y grandes, con una sombra suave que los despega de la cortina. No hay cajas, velos ni manchas: la imagen queda limpia.

**Miriam se corre para hacerle lugar al texto.** Cuando aparece un gráfico, el plano cambia en un corte que ya existe y Miriam queda a la derecha del cuadro, como en un documental. Así la mitad izquierda queda libre y los precios pueden ir mucho más grandes, sin tocarle nunca la cara. Cuando no hay gráfico, vuelve al centro.

**Movimientos más finos.** Las palabras suben desde una línea invisible, una por una, en el momento en que Miriam las dice. Los precios viejos se tachan con una línea rosa que se dibuja, y el combo de $46.900 se encierra con un óvalo violeta, una sola vez en todo el video. Nada rebota, brilla ni titila.

**La cámara también marca el énfasis.** En "no me animo" se acerca despacio, y en $28.900, $46.900 y "40 minutos" da un pequeño salto de acercamiento en el corte. Son 4 momentos en total, para que pesen.

**Se lee en el celular.** Los precios miden 184–200 px (en un celular quedan como un título) y todo lo importante se probó achicado a 360 px de ancho.

**Detalles que mejoran la venta:**
- El recorrido del curso ahora se muestra como un índice ("03 / 08" + el paso actual + una barra que se llena), en lugar de una lista larga.
- "hasta Navidad" va más grande, con "Navidad" en violeta.
- El reloj de 40 minutos se va vaciando despacio y aclara que lo que dura es el descuento.
- La flecha final dice "ACÁ ABAJO", que es donde están los botones de la landing.

**No cambia:** el guion, los cortes, el momento en que entra cada gráfico, la música ni los colores de la marca.

---

## Especificación técnica

### 1. Principios

1. **Sin contenedores.** Ni tarjeta, ni velo, ni banda. La legibilidad la da una sombra ambiente neutra (tinta #160E20, sin color) sacada del alfa de cada capa: ancha (desenfoque 26 px, 50 %, y+6) y cercana (3,5 px, 46 %, y+2). Es la de "camara" ×1,2, para compensar que se sacó el velo de "tipografia".
2. **Espacio por encuadre, no por caja.** Con gráfico, la cara se va a x≈1268. La columna de texto va de x=132 a **x≤960** y de y≈250 a y≈870. El pelo arranca en x≈1110, así que quedan 150 px de aire.
3. **Un solo lenguaje de entrada:** revelado por máscara palabra por palabra. El desenfoque→foco de "camara" (cuadro intermedio fantasma) y el odómetro de "tipografia" (dígitos rotos) quedan afuera.
4. **Un acento por gráfico:** una palabra en violeta claro #C9B5F5 (tinte de la marca para texto sobre video; el #6229B3 puro se empasta sobre la cortina) o un trazo #6229B3. El rosa #D13A6C solo se usa en tachados.
5. **La cámara no se mueve con texto en pantalla**, salvo el push-in lento de "no me animo" (que es en el mismo eje). Los reencuadres caen en cortes.
6. **Nada de rebotes, partículas, brillos ni degradés.** Todas las curvas son monótonas.
7. **Lo ya dicho no se apaga:** queda al 85–95 % (en la v2 de "camara" estaba al 72 %, con desenfoque, y se perdía a 360 px). Sin rack focus con desenfoque.

### 2. Sistema de movimiento

| Acción | Duración | Curva | Detalle |
|---|---|---|---|
| Entrada de texto (máscara) | 450 ms por palabra, 70 ms de escalonado | ease-out quart `cubic-bezier(.25,1,.5,1)` | cada palabra sube 0,9 × alto del renglón desde debajo de una línea invisible; la opacidad llega al 100 % en el 70 % del tramo. Rótulos en MAYÚSCULAS: sin escalonado |
| Cambio de estado dentro de un gráfico ("push") | lo viejo 200 ms ease-in; lo nuevo entra +80 ms | — | lo viejo sube 0,5 renglón por la máscara y se apaga |
| Reubicar un elemento (precio viejo que sube y se achica, g7) | 420 ms | in-out cubic `cubic-bezier(.65,0,.35,1)` | se interpola tamaño en px y línea de base |
| Trazos (tachado, óvalo, flecha, anillo, segmentos) | tachado 380 ms · óvalo 700 ms · flecha 600 ms + punta 220 ms · anillo 700 ms · segmento 500 ms | in-out cubic (segmento: ease-out quart) | arrancan 100–250 ms después del texto al que acompañan; puntas redondas |
| Salida de gráfico | 220 ms | ease-in cubic | baja 0,25 renglón detrás de la máscara y se apaga; los trazos se des-dibujan por el mismo camino (180 ms) |
| Anticipo | 0,06 s antes de la palabra | — | igual que en la v2. **No se mueve ningún momento de plan.json** (sin desenfoque de 600 ms ya no hace falta adelantar los precios) |
| Estado mínimo | 1,2 s | — | igual que en la v2 |

### 3. Tipografía y color (Plus Jakarta Sans, a 1920x1080)

| Rol | Peso / px | Tracking | Color |
|---|---|---|---|
| Precio héroe | 800 / 200 ($28.900) · 184 ($46.900, para que el óvalo entre antes de x 960) | −3,5 %, punto de miles −4,5 % por lado | blanco |
| Frase héroe ("No me animo.", "Elegí", contador "03") | 800 / 132–176 | −2 / −3 % | blanco + acento |
| Renglón | 800 / 92–96 | −1,5 % | blanco |
| Secundario ("hasta Navidad", "en lugar de $113.900", "el curso + los 3 agregados", "dura desde que entrás") | 700 / 56–72 | 0 | blanco 95 % |
| Idea descartada / precio viejo | 700 / 84 (precio viejo 120→84) | 0 | blanco 80–88 % + tachado rosa de 9 px |
| Rótulo (TODO JUNTO, EL DESCUENTO, VIDEOS CORTOS · A TU RITMO, ACÁ ABAJO) | 800 MAYÚSCULAS / 40–44 (MIN 36) | +14 % | blanco 95 %. Es apoyo: el dato nunca depende solo del rótulo (a 360 px queda en ~8 px) |

### 4. Cámara (reencuadre en `cortar_vsl.py`)

- **Centro** (sin gráfico): como hoy (1,22/1,30 alternado, +0,8 %/s, cara en x 960 y al 40 % del alto).
- **Lateral** (con gráfico): zoom **1,32/1,36** alternado en cada corte, +0,8 %/s, cara en **x 1268** y al 42 % del alto. Bajamos de 1,34/1,40 (propuesta "camara") para ampliar menos el crudo de 720p. En las muestras, el zoom real máximo con punch-in queda en 1,41 (antes llegaba a 1,48). El recorte nunca llega al brillo del borde derecho (x≤1185 del crudo, controlado por `XMAX_RAW`).
- **Cuándo (cortes reales de corte.json):** lateral en 4,72→10,84 · 17,49→**30,20** · 35,59→65,50 · 69,94→117,26. El resto, centro.
  - **Cambio respecto de "camara":** se sacan los dos dolly sin corte (27,45 y 40,75). Después de g3, el plano lateral se mantiene hasta el corte de 30,20 (3 s de aire a la izquierda, que se lee como composición). Después de g4, se queda lateral hasta g5 (no hay corte entre 38,89 y 44,18 y g5 entra en ese encuadre). Resultado: **cero movimientos de cámara visibles**, todos los cambios caen en cortes.
  - El tramo largo de cierre (69,94→117,26) no se puede partir sin mover un gráfico. Para que no se sienta como una "presentación" fija, se alterna 1,32/1,36 en cada uno de sus 9 cortes y caen ahí 3 de los 4 punch-ins.
- **Punch-ins (×1,03–1,04, sobre el punto de la cara):**
  1. g3 "no me animo" (24,58): push-in lento ×1,00→1,03 en 1400 ms, `cubic-bezier(.45,0,.55,1)`.
  2. g7 "$28.900" (94,62): salto seco ×1,04 en el cuadro en que entra el número; vuelve en el corte 95,89.
  3. g7 "$46.900" (100,85): ×1,04, vuelve en el corte 104,66.
  4. g8 "40": en el corte 109,38, ×1,03.
- Cierre 117,26→fin: centro, acercamiento a 1,2 %/s.
- **Prueba obligatoria antes del render final:** renderizar 94–106 s en movimiento a resolución completa y mirar la piel en ×1,41. Si se ve blanda, bajar el lateral a 1,30/1,34 (la cara queda igual en x 1268: el recorte todavía entra).

### 5. Gráfico por gráfico (x = 132 salvo que se diga otra cosa; y = línea de base)

**g1 · El miedo / La comodidad / La duda** (4,76 / 5,44 / 6,48 → 9,52; lateral desde el corte 4,72)
Tres renglones 800 / 104 px en las bases 420 / 540 / 660, cada uno por máscara en su palabra. Cuando entra uno nuevo, el anterior baja al 85 % (300 ms, ease-out). El acento va en "La duda" ("duda" en violeta claro): es la que conecta con lo que sigue. Sale en 9,52. Sin sonido.
*v2:* tarjeta blanca con 3 renglones chicos.

**g2 · Placa Miriam** (17,64 → 20,00; lateral desde el corte 17,49)
"Miriam" 800 / 132 px en la base 640 (mitad baja de la columna, a la altura del pecho). Raya violeta #6229B3 de 8 × 96 px en y 676 que se dibuja en 400 ms (+150 ms). Debajo, "Instructora · Volanta" 700 / 56 px (base 750) y "escuela de manejo de mujeres" 700 / 48 px al 90 % (base 810), por máscara con 90 ms entre renglones. Sin sonido.
*v2:* placa en tarjeta.

**g3 · No sé manejar → No me animo** (22,56 / 24,16 / 24,58 → 27,20) · cuadro `g3_final`
- 22,56: "No sé manejar" 700 / 84 px, base 400, por máscara.
- 24,16 ("es"): tachado rosa de 9 px a 0,36 de la altura del texto, levemente ascendente, en 380 ms; el texto baja al 80 %.
- 24,58 ("no"): "No me animo." 800 / 132 px, −2 %, base 590, con **"animo."** en violeta claro. Push-in lento de cámara.
- Sale en 27,20. La cámara se queda lateral hasta el corte de 30,20.
- Sonido: tick muy suave (fs528561, −22 dB) cuando termina el tachado.
*v2:* "No me animo" en violeta oscuro dentro de una tarjeta.

**g4 · Dependen de alguien** (35,68 / 36,90 / 37,98 → 40,50; lateral desde el corte 35,59)
Rótulo "DEPENDEN DE ALGUIEN" 800 / 40 px, base 300. Renglones 800 / 96 px en las bases 420 / 530 / 640: "Ir al médico", "Hacer las compras", "Una urgencia". Los anteriores bajan al 85 %. Sin acento de color: el énfasis lo pone la acumulación. Sale en 40,50. Sin sonido.

**g5 · Recorrido del curso** (45,18 … 62,10 → 65,42; lateral desde el corte 44,18) · cuadro `g5_final`
- Rótulo "VIDEOS CORTOS · A TU RITMO" 800 / 40 px, base 290 (entra con el primer paso).
- **Contador** "01"…"08" 800 / 176 px, −3 %, base 490, y "/08" 700 / 60 px al 85 % a su derecha.
- **Paso actual** 800 / 92 px, hasta 2 renglones (base 620 y 724, ancho ≤ 788 px). Rótulos: Auto quieto · Conocer cada cosa · Arrancar sin que se apague · Doblar con cuidado · Moverte en el tránsito · Estacionar · Si te bloqueás · Tu primer viaje sola.
- **Barra:** 8 segmentos de 58 × 10 px cada 76 px en y 850. La pista va en blanco al 40 %, los hechos en blanco y el actual se llena en violeta #6229B3 (500 ms, ease-out quart, +100 ms).
- **Cambio de paso:** push vertical. El contador y el nombre viejos suben y se apagan (200 ms, ease-in) y los nuevos entran por máscara 80 ms después. El segmento anterior pasa de violeta a blanco.
- Sonido: tick suave (fs528561, −18 dB) cuando el segmento termina de llenarse.
- *Combina:* el índice de "tipografia" y el contador sin color de acento (el violeta claro en "03" competía con la barra). Se sacan los ítems anteriores atenuados de "camara": la barra ya cuenta el progreso y a 360 px esos ítems se lavaban.
*v2:* lista con checks en tarjeta, ventana de 4.

**g6 · Agregados** (70,00 / 79,10 / 83,42 / 88,83 → 90,05)
Rótulo "PODÉS SUMAR" 800 / 40 px, base 300. "Mis audios", "Curso del teórico" y "Mecánica básica" 800 / 92 px en las bases 420 / 525 / 630, cada uno en su palabra; los anteriores al 85 %. En "guías" (88,83): "+ Guías de regalo" 800 / 72 px en la base 740, con "regalo" en violeta claro y el "+" como dos trazos violeta de 8 px (300 ms). Sonido: pop suave (fs527522, −20 dB) en cada entrada. Sale en 90,05 y g7 entra en el mismo encuadre.

**g7 · Precios** (90,56 → 106,60) · cuadros `g7_28900`, `g7_todojunto` y la tira `tira_tachado.jpg`
- 90,56 "$64.200": 700 / 120 px, −2 %, base 520, por máscara.
- 94,62 "$28.900": el tachado rosa se dibuja sobre "$64.200" (380 ms). A +180 ms, "$64.200" sube a la base 320 y se achica a 84 px al 88 % (420 ms, in-out cubic). A +200 ms, **"$28.900" 800 / 200 px**, base 540, por máscara, con el punch-in ×1,04 en el mismo cuadro. A +420 ms, "hasta **Navidad**" 700 / 72 px, base 640, con "Navidad" en violeta claro.
- 97,10 "todo": push. Todo lo anterior sale hacia arriba (200 ms) y entran "TODO JUNTO" (rótulo 40 px, base 270) y "el curso + los 3 agregados" 700 / 56 px al 95 % (base 342).
- 100,85 "$46.900": 800 / 184 px, base 600, por máscara, con punch-in ×1,04. A +180 ms se dibuja el **óvalo violeta #6229B3 de 9 px** (700 ms, in-out cubic): una sola vuelta que cierra justo, inclinada −3°, centrada en el precio (rx = ancho/2 + 70, ry 112). Es el único óvalo del video.
- 103,24 "$113.900": "en lugar de $113.900" 700 / 64 px al 95 %, base 750. A +250 ms, el tachado rosa solo sobre la cifra.
- Sale en 106,60.
- Sonido: pop suave (fs527522, −16 dB) en "$28.900" y "$46.900", en el cuadro del punch-in. Tick muy suave (−22 dB) al final de cada tachado.
*v2:* precios de ~70 px en tarjeta, "hasta Navidad" chico.

**g8 · Reloj → Elegí** (109,16 / 111,40 / 112,28 / 113,41 → 115,48) · cuadros `g8_reloj`, `g8_flecha`
- 109,16 "40": anillo de r = 150 con centro (282, 520). La pista va en blanco al 30 % y el **arco violeta de 12 px** se dibuja entero en 700 ms y después **descuenta lineal a 1 %/s** desde las 12, en sentido horario. Adentro: "40" 800 / 128 px y "MIN" 800 / 36 px. A la derecha (x 482): "EL DESCUENTO" (rótulo, base 488) y "dura desde / que entrás" 700 / 60 px (bases 560 / 630), +250 ms.
  - **Confirmar con la landing:** lo que dura 40 minutos es el descuento, no el curso. Si no es así, cambiar el rótulo y no el diseño.
- 111,40 "Bajá": el reloj sale (220 ms; el anillo se des-dibuja) y la **flecha blanca de 10 px** baja en x 156 de y 660 a 850 (600 ms) con la punta en V de 34 px (220 ms). A +600 ms, "ACÁ ABAJO" (rótulo 44 px) al lado de la punta.
- 112,28 "elegí": "Elegí" 800 / 140 px, base 430.
- 113,41 "y": "y **empezá hoy.**" 800 / 96 px, base 550, con "empezá hoy." en violeta claro.
- La flecha no hace loop. Se re-dibuja una sola vez a los 1,4 s de estar quieta (se borra desde arriba y vuelve, 700 ms).
- Sale en 115,48. Después la cara queda sola y vuelve al centro en el corte 117,26.
- Sonido: tick (−20 dB) cuando el anillo termina de dibujarse; whoosh corto (fs393811, −24 dB) con la flecha. Campanita (ding, −18 dB) en el cierre, como en la v2.

### 6. Subtítulos (rediseño)

- Un renglón centrado en x 960, base y 990, Plus Jakarta 700 / 58 px (antes 54), blanco, con la misma sombra ambiente ×1,1. Sin caja. De 4 a 6 palabras por bloque.
- **Palabra activa:** el texto no cambia de color. Un subrayado violeta claro #C9B5F5 de 6 px (base +16) **se desliza** de una palabra a la siguiente: x y ancho interpolados en 180 ms, `cubic-bezier(.22,1,.36,1)`.
- El bloque nuevo entra con opacidad 0→1 en 160 ms (sin desenfoque) y el anterior se va con corte seco, para que no titile.
- En el encuadre lateral siguen centrados en 960: pasan por el pecho y nunca por la cara (la cara está en y 330–620).
- Se mantienen durante los gráficos.

### 7. Sonido (resumen)

Música y ducking como en la v2. Los SFX son solo de gráficos, a −24…−16 dB, y caen en el cuadro del evento visual (fin de un trazo o punch-in), nunca en una entrada de texto: g3 y g7 llevan tick en los tachados, g5 tick por segmento, g6 pop por agregado, g7 pop en cada precio héroe, g8 tick del anillo y whoosh de la flecha, y la campanita va al cierre. Los reencuadres no llevan sonido.

### 8. Legibilidad a 360 px (`final/chequeo_360.png`)

Se leen sin esfuerzo los precios (37–34 px), "No me animo." y "Elegí" (25–26 px), los renglones de 92–96 px (17 px), el contador, los secundarios de 56–72 px (10–13 px) y los subtítulos (11 px). Los rótulos de 40–44 px quedan como apoyo. "No sé manejar" tachado queda débil a propósito (es la idea descartada), pero se lee.

### 9. Implementación (Python/PIL, sin herramientas pagas)

1. `cortar_vsl.py`: sumar `encuadre(t_out) -> (zoom, cara_x, cara_y)` con los tramos de §4 (los escalones caen en los cortes, el push-in de g3 es una curva y los punch-ins son escalones) y re-renderizar `limpio.mp4`. Techo 1,36 × punch 1,04. Probar el tramo 94–106 s en movimiento antes del render completo.
2. `grafica16.py`: reemplazar `dibujar(canvas, n, t, pasos, t_salida)` por las funciones de `final/estilo.py` (g3, g5, g7a/b y g8 ya están escritas; g1, g2, g4 y g6 salen de `linea`, `rotulo`, `tachar` y `trazo`). Las primitivas base (`texto`, `trazo`, `arco`, `pegar`, `subtitulo`, `encuadrar`) están en `camara/camara.py`.
3. Costo: la máscara no usa desenfoque, así que es más barata que la v2 y que "camara". Cachear el sprite con su sombra cuando el estado está quieto.
4. QA: hoja de contacto cada 2 s y los cuadros `*_360` de cada gráfico antes de entregar.
