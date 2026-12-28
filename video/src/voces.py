# Genera las líneas con Chatterbox multilingüe (es) usando voces sintéticas de referencia.
# python voces.py <pesos> <dir_audio> <parte> <partes>
import sys,json,os,torch,torchaudio as ta,time
from pathlib import Path
torch.set_num_threads(2)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
ck,au,k,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
o=torch.load; torch.load=lambda *a,**q:o(*a,**{**q,'map_location':'cpu'})
m=C.from_local(Path(ck),'cpu')
ref=dict(narrador='narr',mama='mama',todas='mama',richi='richi',vecino='vecino',abuela='abuela')
ex=dict(narrador=.65,mama=.95,todas=1.0,richi=.85,vecino=.6,abuela=.8)
T=[int(x) for x in os.environ.get('TOMAS','1,2').split(',')]; ids=os.environ.get('IDS')
L=[(l,s) for s in T for l in json.load(open(os.path.dirname(__file__)+'/guion.json')) if not ids or l['id'] in ids.split(',')]
for l,s in L[k::n]:
    f=f"{au}/{l['id']}_{s}.wav"
    if os.path.exists(f): continue
    t=time.time(); torch.manual_seed(s*10+len(l['text']))
    w=m.generate(l['text'],language_id='es',audio_prompt_path=f"{au}/ref_{ref[l['who']]}.wav",exaggeration=ex[l['who']],cfg_weight=.4,temperature=.75)
    ta.save(f,w,m.sr); print(f,round(w.shape[1]/m.sr,2),'s en',round(time.time()-t),flush=True)
