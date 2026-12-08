# VSL de la landing: estado (pausado el 30/11/2026)

Pausado a pedido de Emmanuel para ahorrar créditos.

Hecho y aprobado:
- Corte y encuadre 16:9 1920x1080 (2:00): `cortar_vsl.py`, `corte.json` (tramos y palabras en tiempo de salida).
- Motor de gráficos y subtítulos minimalista: `grafica16.py` (muestras aprobadas en estilo).
- Guía común: `BRIEF.md`.

Falta:
- Terminar `plan.json` (8 gráficos anclados a palabras) y `editar_vsl.py` (composición + música + sonidos).
- Render v1, auditoría (tiempos, diseño, audio) y corrección.
- Subtítulo: "64.200 pesos" sin "$".

Los videos y renders (crudo, limpio.mp4, música) están en el scratchpad de la sesión y no se suben al repo. Si se pierden: el crudo está en Drive (EED6C3A3-6054-405F-B513-40A3E996EC81.MP4) y `cortar_vsl.py --render` rehace el corte.

## 01/12/2026: v1 armado
- `plan_vsl.py` genera y valida `plan.json` (8 gráficos anclados a palabras de `corte.json`, 0,06 s antes).
- `musica_vsl.py`: música original por síntesis (100 BPM, Re mayor, sin percusión fuerte), ~12 dB bajo la voz con ducking.
- `editar_vsl.py audio | video 4 | mux`: mezcla, render en 4 tramos (máx. 2 a la vez, retoma tramos hechos) y unión.
- `hoja_vsl.py`: hoja de contacto (cuadro cada 2 s).
- Render v1 en el scratchpad: out/vsl_v1.mp4 (120,37 s, -16,0 LUFS, TP -2,4 dBTP). Falta la revisión de Emmanuel.

## 01/12/2026: v2 (correcciones de la auditoría)
- `grafica16.py` rev. 3: piso de 52 px en textos secundarios (títulos en tinta al 70 %), la tarjeta crece primero y el
  renglón entra después y recortado al interior (g3, g6, g7, g8, listas); g5 con ventana de 4, alto fijo, rótulos de un
  renglón y máscara dura bajo el título; g6 con el mismo marcador que g5; g7 por pasos ($64.200 en su palabra, "Todo junto",
  $46.900 y $113.900 tachado cada uno en su palabra); g8: el reloj sale entero, flecha sola en "Bajá", "Elegí" y
  "y empezá hoy" en su palabra, sale después de "El auto ya está" (cierre solo con la cara).
- `plan_vsl.py`: g3 tachado en "es" (24,16), g5 primer paso en "auto" (45,18), g6 sale en 90,05, g7 entra en "$64.200"
  (90,56) con 6 pasos, g8 con 4 pasos y salida 115,48; pop suave en 100,88 para $46.900.
- `editar_vsl.py`: subtítulos sin cruzar comas, ducking -6 dB, setsar=1, tramos por versión, `web` (versión liviana).
- `cortar_vsl.py --audio`: rehace solo limpio.wav; fundido de entrada de 4 ms en el corte "te llevás | guías" (88,89 s).
- "el miedo de la ansiedad" (71,6 s) se deja: Whisper medium oye "de" (0,85); small oye "y" (0,54). Escuchar.
- Render v2 en el scratchpad: out/vsl_v2.mp4 (máster crf 18, 135 MB, -16,0 LUFS, TP -2,4, SAR 1:1, faststart) y
  out/vsl_v2_web.mp4 (crf 23, tope 4 Mbps, 41 MB). Hojas out/hoja_v2_1..4.jpg. Voz-música (3 s): mín. 11,1 LU, mediana 14,9.
- Sin tocar (falta escuchar): corte de 61,95 s ("momento | de tu"): el hueco real es ~15–20 ms, natural en habla
  continua; sumar aire obliga a rehacer limpio.mp4 y todos los tiempos.

## 01/12/2026: v3 (rediseño aprobado, PLAN-FINAL en `rediseno/`)
Scripts en `v3/` (los videos quedan en el scratchpad):
- `encuadre_v3.py`: base directo del crudo con los mismos tramos de corte.json (3611 cuadros, sincronía exacta).
  Lateral (cara en x 1268, 42 %) en 4,72–10,84 · 17,49–30,20 · 35,59–65,50 · 69,94–117,26, zoom 1,32/1,36 alternado por
  corte; centro en el resto; cierre +1,2 %/s. Push-in ×1,03 en 24,58 (1,4 s); punch-ins ×1,04 en 94,83 ($28.900) y
  100,87 ($46.900), ×1,03 en el corte 109,38 (40). Todos los reencuadres caen en cortes. Borde derecho del recorte
  máx. 1180,5 px del crudo (límite 1185: el brillo nunca entra). Zoom máx. real 1,414.
- Prueba en movimiento 92–106 s (`editar_v3.py tramo 92 106`, `prueba_escalado.py`): a ×1,414 el laplaciano de la cara da
  8,8 sin realce, 14,0 con el de la v2 (σ 1,2 · 0,35) y 15,4 con **LANCZOS4 + unsharp σ 1,0 · 0,60** (elegido; bordes
  >18 niveles 0,78 % -> 1,09 %, sin halo). Bajar a 1,30/1,34 solo sumaba un 3 %: se queda 1,32/1,36. En el video
  codificado: v3 a ×1,414 = 17,1 contra 15,9 de la v2 (a ~×1,35) en el mismo momento (101,5 s).
- `grafica_v3.py`: texto blanco sin cajas, máscara palabra por palabra, trazos. Pulidos: óvalo de $46.900 calculado
  sobre el dibujo real (≥24 px de aire con el "$", superelipse n 2,6, ry 156, rx 426, −3°, in-out cúbico 700 ms;
  precio a 176 px para que el óvalo termine en x 909); "No sé manejar" a 96 px y 92 % con tachado de 8 px arriba del
  ojo de las minúsculas; "No me animo." a 128 px y g4 a 92 px para no pasar de x 960; subtítulos 700/58 con subrayado
  violeta claro que se desliza (180 ms).
- `editar_v3.py`: render en 8 partes (máx. 2 a la vez, retoma), mezcla, mux, web, hojas. La mezcla de la v2 rehecha con
  la misma receta da idéntica bit a bit a mezcla.wav; la v3 cambia solo los SFX (`v3/sfx_v3.json`: tick de tachados,
  segmentos de g5 y anillo, pop de g6 y de los precios héroe, whoosh de la flecha, campanita en 111,55).
- Salida: out/vsl_v3.mp4 (H.264 High crf 18, yuv420p bt709 tv, AAC 192k, faststart, 120,37 s, −16,0 LUFS, TP −2,4,
  165 MB) y out/vsl_v3_web.mp4 (crf 23, tope 4 Mbps, 51 MB). Hojas out/hoja_v3_1..3.jpg.
- Pendiente de confirmar con la landing: que lo que dura 40 minutos es el descuento (rótulo de g8).

## v4 (01/12/2026)
Única corrección pedida: música más motivacional y un poco más alta. Música nueva `musica_motiv.py` (112 BPM, Re mayor, I-V-vi-IV, bombo suave y palmas, crece en el curso y en los precios). Mezcla: `MUSICA=out/musica_motiv.wav MUS_LU=6 MUS_DUCK=4 python3 v3/editar_v3.py audio`, luego `VER=v4 python3 v3/editar_v3.py mux` y `web` (video igual a la v3). La música queda unos 10 dB debajo de la voz cuando ella habla (antes ~15).
