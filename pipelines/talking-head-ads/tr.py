import json,sys,subprocess,numpy as np,wave
from faster_whisper import WhisperModel
m=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
for a in sys.argv[1:]:
  d=f'dl/{a}'
  subprocess.run(['ffmpeg','-v','error','-y','-i',f'{d}/memo.mp4','-ac','1','-ar','16000',f'{d}/memo16.wav'],check=True)
  w=wave.open(f'{d}/memo16.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
  segs,_=m.transcribe(x,language='es',word_timestamps=True,vad_filter=False,condition_on_previous_text=False,
     initial_prompt='Soy Miriam, de Volanta. Manejá, tocá el botón de abajo. Teórico, mecánica básica, rotondas, Uber, Navidad.')
  out=[]
  for s in segs:
    for x_ in s.words: out.append(dict(w=x_.word.strip(),s=round(x_.start,2),e=round(x_.end,2),p=round(x_.probability,2)))
  json.dump(out,open(f'{d}/memo_words.json','w'),ensure_ascii=False)
  print(a,len(out),flush=True)
