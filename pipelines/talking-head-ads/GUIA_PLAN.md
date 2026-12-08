# Cómo escribir `dl/<ad>/plan.json` (motor v2: `grafica.py` + `editar.py`)

El video base es `dl/<ad>/limpio.mov` (corte limpio, 1080x1920). Las palabras con sus tiempos en el video están en
`dl/<ad>/corte.json` → `palabras` (lista `{w, s, e}`). Los subtítulos los pone el motor solo (no se planifican).

## Anclas de tiempo
- `"at"` y `"until"`: una frase tal como está en `palabras` (se busca con tildes y, si no aparece, sin tildes; sin puntuación).
  `"at"` usa el **inicio** de la primera palabra; `"until"` el **final** de la última palabra.
- `_occ` (ocurrencia, 1 por defecto), `_off` (segundos a sumar), `_edge` (`"s"` inicio / `"e"` final). Ej.: `"until": "auto", "until_occ": 2, "until_off": 0.3`.
- También se aceptan segundos (`"at": 12.4`) y `"until": "fin"`.
- El gráfico entra 0,06 s antes de su palabra. Si `until` termina antes que `at` + 0,3 s, el motor corta con error (revisar `_occ`).
- Sin `until`, dura `dur` (2,2 s por defecto).

## Zonas (lienzo 1080x1920)
- Arriba, y < 270 y abajo, y > 1500: los tapa la interfaz de Reels (salvo la flecha del CTA).
- Subtítulos: bloque que termina en y = 1240 (una línea ≈ 1150-1240, dos líneas ≈ 1060-1240).
- La cara de Miriam suele estar entre y ≈ 380 y ≈ 900 (en ad4, sentada en el auto, baja hasta ≈ 950). **Nada sobre la cara.**
- Zona media para gráficos: y ≈ 1000-1080 (pecho). Arriba de la cabeza: y ≈ 330-420 (solo título del hook y CTA).
- Verificá siempre con `python3 editar.py <ad> --prueba t1 t2 ...` → `qa/<ad>/p_<t>.jpg` (cuadros con todo aplicado).

## Tipos de gráfico (`"graficos": [...]`)
| tipo | campos | uso |
|---|---|---|
| `titulo` | `texto` (usar `\n` y `*palabra*` para resaltar), `y` (≈370), `size` 56-62 | Titular del hook, solo los primeros 2-3 s |
| `nombre` | `nombre` ("Miriam"), `sub` ("Escuela de manejo Volanta"), `y` | Cuando se presenta |
| `chip` | `texto`, `icono`, `tono` (`violeta`/`rosa`/`tinta`), `size` (52), `sub` | Una idea clave dicha en ese momento |
| `secuencia` | `items:[{texto, at, icono?, tono?}]`, `icono`, `tono` | Enumeración: cada ítem reemplaza al anterior en la misma ranura, justo en su palabra |
| `dato` | `texto` ("10"), `sub` ("clases"), `pasos:[["veinte","20"],["treinta","30",2]]` (frase, texto, ocurrencia opcional) | Números que dice; cambia en cada palabra |
| `modulos` | `items:[{clave, at}]`, claves `audios`, `videos`, `mecanica`, `teorico` | Fila de 4 casillas del curso; cada una se enciende cuando la nombra. Ocupa todo el ancho (≈ y 1040) |
| `globo` | `texto`, `tono` (`rosa`/`blanco`/`violeta`), `cola` (`izq`/`der`), `rot` | Preguntas o frases que alguien dice ("¡Así no!") |
| `logo` | `sub` | Marca al cierre |
| `cupon` | `texto1`, `texto2`, `x`, `y` | "Descuento / de bienvenida" (o "de Navidad") en el CTA |
| `reloj` | `x`, `y` | 40 min que se llena, en el CTA |
| `flecha` | `texto` ("Tocá el botón de abajo"), `y` (≈1380) | CTA: aparece en "Tocá" y queda hasta el final |

Íconos: `check`, `cruz`, `reloj`, `corazon`, `regalo`, `mail`, `audios`, `videos`, `mecanica`, `teorico`, `alerta`, `auto`, `celular`.
Opcionales en todos: `x`, `y`, `sfx` (`"none"` para silenciar el pop), `vol`.

## Stock (`"broll": [...]`)
`{"src": "IMG_4373", "src_in": 12.0, "at": "...", "until": "...", "zoom": 1.15 (opcional, recorta al centro para variar)}`
- Catálogo con un cuadro cada 2 s: `catalogo/IMG_437X.jpg` (el tiempo está escrito en cada cuadro). Duraciones: 4373 55 s, 4374 42 s, 4375 17,5 s, 4376 10,6 s, 4377 20,5 s.
- El stock tapa la imagen de Miriam (su voz sigue). Los gráficos y subtítulos van encima del stock.
- `src_in + duración` tiene que entrar en el clip, y el tramo elegido tiene que ser estable (sin barridos ni desenfoque).
- No repetir el mismo tramo de stock dos veces en el mismo anuncio.

## Otros campos (no tocar salvo motivo)
`version`, `musica`, `sub_y`, `subs_fix` (correcciones de subtítulo por índice de palabra), `zoom` (1.014).
