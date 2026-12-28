# Voces con VoxCPM2: python voces.py <pesos> <salida>
# f=archivo, v=descripción o actuación, t=texto, s=semilla, n=pasos, ref=muestra que fija el timbre del personaje
import sys,os,json,torch,soundfile as sf
if not hasattr(torch.jit,"script"): torch.jit.script=lambda f=None,*a,**k:f # PyTorch reciente ya no lo trae
from voxcpm import VoxCPM
R=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'reparto.json'))); D=sys.argv[2]
m=VoxCPM.from_pretrained(sys.argv[1],load_denoiser=False,optimize=False)
for x in R['muestras']+R['frases']:
    f=f"{D}/{x['f']}.wav"
    if os.path.exists(f): continue
    torch.manual_seed(x['s']); k={'reference_wav_path':f"{D}/{x['ref']}.wav"} if 'ref' in x else {}
    sf.write(f,m.generate(text=f"({x['v']}){x['t']}",cfg_value=2.0,inference_timesteps=x['n'],**k),m.tts_model.sample_rate); print(x['f'],flush=True)
