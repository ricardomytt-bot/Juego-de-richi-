# Acelera las voces: recorta pausas y sube el tempo sin cambiar el tono. python ritmo.py entrada salida
import sys,glob,os,subprocess,numpy as np,soundfile as sf
I,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True); T={} if len(sys.argv)>3 else {'09':1.0,'12':1.2,'13':1.2,'02':1.25,'14':1.28,'05':1.22,'07':1.25}; P={'07':.32,'02':.16}
for f in sorted(glob.glob(I+'/*_1.wav')):
    n=os.path.basename(f)[:-6]; x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); h=sr//100
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]); v=e>e.max()*.025
    k=np.where(v)[0]; a,b=max(0,k[0]-4),min(len(e),k[-1]+12); pm=int(P.get(n[:2],.15)*100); out=[]; i=a
    while i<b:
        if v[i]: out.append(x[i*h:(i+1)*h]); i+=1; continue
        j=i
        while j<b and not v[j]: j+=1
        s=x[i*h:j*h]
        if j-i>pm:
            m=pm*h//2; q=min(m,sr//200); A,B=s[:m].copy(),s[-m:].copy(); r=np.linspace(0,1,q); A[-q:]=A[-q:]*(1-r)+B[:q]*r; s=np.concatenate([A,B[q:]])
        out.append(s); i=j
    y=np.concatenate(out); y*=.13/np.sqrt(np.mean(y[np.abs(y)>.02]**2)); sf.write('/tmp/_r.wav',np.clip(y,-1.5,1.5),sr,subtype='FLOAT')
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_r.wav','-af',f'atempo={T.get(n[:2],1.17)},highpass=f=70,alimiter=limit=0.9:level=false','-ar','48000','-ac','1',f'{O}/{n}.wav'],check=True)
    print(n,round((b-a)/100,1),'->',round(sf.info(f'{O}/{n}.wav').duration,2))
os.remove('/tmp/_r.wav')
