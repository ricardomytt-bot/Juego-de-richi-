# Línea de tiempo a partir de las voces: python tiempos.py carpeta_voces whisper -> tiempos.json
import sys,glob,os,json,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
V,W=sys.argv[1:3]; D=os.path.dirname(os.path.abspath(__file__)); FPS=15
G={l[0]:(l[1],l[3]) for l in json.load(open(D+'/guion.json'))['lineas']}
dur={}; env={}
for f in sorted(glob.glob(V+'/*.wav')):
    i=os.path.basename(f)[:2]; x,sr=sf.read(f); dur[i]=len(x)/sr; n=sr//60; e=np.array([np.sqrt(np.mean(x[a:a+n]**2)) for a in range(0,len(x),n)]); e=np.convolve(e,[.25,.5,.25],'same'); env[i]=[round(float(min(1,q/np.percentile(e,92))),2) for q in e]
m=WhisperModel(W,device='cpu',compute_type='int8'); w=[q for g in m.transcribe(V+'/02_narrador.wav',language='es',word_timestamps=True)[0] for q in g.words]; print([(q.word,round(q.start,2)) for q in w])
lim=lambda s:s.lower().strip(' .,¡!¿?'); c1=next(q.start for q in w if lim(q.word) in('él','el'))-.04; c2=next(q.start for q in w if lim(q.word)=='y')-.04
# toma: (línea, aire antes, aire después)
T=[('hospital','01',.75,.25),('cu_fresa','02a',0,0),('cu_platano','02b',0,0),('cu_bebe','02c',0,.35),('fresa_jura','03',.08,.2),('platano_corona','04',.05,.2),('abuela','05',.3,.2),('mama','06',.05,.35),('doctor_entra','07',.75,.2),('doctor_adn','08',.15,.35),('nooo','09',.05,.15),('lluvia','10',.8,.35),('puerta','11',.1,.25),('pulsera','12',.7,.3),('auto','13',.8,.35),('final','14',.25,.9)]
t=0; out=[]; L={}
for n,l,a,b in T:
    if l=='02a': L['02']=t+.12; d=.12+c1
    elif l=='02b': d=c2-c1
    elif l=='02c': d=dur['02']-c2+b
    else: L[l]=t+a; d=a+dur[l]+b
    d=round(d*FPS)/FPS; out.append(dict(n=n,l=l[:2],t0=round(t,4),d=round(d,4),nf=round(d*FPS))); t+=d
json.dump(dict(fps=FPS,dur=round(t,3),tomas=out,lineas={k:dict(t=round(v,3),d=round(dur[k],3),quien=G[k][0],texto=G[k][1]) for k,v in L.items()},env=env),open(D+'/tiempos.json','w'),ensure_ascii=False)
print(round(t,1),'s',sum(o['nf'] for o in out),'cuadros'); [print(o) for o in out]
