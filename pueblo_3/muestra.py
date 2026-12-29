# Une las voces y deja 3 s tras cada láser (zumbido y monedas sintetizados; la canción NO va incluida)
import glob,os,json,numpy as np,soundfile as sf
D=os.path.dirname(os.path.abspath(__file__)); sr=48000; L={'03','05','08','11','13','16'}; r=np.random.default_rng(1); out=[]; T=[]; t=0
def laser(d=3.0,g=1.):
    x=np.arange(int(d*sr))/sr; f=95+500*np.exp(-x*9); y=np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/sr))*np.exp(-x*2.2)*.16*g
    for k in range(9):
        a=1.0+k*.13+r.random()*.06; u=np.clip(x-a,0,None); y+=np.where(x>a,np.sin(2*np.pi*r.uniform(2400,3900)*u)*np.exp(-u*22)*.05,0)
    return y
for f in sorted(glob.glob(D+'/audio/rapidas/*.wav')):
    n=os.path.basename(f)[:2]; x,_=sf.read(f); out.append(x); t+=len(x)/sr
    if n in L: T.append((n,round(t+.1,2))); s=np.r_[np.zeros(sr//10),laser(g=1.6 if n in('13','16') else 1)]
    else: s=np.zeros(int(.28*sr))
    out.append(s); t+=len(s)/sr
sf.write(D+'/audio/muestra.wav',np.concatenate(out),sr); json.dump(T,open(D+'/audio/laseres.json','w')); print('total',round(t,1),T)
