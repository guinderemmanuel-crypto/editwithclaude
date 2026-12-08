# Plan final: "María" en plastilina (versión 2, claymation con IA)

> **Datos confirmados (28/11), mandan sobre las "decisiones abiertas" de abajo:** el curso existe ("Animate a manejar", nombre provisorio, no se muestra en pantalla); el descuento de 40 minutos existe en la landing (40 minutos reales desde la primera visita); colores de Volanta: violeta #6229b3, rosa #d13a6c, tinta #241833, fondo #fdf5f9; logo en `anuncios/maria/logo-volanta.png`; "Uber" queda en la voz y en pantalla se ve una app genérica sin logo; sin "Historia ilustrativa". **No se genera nada en APIMart hasta el okay de la dueña.**


Estado: **plan, no se generó nada.** Antes de cada etapa hace falta el "sí" de la dueña (etapas y costo arriba de la tabla de la sección 4). Rehecho el 28/11 con los precios reales de APIMart: **≈US$4,75 con margen, tope US$5,00**, 33 s de video en `seedance-2.0-fast` y el resto en fijas animadas y reúsos.

- Guion: `anuncios/maria/guion.md`. Voz ya grabada y editada: **109,72 s** de voz, más 0,28 s de cierre (sale en 110,0 s).
- Tiempos por palabra: `v1_words.json` (en el scratchpad de la sesión). Todos los cortes de abajo salen de ahí.
- Versión 1 (animación con código, papel recortado): `anuncios/maria/plan-animacion.md`. Las dos usan **la misma voz**, así que en Meta se puede probar un estilo contra el otro con una sola variable.

Base elegida: **propuesta 1, "cuento de barrio"**. Es la que más trabaja la actuación de María (cejas, párpados, hombros, manos) y la que mejor arma los espejos entre el principio y el final.
- De la **propuesta 3** tomé el ahorro: el clip del cajón pasado **al revés** para "las llaves ya no viven en el cajón", el clip de la vuelta a la manzana reusado y acelerado para "Al otro día, dos", las fijas en alta con dos recortes y el latido hecho en el mismo clip de los espejos.
- De la **propuesta 2** tomé el **macro de las manos transpiradas** como fija, el espejo retrovisor como lugar del señor de la bocina (chiquito y fuera de foco, nunca agresivo) y la regla de que **el violeta fuerte es solo del llavero, de Volanta y del cierre**.
- Saqué de la propuesta 1 la grúa del barrio (C02), la hoja de la mamá enferma en su sillón y las señales pop-up del teórico: eran las tomas más caras o más riesgosas para lo que aportan.

---

## 1. Idea visual en 3 líneas

María, una mujer platense común de 45 años hecha en plastilina, mira su auto celeste por la ventana de la cocina: hace cuatro años que lo manejan todos menos ella.
La historia la cuentan su cara y sus manos (se congela, transpira, se lleva la mano al pecho, guarda las llaves, se seca una lágrima de bronca) y la luz, que va de gris azulada a noche fría y de ahí a mañana dorada.
Los mismos lugares vuelven resueltos: el interior del auto del miedo vuelve en "respiró", el espejo de la bocina vuelve en el semáforo, el asiento de acompañante vuelve con ella al volante y la mamá al lado, y las llaves salen del mismo cajón donde entraron.

---

## 2. Personajes

### Descripción visual exacta (fija para todas las tomas)

**MARÍA, la protagonista (en casi todas las tomas)**
- Mujer argentina común de unos 45 años, piel trigueña clara. Melena castaño oscuro ondulada a la altura de los hombros, con raya al costado, algunas canas y **un mechón que se le escapa** (gesto recurrente: se lo acomoda detrás de la oreja).
- Cejas gruesas y muy móviles (son su herramienta de actuación), **párpados de plastilina** que bajan a medias, ojos de botón negros brillantes, nariz redonda, mejillas apenas rosadas y arruguitas de risa marcadas con palillo. Cuerpo normal.
- Vestuario fijo: **cárdigan tejido lila apagado** (#B79BD6) con el punto marcado en la plastilina, remera crema, jean gastado, zapatillas blancas lisas y aritos dorados chiquitos. **La misma ropa en todas las tomas, también de noche** (se sacó la campera azul marino: no está en la hoja y era la causa más probable de que María cambie de cara o de cuerpo entre C08, C09 y F15). Mismo peinado siempre, suelto y con el mechón.
- **Dentro del auto, María lleva siempre el cinturón puesto** cuando maneja (C03, C04, C05, F05, C15, C17). Es un anuncio de escuela de manejo: no puede mostrarla manejando sin cinturón, ni con auriculares o celular mientras maneja.
- Manos de 4 dedos gruesos, estilo Aardman. En los planos de manos se la reconoce por el puño lila del cárdigan.
- Su objeto: **las llaves con el llavero de corazón de fieltro violeta** (#6229B3). Es lo único violeta intenso de su mundo hasta que aparece Volanta.

**LA MAMÁ**: unos 75 años, pelo blanco corto con permanente, anteojos redondos de marco dorado finito, cárdigan rosa viejo, collar de perlitas y sonrisa dulce. **Siempre se la ve sana**: nunca enferma, en cama ni con nada médico. Aparece solo en F10 y C17 (antes F25).

**EL MARIDO**: solo de espaldas o fuera de foco. Pelo entrecano, camisa a cuadros gris. Nunca se le ve la cara.

**EL HIJO**: unos 18 años, solo de espaldas. Buzo gris con la capucha puesta.

**EL SEÑOR DE LA BOCINA** (el mismo en F04 y F24): unos 60 años, bigote gris y boina. Se ve **solo en el espejo retrovisor, chiquito y fuera de foco**, con la palma abierta para arriba en gesto de "¿y?". Cara de apuro cómico, nunca enojado: nada de puño, grito ni cara roja.

Todos tienen ojos de botón, huellas de dedos visibles y la misma escala que María.

### Prompt de la HOJA DE MARÍA (se genera primero)
Nano Banana Pro (`gemini-3-pro-image-preview`), 2K, 16:9 para que entren las vistas. Sale US$0,02. Es lo primero de la etapa 1.

```
[CONCEPT]
Character reference sheet for a handmade claymation stop-motion ad. One adult woman shown in multiple views, for consistent reuse in later shots.

[SUBJECT]
"María", an ordinary Argentine woman about 45, light tan skin, shoulder-length wavy dark-brown hair with a side parting and a few grey strands, one loose strand falling over her cheek, thick very expressive eyebrows, soft clay eyelids that can half close, round nose, faintly rosy cheeks, small laugh lines pressed into the clay, average build. Chunky knitted dusty-lilac cardigan (#B79BD6) with visible knit texture, cream t-shirt, faded jeans, plain white sneakers, tiny gold stud earrings. Chunky four-finger Aardman-style hands. Glossy black button eyes.

[COMPOSITION]
Top row, full body, same scale, evenly spaced: front view, three-quarter view, side profile, back view.
Bottom row, head-and-shoulders close-ups: shy smile; frozen and tense with wide eyes and raised eyebrows; soft sad look with one small clear glossy tear; eyes closed breathing calmly; warm open confident smile.
Bottom right corner: two hand close-ups (relaxed hand with lilac cuff; hand holding two plain silver keys on a violet felt heart keyring #6229B3), plus one pose of her seated as if at a steering wheel, hands on an invisible wheel.

[LIGHTING]
Soft even studio light from the front-left, gentle soft floor shadows, no harsh contrast.

[BACKGROUND]
Plain flat cream background (#F1ECE4), seamless, nothing else.

[MATERIALS]
Matte plasticine with visible fingerprints, small tool marks and tiny handmade imperfections; knitted texture on the cardigan; felt texture on the keyring; slightly glossy button eyes.

[LENS]
Neutral 50mm, eye level, everything in focus (reference sheet, not tilt-shift).

[PALETTE]
Dusty lilac #B79BD6, violet accent #6229B3 (keyring only), cream #F1ECE4, pastel sky blue #9CC3D9, warm brick, linden green, denim blue. No pure black except the button eyes.

[STYLE]
Handmade claymation stop-motion, Aardman-like proportions, warm and friendly, adult audience, not childish.

[QUALITY]
High detail, crisp edges, consistent proportions between all views, same face in every view.

[AVOID]
No text, no letters, no labels, no numbers, no logos, no extra fingers, no rings, no watch, no realistic human skin, no CGI plastic look.
```

### Prompt de la HOJA DE LA MAMÁ (etapa 1)
Va la mamá con detalle y los secundarios chicos, en la misma hoja (2K, US$0,02). Abajo se la llama también "hoja de familia".

```
[CONCEPT] Supporting cast reference sheet for the same handmade claymation ad, same clay style as the reference image of María.
[SUBJECT] 1) "The mother", about 75, short curly white permed hair, thin round gold-rimmed glasses, dusty-pink knitted cardigan, small pearl necklace, grey skirt, sweet gentle smile, healthy and cheerful. 2) The husband, seen ONLY from behind: greying hair, grey checked shirt. 3) The son, about 18, seen ONLY from behind: grey hoodie with the hood up. 4) An older man about 60 with a grey moustache and a flat cap, comically hurried face (eyebrows up, mouth in a small 'o'), one open palm raised as in "come on?", not angry.
[COMPOSITION] The mother: front, three-quarter and side profile full body, plus one pose seated in a car passenger seat with seatbelt on, laughing. The husband and the son: back view full body and back of the head close-up. The older man: head-and-shoulders only, as seen through a windscreen.
[LIGHTING] Soft even studio light, soft floor shadows.
[BACKGROUND] Plain cream #F1ECE4.
[MATERIALS] Matte plasticine with fingerprints and small imperfections, knit and fabric textures pressed into the clay.
[LENS] Neutral 50mm, all in focus.
[PALETTE] Dusty pink, grey, navy, cream, warm brick. No violet on these characters.
[STYLE] Same character style as reference images, same clay material, same glossy black button eyes, chunky four-finger hands.
[QUALITY] Consistent proportions across views, high detail.
[AVOID] No text, no logos, no visible faces for the husband and the son, no angry faces, no shouting, no fists, no sick or bedridden look, no medical items, no extra fingers.
```

### Prompt de la HOJA DE OBJETOS (etapa 1)
2K, grilla de 4x3, US$0,02.

```
[CONCEPT] Prop reference sheet for the same claymation ad, grid of 12 props on cream.
[SUBJECT] Objects only, no faces and no eyes on any object.
1) María's car: a small rounded generic 5-door hatchback in pastel sky blue (#9CC3D9), round headlights, no logo, no emblem, no badge, plain blank grey license plate with no characters; shown in three-quarter front view and side view.
2) The same car as a tiny toy (thumb-sized), same colour and shape.
3) The car interior detail: plain round grey steering wheel with a smooth centre and no emblem, simple dashboard with two round dials without numbers, plain rectangular rear-view mirror.
4) Two plain silver keys on a violet felt heart keyring (#6229B3).
5) A wooden kitchen drawer with a round knob, shown open from above: cutlery tray, checked dish towel, wooden spoons; and the same drawer closed.
6) A generic smartphone with a flat plain light-grey blank screen, no buttons, no logo, front view facing camera.
7) A small knitted coin purse in mustard yellow.
8) A light-grey clay moth, small and cute, no face.
9) A calabash mate gourd with a silver straw, no steam.
10) A simple oil dipstick and a checked rag.
11) Small flat clay road-sign tokens with no symbols: red-rimmed white circle, white triangle with red border, plain blue square.
12) A cloth shopping bag with clay bread and a leek.
[COMPOSITION] 4x3 grid, each prop centred in its cell, top three-quarter view, consistent scale logic.
[LIGHTING] Soft studio light, soft shadows.
[BACKGROUND] Cream #F1ECE4.
[MATERIALS] Matte plasticine, felt and painted cardboard, fingerprints, handmade.
[LENS] 50mm, all in focus.
[PALETTE] Pastel sky blue #9CC3D9, violet #6229B3 (keyring only), dusty lilac #B79BD6, cream, warm wood, mustard.
[STYLE] Same clay material and handmade look as the character reference images.
[QUALITY] Crisp, consistent.
[AVOID] No text, no letters, no numbers, no logos, no car brands, no emblems, no license plate characters, no app icons, no readable screens, no symbols on the signs, no steam.
```

---

## 3. Sets

Una sola **hoja de sets** en 2K (grilla de 3x2, US$0,02, etapa 1), vacía y sin personajes. Se pasa como referencia en cada primer cuadro, y cada prompt pide su luz. Todo en miniatura de plastilina y cartón, en 9:16 y con el **tercio inferior despejado** para los subtítulos y el botón.

| Set | Qué es | Lo usan |
|---|---|---|
| A. Frente de la casa | Casa baja platense de ladrillo pintado crema, reja negra, puerta de madera, ventana de la cocina con cortinita, vereda de baldosas, un tilo y el auto celeste estacionado en la puerta | C01, F01–F03, F06, F07, F11, F12, C12, C16 |
| B. Cocina | Mesada de madera con azulejos crema y lila, **el cajón de madera con tirador redondo**, mesa con mantel cuadrillé lila y crema, mate, reloj de pared sin números y **ventana que da al auto** | C02, C06, C07, F13, C08, C09, C10, F16, F28 |
| C. Interior del auto | Visto de tres cuartos desde el asiento del acompañante hacia la conductora: volante liso, tablero con dos relojes sin números, espejo retrovisor rectangular; por el parabrisas, calle arbolada en subida | F04, C04, F05, C05, F22/C13, F23, F24, C15 |
| D. Living | Sillón verde salvia con almohadón lila, manta de crochet, mesa ratona con **una maqueta chiquita del barrio y el autito de juguete**, lámpara de pie | F17, C11, F18–F21 |
| E. La manzana | La manzana de María vista desde arriba en tilt-shift: casas bajas, copas de tilo en bolitas, esquinas con ochava, el súper con toldo liso, la casa de la mamá con malvones | C14, F27 |
| F. La esquina en subida | Vista lateral de la cuadra con pendiente suave, veredas y árboles | C03 |

Lugares que aparecen solo a través de una ventana o en una fija (no van en la hoja): el consultorio de barrio (casa blanca con una cruz verde lisa), el frente del súper (toldo a rayas lisas, sin carteles) y la puerta de la casa de la mamá (reja y malvones). Se describen en el prompt de cada toma.

**Luz por tramo** (la historia la cuenta la luz):

| Tramo | Segundos | Luz |
|---|---|---|
| El miedo | 0–31,0 | tarde gris azulada y difusa (#7D8B99), hojas secas sobre el auto |
| La dependencia | 31,0–41,9 | gris neutra nublada |
| La noche del martes | 41,9–56,96 | noche azul fría con farol ámbar; luna sin cara |
| El giro | 56,96–61,92 | primera mañana dorada por la ventana; en "Volanta", resplandor violeta del celular en la cara (en edición) |
| El aprendizaje | 61,92–97,78 | cálida que va creciendo |
| El final | 97,78–110,0 | sol dorado y cielo celeste limpio, el auto sin hojas |

Prompt de la hoja de sets:
```
[CONCEPT] Set reference sheet for a handmade claymation stop-motion ad, 3x2 grid of empty miniature dioramas, no characters.
[SUBJECT] A) Front of a low Argentine house in La Plata: cream-painted brick, black iron gate, wooden door, small curtained kitchen window, tiled sidewalk, a linden tree, and a small rounded pastel sky-blue generic hatchback parked at the curb with a blank plate. B) Modest kitchen: wooden counter with cream and lilac tiles, a wooden drawer with a round knob, table with lilac-and-cream checked tablecloth, calabash mate, cream wall clock without numbers, window looking out to the parked car. C) Interior of the same small generic car seen in three-quarter view from the passenger seat toward the driver's seat: plain grey steering wheel without emblem, two round dials without numbers, rectangular rear-view mirror, uphill tree-lined street through the windscreen. D) Living room: sage-green sofa with a lilac cushion and crochet blanket, floor lamp, coffee table with a tiny miniature model of the neighbourhood and a toy pastel sky-blue car. E) Top-down tilt-shift view of a La Plata city block: low houses, ball-shaped linden canopies, chamfered corners, a corner shop with a plain striped awning, a house with red geraniums. F) Side view of a street block on a gentle uphill slope with trees and sidewalks.
[COMPOSITION] Each diorama framed vertically 9:16 inside its cell, the lower third of each cell kept clean and simple.
[LIGHTING] Soft neutral daylight in every cell (cold, night and warm versions will be requested per shot).
[BACKGROUND] Thin cream gutters between cells.
[MATERIALS] Plasticine, painted cardboard, felt, wire, handmade textures, fingerprints.
[LENS] Tilt-shift miniature look, shallow depth of field.
[PALETTE] Pastel sky blue #9CC3D9, dusty lilac #B79BD6, cream #F1ECE4, warm brick, linden green, warm wood.
[STYLE] Same handmade clay material as the character reference images.
[QUALITY] High detail, consistent scale.
[AVOID] No text, no signs, no shop names, no posters, no brands, no car emblems, no license plate characters, no numbers on clocks or dials.
```

---

## 4. Tabla de tomas

### Resumen de costo (precios reales medidos en APIMart el 28/11)

| Rubro | Detalle | US$ |
|---|---|---|
| Video | 8 clips, **33 s** en `seedance-2.0-fast`, 720p, 9:16, con `first_frame`, × US$0,0856/s (7 clips de 4 s a US$0,3424 y C15 de 5 s a US$0,428) | 2,82 |
| Imágenes | 52 en Nano Banana Pro 2K × US$0,02 (4 hojas, 8 primeros cuadros y 40 fijas) | 1,04 |
| **Base** | | **3,86** |
| Margen | 2 reintentos de clip de 4 s (US$0,68) + 10 imágenes rehechas (US$0,20) | 0,88 |
| **Total** | | **≈4,75** |

**US$4,75 con margen, US$0,25 debajo del tope de US$5,00.** Peor caso, si uno de los dos reintentos es C15 (5 s): US$4,84. Son 33 s de video generado, debajo del máximo de 40 s (US$3,42). Los 77 s restantes de la voz se cubren con fijas animadas y reúsos. `seedance-2.0` estándar no se usa. Tampoco se usa `last_frame`, porque no está confirmado que fast lo acepte: todo lo que tiene que verse al final de un clip ya está en su primer cuadro.

### Etapas (antes de cada una se dice qué se genera y cuánto cuesta, y se espera el "sí" de la dueña)

| Etapa | Qué se genera | US$ | Punto de control de la dueña |
|---|---|---|---|
| 1. Look y toma más difícil | Hoja de María (2K), hoja de la mamá (con el marido, el hijo y el señor de la bocina chiquitos), hoja de objetos y hoja de sets (5 imágenes con el primer cuadro de C05) y el clip **C05** de 4 s | **0,44** (0,10 + 0,34) | ¿Gusta el look? ¿La María del clip es la de la hoja? ¿La mano llega al pecho sin deformarse, en el auto y con el cinturón puesto? ¿La cara actúa sin derretirse? Si no, se corrige la hoja o el primer cuadro acá; el reintento de C05 sale del margen. |
| 2. Storyboard completo | Las otras 47 imágenes: 7 primeros cuadros (C02, C03, C06, C09, C14, C15, C17) y 40 fijas. Con ellas se arma el **animatic sobre la voz** (110 s, con los zooms, paneos y temblor de la edición) | **0,94** | La dueña ve el anuncio entero en fijas. Es el control barato: logos, texto, patentes, manos, la cara de María, la mamá sana, el señor de la bocina sin enojo y el cinturón. Acumulado: US$1,38. |
| 3. Clips restantes | C02, C03, C06, C09, C14 y C17 de 4 s y C15 de 5 s (29 s) | **2,48** | Primer armado completo con la voz. Si una toma no sale, primero su plan B en fija; un reintento se avisa con su costo antes de hacerlo (hasta dos, del margen). Acumulado: US$3,86. |

**Por qué C05 es la toma de prueba.** Tiene la acción de manos más fina (suelta el espejo y apoya la mano en el pecho), es un interior de auto con volante y cinturón, y la cara actúa en primer plano. Era la toma con más riesgo de reintento del plan anterior. Además, su primer cuadro fija el encuadre del interior del auto que después heredan C04, F23, F22, C13 y C15: si ese encuadre sale bien, la mitad del anuncio queda resuelta.

### Qué tiene video y qué no

Llevan clip los ocho momentos que se pierden sin movimiento real: la mirada de María al auto (C02), el sacudón al apagarse (C03), la mano al pecho (C05), las llaves entrando al cajón (C06), el auto a dos metros por la ventana (C09), la vuelta a la manzana (C14), "respiró… y siguió" (C15) y el final con la mamá (C17). Todo lo demás es **fija animada en edición** o **reúso**:
- **Fija animada**: zoom lento o golpeado, paneo, temblor de stop-motion a 12 fps "en dos" (1 a 2 px), corte seco en la palabra y, donde hace falta un gesto, **dos fijas de la misma toma** (la segunda es una edición de la primera) que se cortan en la palabra como dos poses de stop-motion (C07, C10, C11 y C16).
- **Primer cuadro como fija**: C05 y C06 arrancan en fija sobre su propio primer cuadro y el clip entra en la palabra de la acción, así un clip de 4 s cubre una frase de más de 5 s sin costo extra.
- **Reúso**: C06 pasado al revés para "las llaves ya no viven en el cajón" y C14 acelerado para "Al otro día, dos".

### Tabla

Los Id se mantienen para no romper las referencias de la sección 5; la columna **Tipo** manda. **Clip** = `seedance-2.0-fast`, 720p, 9:16, `generate_audio=false`, `first_frame`, sin `last_frame`. **Fija** = imagen de Nano Banana Pro 2K animada en ffmpeg. Los recortes son estimados y se ajustan al ver cada clip.

| Id | Audio que cubre (s) | Texto | Tipo | Generado | Recorte y edición |
|---|---|---|---|---|---|
| C01 | 0,00–3,04 | "Esta es María. Y este es el auto de María." | fija panorámica | 1 imagen 16:9 | Ventana de 9:16 sobre la imagen 16:9: quieta en María hasta "Y" (1,12), paneo de 0,6 s hacia la derecha y quieta en el auto entero en "María" (2,48) |
| F01 | 3,04–5,38 | "Está en la puerta de su casa hace cuatro años." | fija | 1 imagen | 2,34 s, pull-out |
| F02 | 5,38–6,34 | "Lo usa el marido." | fija | 1 imagen | 0,96 s |
| F03 | 6,34–7,46 | "Lo usa el hijo." | fija (edición de F02) | 1 imagen | 1,12 s |
| C02 | 7,46–10,16 | "Ella, nunca. Y mirá que lo intentó, eh." | **clip** | 4 s | 0,3–3,0 (baja la mirada en "nunca", 8,06; media sonrisa en "eh", 9,90) |
| C03 | 10,16–12,56 | "Una vez se le apagó en la subida de la esquina." | **clip** | 4 s | 0,5–2,9 (el sacudón en "apagó", 11,04) |
| F04 | 12,56–14,44 | "Atrás, un señor le tocó bocina." | fija | 1 imagen | 1,88 s, zoom golpeado en "bocina" |
| C04 | 14,44–15,80 y 17,30–18,42 | "Y ella se quedó dura," / "sin saber qué hacer." | fija (encuadre de C05) | 1 imagen | 1,36 s con push-in; vuelve en 17,30 con recorte más cerrado a los ojos y temblor de 1 px (1,12 s) |
| F05 | 15,80–17,30 | "con las manos transpiradas," | fija | 1 imagen | 1,50 s |
| F06 | 18,42–20,08 | "Otra vez, ni llegó a arrancar." | fija | 1 imagen | 1,66 s |
| C05 | 20,08–22,68 (fija) y 22,68–25,52 (clip) | "Se sentó, acomodó los espejos," / "y sintió que el corazón se le salía del pecho." | primer cuadro como fija + **clip** (etapa 1) | 4 s | Fija del primer cuadro con push-in de 1,00 a 1,05 (2,60 s); el clip entra en "y" (22,68) y se usa 0,4–3,24 (la mano al pecho en "corazón", 23,28) |
| C06 | 25,52–28,14 (fija) y 28,14–31,00 (clip) **y, al revés, 101,06–103,56** | "Ese día se dijo 'esto no es para mí'." / "Guardó las llaves en el cajón de la cocina. Y ahí quedaron." | primer cuadro como fija + **clip** | 4 s | Fija del primer cuadro con push-in lento (2,62 s); el clip entra en "Guardó" (28,14) y se usa 0,3–3,16 (las llaves entran en "llaves", 28,56; el cajón cierra en "ahí", 30,20). Reúso: 1,5–4,0 al revés y en cálido |
| F07 | 31,00–33,54 | "Desde entonces, para todo depende de alguien." | fija | 1 imagen | 2,54 s |
| F08 | 33,54–34,70 | "Para ir al médico," | fija | 1 imagen | 1,16 s |
| F09 | 34,70–35,84 | "para hacer las compras," | fija (edición de F08) | 1 imagen | 1,14 s |
| F10 | 35,84–37,56 | "para ir a ver a su mamá los domingos." | fija (edición de F08) | 1 imagen | 1,72 s |
| F11 | 37,56–39,48 | "Y cuando no hay nadie, pide un Uber." | fija | 1 imagen | 1,92 s |
| C07 | 39,48–41,92 | "Que a fin de mes se nota. Y bastante." | dos fijas | 2 imágenes | A (monedero cerrado) hasta "nota" (40,46); B (monedero abierto, sale la polilla) hasta 41,92, con "squash" en "bastante" (41,10) |
| F12 | 41,92–44,20 | "Hasta que un martes a la noche la llamó la mamá." | fija | 1 imagen | 2,28 s |
| F13 | 44,20–45,24 | "Se sentía mal." | fija | 1 imagen | 1,04 s |
| C08 | 45,24–48,28 | "María agarró la cartera, pidió un auto… y nada." | fija, dos recortes | 1 imagen | Abierto con push-in hasta "y" (47,36); recorte cerrado a la cara quieta hasta 48,28 |
| F14 | 48,28–49,46 | "Buscando conductor." | fija | 1 imagen | 1,18 s |
| F15 | 49,46–51,08 | "Diez minutos. Quince." | fija | 1 imagen | 1,62 s |
| C09 | 51,08–54,02 | "Y el suyo ahí, en la puerta. A dos metros." | **clip** | 4 s | 0,3–3,24 (levanta la vista del celular al auto por la ventana antes de "dos metros", 53,06) |
| C10 | 54,02–56,96 | "Esa noche lloró un poco. De bronca. Con ella misma." | dos fijas | 2 imágenes | A (la lágrima) hasta "De" (55,42) con push-in muy lento; B (se la seca, resoplido) desde 55,42; 1 s sin música |
| F16 | 56,96–61,92 | "Y a la mañana siguiente buscó en el celular cómo animarse a manejar. Así llegó a Volanta." | fija 2K, dos recortes | 1 imagen | abierto 56,96–60,46; cerrado 60,46–61,92 |
| F17 | 61,92–63,90 | "Empezó despacito. Desde el sillón." | fija | 1 imagen | 1,98 s |
| C11 | 63,90–67,82 | "Con los videos del curso repasó lo que ya sabía y aprendió lo que le faltaba:" | dos fijas | 2 imágenes | Stop-motion de dos poses: A en 63,90, B en "repasó" (65,10), A en "aprendió" (66,46), B en "faltaba" (67,16); push-in continuo debajo |
| F18 | 67,82–69,28 | "arrancar sin que se apague," | fija | 1 imagen | 1,46 s |
| F19 | 69,28–70,20 | "estacionar," | fija (edición de F18) | 1 imagen | 0,92 s |
| F20 | 70,20–71,42 | "moverse en el tránsito." | fija (edición de F18) | 1 imagen | 1,22 s |
| F21 | 71,42–76,76 | "Con el teórico entendió las reglas que nadie le había explicado bien, y cómo evitar las multas más comunes." | fija 2K, dos recortes | 1 imagen | abierto 71,42–74,40; cerrado 74,40–76,76 |
| C12 | 76,76–80,70 | "Con la mecánica aprendió a mirar el aceite y qué hacer si el auto no arranca." | fija, dos recortes | 1 imagen | Abierto (capot y varilla) hasta "y" (78,82); recorte cerrado a la sonrisa satisfecha hasta 80,70 |
| F22 | 80,70–83,10 | "Y los audios de Miriam se volvieron su compañía." | fija (encuadre de C05) | 1 imagen | 2,40 s, push-in lento |
| C13 | 83,10–86,34 | "Los escuchaba antes de salir, y cada vez que algo la ponía nerviosa." | fija (edición de F22) | 1 imagen | 3,24 s, push-in lento y paneo leve |
| C14 | 86,34–88,90 **y, acelerado, 89,60–90,96** | "El primer día dio una vuelta a la manzana." / "Al otro día, dos." | **clip** | 4 s | La vuelta entera (0–4 s) a 1,56× en 2,56 s; reúso: la misma vuelta a ≈2,9× en 1,36 s con el "2" en edición |
| F23 | 88,90–89,60 | "Nada más." | fija (encuadre de C05) | 1 imagen | 0,70 s |
| F24 | 90,96–93,64 | "Un tiempo después, le tocaron bocina en un semáforo." | fija | 1 imagen | 2,68 s |
| C15 | 93,64–97,78 | "Y esta vez, respiró, hizo lo que había practicado y siguió." | **clip** | 5 s | 0,2–4,34 (inhala en "respiró", 94,76; avanza en "siguió", 97,18) |
| C17 (antes F25) | 97,78–99,84 | "Hoy María lleva a su mamá al médico." | **clip** | 4 s | 0,3–2,36 (la mamá se ríe y María sonríe manejando mientras pasa la calle) |
| F26 | 99,84–101,06 | "Va al súper cuando quiere." | fija | 1 imagen | 1,22 s |
| (C06 al revés) | 101,06–103,56 | "Y las llaves ya no viven en el cajón." | reúso | — | 1,5–4,0 de C06 invertido y en cálido; si se ve raro o aparece María abatida, va F28 |
| F28 | (respaldo de 101,06–103,56) | "Y las llaves ya no viven en el cajón." | fija cálida | 1 imagen | 2,50 s |
| C16 | 103,56–107,72 | "Si te viste un poquito en María, tocá el botón de abajo. Tenés un descuento de bienvenida…" | dos fijas | 2 imágenes | A (al volante, mirando adelante) hasta "María" (104,72); B (girada a cámara, sonrisa) hasta 107,72 con pull-out lento |
| F27 | 107,72–110,00 | "…que dura cuarenta minutos desde que entrás." + cierre | fija | 1 imagen | 2,28 s |

**Cuenta:** 8 clips (33 s generados, todos fast: 7 × 4 s y C15 × 5 s), 2 reúsos (C06 al revés y C14 acelerado) y 52 imágenes: 4 hojas, 8 primeros cuadros (C02, C03, C05, C06, C09, C14, C15, C17; los de C05 y C06 también se usan como fija) y 40 fijas (F28, el respaldo del cajón, incluido).

**Cobertura verificada sin huecos** con `v1_words.json`: 0 · 3,04 · 5,38 · 6,34 · 7,46 · 10,16 · 12,56 · 14,44 · 15,80 · 17,30 · 18,42 · 20,08 · 22,68 · 25,52 · 28,14 · 31,00 · 33,54 · 34,70 · 35,84 · 37,56 · 39,48 · 41,92 · 44,20 · 45,24 · 48,28 · 49,46 · 51,08 · 54,02 · 56,96 · 61,92 · 63,90 · 67,82 · 69,28 · 70,20 · 71,42 · 76,76 · 80,70 · 83,10 · 86,34 · 88,90 · 89,60 · 90,96 · 93,64 · 97,78 · 99,84 · 101,06 · 103,56 · 107,72 · 110,00. Cada corte cae en el inicio de una palabra; también los cortes internos de las fijas (1,12 · 40,46 · 47,36 · 55,42 · 60,46 · 65,10 · 66,46 · 67,16 · 74,40 · 78,82 · 104,72). Todos los clips duran 4 s o más y cubren menos que su duración, salvo C14, que usa el clip entero acelerado a propósito (una maqueta acelerada se lee bien).

**Sobre los recortes**: Seedance no deja elegir en qué segundo pasa cada acción. Si una acción no cae en su palabra, en edición se corre el recorte o se acelera o frena el clip hasta ±25% (a 12 fps "en dos" no se nota). Nunca se regenera solo por eso. Esto importa sobre todo en C03 (sacudón en "apagó"), C05 (mano al pecho en "corazón"), C06 (llaves y cajón) y C15 (respiración en "respiró"). En C05 y C06, además, se puede correr el punto en que la fija le pasa la posta al clip (±0,3 s sobre la palabra siguiente), porque el primer cuadro del clip es la misma imagen que la fija.

**Sin último cuadro**: como ningún clip lleva `last_frame`, lo que tiene que verse al final ya está en el primer cuadro (el auto detrás del vidrio en C09, el cajón abierto en C06, la manzana entera en C14). El prompt de movimiento pide poco desplazamiento de cámara para que no se salga de cuadro.

---

## 5. Prompts por toma

**Bloque de estilo**, que se pega al final de cada prompt de imagen y se escribe abajo como `{STYLE}`:
```
Handmade claymation stop-motion miniature, matte plasticine with visible fingerprints and small tool marks, tilt-shift shallow depth of field, handcrafted miniature La Plata neighbourhood set of clay, cardboard and felt, palette dusty lilac #B79BD6, violet accent #6229B3 only on the keyring, cream #F1ECE4, pastel sky-blue car #9CC3D9, warm brick, linden green, vertical 9:16, lower third of the frame kept simple and uncluttered. No text, no letters, no numbers, no logos, no car brands or emblems, no license plate characters, no app logos, screens are plain glowing blank, no exhaust smoke, no crash, no damage, no injuries, no medical equipment.
```
**Ancla de consistencia**, que abre cada prompt con María y se escribe abajo como `{ANCLA}`:
```
Same character as reference images, same clay material, same face, same dusty-lilac knitted cardigan, same shoulder-length wavy dark-brown hair worn loose with one loose strand, same proportions, same outfit in every shot. Glossy black button eyes with clay eyelids, expressive eyebrows, chunky four-finger hands. Her car is the same small rounded pastel sky-blue generic hatchback from the reference, no logos. Whenever she is driving she wears her seatbelt.
```
**Ancla de objetos**, para tomas sin personas (F01, F12, F18–F20, C14, F27), escrita como `{ANCLA-OBJ}`. En estas no se pasa la hoja de María, para que no aparezca de colado:
```
Same clay material, same props and same lighting style as the reference images. Objects and places only: no people, no faces, no eyes on the objects.
```
**Referencias** (`image_urls`) de cada primer cuadro: hoja de María + la hoja de familia, objetos o sets que corresponda + el cuadro anterior del mismo set (máx. 14).
**Cola de cada prompt de movimiento**: `Static background, smooth gentle motion. No text, no logos.`

### C01: "Esta es María" (mirada a cámara; espejo de C16) — fija panorámica
- Imagen (2K, **16:9**, la única apaisada): `{ANCLA} Wide panoramic street view of Set A, soft grey-blue afternoon. Left third: María full body beside the black iron gate, hands clasped in front, looking straight into the lens with a shy smile, one loose strand on her cheek. Right half: her parked pastel sky-blue car fully framed at the curb, dry linden leaves on the bonnet and roof. Both subjects in the upper two thirds, plain pavement below. {STYLE}` (en el bloque de estilo, "vertical 9:16" se cambia por "wide 16:9").
- Edición: ventana de 9:16 que recorre la imagen como un dolly lateral: quieta en María (0–1,12), paneo de 0,6 s en "Y este es el auto" y quieta en el auto entero en "María" (2,48), con temblor de 1 px. Un parpadeo de 2 cuadros (párpado bajado con un recorte de la hoja) en 0,56 si se quiere.
- Plan B: dos fijas 9:16 con corte en "Y" (1,12), US$0,02 más.

### F01: cuatro años en la puerta (fija)
- Imagen: `{ANCLA-OBJ} Set A street view, grey-blue afternoon: the pastel sky-blue car parked at the curb in front of the low cream house, dry linden leaves piled on its roof and windscreen, a tiny clay spider web on the side mirror, blank grey plate. {STYLE}`
- Edición: pull-out de 1,10 a 1,00 en 2,34 s y 2–3 hojas que caen en overlay (recortadas de la misma imagen).

### F02 y F03: el marido, el hijo (fijas)
- F02: `{ANCLA} Same street framing as F01, grey light. The husband seen ONLY from behind and out of focus (greying hair, grey checked shirt) opening the driver's door; María small and out of focus in the doorway behind. {STYLE}`
- F03 (edición de F02): `Same framing as the reference image; replace the husband with the son seen ONLY from behind (grey hoodie with the hood up), the keys with the violet felt heart keyring dangling from one finger. {STYLE}`
- Edición: corte seco en "Lo" (5,38 y 6,34) y el mismo push-in de 1,00 a 1,06 en las dos, para que se lea como repetición.

### C02: "Ella, nunca" (la mirada por la ventana) — clip de 4 s, etapa 3
- Imagen: `{ANCLA} Set B kitchen, grey-blue daylight. María in three-quarter view at the kitchen window, chin resting on her hand, looking out; through the glass, soft and out of focus, her parked car with leaves on the roof. Framed from the waist up in the upper two thirds. {STYLE}`
- Movimiento: `She looks at the car, lowers her eyes, then gives a small rueful half-smile and a tiny shrug. Very slow push-in. Static background, smooth gentle motion. No text, no logos.`
- Plan B: el primer cuadro como fija con push-in hacia los ojos (US$0).

### C03: se apagó en la subida — clip de 4 s, etapa 3
- Imagen: `{ANCLA} Set F, gentle uphill street in wide side view, grey-blue light. The pastel sky-blue car halfway up the slope, María visible through the side window with both hands on the wheel and seatbelt on, eyebrows up in concentration. No other cars, wheels barely visible behind the clay kerb. {STYLE}`
- Movimiento: `The car gives one small comic jolt and stops still; her head bobs and her eyebrows shoot up. Static camera. Static background, smooth gentle motion. No text, no logos, no exhaust smoke.`
- Plan B: fija con sacudón de 6 px en edición. Se descarta cualquier versión en que el auto vaya para atrás o salga humo.

### F04: el señor de la bocina (fija)
- Imagen: `{ANCLA} Set C, close-up of the rectangular rear-view mirror inside María's car, grey light; in the mirror, small and soft-focus, the older man with grey moustache and flat cap in the car behind, comically hurried face, one open palm raised as in "come on?". Not angry, no fist, no shouting. {STYLE}` (+ hoja de familia).
- Edición: zoom golpeado de 1,12 a 1,00 en 0,2 s sobre "bocina" (13,84) y 3 cuadros de temblor. Bocina corta y blanda en SFX.

### C04: se quedó dura — fija (encuadre de C05)
- Imagen: `{ANCLA} Exactly the C05 first-frame car-interior framing (pass C05), grey-blue light. María at the wheel, seatbelt on, medium close shot, rigid, eyes wide and glancing sideways at the rear-view mirror, eyebrows high, shoulders up, lips pressed, both hands gripping the wheel; no pedals in frame. {STYLE}`
- Edición: 14,44–15,80 push-in de 1,00 a 1,06; vuelve en 17,30–18,42 con un recorte más cerrado a los ojos y temblor nervioso de 1 px.
- El tono tiene que ser tierno y cómico, no angustiante.

### F05: las manos transpiradas (fija; espejo en C15)
- Imagen: `{ANCLA} Macro tilt-shift of María's two clay hands with lilac cardigan cuffs gripping the plain grey steering wheel tightly, tense knuckles, tiny clear glossy clay sweat beads on the backs of the hands, grey light, dashboard dials blurred. {STYLE}`
- Edición: push-in de 1,00 a 1,12 con temblor nervioso de 1 px.
- Cuidado: las gotas tienen que verse transparentes ("clear glossy"), nunca como granos o heridas.

### F06: ni llegó a arrancar (fija)
- Imagen: `{ANCLA} Set A, another grey day, seen through the passenger window: María sitting at the wheel of the parked car holding the keys with the violet heart keyring, not inserted, staring at the dashboard. {STYLE}`
- Edición: push-in lento de 1,00 a 1,08.

### C05: los espejos y el corazón — toma de prueba de la etapa 1 (clip de 4 s)
- Imagen (primer cuadro; referencias: hoja de María + objetos + sets): `{ANCLA} Set C car interior in three-quarter view from the passenger seat toward the driver's seat, grey-blue light. María at the wheel, seatbelt on, medium close shot framed in the upper two thirds, just seated, anxious face with raised eyebrows, one hand resting on the plain rectangular rear-view mirror as if she has just adjusted it, the other hand on the plain grey steering wheel; no pedals in frame. {STYLE}` **Este encuadre es la base de C04, F23, F22/C13 y C15.**
- Edición, 20,08–22,68: este mismo cuadro como fija, con push-in de 1,00 a 1,05 y un empujoncito de 2 px al espejo en "acomodó" (21,16).
- Movimiento (el clip entra en "y", 22,68): `She lets go of the mirror, lowers that hand and lays it flat on her chest; under the cardigan her chest thumps in quick soft beats and her eyebrows lift. Slow push-in to her face. Static background, smooth gentle motion. No text, no logos.`
- Nada de corazón anatómico: es un pulso suave bajo el cárdigan. Plan B: la fija sola con el latido en edición (pulso de escala de 1,00 a 1,03) y una segunda fija con la mano en el pecho (US$0,02).

### C06: las llaves al cajón (y, al revés, salen) — clip de 4 s, etapa 3
- Imagen (primer cuadro, sin último cuadro): `{ANCLA} Set B kitchen, grey afternoon. Medium shot of María standing at the counter, eyes closed, shoulders slumped, holding the keys with the violet heart keyring just above the wooden drawer with the round knob, which is half open in front of her at mid-frame height. {STYLE}`
- Edición, 25,52–28,14: este cuadro como fija con push-in lento de 1,00 a 1,05 ("esto no es para mí").
- Movimiento (el clip entra en "Guardó", 28,14): `She sighs, places the keys inside the drawer and slowly pushes it closed. Gentle tilt-down onto the closed drawer. Static background, smooth gentle motion. No text, no logos.`
- Reúso: 1,5–4,0 s al revés (el cajón se abre y la mano saca las llaves) para 101,06–103,56, con corrección de color de gris a dorado.
- Plan B: un reintento (US$0,34, del margen). Plan C: una segunda fija con el cajón cerrado (US$0,02) y corte en "ahí" (30,20); para el final, F28.

### F07: depende de alguien (fija)
- Imagen: `{ANCLA} Set A doorway, flat overcast grey: María standing at her front door with her brown handbag, holding a blank glowing phone, looking up the street, waiting; her own car parked right there, leaves on the roof. {STYLE}`
- Edición: pull-out lento que revela el auto al lado de ella.

### F08 a F10: de acompañante (tres fijas, mismo encuadre; espejo en C17)
- F08: `{ANCLA} Inside María's car, shot from the back seat between the two front seats, overcast light: on the left the husband driving, only the back of his greying head, out of focus; on the right María in the passenger seat looking out of her side window; outside, a neighbourhood clinic (small white house with a plain green cross, no text). {STYLE}`
- F09 (edición de F08): `Same framing as the reference; outside the window now a corner grocery shop with a plain striped awning, no signs. {STYLE}`
- F10 (edición de F08): `Same framing as the reference; the driver is now the son (grey hood up, from behind); outside, the mother's house with iron gate and red geraniums, the mother small in the doorway, smiling and waving. {STYLE}` (+ hoja de familia).
- Edición: corte seco en "médico", "compras" y "mamá", con un paneo lateral de 40 px que simula el paisaje que pasa.

### F11: pide un Uber (fija)
- Imagen: `{ANCLA} Set A, overcast: María on the sidewalk holding a generic phone up, screen facing camera, flat plain light-grey blank screen, slightly resigned face. {STYLE}`
- Edición: push-in hacia el celular; sobre la pantalla se compone una app de viajes genérica sin marca ("¿A dónde vas?"). "Uber" queda solo en la voz (ver sección 10).

### C07: a fin de mes se nota — dos fijas
- Fija A: `{ANCLA} Set B kitchen table, overcast: María holding the small mustard knitted coin purse, about to open it. {STYLE}`
- Fija B (edición de A): `Same framing as the reference image: the purse is now open and a little grey clay moth flutters out of it; María makes a funny wince, about to laugh. {STYLE}`
- Edición: A hasta "nota" (40,46), corte seco a B con un "squash" de 2 cuadros en "bastante" (41,10) y la polilla recortada de B que sube 20 px a 12 fps.
- Plan B: B con el monedero dado vuelta y vacío. Nada de billetes ni cifras.

### F12: un martes a la noche (fija)
- Imagen: `{ANCLA-OBJ} Set A at cold blue night: María's house with the kitchen window softly lit warm, an amber street lamp, the car at the curb, little clay stars, a faceless moon. No people visible. {STYLE}`
- Edición: push-in de 1,00 a 1,15 hacia la ventana; ringtone suave en "llamó" (43,38).

### F13: se sentía mal (fija)
- Imagen: `{ANCLA} Set B kitchen at night, cold light with a small warm lamp: close-up of María with the phone at her ear, worried eyebrows, listening. {STYLE}`
- Edición: push-in rápido de 1,00 a 1,08. A la mamá no se la muestra mal: su malestar está solo en la voz.

### C08: agarró la cartera… y nada — fija, dos recortes
- Imagen: `{ANCLA} Set B kitchen at night, cool light: María standing by a chair, her brown handbag already on her shoulder, phone in her hand, staring at it with knitted eyebrows, frozen. {STYLE}`
- Edición: plano abierto con push-in hasta "y" (47,36); corte a un recorte cerrado de la cara, quieta y con las cejas fruncidas mirando el celular, hasta 48,28. Para eso la imagen tiene que tener la cara bien definida: si no, se pide una segunda fija cerrada (US$0,02).

### F14 y F15: "Buscando conductor", diez, quince (fijas)
- F14: `{ANCLA} Night sidewalk, close-up of María's hand with lilac cuff holding the phone, flat plain blank screen facing camera, street-lamp bokeh behind. {STYLE}` En edición: la app genérica con "Buscando conductor…" y puntitos animados.
- F15: `{ANCLA} Night, close-up of María's face in her lilac cardigan, softly lit by the phone, looking sideways down the empty street, biting her lip. {STYLE}` En edición: dos micro-zooms golpeados en "Diez" (49,46) y "Quince" (50,42) y overlay "10 min" / "15 min". La luz de abajo tiene que ser suave, no de terror.

### C09: a dos metros, por la ventana (la mirada clave; espejo nocturno de C02) — clip de 4 s, etapa 3
- Imagen (primer cuadro, sin último cuadro): `{ANCLA} Set B kitchen at night, the same kitchen window as in C02 (pass C02 and C08), cool blue light: María in three-quarter view beside the window with her handbag on her shoulder, looking down at the phone in her hand; through the glass, right outside and clearly readable, her pastel sky-blue car parked two steps away under an amber street lamp. Framed from the waist up in the upper two thirds. {STYLE}`
- Movimiento: `She slowly lifts her eyes from the phone and turns her head toward the window, looking at her parked car, then holds still. Very slow push-in toward the window. Static background, smooth gentle motion. No text, no logos.`
- Como no hay último cuadro, el auto tiene que estar ya en el primero, detrás del vidrio y bajo el farol. Es la misma ventana de C02, ahora de noche: el espectador reconoce la mirada. Plan B: la fija con push-in hacia el auto y un rack focus en edición (desenfoque de María, foco en el auto) en "dos metros" (53,06).

### C10: lloró un poco, de bronca — dos fijas
- Fija A: `{ANCLA} Set B kitchen at night, small warm lamp: María sitting at the table, one small clear glossy clay tear on her cheek, lips pressed, frustrated rather than devastated. {STYLE}`
- Fija B (edición de A): `Same framing as the reference image: María wiping the tear away with the back of her hand, cheeks slightly puffed in a small determined huff. {STYLE}`
- Edición: A con push-in muy lento hasta "De" (55,42) y 1 s sin música; B con corte seco y un "squash" de 2 cuadros en "bronca" (55,68).
- Una sola lágrima: no puede verse frágil ni dar lástima.

### F16: a la mañana siguiente → Volanta (fija 2K, dos recortes)
- Imagen (2K, US$0,02): `{ANCLA} Set B kitchen next morning, warm golden sunlight through the window for the first time, a calabash mate on the table, María scrolling a phone with a plain glowing blank screen, a small hopeful lift of the eyebrows, tucking the loose strand behind her ear (same loose hair as the reference, not tied). {STYLE}`
- Edición: plano abierto con push-in hasta 60,46; corte al primer plano de su cara y el celular, con resplandor violeta #6229B3 en la cara (primer violeta grande de la pieza) y, sobre la pantalla, una captura real de Volanta (logo, Instagram o landing) en "Volanta" (61,24).

### F17: desde el sillón (fija)
- Imagen: `{ANCLA} Set D living room, warm light: María curled on the sage sofa with the lilac cushion, slippers, a laptop on her knees with a plain blank screen, mate on the coffee table next to the tiny neighbourhood model with the toy car. {STYLE}`
- Edición: pull-out lento de 1,10 a 1,00.

### C11: los videos del curso (la mímica) — dos fijas en stop-motion
- Fija A: `{ANCLA} Same sofa framing as F17 (pass F17), warm light: María leaning toward the laptop, hands lifted as if holding an invisible steering wheel turned to the left, focused little smile. {STYLE}`
- Fija B (edición de A): `Same framing as the reference image: her hands now turned to the right on the invisible wheel, head tilted in a small nod, soft laugh. {STYLE}`
- Edición: A en 63,90, B en "repasó" (65,10), A en "aprendió" (66,46) y B en "faltaba" (67,16), con un push-in continuo debajo y temblor de 1 px: se lee como stop-motion de verdad.
- Es el gesto más tierno de la pieza. Se sacó la "lengua afuera": en una mujer de 45 años puede leerse como infantil o torpe. Si aparece un volante real, se regenera esa fija (US$0,02). En edición se puede componer en la pantalla un video real del curso (si la dueña lo pasa). Un clip de la versión 1 solo si no hay material real: mezcla los dos estilos y ensucia un poco el test.

### F18 a F20: arrancar, estacionar, tránsito (stop-motion de juguete)
- F18: `{ANCLA-OBJ} Top-down view of the tiny neighbourhood model on the coffee table (set D), warm light: the toy pastel sky-blue car at a corner, ready to go. No hands. {STYLE}`
- F19 (edición de F18): `Same top-down framing; the toy car now parked neatly between two other toy cars. {STYLE}`
- F20 (edición de F18): `Same top-down framing; the toy car moving along the avenue among several other small toy cars. {STYLE}`
- Edición: corte seco en "Arrancar", "estacionar" y "moverse", temblor de 2 px y un "pop" de madera en cada corte. Es una metáfora de la práctica desde el sillón, no una parte del curso.

### F21: el teórico (fija 2K, dos recortes)
- Imagen (2K, US$0,02): `{ANCLA} Set D coffee table, warm light: María leaning forward drawing simple wavy doodle lines (no letters) in a small violet notebook, the small flat clay road-sign tokens arranged in a row (red-rimmed circle, red-bordered triangle, blue square, no symbols), her eyes wide and one finger raised in an "aha!" gesture. {STYLE}`
- Edición: plano abierto con paneo lento hasta "bien" (74,40); después, recorte cerrado de la cara de "¡ahá!" hasta 76,76.

### C12: la mecánica (vuelve a tocar el auto) — fija, dos recortes
- Imagen: `{ANCLA} Set A, soft warm daylight: the pastel sky-blue car with its bonnet open (simple clay engine, no logos), María bent over it holding the oil dipstick, a checked rag in her other hand, squinting at the tip of the dipstick with a satisfied little smile. {STYLE}`
- Edición: plano abierto con push-in hasta "y" (78,82); corte a un recorte cerrado de su cara con la sonrisa satisfecha hasta 80,70. La imagen pide la sonrisa: `...squinting at the tip of the dipstick with a satisfied little smile`.

### F22 y C13: los audios de Miriam (espejo cálido de C04) — dos fijas
- F22: `{ANCLA} Exactly the C05 car-interior framing (pass C05 and C04), now warm morning sun, the car parked at her door: María at the wheel wearing small plain white wired earphones (no brand), eyes closed, calm soft smile, hands resting loosely on the wheel. {STYLE}`
- F22, edición: push-in lento de 1,00 a 1,06.
- C13 (edición de F22): `Same framing as the reference image: María with her eyes open now, calm, one hand calmly adjusting the rear-view mirror, the same white earphones, the car still parked. {STYLE}` Es el espejo tranquilo de C05 (la misma mano en el mismo espejo, sin miedo). Edición: push-in lento y un paneo leve de 20 px, 3,24 s.
- Las ondas de audio, si se usan, van en edición.

### C14: una vuelta a la manzana (y, acelerada, dos) — clip de 4 s, etapa 3
- Imagen: `{ANCLA-OBJ} Set E, top-down tilt-shift miniature of the city block in warm morning light, the tiny pastel sky-blue car at the corner of María's house. {STYLE}`
- Movimiento: `The tiny car slowly drives once around the block and stops back at the house. Static top-down camera. Static background, smooth gentle motion. No text, no logos.`
- Edición: 86,34–88,90 la vuelta entera a 1,56× (una maqueta acelerada se lee bien y así la vuelta se completa en la frase); 89,60–90,96 la misma vuelta a ≈2,9× con un "2" chico en edición. Plan B: tres fijas del auto en tres esquinas (stop-motion, US$0,06). Si Seedance hace que el auto atraviese casas, cambie de forma o no termine la vuelta, se va directo al plan B sin reintentar.

### F23: "Nada más" (fija)
- Imagen: `{ANCLA} Exactly the C05 car-interior framing (pass C05), warm light, parked at her door: María exhaling with puffed cheeks and a tired, proud little smile, hands relaxed on the wheel. No breath vapour. {STYLE}`
- Edición: "squash" de escala de 2 cuadros en "más" (89,08).

### F24: bocina en el semáforo (fija; espejo de F04)
- Imagen: `{ANCLA} Same rear-view mirror close-up as F04 (pass F04), now warm daylight with a soft green traffic-light glow on the dashboard (the light has just turned green): in the mirror, small and soft-focus, the same moustached man raising an open palm, hurried, not angry. {STYLE}`
- Edición: el mismo zoom golpeado sobre "bocina" (92,36) y la misma bocina blanda: el espectador reconoce el momento.

### C15: respiró y siguió (espejo de C04 y F05) — clip de 5 s, etapa 3
- Imagen: `{ANCLA} Exactly the C05 framing (pass C05 and C04), warm golden daylight with a soft green traffic-light glow on her face: María at the wheel, seatbelt on, no earphones, hands on the wheel a little tense, no sweat, slight tension in the eyebrows. {STYLE}`
- Movimiento: `She closes her eyes, takes one slow breath, then opens them with a small calm smile as the street starts sliding past. Slow push-in. Static background, smooth gentle motion. No text, no logos.`
- Es la toma que más vende: tiene que quedar clarísimo que se relaja. Si el fondo no se mueve, se agrega un paneo del exterior en edición. **El reflejo es verde desde el principio** (auditoría: antes era rojo y el auto arrancaba con reflejo rojo, que se lee como pasar un semáforo en rojo; además, la bocina tiene sentido porque ya dio verde). Nada de auriculares mientras maneja: los audios son "antes de salir". Es el único clip de 5 s, para tener aire entre "respiró" y "siguió". Plan B: un reintento (US$0,43, del margen); si tampoco sale, dos fijas (tensa / ojos cerrados y sonrisa) con corte en "respiró" y un paneo del exterior en edición (US$0,02).

### C17 (antes F25): lleva a su mamá al médico (espejo de F08) — clip de 4 s, etapa 3
- Imagen (primer cuadro): `{ANCLA} Exactly the F08 framing (pass F08), from the back seat between the front seats, golden sun: now María driving on the left, relaxed, hands on the wheel, and her mother in the passenger seat on the right, both with seatbelts on, both smiling; outside, the same clinic with the plain green cross. No touching. {STYLE}` (+ hoja de la mamá).
- Movimiento: `The mother turns toward María and laughs; María smiles while driving calmly, eyes on the road, as the street slides gently past the side windows. Static camera. Static background inside the car, smooth gentle motion. No text, no logos.`
- Edición: se usa 0,3–2,36; si el exterior no se mueve, se le suma el paneo lateral de 40 px de F08 a la ventana, para que el espejo se lea. Cuidado con la mamá: anteojos dorados finitos, perlitas, sana y contenta. Plan B: el primer cuadro como fija con ese paneo (US$0).

### F26: va al súper cuando quiere (fija)
- Imagen: `{ANCLA} The corner grocery shop with the plain striped awning (as in F09), golden sun: María loading a full cloth shopping bag into the open boot of her own pastel sky-blue car, relaxed, humming smile. {STYLE}`
- Edición: corte seco y push-in leve.

### (C06 al revés): las llaves ya no viven en el cajón
- Sin generar: últimos ≈2,5 s de C06 invertidos, de gris a dorado en color, y tintineo de llaves en "llaves" (101,40).
- Si el reverso se ve raro en algún cuadro, se usan 1,5 s y un congelado del cajón abierto.
- Ojo: el clip original termina con un tilt-down; al revés, sube. Si en los 2,5 s aparece la cara de María con los ojos cerrados y los hombros caídos, el cierre feliz muestra a la María triste: en ese caso va F28.

### F28: respaldo cálido del cajón (fija, se genera igual en la etapa 2)
- Imagen: `{ANCLA} Set B kitchen, golden morning sun: close shot of the same wooden drawer pulled open, María's hand with lilac cuff lifting the keys with the violet heart keyring out of it, her smiling face soft and out of focus above. {STYLE}`
- Edición: push-in de 1,00 a 1,08, tintineo de llaves en "llaves" (101,40). Cuesta US$0,02 y asegura el cierre aunque el reverso falle.

### C16: CTA (espejo de C01) — dos fijas
- Fija A: `{ANCLA} Set A in bright warm sun, no leaves on the clean car: María at the wheel of her parked car with the window down, the keys with the violet heart keyring hanging from the ignition, looking ahead through the windscreen with a calm smile; framed in the upper two thirds, lower third clean empty pavement. {STYLE}`
- Fija B (edición de A): `Same framing as the reference image: María now turned three-quarters toward camera, looking straight into the lens with a warm smile and a small encouraging nod. {STYLE}`
- Edición: A hasta "María" (104,72), corte a B con un pull-out lento hasta 107,72. El botón entra en "botón" (105,50) y el descuento en "descuento" (106,76), en edición, sobre el tercio inferior libre. La cara de B tiene que coincidir con la hoja: es la que más se mira.
- Opcional: si no se usó ningún reintento, B pasa a clip de 4 s sobre A (`She turns to camera with a warm smile and a small encouraging nod. Slow pull-out leaving empty space at the bottom.`), US$0,34 (sección 7).

### F27: cierre (fija)
- Imagen: `{ANCLA-OBJ} Set E neighbourhood diorama in three-quarter view under golden sun and a clean sky-blue sky, the tiny pastel sky-blue car driving along the street, empty space at the top for the logo. {STYLE}`
- Edición: pull-out lento de 1,10 a 1,00; logo de Volanta y "Manejar es cuestión de práctica 💜" arriba, botón abajo.

---

## 6. Orden de generación, con puntos de control

Las tres etapas y sus controles están en la tabla de arriba de la sección 4. Dentro de cada etapa:

1. **Etapa 1 (US$0,44)**: primero la hoja de María; si gusta, las hojas de la mamá, de objetos y de sets (todas pasan la de María como referencia); después el primer cuadro de C05 (hoja de María + objetos + sets) y, con el "sí" a ese cuadro, el clip C05 de 4 s. Con este clip se confirma también lo que falta saber de fast: cuántas referencias acepta junto con `first_frame` y si se cobra un fallo por moderación.
2. **Etapa 2 (US$0,94)**: se genera set por set, en el orden de la historia, pasando siempre la hoja de María, la hoja que corresponda y el cuadro anterior del mismo set. Primero los que heredan el encuadre de C05 (C04, F23, F22, C13, C15), después el resto. Las fijas "edición de" (F03, F09, F10, F19, F20, C13 y las segundas poses de C07, C10, C11 y C16) se piden sobre su imagen base. Con las 52 imágenes se arma el animatic sobre la voz y se le muestra a la dueña.
3. **Etapa 3 (US$2,48)**: los siete clips, de a uno, empezando por los de más riesgo (C06, C15, C09, C17, C14, C02, C03). Si un clip no sale, se pasa a su plan B en fija (sección 5) antes de pensar en un reintento; un reintento se avisa con su costo y se hacen dos como máximo.

---

## 7. Costo total

Precios medidos en APIMart el 28/11: imagen Nano Banana Pro 2K **US$0,02**; video `seedance-2.0-fast` 720p 9:16 con `first_frame` **US$0,0856 por segundo** (un clip de 4 s costó US$0,3424). Duración mínima por clip: 4 s.

| Rubro | Detalle | US$ |
|---|---|---|
| Hojas de referencia | 4 × 0,02 (María, mamá y secundarios, objetos, sets) | 0,08 |
| Primeros cuadros | 8 × 0,02 (C02, C03, C05, C06, C09, C14, C15, C17) | 0,16 |
| Fijas | 40 × 0,02 (incluye F28 y las segundas poses de C07, C10, C11 y C16) | 0,80 |
| Video | 7 clips × 4 s (C02, C03, C05, C06, C09, C14, C17) × 0,0856 = 2,40; C15 × 5 s = 0,43 | 2,82 |
| **Base** | etapa 1 0,44 + etapa 2 0,94 + etapa 3 2,48 | **3,86** |
| Margen | 2 reintentos de 4 s (0,68) + 10 imágenes rehechas (0,20) | 0,88 |
| **Total** | | **≈4,75** |

**US$4,75 con margen, US$0,25 debajo del tope de US$5,00.** El video es el 73% de la base (33 s, US$2,82) y las imágenes suman US$1,04. Peor caso con dos reintentos, uno de ellos C15 (5 s): US$4,84. Antes de la etapa 3 se mira el saldo de APIMart, que se comparte con otros proyectos.

Si hace falta recortar (por ejemplo, si C05 o C06 se comen los dos reintentos), se recorta en este orden, primero lo que menos se nota:
1. C14 (vuelta a la manzana) pasa a tres fijas del autito en tres esquinas, en stop-motion (US$0,06 en vez del clip): ahorra US$0,28.
2. C03 (sacudón) pasa a fija con sacudón de 6 px en edición; el primer cuadro ya está hecho: ahorra US$0,34.
3. C17 (final con la mamá) pasa a fija con el mismo paneo lateral de 40 px de F08: ahorra US$0,34.
4. C02 (la mirada por la ventana) pasa a fija con push-in hacia los ojos: ahorra US$0,34.

C05, C06, C09 y C15 no se recortan: son la historia.

**Opcional, solo si no se usó ningún reintento** (US$0,34 cada uno, uno solo): un clip de 4 s más, con 37 s de video y US$4,21 sin reintentos. Prioridad 1, **C01 (gancho)**: los primeros 7,46 s no tienen ningún clip y en Meta el gancho se juega en los primeros 3 s; el primer cuadro es un recorte 9:16 de María sacado de la panorámica de C01 (sin imagen nueva), con movimiento `She blinks, gives a small shy wave and a smile to camera. Static camera.`, y se usa 0,0–1,12 antes del paneo. Prioridad 2, C16 (CTA) sobre su imagen A. Se le pregunta a la dueña después de ver el primer armado; si se usaron uno o dos reintentos, no se agrega ninguno (con el margen completo, 37 s dan US$5,09).

---

## 8. Edición

1. **Uniformar el clay**: todos los clips a 12 fps "en dos", con grano fino y una viñeta leve, para que se parezcan al stop-motion real y se igualen con las fijas.
2. **Montaje sobre la voz**: la voz es la pista maestra y cada toma se corta en la palabra de la tabla de la sección 4. Las fijas entran con corte seco y un zoom golpeado o un push-in. Si una acción no cae en su palabra, se corre el recorte o la velocidad (±25%).
3. **Color**: frío y gris hasta 56,96 (el reflejo del semáforo en F24 y C15 es verde, nunca rojo); en "a la mañana siguiente" el primer dorado; el violeta grande entra recién en "Volanta" (60,46–61,92) y en el cierre. C06 al revés se pasa de gris a dorado.
4. **Subtítulos palabra por palabra** (como los de Allen Carr): blanco con borde suave, resaltando en violeta la palabra que suena, en el tercio inferior (`margin_v` 440 sobre el espacio de 720×1280 del pipeline de `editwithclaude`). Los tiempos salen de `v1_words.json`, y el texto se corrige contra el guion **sin cambiar lo dicho**: "volante" → "Volanta" (61,24; antes hay que escuchar que la voz diga "Volanta", ver sección 10), "toca" → "tocá" y "entras" → "entrás" (solo si la voz acentúa así), "super" → "súper", "40" → "cuarenta" y "¿eh?" → "eh".
5. **Pantallas** (todo en edición, nunca horneado): app de viajes genérica con "¿A dónde vas?" (F11) y "Buscando conductor…" (F14), "10 min" y "15 min" (F15), la llamada entrante de "Mamá" si se quiere sobre F12, la captura real de Volanta (F16), el video real del curso o un clip de la versión 1 en la notebook (C11), el "2" de la segunda vuelta (C14), el botón y el descuento (C16) y el logo y el lema (F27).
6. **Música**: base acústica cálida y sin derechos (guitarra suave), con ducking de unos −20 dB bajo la voz. Se apaga 1 s en la lágrima (C10) y vuelve más luminosa desde 61,92.
7. **Efectos de sonido**:
   - Bocina: un "mep" corto y blando, nunca agresivo, en 13,84 y 92,36 (el mismo sonido las dos veces).
   - Latido: suave y bajo en C05, desde "corazón" (23,28) hasta "pecho" (24,36).
   - Llaves: tintineo en 28,40 (entran al cajón) y 101,40 (salen); golpe de cajón de madera en 30,20.
   - Notificación: ringtone suave en "llamó" (43,38), un "ping" de app en "Buscando" (48,28) y un "ding" cálido cuando aparece Volanta (61,08).
   - "Pop" de madera en F18, F19 y F20; un "whoosh" corto en las fijas con zoom golpeado.
8. **Control antes de entregar**: hoja de contacto (`scripts/contact_sheet.py --guides`) y checklist `reel-qa`: nada de logos, texto horneado, patentes legibles, manos deformes, humo del caño ni gestos agresivos, y el tercio inferior libre.

---

## 9. Qué cambia respecto de la versión 1 (animación con código)

| | Versión 1 (código, papel recortado) | Versión 2 (plastilina con IA) |
|---|---|---|
| Quién cuenta | La forma, el texto y los diagramas: índice del curso que se tilda, contadores, tarjetas | **La cara y las manos de María**: se congela, transpira, se lleva la mano al pecho, se seca la lágrima, imita el volante, respira en el semáforo |
| Textura | Plana, limpia, tipográfica | Táctil: huellas de dedos, punto del cárdigan, fieltro del llavero, gotitas transparentes, maqueta de cartón |
| El llavero | Gris que se enciende violeta al llegar a Volanta | Violeta de fieltro desde el principio: la esperanza guardada en el cajón |
| El curso | Tarjetas "Videos", "Teórico", "Mecánica", "Audios de Miriam" con índice | María usándolo: mímica en el sillón, autito de juguete, "¡ahá!" con las señales, la varilla del aceite, los auriculares con los ojos cerrados |
| Miradas | Casi no hay | A cámara al principio (C01) y en el CTA (C16); al auto por la ventana (C02) y "a dos metros" (C09) |
| Producción | Código, sin costo por toma | ≈US$4,75 en créditos con margen (33 s de video y el resto en fijas animadas), etapas con "sí" de la dueña |

Lo que comparten a propósito: la misma voz, los mismos tiempos y las mismas rimas (la bocina que vuelve, el cajón, la acompañante que pasa a manejar). Así el test en Meta mide solo el estilo.

---

## 10. Riesgos y decisiones abiertas

Revisado en la auditoría adversarial del 28/11 (costo, cobertura y sincronía, viabilidad y reglas de marca). Lo que se corrigió está en las secciones de arriba; acá queda lo que todavía hay que decidir o vigilar.

### Decisiones de la dueña (antes de gastar)
1. **El descuento de bienvenida de 40 minutos**: confirmado el 28/11 (40 minutos reales desde la primera visita a la landing). No se agrega precio ni porcentaje en pantalla.
2. **El producto**: confirmado el 28/11 que el curso existe ("Animate a manejar", nombre provisorio, que no se muestra en pantalla). Ninguna toma muestra precios, plazos ni resultados prometidos.
3. **"Volanta" o "volante"** en 61,24: la transcripción dice "volante". Hay que escucharlo; si la voz dice "volante", se regraba esa frase. Lo mismo con "tocá" y "entrás" (la transcripción dice "toca" y "entras"): el subtítulo no puede decir algo distinto de lo que suena.
4. **"Uber" en la voz**: decidido el 28/11 que queda en la voz; en pantalla va una app de viajes genérica, sin logo ni colores de Uber (F11, F14, F15).
5. **Colores y logo**: confirmados el 28/11: violeta #6229b3 (llavero, Volanta y cierre; reemplaza al #7E57C2 de trabajo en todos los prompts), rosa #d13a6c (solo en edición, si hace falta un acento), tinta #241833 y fondo #fdf5f9 para textos y botón; logo en `anuncios/maria/logo-volanta.png` (se compone en edición en F16 y F27, nunca se pasa al generador). Lila #B79BD6 y auto celeste #9CC3D9 son colores del set, no de marca.
6. **Material real para las pantallas**: capturas de la web o el Instagram de Volanta (F16) y, si hay, un video del curso (C11). Un clip de la versión 1 solo como último recurso, porque mezcla los estilos que se quieren comparar.

### Costo
7. **Total ≈US$4,75 con margen** (base US$3,86: 33 s de video, US$2,82, y 52 imágenes, US$1,04). Peor caso con dos reintentos, uno de ellos C15: ≈US$4,84. Con los cuatro recortes de la sección 7, la base baja a ≈US$2,56. Tope: US$5,00.
8. **Precios medidos y lo que falta confirmar**: el 28/11 se midió en APIMart US$0,02 por imagen 2K de Nano Banana Pro y US$0,0856/s de `seedance-2.0-fast` 720p 9:16 con `first_frame` (4 s = US$0,3424); la duración mínima es 4 s. `seedance-2.0` estándar es más caro y no se usa. Falta confirmar cuántas referencias acepta fast junto con `first_frame` (la documentación dice hasta 9, no 14 como Nano Banana) y si se cobran los fallos por moderación: se ve con el clip de la etapa 1. `last_frame` no se usa. **C15 es el único clip de 5 s**: confirmar en la etapa 1 que fast acepta duraciones de a 1 s; si solo acepta 4, 8 o más, C15 se pide de 4 s (US$0,34, ahorra US$0,09) y se estira un 4% en edición para cubrir sus 4,14 s.
9. **Sin probar**: `seedance-2.0-mini` podría servir para C14 (autito visto desde arriba), pero no se midió su precio ni su calidad con plastilina; no entra en la cuenta.

### Viabilidad (tomas que la IA suele arruinar)
10. **Interiores de auto** (C04, C05, F05, F22/C13, F23, C15, F08–F10, C17, C16): volante con manos encima en casi todos. Los pedales no aparecen nunca y así tiene que seguir. El volante liso, sin emblema, va en la hoja de objetos y se pasa siempre. Los clips con interior son solo C05, C15 y C17; si deforman el volante o las manos, primero se prueba usar menos segundos del clip y después la fija con push-in.
11. **Manos**: con movimiento quedan solo C05 (soltar el espejo y apoyar la mano en el pecho) y C06 (llaves y cajón). C07, C10, C11 y C12 pasaron a fijas, así que sus manos se revisan en el storyboard y se rehacen por US$0,02; lo mismo la macro F05.
12. **Autos en movimiento con ruedas**: se evitaron. C03 es un sacudón con el auto casi quieto y las ruedas tapadas por el cordón; C14 es cenital (no se ven ruedas) y se pasa a fijas si el auto atraviesa casas; F18–F20 y F27 son fijas. Ningún clip muestra el auto andando de costado.
13. **Varios personajes**: F10 tiene tres (hijo de espaldas, María y la mamá chiquita en la puerta) y C17 dos. F10 es fija y se rehace barata; C17 es clip y tiene plan B en fija. Si F10 no sale en dos intentos, se saca a la mamá de la puerta (la voz ya dice "a ver a su mamá") y se deja solo la casa con malvones.
14. **Consistencia de María**: la hoja es la base de todo; si en la etapa 1 C05 no se parece a la hoja, se para ahí. En la auditoría se sacó la campera de noche y el pelo atado de F16, que no estaban en la hoja. Se pasa siempre la hoja más el cuadro anterior del mismo set.
15. **Consistencia de la mamá**: aparece solo en F10 (chiquita) y C17. Va siempre con la hoja de familia; los anteojos dorados finitos y el collar de perlitas son lo que más se pierde: revisarlos en el storyboard.
16. **Sin último cuadro**: ningún clip lleva `last_frame`. C01 pasó a fija panorámica y C09 pasó a la ventana de la cocina con el auto ya visible en el primer cuadro; en C06 el final del clip (cajón cerrado) lo decide Seedance: si no cierra, se usa el plan C.
17. **El reverso de C06**: cosa barata que puede salir rara (tela, párpados o el tilt al revés que vuelve a mostrar a María triste). F28 queda generado como respaldo.
18. **Tomas con más riesgo de reintento**, de mayor a menor: C05 (se prueba en la etapa 1), C06, C15, C09, C17, C14. Alcanza para dos reintentos; si hacen falta más, se aplican los recortes de la sección 7.

18b. **Gancho quieto**: 0–7,46 s (C01, F01, F02, F03) son fijas animadas. Se sostiene con el paneo de C01, el parpadeo de 2 cuadros en 0,56, el temblor de 12 fps y cortes cada ≈1 s, pero es el tramo que más pesa en el anuncio: mirarlo primero en el animatic de la etapa 2 y, si se siente quieto, usar ahí el clip opcional de la sección 7.

### Reglas y marca
19. **Seguridad vial**: en un anuncio de escuela de manejo, María maneja siempre con cinturón, sin auriculares ni celular, y arranca en el semáforo con verde (el reflejo rojo se cambió a verde en F24 y C15). C03 no puede mostrar el auto yéndose para atrás. Revisarlo en cada cuadro del storyboard.
20. **Sin marcas**: autos sin emblema ni patente legible, celulares sin logo y pantallas lisas (la app genérica y la captura de Volanta van en edición). Revisar especialmente el capot abierto de C12 y los autitos de juguete de F19 y F20.
21. **Sin texto horneado**: el cuaderno de F21 pasó a garabatos sin letras; relojes y tableros sin números; señales sin símbolos. Todo texto va en edición.
22. **Tono de marca**: el miedo se muestra con ternura y humor (la polilla, la mímica, las mejillas infladas), nunca con angustia. La mamá nunca se ve enferma, nadie grita, el señor de la bocina no se enoja, el auto se apaga y se queda quieto y no hay choque ni peligro. María nunca queda como torpe ni ridícula: se sacó la lengua afuera de C11, y en C03 el sacudón tiene que ser chiquito. La luz de abajo en F15 tiene que ser suave, no de terror.
23. **Tercio inferior**: subtítulos en `margin_v` 440 y botón del CTA abajo. Si en una toma la acción cae abajo (manos en F05, cajón en C06 y F28), se reencuadra con un zoom leve en edición antes de regenerar.
