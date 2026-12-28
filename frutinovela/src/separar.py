# Separa cada grabación por personaje en frases: alinea las palabras reconocidas con el guion y corta en el silencio más cercano.
import sys,json,re,os,difflib,unicodedata,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
G=json.load(open(sys.argv[1])); D=sys.argv[2]; m=WhisperModel(sys.argv[3],compute_type='int8')
N=lambda t:re.sub(r'[^a-z]','',unicodedata.normalize('NFD',t.lower()))
for q in G['voces']:
    f=f'{D}/grupo_{q}.wav'
    if not os.path.exists(f): continue
    L=[l for l in G['lineas'] if l[1]==q and not (l[0]=='15' and q=='lola')]; x,sr=sf.read(f); W=[w for s in m.transcribe(f,language='es',word_timestamps=True)[0] for w in s.words]
    g=[(N(w),k) for k,l in enumerate(L) for w in l[3].split() if N(w)]; M=difflib.SequenceMatcher(None,[a for a,_ in g],[N(w.word) for w in W],False).get_matching_blocks()
    T=[[] for _ in L]
    for b in M:
        for i in range(b.size): T[g[b.a+i][1]].append((W[b.b+i].start,W[b.b+i].end))
    h=sr//100; e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]); sil=e<e.max()*.03; C=[0]
    for k in range(len(L)-1):
        a,b=int((T[k][-1][0])*100),int(T[k+1][0][1]*100)+5; best=(0,(a+b)//2); i=a
        while i<b:
            j=i
            while j<min(b,len(sil)) and sil[j]: j+=1
            best=max(best,(j-i,(i+j)//2)); i=j+1
        C.append(best[1]*h); print(q,L[k][0],'silencio',best[0]/100,'s')
    C.append(len(x))
    for k,l in enumerate(L): sf.write(f'{D}/{l[0]}_{q}_1.wav',x[C[k]:C[k+1]],sr)
