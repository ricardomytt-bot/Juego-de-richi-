# Voces con Qwen3-TTS VoiceDesign: cada personaje se describe con texto y dice todas sus líneas de corrido.
# python voces.py <modelo> <dir_salida> <tomas: 1,2,3> [personajes]
import sys,json,os,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
A=os.path.dirname(os.path.abspath(__file__)); torch.set_num_threads(int(os.environ.get('HILOS',4)))
R=json.load(open(A+'/reparto.json')); G={l['id']:l['text'] for l in json.load(open(A+'/guion.json'))}
quien=sys.argv[4].split(',') if len(sys.argv)>4 else list(R)
m=Qwen3TTSModel.from_pretrained(sys.argv[1],device_map='cpu',dtype=torch.float32)
os.makedirs(sys.argv[2],exist_ok=True)
for s in map(int,sys.argv[3].split(',')):
    for q in quien:
        f=f'{sys.argv[2]}/{q}_{s}.wav'
        if os.path.exists(f): continue
        t=time.time(); torch.manual_seed(1000*s+len(q))
        w,sr=m.generate_voice_design(text='\n'.join(R[q].get('actuado',{}).get(i,G[i]) for i in R[q]['lineas']),language='Spanish',instruct=R[q]['voz'],max_new_tokens=420)
        sf.write(f,w[0],sr); print(q,s,round(len(w[0])/sr,1),'s en',round(time.time()-t),flush=True)
