# Arma la línea de tiempo con las voces y sintetiza música y efectos (numpy, sin samples).
# python sonido.py <dir_voces> <tomas.json>  -> src/tiempos.json y audio/mezcla.wav
import sys,json,os,re,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
A=os.path.dirname(os.path.abspath(__file__)); SR=44100; rng=np.random.default_rng(7)
G=json.load(open(A+'/guion.json')); tk=json.load(open(sys.argv[2])) if len(sys.argv)>2 and os.path.exists(sys.argv[2]) else {}
def bp(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,min(hi,SR*.49),'low',fs=SR,output='sos'),x)
    return x
def voz(l,solo=0):
    f=f"{sys.argv[1]}/{l['id']}_{solo or tk.get(l['id'],1)}.wav"
    # cadena limpia: sin cambiar el tono; ecualización y compresión suaves
    v=dict(narrador=1.06,vecino=1.15,todas=.84).get(l['who'],1.0)
    o=subprocess.run(['ffmpeg','-v','error','-i',f,'-af',f'aresample={SR}:resampler=soxr,atempo={v},highpass=f=85,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.1:g=2.5,treble=g=2:f=8500,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=120:makeup=2','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(o,'f4').astype(float)
    e=np.convolve(np.abs(x),np.ones(882)/882,'same'); q=np.where(e>.035*e.max())[0]; x=x[max(0,q[0]-600):q[-1]+1800]
    e=np.convolve(np.abs(x),np.ones(1764)/1764,'same')>.03*np.abs(x).max()*.6; k=np.ones(len(x),bool); i=0 # recorta pausas internas > .22 s
    while i<len(x):
        if not e[i]:
            j=i
            while j<len(x) and not e[j]: j+=1
            if j-i>.34*SR: k[i+int(.17*SR):j-int(.17*SR)]=False
            i=j
        else: i+=1
    x=x[k].copy()
    x[-900:]*=np.linspace(1,0,900); 
    if l['who']=='todas' and not solo: # coro: varias tomas distintas, no una voz deformada
        cs=[voz(l,k) for k in tk["coro"] if os.path.exists(f"{sys.argv[1]}/{l['id']}_{k}.wav")]
        y=np.zeros(max(map(len,cs))+2600)
        for c,d,g in zip(cs,(0,350,800),(1,.0,.0)): y[d:d+len(c)]+=c*g
        x=y
    x=x/np.abs(x).max(); a=np.abs(x)>.05; return x/np.sqrt(np.mean(x[a]**2))*.17
# separación antes de cada línea; '#': nueva escena, valor=(cola de la escena anterior, entrada)
gap=dict(n1=('#',0,.25),m1=('#',.4,1.0),r1=.12,m2=.12,n2=('#',.95,.15),v1=.15,n3=('#',.8,.1),j1=('#',1.15,.35),r2=.4,t1=.4,r3=('#',.65,.5),a1=('#',.6,1.75),m3=.3,a2=.02,a3=('#',.85,.45),r4=.3,a4=.75)
t=0;E=[];L=[];V={}
for l in G:
    x=voz(l);V[l['id']]=x;g=gap[l['id']]
    if isinstance(g,tuple): t+=g[1];E.append(round(t,3));t+=g[2]
    else: t+=g
    d=len(x)/SR;h=SR//30;env=[float(np.sqrt(np.mean(x[i:i+h]**2))) for i in range(0,len(x),h)];m=max(env)
    w=l['text'].replace('"','').split();c=np.cumsum([0]+[len(re.sub(r'\W','',a))+1.6+(3 if re.search(r'[.!?…,]$',a) else 0) for a in w]);
    L.append(dict(id=l['id'],who=l['who'],s=round(t,3),d=round(d,3),env=[round(e/m,2) for e in env],palabras=[dict(p=a,t=round(t+d*c[i]/c[-1],3)) for i,a in enumerate(w)]))
    t+=d
t+=1.25;E.append(round(t,3));N=int(t*SR)
json.dump(dict(lineas=L,escenas=E),open(A+'/tiempos.json','w'),ensure_ascii=False)
K={l['id']:l for l in L};st=lambda i:K[i]['s'];en=lambda i:K[i]['s']+K[i]['d']
fx=np.zeros(N+SR*4);mu=np.zeros((N+SR*4,2));vo=np.zeros(N+SR*4)
def put(b,x,t,g=1.):
    i=int(max(0,t)*SR);n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*g
T=lambda d:np.arange(int(d*SR))/SR
no=lambda d:rng.normal(size=int(d*SR))
def sw(f0,f1,d,curve=1): u=T(d);f=f0+(f1-f0)*(u/d)**curve;return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d=.4,lo=400,hi=4500):
    x=no(d);u=T(d)/d;y=bp(x,lo,hi*.5)*(1-u)+bp(x,lo*3,hi)*u;return y*np.sin(np.pi*u)**2*.35
def golpe(f=95,d=.45): u=T(d);return np.tanh((sw(f*2.2,f*.5,d,.4)*np.exp(-u*9)+.35*bp(no(d),None,1800)*np.exp(-u*30))*1.8)*.6
def clanc():
    u=T(1.5);y=sum(a*np.sin(2*np.pi*f*u+i)*np.exp(-u*k) for i,(f,a,k) in enumerate([(311,.8,5),(523,.7,4),(847,.6,5),(1319,.5,6),(2093,.35,8),(3170,.25,11)]));y[:len(T(.05))]+=no(.05)*1.0;y=y*.3;g=golpe(80,.5);y[:len(g)]+=g;return y
def plop(): u=T(.2);return sw(250,900,.2,2)*np.exp(-u*14)*.6
def sirena(d,sp=2.4):
    u=T(d);f=850+330*np.sin(2*np.pi*sp*u-1.5);p=2*np.pi*np.cumsum(f)/SR;y=np.sin(p)+.35*np.sin(2*p)+.2*np.sin(3*p);return bp(y,300,4200)*.13*np.minimum(1,np.minimum(u/.08,(d-u)/.15))
def boom():
    u=T(2.6);y=bp(no(2.6),None,900)*np.exp(-u*2.2)*1.5+sw(110,26,2.6,.3)*np.exp(-u*2.4)*1.1+bp(no(2.6),1200,6000)*np.exp(-u*7)*.4;return np.tanh(y*1.4)*.75
def campana(f,d=.8): u=T(d);return (np.sin(2*np.pi*f*u)+.4*np.sin(4*np.pi*f*u))*np.exp(-u*6)*.2
def frenazo(d=.6): u=T(d);y=np.sign(sw(1150,820,d))*.3+np.sin(2*np.pi*np.cumsum(1700+200*np.sin(u*170))/SR);return bp(y*(.6+.4*rng.random(len(u))),900,5000)*np.sin(np.pi*u/d)**.6*.12
def paf(): x=no(.35);u=T(.35);return np.tanh(bp(x,700)*np.exp(-u*32)*2.4+sw(260,60,.35,.4)*np.exp(-u*11)*1.4)*.75
def platillo(d=.5): u=T(d);return bp(no(d),5000)*np.exp(-u*8)*.2
# --- efectos ---
put(fx,sirena(E[1]-.1),0,.8);put(fx,frenazo(.7),.45);put(fx,whoosh(.7),0,1.2);[put(fx,golpe(),x,.7) for x in(1.42,1.5,1.58,1.68)]
for i in(st('m1')-.04,): put(fx,golpe(80),i+.05,1);put(fx,whoosh(.3),i-.2);put(fx,campana(990),i,.9);put(fx,campana(1320),i+.09,.9)
for i in range(6): put(fx,golpe(190,.08),E[1]+.05+i*.155,.25)
P1=en('m2')+.06;put(fx,whoosh(.35),P1-.33);put(fx,plop(),P1,1.3);put(fx,golpe(120,.25),P1,.6)
C1=en('v1')-.06;put(fx,whoosh(.25),C1-.2);put(fx,clanc(),C1,1.1)
n=st('n2')+K['n2']['d']*.42;put(fx,golpe(70),n,.9)
H=en('n3')+.12;q=E[3]
while q<H-.02: put(fx,campana(1760,.09),q,1.1);q+=max(.07,.36*(H-q)/(H-E[3]))
j=sw(140,320,H-E[3],2)*.09+bp(no(H-E[3]),300,2600)*.06;put(fx,j*np.linspace(.4,1,len(j)),E[3])
put(fx,paf(),H,1.3);put(fx,golpe(70),H,1);put(fx,sw(1500,350,.85)*np.linspace(.2,0,len(T(.85))),H+.12,.8)
for i in range(3): put(fx,paf(),en('t1')+.05+i*.2,.6)
put(fx,golpe(60,.7),st('t1')-.16,.6)
for i in range(3): put(fx,campana(440+i*0,.5),E[5]+.03+i*.14,.5)
B=E[6]+.22;put(fx,bp(boom(),None,300),en('r3')+.12,.8);put(fx,boom(),B,1.25)
for i in range(16): put(fx,golpe(150+rng.random()*160,.12),B+.55+rng.random()*1.0,.22)
for i in range(3): put(fx,golpe(55,.5),st('a1')-1.0+i*.31,.75)
P2=en('a2')-.12;put(fx,whoosh(.32),P2-.3);put(fx,plop(),P2,1.3);put(fx,golpe(120,.25),P2,.6);put(fx,whoosh(.25,900,7000),st('a2')-.12,1)
q=E[7]+.1
while q<st('r4')-.15: put(fx,bp(no(.05),1500,5000)*np.exp(-T(.05)*60),q,.12);q+=.33
S0=en('r4')+.1;u=T(.5);put(fx,sw(700,90,.5,.6)*.22*(1-u/.5),S0)
C2=en('a4')+.12;[put(fx,golpe(48,.4),S0+.45+i*.5,.6) for i in range(int((C2-S0-.5)/.5))]
put(fx,whoosh(.25),C2-.2);put(fx,clanc(),C2,1.2);put(fx,sirena(N/SR-C2-.12),C2+.12,.8)
# --- música: cumbia caricaturesca, 112 bpm ---
b=60/112;mid=lambda m:440*2**((m-69)/12)
def mar(m,d=.4): u=T(d);f=mid(m);return (np.sin(2*np.pi*f*u)+.35*np.sin(2*np.pi*4*f*u)*np.exp(-u*30)+.15*np.sin(2*np.pi*2*f*u))*np.exp(-u*9)*.2
def bajo(m,d=.35): u=T(d);f=mid(m);return np.tanh((np.sin(2*np.pi*f*u)+.4*np.sin(4*np.pi*f*u))*1.5)*np.minimum(1,(d-u)/.05)*np.exp(-u*3)*.26
def acor(m,d=.18): u=T(d);f=mid(m);return bp(sum(np.sin(2*np.pi*f*k*u+k)/k for k in range(1,9)),200,4500)*np.minimum(1,(d-u)/.04)*np.minimum(1,u/.008)*.05
def guiro(d): u=T(d);return bp(no(d),2500,9000)*(.5+.5*np.sign(np.sin(2*np.pi*70*u)))*np.linspace(.4,1,len(u))*.05
kick=golpe(60,.25)*.75;sn=(bp(no(.16),900,7000)*np.exp(-T(.16)*26)*.2)
def tema(a,z,tr=0,dens=1,mel=True,min_=True):
    pr=[(45,(57,60,64)),(40,(56,59,64)),(45,(57,60,64)),(41,(57,60,65))] if min_ else [(48,(60,64,67)),(43,(59,62,67)),(41,(60,65,69)),(43,(59,62,65))]
    ml=[[76,0,75,76,0,72,69,0],[71,0,72,71,0,68,64,0],[69,71,72,76,0,81,76,0],[77,0,76,74,0,72,71,0]] if min_ else [[72,76,79,76,84,0,79,0],[74,0,79,77,74,71,0,0],[77,81,84,81,77,0,76,0],[74,0,71,74,79,0,0,0]]
    q=a;i=0
    while q<z-.03:
        bar,s8=(i//8)%4,i%8;r,c=pr[bar];sw_=mu
        def P(x,g=1,pan=0):
            y=np.stack([x*(1-pan)*g,x*(1+pan)*g],1);k=int(q*SR);n=min(len(y),int(z*SR)-k,len(mu)-k);n>0 and mu.__setitem__(slice(k,k+n),mu[k:k+n]+y[:n])
        if s8%4==0 and dens>.4:P(kick)
        if s8 in(0,3,4,6):P(bajo((r if s8 in(0,3) else r+7 if s8==4 else r+12)+tr-0))
        if s8%4==2:P(sn,dens);[P(acor(m+tr),1,.25) for m in c]
        if s8%2==1:[P(acor(m+tr),.8,-.25) for m in c]
        if dens>.6:P(guiro(b*.45 if s8%4==0 else b*.2),1,.35)
        if mel and ml[bar][s8]:P(mar(ml[bar][s8]+tr),1.05,-.15)
        q+=b/2;i+=1
def pad(a,z,ms,g=1):
    u=T(z-a);x=sum(np.sin(2*np.pi*mid(m)*u*(1+dt)+k) for k,m in enumerate(ms) for dt in(-.002,.002))*.028*g*np.minimum(1,np.minimum(u/.25,(z-a-u)/.3));k=int(a*SR);mu[k:k+len(x)]+=x[:,None]
def coro(a,z,ms,g=1):
    u=T(z-a);x=0
    for m in ms:
        f=mid(m)*(1+.006*np.sin(2*np.pi*5.2*u+m));p=2*np.pi*np.cumsum(f)/SR;x=x+sum(np.sin(k*p+m)*[0,1,.7,.5,.2,.12][k] for k in range(1,6))
    x=x*.03*g*np.minimum(1,np.minimum(u/.12,(z-a-u)/.3));k=int(a*SR);mu[k:k+len(x)]+=x[:,None]
tema(0,E[1]-.02);tema(E[1],P1,3,1,True,False);tema(E[2],C1,0,.5,True,True);tema(E[3],H,5,1.2)
pad(E[4],st('t1'),(45,52,57,60),1.3);tema(E[4],st('r2')-.2,0,.45,False);tema(st('t1')+.9,E[5]-.05,0,1,True)
pad(E[5],st('r3')+K['r3']['d']*.62,(45,51,57),1.4)
coro(B+.35,st('a1')+.1,(57,64,69,72,76),1.3);coro(st('a1'),st('m3')-.05,(45,52,57),1.1);pad(st('m3'),st('a2'),(44,50),.8);coro(st('a2'),P2,(53,60,65,69),1)
tema(E[7],S0,3,1,True,False);pad(S0+.5,C2,(39,45,51),1.6)
for l in L: put(vo,V[l['id']],l['s'])
# reverberación corta en juicio y celda
ir=no(.5)*np.exp(-T(.5)*9)*.018
for a,z in((E[4],E[5]),(E[5],E[6])): i,j=int(a*SR),int(z*SR);w=fftconvolve(vo[i:j],ir);vo[i:i+len(w)][:len(vo)-i]+=w[:len(vo)-i]
e=np.convolve((np.abs(vo)>.02).astype(float),np.ones(6000)/6000,'same');duck=1-.55*np.clip(e*1.6,0,1)
m=np.stack([vo*1.25+fx*.5*(1-.35*np.clip(e*1.6,0,1))]*2,1)+mu*(duck*.58)[:,None];m=m[:N]/max(1,np.abs(m[:N]).max()/.98);m[-400:]*=np.linspace(1,0,400)[:,None]
os.makedirs(A+'/../audio',exist_ok=True);sf.write(A+'/../audio/crudo.wav',m,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',A+'/../audio/crudo.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=44100',A+'/../audio/mezcla.wav'],check=True);os.remove(A+'/../audio/crudo.wav')
print('dur',round(N/SR,2),'escenas',E);[print(l['id'],l['s'],l['d']) for l in L]
