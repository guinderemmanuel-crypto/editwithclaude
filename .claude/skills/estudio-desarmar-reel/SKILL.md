---
name: estudio-desarmar-reel
description: Desarma un reel (propio o ajeno, viral o no) y explica por qué funcionó o no funcionó en cinco partes - gancho, retención, estructura, llamado a la acción y formato - con un beat sheet segundo a segundo y una plantilla reutilizable de la estructura (nunca del texto). Usar cuando se pida "por qué funcionó este reel", "desarmá este video", "analizá este viral", "qué tiene este reel", "por qué este no anduvo", "beat sheet" o se pegue un link de reel.
---

# Estudio · Desarmar un reel

Implementa la etapa 2 (ficha del ganador) de `investigacion/fabrica-contenido-ia-2026-11-04.md` para reels. Para el corte plano por plano de la edición también sirve `video` (`references/edit-anatomy.md`); para anuncios de la Biblioteca de Meta, `clonar-anuncio`.

## Entradas

Lo que haya, en este orden de preferencia:

1. El archivo de video (se pueden sacar cuadros con `ffmpeg -i reel.mp4 -vf fps=1 cuadro-%02d.png` y mirarlos).
2. Transcripción o texto en pantalla que pegue el usuario.
3. La fila del reel en `contenido/virales/*.json` (vistas, mediana de la cuenta, outlier, duración, leyenda).
4. Solo el link: Claude no puede ver un reel de Instagram por el link. Pedir el video, capturas o la transcripción; con solo métricas, decir que el análisis queda incompleto.

Nunca describir partes del video que no se vieron.

## El desarme (cinco partes)

### 1. Gancho (0–3 s)
- Qué se dice, qué se ve y qué texto hay en pantalla en el primer segundo.
- Tipo: pregunta, dato, contraste, confesión, lista, error común, opinión incómoda, historia en el medio.
- Qué tensión abre (qué quiere saber quien mira).
- ¿Se entiende sin sonido?

### 2. Retención
- Cambios de plano o de estímulo por cada 3 s; dónde baja el ritmo.
- **Bucles abiertos**: qué promesa mantiene mirando ("el tercero es el que nadie hace").
- Dónde podría irse la gente y por qué no se va.
- Si hay métricas propias (retención, vistas de 3 s), usarlas; si no, decir que es inferido.

### 3. Estructura
**Beat sheet:** tabla segundo · qué se ve · qué se dice · texto en pantalla · función (gancho, tensión, giro, prueba, llamado). Después, la estructura en una línea, por ejemplo: "pregunta con número → 3 ítems de menos a más → giro → guardar".

### 4. Llamado a la acción
- Cuál es, en qué segundo aparece y qué tan natural sale del contenido.
- Qué acción busca de verdad (guardar, mandar, comentar, seguir, clic) y si la leyenda la refuerza.

### 5. Formato
- Cara o sin cara, voz en off, texto en pantalla, placas, tendencia de audio, duración, encuadre, subtítulos, portada.
- Qué parte del éxito es del formato y cuál del contenido.

### Veredicto
- **Por qué funcionó, en una frase.** Si no sale en una frase, decirlo.
- Qué parte es replicable y cuál depende de la cuenta (fama, tendencia del momento, polémica).
- Outlier: si viene del ranking, dar el número; un reel con menos de 3x se analiza como "no viral" y se dice.

## Plantilla reutilizable

Al final, la **estructura vacía** para usar en `estudio-guion`:

```
[Gancho tipo X: …] → [beat 2: …] → [beat 3: …] → [llamado: …]
Duración: … s · Planos: … · Texto en pantalla: …
```

Sin frases del original. Se toma la estructura, nunca el texto, la música, la cara ni la marca.

Si el reel muestra tabaco, promete resultados de salud o usa testimonios no verificables, anotarlo: esa parte no se replica en el perfil (reglas de la sección 5).

## Salida

`contenido/desarmes/AAAA-MM-DD-cuenta-tema.md` con las cinco partes, el veredicto y la plantilla. Si el reel es propio, sumar una línea a "Qué repetir" en el calendario de la semana (`estudio-calendario-metricas`).
