# Saca frases sueltas de las muestras aprobadas: python cortar.py <whisper> <muestras> <salida>  -> <frase>_9.wav
import sys,re,json,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=4)
# muestra: [(frase, primera palabra de la siguiente frase)]
C=dict(narr_2=[('n1','y'),('n3',None)],mama_2=[('m1','yo'),('m2',None)],abuela_2=[('a1','como'),('a4',None)],richi_c=[('r1','que'),('r2','tengo'),('r3',None)],vecino_2=[('v1','al')])
lim=lambda s:re.sub('[^a-zñ]','',s.lower().translate(str.maketrans('áéíóú','aeiou')))
for f,ps in C.items():
    x,sr=sf.read(f'{sys.argv[2]}/{f}.wav'); W=[w for g in m.transcribe(f'{sys.argv[2]}/{f}.wav',language='es',word_timestamps=True)[0] for w in g.words]
    h=sr//200; e=np.convolve([np.sqrt(np.mean(x[i:i+h*2]**2)) for i in range(0,len(x),h)],np.ones(5)/5,'same'); a=0;k=0
    for l,s in ps:
        if s:
            k=next(i for i in range(k+1,len(W)) if lim(W[i].word)==s); c=W[k].start; i0,i1=int((c+0)*200),int((c+.4)*200); b=(i0+int(np.argmin(e[i0:i1])))*h
        else: b=len(x)
        fin=b
        if l=='v1': # la reja lo corta a media palabra: "ahorita lo ha-"
            w=[q for q in W if lim(q.word)=='hago'][0]; fin=int((w.start+(w.end-w.start)*.5)*sr)
        y=x[a:fin].copy(); n=int(.008*sr); y[-n:]*=np.linspace(1,0,n); sf.write(f'{sys.argv[3]}/{l}_9.wav',y,sr); print(l,round(len(y)/sr,2),'corte',round(20*np.log10(e[min(b//h,len(e)-1)]/e.max()+1e-6)),'dB',flush=True); a=b
