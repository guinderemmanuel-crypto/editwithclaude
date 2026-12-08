# VSL de Volanta: guía común para todos los agentes

Carpeta de trabajo: /tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl
- Crudo: raw/vsl.mp4 (1280x720, 30 fps, SDR bt709, h264 con rotación de metadata -180: ffmpeg la aplica sola; los cuadros sacados con ffmpeg ya salen derechos). NO modificar el crudo.
- Audio 16 kHz: raw/a16.wav. Palabras de Whisper con tiempos del crudo: words.json ({w,s,e,p}). Texto: transcript.txt.
- Cara (OpenCV Haar, 1 de cada 6 cuadros, coordenadas del crudo YA rotado): cara.json {caras:[[t,cx,cy,w],...]}. Mediana cx=650 cy=348 w=121. Hay falsos positivos (cy<200 o w>150): filtrarlos y suavizar.
- Motor de referencia de los anuncios verticales (reusar ideas y código, no la geometría): /home/user/volanta/anuncios/a-camara/{cortar.py,editar.py,grafica.py,musica.py,GUIA_PLAN.md}.
- SFX CC0: sfx/ (pop.ogg, tick.ogg, whoosh.ogg, fs527522.ogg pop suave, fs528561.ogg tick suave, fs393811.ogg whoosh corto, fs-571513-...-ding-d.ogg campanita).

## Salida
Video 16:9 1920x1080 30 fps para el reproductor de la landing (caja 16:9 con bordes redondeados; en celular se ve chico: todo texto tiene que ser legible a 360 px de ancho).
Export final: H.264 high, crf 18, yuv420p, bt709 rango tv, AAC 192k, +faststart. Loudness -16 LUFS, true peak < -1.5 dBTP.

## Encuadre
- Zoom base ~1.25x (recorte ~1024x576 del crudo, escalado a 1920x1080 con lanczos + unsharp suave), cara centrada en X y con los ojos en el tercio superior (centro de la cara a ~40% de la altura del cuadro).
- Seguimiento de cara MUY suavizado (sin temblores; ventana de 2 s o más), sin salirse del crudo.
- Acercamiento lento continuo (0,5–1 % por segundo dentro de cada tramo) y en cada corte alternar zoom 1.22 / 1.30 para disimular el salto.
- Color: el original, sin corrección. El borde derecho del crudo tiene un brillo blanco: que quede fuera del recorte.

## Cortes (decididos y aprobados)
- Fuera 0–9,5 s (arranca en "Si tenés ganas" 9.6).
- "Quedate un ratito" (Whisper dijo "quédate ratito" ~28.3).
- "…llega el momento de [CORTAR 84.10–86.28: 'nuestro primer viaje sola. De'] tu primer viaje sola. A tu ritmo…".
- "Además, con el curso te llevás [CORTAR la palabra 'tres' ~117.0–117.25] guías de regalo." Que suene natural; si no se puede, avisar.
- "…solo por 28.900. [CORTAR ~125.0–130.55: 'Y te llevás todo junto y'] Si te llevás todo junto, el curso con los tres agregados, pagás 46.900 en lugar de 113.900."
- Silencios: cortar respiraciones/pausas largas dejando ~0,12–0,18 s de aire (corte fino como en los anuncios; segmentación por energía con histéresis, no por los tiempos de Whisper solos).
- Correcciones de transcripción para subtítulos (no cambian lo dicho): "Mis audios" (Whisper: "quizá obvios"), voseo: querés, llevás, pagás, entrás, Bajá, empezá, quedate; "celu"; "Volanta"; precios como $64.200, $28.900, $46.900, $113.900; "40 minutos"; final "Lo que falta es que te animes. Y en eso te acompaño yo."

## Estilo: limpio y minimalista
- Paleta: blanco #FFFFFF, tinta #241833, gris #8A8494, acento violeta #6229B3 (único acento), rosa #D13A6C solo para tachados/precio viejo. Nada de degradés, brillos, partículas ni rebotes.
- Tipografía: Plus Jakarta Sans (la de la landing; bajarla de google/fonts en GitHub si no está) en 600/700/800; números grandes en 800 con tracking apretado.
- Tarjetas: blanco 94–96 % de opacidad, radio 22–28 px, sombra muy suave (negro 8–12 %, desenfoque grande), borde 1 px #E7E3EC. Mucho aire interno.
- Gráficos SIEMPRE en el tercio izquierdo (x ≈ 90–700 en 1920x1080), alineados a la izquierda, nunca sobre la cara. Uno por vez.
- Animación: entrada 0,25–0,4 s ease-out cúbico (opacidad 0→1, y +24→0 px, leve desenfoque 8→0), salida 0,15–0,2 s ease-in. Ítems de lista con 60–80 ms de escalonado. Cada cambio entra en su palabra (0,06 s antes). Mantener cada estado al menos 1,2 s.
- Subtítulos: una línea, centrada abajo (base ~y 990), 4–6 palabras por bloque, Plus Jakarta 700 ~54 px, blanco con sombra suave (no caja), palabra activa en violeta claro legible sobre el fondo (o subrayado violeta). Nunca tapan la boca. Cuando hay un gráfico, los subtítulos siguen (no se ocultan).
- Música: suave, sin derechos (generada como en musica.py, cálida ~100 BPM), -12 dB bajo la voz con ducking. SFX solo en gráficos 5, 7 y 8 (tick/pop suaves a -18 a -14 dB), campanita suave en el cierre.

## Gráficos (8, en la palabra exacta)
1. "el miedo, la comodidad, la duda si vas a poder": 3 renglones que aparecen de a uno (texto de lo que dice: "El miedo", "La comodidad", "La duda"). Sin título.
2. "Soy Miriam de Volanta": placa de nombre "Miriam" / "Instructora · Volanta, escuela de manejo de mujeres".
3. "no es 'no sé manejar', es 'no me animo'": "No sé manejar" aparece y se tacha (línea rosa que se dibuja), debajo "No me animo" en violeta.
4. "para ir al médico, para hacer las compras, para una urgencia": 3 renglones de a uno ("Ir al médico", "Hacer las compras", "Una urgencia"), con título chico gris "Dependen de alguien".
5. Recorrido del curso (desde "arrancamos con el auto quieto" hasta "primer viaje sola"): lista vertical con check que se tilda en cada frase: Auto quieto · Conocer cada cosa · Arrancar sin que se apague · Doblar con cuidado · Moverte en el tránsito · Estacionar · Si te bloqueás · Tu primer viaje sola. Título chico "Videos cortos · a tu ritmo". Si no entra, mostrar como máximo 4 ítems y deslizar.
6. "podés sumar tres cosas…": tarjetas Mis audios / Curso del teórico / Mecánica básica, cada una en su palabra; luego en "guías de regalo" un renglón "+ Guías de regalo".
7. Precios: "$64.200" (tachado rosa) → "$28.900" grande con "hasta Navidad"; luego "Todo junto" "$46.900" con "$113.900" tachado.
8. "dura 40 minutos" → reloj circular minimal "40 min" que se llena; en "Bajá" → flecha hacia abajo suave "Elegí y empezá hoy" hasta el final. Últimos ~1,5 s: dejar respirar (sin más elementos).
