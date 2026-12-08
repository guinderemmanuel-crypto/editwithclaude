#!/bin/bash
# Junta los cuadros con la voz y la música (ducking de la música bajo la voz) → verano_v1.mp4
# Uso: ./armar.sh            (usa los cuadros que ya están en render/frames)
#      ./armar.sh --render   (primero renderiza todo en 4 procesos en paralelo)
# Variables: R (carpeta de salida), MUS_VOL (volumen de la música, 1.0), VERSION (v1)
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
SP=/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/verano
R=${R:-$SP/render}
FR=$R/frames
VOZ=$SP/voz.wav
MUS=$SP/musica.wav
VERSION=${VERSION:-v1}
MUS_VOL=${MUS_VOL:-1.0}
DUR=$(python3 -c "import json;print(json.load(open('$AQUI/escenas.json'))['dur'])")
NF=$(python3 -c "import math;print(math.ceil($DUR*30-1e-6))")
mkdir -p "$FR"
if [ "$1" = "--render" ]; then
  N=4
  for i in $(seq 0 $((N-1))); do
    A=$(python3 -c "print(round($DUR*$i/$N*30)/30)"); B=$(python3 -c "print(round($DUR*($i+1)/$N*30)/30 if $i<$N-1 else $DUR)")
    OUT=$FR node "$AQUI/render.js" $A $B > "$R/render_$i.log" 2>&1 &
  done
  wait
  cat "$R"/render_*.log
fi
HAY=$(ls "$FR" | grep -c '^[0-9]\{5\}\.jpg$' || true)
if [ "$HAY" -lt "$NF" ]; then echo "Faltan cuadros: hay $HAY de $NF en $FR"; exit 1; fi
ffmpeg -v error -y -framerate 30 -i "$FR/%05d.jpg" -frames:v $NF -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -r 30 "$R/video_$VERSION.mp4"
# música: recortada/extendida a la duración, fundido de salida, comprimida por la voz (ducking)
ffmpeg -v error -y -i "$VOZ" -i "$MUS" -filter_complex "\
[0]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$DUR,atrim=0:$DUR[v];\
[1]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=$DUR,atrim=0:$DUR,afade=t=out:st=$(python3 -c "print($DUR-1.5)"):d=1.5,volume=$MUS_VOL[m];\
[v]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=300[md];\
[v1][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map "[a]" -ar 48000 "$R/mezcla_$VERSION.wav"
ffmpeg -v error -y -i "$R/video_$VERSION.mp4" -i "$R/mezcla_$VERSION.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$R/verano_$VERSION.mp4"
echo "listo: $R/verano_$VERSION.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$R/verano_$VERSION.mp4") s)"
