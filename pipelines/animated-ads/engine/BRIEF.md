# Brief para los agentes de escenas: anuncio animado "Verano" (Vale y Sofi, Volanta)

Video vertical 1080×1920, 30 fps, **51,52 s**: la pista final (voces + música, ya mezclada) y la placa final dentro de la escena `cta`. Plan aprobado: `../plan-animacion.md` (leelo entero: personajes §2, sistema visual §3, storyboard §4, reglas §5). Estilo: el de "María" y "Amigas" (papel recortado, ilustración plana cálida). Referencias de calidad, solo lectura: `../../amigas/anim/scenes/{puerta,bocinas,volanta}.js` y las TERMINADAS de acá.

**Decisiones de la clienta (mandan sobre el plan):**
1. Escenario: **patio de Sofi con pileta** (no terraza). Ya está en `patio()`.
2. En la placa final va el **reloj de 40 minutos** (arco hasta 40/60, quieto), además del cupón "Descuento de Navidad". Igual que en Amigas.
3. Audio: la **pista final con música**. `armar.sh` usa un archivo de silencio como música: no agregues otra.

**Solo editás los archivos de escena que te asignaron (`scenes/<id>.js`).** El motor (`motor.js`, `kit.js`, `lib.js`, `personajes.js`, `piezas.js`, `index.html`, `render.js`), `escenas.json` y `subtitulos.json` no se tocan; si te falta algo, avisá. Cada `scenes/<id>.js` tiene hoy un BORRADOR que funciona, con un comentario arriba que dice qué está hecho y qué falta: reemplazalo por la escena terminada.

Escenas TERMINADAS (vara de calidad, no se tocan): `gancho.js` (escena 1), `campo.js` (escena 5) y `ventanilla.js` (escena 18).

## Reglas que no se negocian

- **Texto en pantalla: solo lo que se dice.** Sin precios ni porcentajes ni promesas. Sin botones dibujados (Meta): en el CTA solo la flecha a mano "tocá abajo". Textos permitidos que ya se usan: "dos años", "marzo", "Costa" (cartel genérico), "Miriam", "online", "Volanta", "tocá abajo", "Descuento de Navidad", "40 min", el lema.
- **Marcas:** ninguna de autos, rutas ni balnearios reales. El único logo es el real de Volanta (`logoVolanta()`), y solo desde la palabra "Volanta".
- **Violeta (`P.violeta`, `P.violetaP`, `P.lavanda`, `P.lavandaC`) prohibido antes de "Volanta"** (escena 14, `k.volanta`, t global **29,20** = `escenas.json` → `violeta_desde`). **El motor lo controla:** si aparece uno de esos hex antes, `render.js` termina con error "violeta antes de Volanta". Desde ahí colorea el curso, el viaje a la costa y el CTA. Las luces de la guirnalda nunca son violetas.
- **Manejo responsable:** Vale siempre con **cinturón** y **una mano en el volante** (`autoVale()` ya lo dibuja así: la mano derecha nunca suelta el volante); la mano por la ventanilla es un gesto breve; el auto va tranquilo (paisaje a ~230 px/s), nada de velocidad.
- **Tono:** nadie queda ridícula ni torpe. El miedo de Sofi es tierno (rodillas de gelatina, garabatitos), nunca burla. Los autos que pasan de largo (escena 8) son `autoFila()` con vidrios polarizados: no se ve a nadie.
- **Determinista:** prohibido `Math.random`, `Date`, `performance.now`, timers. Todo sale de `t` y `k`. Para "azar" fijo: `rnd(i)`, `ruido(t, seed)`.
- **Zonas seguras (pantalla final, después de la cámara):** nada importante en y < 269 ni en y > 1536; nada importante en la franja **x > 960 entre y 900 y 1700** (íconos de Reels). La acción va en **y 290–1100**. Los subtítulos ocupan **y ≈ 1150–1250** y no se tapan. Debajo de 1260, solo "suelo" (piso del patio, vereda, ruta, arena).
- **Elementos SVG:** apuntá a **≤ 300 por cuadro**; `render.js` imprime la cuenta de cada cuadro suelto. Medido: patio con las dos sentadas ≈ 250; con las 3 burbujas ≈ 380 (es el máximo aceptado, solo en las escenas de burbujas); la ruta con el auto ≈ 130. En las transiciones se dibujan dos escenas: preferí cortes entre escenas pesadas y no sumes adornos. Nada de `feTurbulence`, `grain()` ni viñeta en las escenas: el motor ya pone grano, viñeta, tinte y saturación.
- Ids de `clipPath`/`gradient`/etc. **siempre con prefijo `<id>_`** (en las transiciones se dibujan dos escenas a la vez). `burbujasPlanes()` recibe `id`.
- Lo primero de cada escena ya está en el cuadro 0 (nada vacío) y nada importante queda quieto más de 0,4 s (respiración, parpadeo, jitter, pileta, guirnalda, sombrilla).

## Personajes (`personajes.js`)

Mismo sistema que Amigas: `(x,y)` = punto entre los pies, alto ≈ 560·s, brazos `armL`/`armR` = `[[hombro],[codo],[mano]]` relativos al personaje (sin escalar), `handRotL/R` en grados, `extra` = SVG encima (coordenadas del personaje), `detras` = SVG debajo.

| | **Vale** `vale()` / `valeV()` (ya maneja) | **Sofi** `sofi()` / `sofiV()` (no se anima) |
|---|---|---|
| Look | pelo rizado castaño cobrizo atado alto (rodete de rulos con gomita mostaza), **anteojos de sol en la cabeza**, pecas, aritos mostaza, remera a rayas marineras, short de jean, zapatillas blancas | pelo lacio negro con raya al medio, **rodete desarmado bajo, al costado de la nuca** y dos mechones largos hasta el hombro (silueta baja; la de Vale es alta y redonda), cejas en arco (nunca ceño fruncido salvo `tensa`), pestañas, vestido celeste con florcitas y lazo blanco en la cintura, sandalias |
| Gesto | relajada, cuenta con las manos, ríe fácil | entusiasta con los planes, abatida con el miedo, boquiabierta al final |
| Caras (`o.face`) | neutra · sonrisa · contenta · sorprendida · preocupada · ilusionada · ceja · tensa · respira | las mismas + **asustada** (pupila chica, boca ondulada, gota de sudor) y **abatida** (párpados caídos, mirada abajo) |
| Extras | `o.anteojos: false` (sin anteojos, p. ej. Vale del pasado) | `o.rodillas` 0..1: rodillas de gelatina (escena 12; solo de pie) |

- **Brazos:** se dibujan en dos partes: el brazo entero DETRÁS del torso (el torso tapa el hombro, que ya no queda como una perilla) y el antebrazo + la mano DELANTE (si la mano va al pecho, se ve el brazo doblado entero). El hombro lo fija el personaje (Vale ±60,-372 · Sofi ±56,-370): pasá el primer punto como siempre, se reemplaza.
- **Sentadas:** torso más corto, regazo corto, rodillas redondas delante y pantorrillas a la vista hasta el calzado.
- Comunes: `o.habla` (por defecto **`'auto'`** en las versiones V: la boca se mueve cuando suena SU voz en `subtitulos.json`; pasá `habla: 0` cuando no habla o en el recuerdo), `o.mira = [dx,dy]`, `o.blink`, `o.seed`, `o.jit:false`, `o.sentada` (rodillas al frente, el cuerpo baja 72 px).
- **Usá siempre las versiones vivas** (`valeV`, `sofiV`): respiran, parpadean, mechón, jitter.
- **En reposera:** `valeReposera(x, piso, s, o, t)` / `sofiReposera(…)` (reposera turquesa / coral, de frente; las manos descansan sobre los apoyabrazos por defecto). En el patio: `PATIO.vale`, `PATIO.sofi`, `PATIO.piso`, `PATIO.s`.
- **De la cintura para arriba (planos cortos):** `valeBusto(x, cintura, s, o, t)` / `sofiBusto(…)`.
- **Vale de perfil al volante:** `autoVale(x, y, s, {id, t, rueda, mano 0..1, vale:{face: sonrisa|contenta|canta|neutra, viento 0..1, habla, blink}})`: auto amarillo, mira a la IZQUIERDA (se ve el lado de la conductora), ventanilla baja; Vale va **recortada a la abertura de la ventanilla** (el techo le pasa por encima), **cinturón** anclado en el parante a la altura del hombro y cruzado sobre el pecho, mano derecha en el volante; `mano` saca la izquierda por la parte de atrás de la ventanilla (nunca cruza la cara ni el cinturón; entra y sale por debajo del marco). `id` = prefijo de sus clipPath (uno distinto por escena). `autoValePuntos(x,y,s)` → `{cabeza, nuca, ventanilla, techo, mano, radio, capo}` en el dibujo (para notas, ondas, iris, etc.). `valePerfil()` suelto.
- **Chiquitos:** `chico(x, y, s, {pelo, remera, piel, saluda, salpica, nena, rodete, t})` (los chicos de Sofi; con `rodete` y colores de Sofi sirve de mini Sofi) y `abuela(x, y, s, {saluda, t})` (pelo blanco con rodete, anteojitos, cárdigan salvia). Nunca ridículos.
- Helpers: `boca('vale'|'sofi')`, `mano()`, `brazo()`, `brazoCorto()`, `vasoEnMano(mano, rot, piel, pielS, t)` (limonada en la mano, para `extra`), `guirnalda()`, `nubeRecuerdo()`, `marcoRecuerdo()`, `autoFila()`, `logoVolanta()`, `destello()`.

## Piezas (`piezas.js`)

- `patio(t, o)`: cielo con nubes, copas de los vecinos, medianera con enredadera tupida y **guirnalda suave**, **arbolito chico en maceta** (izq.), **portón** (der.) por el que se ve el **auto de Sofi en la vereda**, piso de baldosas y **pileta EN PRIMER PLANO** (delante de las reposeras, con reflejos, salvavidas y escalerita: se lee "patio con pileta" al instante). `o: {sol:{x,y,r,p}, autoSofi:false (ahorra ~20 elementos si el portón queda fuera de cuadro), porton, brillo, sinPileta, pileta:{y0,y1,x0,x1,esc,salv}, guirnalda:false|'simple' (sin halos, −9 elementos), nubes:false, arbolito:false, cielo}`. **Planos con alguien de pie o de la cintura para arriba** (contraplano): `pileta: PATIO.piletaFondo` (la pileta queda detrás; si no, parece parada en el agua). Constantes `PATIO` (encuadre base `PATIO.cam`: caras en y ≈ 750 de pantalla, pileta en y ≈ 1310–1580). Encima: `sombrilla(PATIO.sombrilla, 380, PATIO.piso - 8, 1, t)`, `mesita()`, `limonada(x, y, s, t, {nivel})`; `patioPiso(t)` = primer plano sobre el borde de la pileta (toalla colgando, ojotas, pelota flotando).
- **Burbujas de sueño:** `burbujasPlanes(t, {id, playa, rio, campo (0..1 entrada), tiembla, plop:{playa,rio,campo}, contenido:{campo:{abuela}}})` dibuja las 3 en sus lugares fijos (`PLANES`, pensadas para `PLANES.cam`, "flotando sobre la pileta", con la cola hacia la cabeza de Sofi). `reflejosBurbujas()` las refleja en la pileta. Sueltas: `burbuja(x,y,r,p,inner,id,t,cola,{tiembla,plop})`, `plop()` ("¡plop!" coral, queda saturado en el tramo B), contenidos `suenoPlaya`, `suenoRio`, `suenoCampo(r,t,{abuela})`.
- `vereda(t, o)`: frente de la casa de Sofi (misma medianera, portón de rejas, guirnalda), vereda y calle; el auto de Sofi (`autoSofi()`, celeste, impecable, `brillo` = destellos) en `VEREDA.auto`. `o: {auto:false, brillo, porton, guirnalda:false, cielo}`.
- `rutaCostera(t, d, {cartel, solX, solY, solR, sol:false, medano})`: `medano` = y de un médano de primer plano con matas y baranda en paralaje (llena la arena de abajo); cielo, sol, **mar** con olitas, playa, matas, postes y ruta con línea central; `d` = px recorridos (el paisaje corre a la derecha porque el auto va a la izquierda). `cartel` = x del cartel genérico **"Costa"** (se mueve con `d`). `RUTA.autoY` = suelo del auto. `gaviota(x,y,s,t,ph)` (cuerpo blanco con contorno de tinta; van en el cielo, no sobre el mar), `notaMusical(x,y,s,rot,col,tipo 1|2,op)`.
- Otros: `sol(x,y,r,t,p)`, `sombrero()`, `calendario(x,y,s,p,{hojas,label,col})` (pasa hojas), `celular()`, `textoK()`, `escribe()` (Caveat), `globo()`, `tilde()`, `reloj()`, `anillo()`, `tarjeta()` de kit/lib.

## Paleta y luz por tramo

- Presente de verano: celeste cielo, amarillo sol, coral, turquesa, crema (`PA`, `PV`). Escenas de "no puedo": apagadas. Desde "Volanta": violeta en los detalles del curso, el viaje y el CTA.
- Tramos (`luz` en escenas.json, los aplica el motor con fundido de 0,8 s): **A** verano (1–6, 10–11, 17) · **B** "no puedo": saturación 0,5, tinte frío, **sin marco** (7–9, 12) · **C** presente cálido (13–15) · **D** viaje a la costa, luminoso (16, 18) · **E** placa del CTA, violeta claro (19).
- En B se desatura todo salvo el coral `#E36C5D` (el "¡plop!"). Lo que tenga que verse con color en B va en `hud`.
- **Marco de recuerdo:** ahora es opcional: la escena lo pide con `marco: true` (o 0..1). Se usa en `igual` (Vale del pasado).

## Subtítulos

Palabra por palabra (Nunito 900, 64 px, y ≈ 1150–1250). Resaltado por `quien` de `subtitulos.json`: **Vale turquesa** (`#7DD3C8`), **Sofi coral** (`#F4A091`); en la escena **cta pasa a violeta con letra blanca**. Lo hace el motor: no dibujes subtítulos. Una frase nunca cruza el corte de escena que viene después de su última palabra. Si en tu plano los subtítulos caen sobre un cuerpo (rayas, vestido estampado), devolvé `subPlaca: 0.6`.

## Contrato de escena

```js
S.<id> = (t, k) => ({
  svg,      // dibujo (coordenadas de diseño 1080×1920) bajo la cámara; o layers: [{svg, f}] con parallax
  bg,       // color de fondo (por defecto, el cielo del tramo)
  cam,      // {x, y, zoom, rot, shake}: (x,y) = punto del dibujo que queda en el centro (540,960)
  front,    // SVG encima, sin cámara, con la saturación del tramo (coordenadas de pantalla)
  hud,      // SVG encima, sin cámara y SIN desaturar
  ancla,    // {x, y, s} en PANTALLA: objeto de los match-cuts / iris / zoom (salida y entrada)
  luz,      // {sat, tinteOp, tinte, vig} para pisar el tramo
  marco,    // true | 0..1: marco de nube de recuerdo (opcional)
  sub,      // 'noche' | 'dia' | false (no usar salvo pedido)
  subPlaca, // 0..1: placa crema detrás de cada línea de subtítulo (cuando el texto cae sobre algo cargado, como las rayas de Vale)
})
```

- `t` = segundos locales; `k` = `{nombre: segundo local}` de las palabras clave (tabla). Anclá toda acción a `k`. Dibujo → pantalla: `[540 + (x - cam.x) * cam.zoom, 960 + (y - cam.y) * cam.zoom]`.
- Transiciones (`trans` de la escena ENTRANTE): corte · pan · papel · zoom (la saliente crece hacia su `ancla`) · iris (la entrante aparece por un corazón que crece desde el `ancla` de la saliente). Tu escena tiene que dibujarse bien en t = 0 y un poco después de su duración.

## Cómo probar

```bash
cd /home/user/volanta/anuncios/verano/anim
# cuadros sueltos (t GLOBAL) → t_012.50.jpg … (imprime los elementos SVG de cada uno)
OUT=/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/verano/qa_<id> node render.js 0 0 "12.5,13.9,14.1"
# un rango completo (cuadros numerados por índice global)
OUT=/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/verano/qa_<id> node render.js 10.12 12.37
# video completo (4 procesos + pista final) → scratchpad/verano/render/verano_v1.mp4
./armar.sh --render
```

`render.js` termina con código 1 y lista los errores si una escena tira una excepción (cuadro rosa) o si hay violeta antes de "Volanta". Mirá con Read: el cuadro 0, cada k, los bordes con la anterior y la siguiente, y t = duración + 0,3.

## Tabla de escenas (tiempos reales)

k = tiempos LOCALES. Trans = transición de ENTRADA.

| # | id | inicio | fin | luz | trans | k (locales) | voz | qué tiene que pasar |
|---|---|---|---|---|---|---|---|---|
| 1 | `gancho` | 0.00 | 2.74 | A | — | verano 2.06 | VALE: ¿Y? ¿Y? ¿Qué vas a hacer este verano? | **TERMINADA.** Patio a pleno sol, Vale le pasa la limonada a Sofi; en *verano* el sol enorme sale por detrás de la sombrilla y zoom a las dos. |
| 2 | `planes` | 2.74 | 5.16 | A | corte | mil 1.14, planes 1.68 | SOFI: Uf, tengo mil planes. | Sofi se abanica con el sombrero ("uf"). En *mil* se desenrolla un rollo larguísimo de lista (renglones a mano, sin texto) que cae y llega hasta la pileta (gag). Vale divertida. |
| 3 | `playa` | 5.16 | 7.30 | A | corte | semana 1.12, playa 1.68 | Quiero irme un fin de semana a la playa, | Se infla la burbuja 1 (playa: mar, sombrilla, Sofi chiquita en reposera). Plano cerca de la burbuja que se abre. Usá `burbujasPlanes` (posiciones fijas). |
| 4 | `rio` | 7.30 | 8.91 | A | corte | chicos 0.70, rio 1.14 | llevar a los chicos al río, | Burbuja 2: río con los chicos chapoteando. La cámara viaja de la 1 a la 2 y **termina en cam ≈ {x:700, y:600, zoom:1.2}** (campo arranca de ahí). |
| 5 | `campo` | 8.91 | 12.40 | A | corte | abuela 0.77, campo 1.17, dos 1.85, veo 2.95 | ir a ver a mi abuela al campo que hace dos años que no la veo. | **TERMINADA.** Burbuja 3 con la abuela saludando en la tranquera, calendario que pasa hojas en *dos*, las 3 burbujas flotando sobre la pileta. |
| 6 | `frena` | 12.40 | 13.73 | A | corte | frena 0.92 | VALE: ¿Y qué te frena? | Vale ladea la cabeza (ceja). Las burbujas tiemblan (`tiembla`). Sofi pasa a preocupada. |
| 7 | `pinchan` | 13.73 | 15.12 | B | corte | no 0.45, manejo 0.63 | SOFI: Que no manejo. | Las 3 burbujas se pinchan con "¡plop!" una por una (`plop`); gotitas que caen a la pileta. Sofi abatida. |
| 8 | `depende` | 15.12 | 17.24 | B | pan 0.4 | depende 0.46, alguien 1.18, lleve 1.66 | Todo depende de que alguien me lleve. | Sofi en la vereda (`vereda({auto:false})`) con un bolso de playa, mira el reloj. Un auto pasa de largo y otro también (`autoFila`, sin conductor visible). |
| 9 | `casa` | 17.24 | 19.86 | B | corte | nadie 0.62, quedo 1.84, casa 2.18 | Y cuando nadie puede, me quedo en casa. | Sofi en el sillón mirando por la ventana el día de sol, valija sin abrir, gota de sudor, ventilador girando. Tierno, no deprimente. |
| 10 | `auto` | 19.86 | 21.32 | A | corte | auto 0.62 | VALE: ¿Y el auto? | Corte rápido a Vale (busto) señalando el portón, ceja arriba. |
| 11 | `ahiesta` | 21.32 | 22.60 | A | pan 0.4 | esta 0.64 | SOFI: Ahí está. | Paneo a la vereda: el auto de Sofi impecable y quieto, al sol, con destellos (`brillo`). |
| 12 | `miedo` | 22.60 | 26.56 | B | zoom 0.45 | ganas 1.08, pero 1.78, miedo 2.52, explicar 3.38 | Me muero de ganas, pero me da un miedo que no te puedo explicar. | Sofi frente al auto. *ganas*: estira la mano a la manija con brillito en los ojos (`ilusionada`). *miedo*: rodillas de gelatina (`rodillas`), `asustada`, la sombra del auto se agranda. *explicar*: nubecitas de garabatos sobre la cabeza. |
| 13 | `igual` | 26.56 | 28.26 | C | corte | igual 1.04 | VALE: Yo estaba igual. | Mini viñeta (`marco: true`) de Vale en el pasado, sin anteojos, con el mismo temblor frente a un auto. |
| 14 | `volanta` | 28.26 | 30.32 | C | corte | curso 0.50, volanta 0.94, online 1.64 | Hice el curso de Volanta, online. | **Aparece el violeta** en *volanta* (t global 29,20). Vale muestra el celular; sale el logo real con brillo; píldora "online". Calidad de `amigas/scenes/volanta.js`. |
| 15 | `curso` | 30.32 | 35.10 | C | zoom 0.45 | cero 0.80, ritmo 1.54, miriam 2.28, acompana 2.80, audios 3.48, nervios 4.20 | Arrancás de cero a tu ritmo y Miriam te acompaña con unos audios para los nervios. | Zoom al celular: *cero* barra de progreso desde 0; *ritmo* perilla; *miriam* auriculares con onda de voz y "Miriam"; *nervios* la onda se calma y calma el temblor de unas rodillas. |
| 16 | `costa` | 35.10 | 38.26 | D | iris 0.6 | marzo 0.36, sola 1.32, costa 2.02 | En marzo me fui sola a la costa. | *marzo*: hoja de calendario (violeta) que se arranca. Después Vale al volante por la ruta costera, cartel genérico "Costa" en *costa*, mar al costado. |
| 17 | `vos` | 38.26 | 40.52 | A | corte | sola 0.20, vos 0.98 | SOFI: ¿Sola? ¿Vos? | Sofi boquiabierta, limonada a medio camino, anteojos de sol que se le bajan en *vos*; "?" coral que rebotan. |
| 18 | `ventanilla` | 40.52 | 44.42 | D | corte | sola 0.20, musica 1.44, fuerte 1.72, ventanilla 2.60, baja 3.04 | VALE: Sola, con la música fuerte y la ventanilla baja. | **TERMINADA.** Vale de perfil manejando; notas musicales en *música fuerte*; pelo al viento y mano breve por la ventanilla en *ventanilla baja*; gaviotas y sol. ancla = cabeza de Vale. |
| 19 | `cta` | 44.42 | 51.52 | E | iris 0.6 | verano 0.62, ganas 2.18, toca 2.98, boton 3.22, abajo 3.60, accede 4.20, descuento 4.82, navidad 5.32 | VALE (a cámara): Si este verano querés ir a donde tengas ganas, tocá el botón de abajo y accedé con el descuento de Navidad. | Vale de frente en el patio, al borde de la pileta. *ganas*: mapa con 3 pines (playa, río, campo) y la ruta violeta. *toca*: flecha a mano "tocá abajo" (sin botón). *descuento*: cupón con moño y luces + **reloj de 40 min**. Placa final (desde ≈ 5,8 s): logo real, "Manejar es cuestión de práctica 💜", cupón y reloj; el último cuadro queda quieto. Borrador avanzado (adaptado de Amigas). |
