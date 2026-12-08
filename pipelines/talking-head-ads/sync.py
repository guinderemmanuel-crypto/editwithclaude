# offset: memo_t = video_t + off  (correlación de envolventes, luego fino en muestras); revisa deriva en ventanas
import sys,subprocess,numpy as np,json
def load(f,sr=8000):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True)
    return np.frombuffer(r.stdout,np.int16).astype(np.float32)/32768
def env(x,sr=8000,hop=80):
    n=len(x)//hop; e=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-9); e=np.log(e); return (e-e.mean())/e.std()
def xc(a,b):
    n=1<<int(np.ceil(np.log2(len(a)+len(b))))
    c=np.fft.irfft(np.fft.rfft(a,n)*np.conj(np.fft.rfft(b,n)),n)
    return c
def offset(memo,vid,hop=80,sr=8000):
    a,b=env(memo),env(vid); c=xc(a,b); n=len(c)
    k=int(np.argmax(c)); lag=k if k<n//2 else k-n
    return lag*hop/sr, c.max()/min(len(a),len(b))
a=sys.argv[1]; memo=sys.argv[2]; vids=sys.argv[3:]
M=load(memo); res=[]
for v in vids:
    V=load(v); off,score=offset(M,V)
    # deriva: correlación en ventanas de 20 s
    dr=[]
    for t0 in np.arange(5,len(V)/8000-25,30):
        seg=V[int(t0*8000):int((t0+20)*8000)]
        m0=int(max(0,(t0+off-3)*8000)); ms=M[m0:m0+int(26*8000)]
        if len(ms)<len(seg): continue
        c=np.correlate(ms,seg,'valid'); k=int(np.argmax(np.abs(c))); dr.append(round(m0/8000+k/8000-t0,4))
    res.append(dict(video=v,off=round(off,4),score=round(float(score),3),deriva=dr))
    print(a,v,res[-1],flush=True)
json.dump(res,open(f'dl/{a}/sync.json','w'),indent=1)
