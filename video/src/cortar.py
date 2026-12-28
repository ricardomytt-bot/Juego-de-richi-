# Corta cada toma corrida en frases (transcripción con tiempos + silencio más cercano) y mide calidad.
# python cortar.py <whisper> <dir_tomas> <dir_frases>
import sys,json,re,os,glob,difflib,unicodedata,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
A=os.path.dirname(os.path.abspath(__file__)); R=json.load(open(A+'/reparto.json')); G={l['id']:l['text'] for l in json.load(open(A+'/guion.json'))}
nz=lambda s:re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ')).split()
m=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=2); os.makedirs(sys.argv[3],exist_ok=True)
for f in sorted(glob.glob(sys.argv[2]+'/*_*.wav')):
    q,s=os.path.basename(f)[:-4].split('_'); ids=R[q]['lineas']
    if os.path.exists(f'{sys.argv[3]}/{ids[-1]}_{s}.wav'): continue
    x,sr=sf.read(f); sg,_=m.transcribe(f,language='es',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
    W=[(w.word,w.start,w.end) for g in sg for w in g.words]; h=[(nz(w[0]) or [''])[0].replace('20','veinte') for w in W]
    T=[];o=[]
    for i,l in enumerate(ids):
        for w in nz(R[q].get('actuado',{}).get(l,G[l])): T.append(w);o.append(i)
    sm=difflib.SequenceMatcher(None,T,h,autojunk=False); mp={}
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): mp[a+k]=b+k
    hop=sr//100; e=np.array([np.sqrt(np.mean(x[i:i+hop*3]**2)) for i in range(0,len(x),hop)])
    cor=[0]
    for i in range(1,len(ids)):
        ant=[mp[k] for k in mp if o[k]==i-1]; sig=[mp[k] for k in mp if o[k]==i]
        a=W[max(ant)][1]+.12 if ant else cor[-1]/sr; b=W[min(sig)][1]+.12 if sig else a+1
        i0,i1=int(a*100),max(int(a*100)+5,int(b*100)); v=e[i0:i1]; v=np.convolve(v,np.ones(9)/9,'same'); cor.append((i0+int(np.argmin(v)))*hop)
    cor.append(len(x))
    print(f"{q}_{s} parecido={sm.ratio():.2f} dur={len(x)/sr:.1f} | {' '.join(w[0].strip() for w in W)} | {[round((b-a)/sr,1) for a,b in zip(cor,cor[1:])]}",flush=True)
    for l,a,b in zip(ids,cor,cor[1:]): sf.write(f'{sys.argv[3]}/{l}_{s}.wav',x[a:b],sr)
