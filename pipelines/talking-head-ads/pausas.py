import json,subprocess,numpy as np,sys
a=sys.argv[1]; f=sys.argv[2] if len(sys.argv)>2 else f'dl/{a}/limpio.mov'
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True)
x=np.frombuffer(r.stdout,np.int16).astype(np.float32)/32768; n=len(x)//160
E=20*np.log10(np.sqrt((x[:n*160].reshape(n,160)**2).mean(1))+1e-6)
v=np.median(E[E>np.percentile(E,40)]); hi=v-22
runs=[];run=0
for k,e in enumerate(E):
    if e<hi: run+=1
    else:
        if run>=15: runs.append((round((k-run)/100,2),run/100))
        run=0
print(a,'dur',round(n/100,1),'voz med',round(v,1),'pausas>=0.15s:',len(runs),'total',round(sum(r[1] for r in runs),2),'largas>0.3:',[r for r in runs if r[1]>0.3][:15])
