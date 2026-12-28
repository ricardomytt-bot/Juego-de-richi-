import sys,json,subprocess;sys.path.insert(0,'../aud');sys.argv=['x']
from music import *
import music
G='/home/user/Juego-de-richi-/turbo12/audio/';BPM=152;b=60/BPM;TAIL=3.5;PRE=3.0;DUR=1243/30;N=int((DUR+TAIL)*SR)
def load(n):
    o=subprocess.run(['ffmpeg','-v','error','-i',G+n+'.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;return np.frombuffer(o,np.float32).reshape(-1,2).T.astype(float)
# ---------- música: intro oscura → golpe en 20 → respiro en 52 → final en 60 → cierre en 92 ----------
S=Song(BPM,30);ch=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]];mel=music.SONGS['r0'][2];K,Sn,H,HO,C=kick(),snare(),hat(),hat(1),crash()
def boom(q,g=1):n=int(2.2*SR);t=np.arange(n)/SR;S.add('boom',q,(np.sin(2*np.pi*np.cumsum(34+70*np.exp(-t*9))/SR)*np.exp(-t*2.1)+.25*band(r.standard_normal(n),60,900)*np.exp(-t*7)),g);S.add('hat',q,C,.8*g)
def riser(q0,q1,g=.5):
    n=int((q1-q0)*b*SR);u=np.arange(n)/n;x=r.standard_normal(n);y=np.zeros(n);B=8
    for i in range(B):y+=band(x,300*2**(i*.6),500*2**(i*.6))*np.exp(-((u*B-i)/1.1)**2)
    S.add('fx',q0,y*u**1.6*g);S.add('fx',q0,saw(110,n)*0+np.sin(2*np.pi*np.cumsum(110*2**(u*2))/SR)*u**2.5*.18*g)
def rev(q):y=C[::-1];S.add('fx',q-len(y)/SR/b,y,.45)
S.add('pad',0,pad([38,50,57],20*b,500,2),1.3);S.add('str',8,strings([50,57],12*b,2.5),1)
for q in(0,4,8,12,16):boom(q,.75 if q else 1)
for q in np.arange(0,12,2):S.add('kick',q,K,.55);S.add('kick',q+.5,K,.35)
for i in range(6):S.add('piano',[0,2.5,4,6.5,8,10.5][i],piano([62,65,69,65,70,69][i],2.4*b),.9)
for i in range(24):S.add('bass',12+i*.25 if i<20 else 17+(i-20)*.25,bass(38,b*.2),.3+.03*i)
for i in range(16):S.add('tom',16+i*.25,tom(70+i*5),.15+.03*i,(-1)**i*.3)
riser(12,19.6,1);rev(20)
def full(q0,q1,top,off=0):
    for q in np.arange(q0,q1,4):
        bar=int((q-q0)//4);c=ch[bar%4];root=c[0]-24 if c[0]>47 else c[0]-12
        if bar%4==0:S.add('hat',q,C,.8)
        for k in(0,.75,2.5):S.add('kick',q+k,K)
        for k in(1,3):S.add('snare',q+k,Sn)
        if bar%4==3 or q+4>=q1:
            for k in(3.25,3.5,3.75):S.add('snare',q+k,Sn,.5+.2*(k-3))
        for k in np.arange(0,4,.5):
            S.add('hat',q+k,H,.9 if k%1==0 else .5,.25);S.add('bass',q+k,bass(root+(12 if k%2==1.5 else 0),b*.46),.95);acc=k in(0,1.5,3)
            if k%1:S.add('hat',q+k,HO,.38,.25)
            for sd in(-1,1):S.add('gtr',q+k,gtr(root+12,b*(.7 if acc else .48),not acc),.85,sd*.85)
        S.add('pad',q,pad([x+(12 if x<52 else 0) for x in c],b*4,2000),1);S.add('brass',q,brassv(c[0]+(12 if c[0]<50 else 0),b*1.4),.7);S.add('brass',q+1.5,brassv(c[2],b*2),.55)
        for i in range(8):
            j=(bar%4*8+i)%len(mel);m=mel[j]
            if m:
                L=1
                while j+L<len(mel) and not mel[j+L] and L<5:L+=1
                y=lead(m-(0 if top else 12),b*L*.5*.96,'gtr');S.add('lead',q+i*.5,y,.62);S.add('lead',q+i*.5+.75,y,.13,.7)
                if top:S.add('str',q+i*.5,strings([m,m-12],b*L*.5),.9)
boom(20);full(20,52,0)
# respiro bajo la lluvia
boom(52,.8);S.add('pad',52,pad([46,50,53,57],4*b,900,.4),1.4);S.add('pad',56,pad([45,49,52,57],4*b,1500,.3),1.4)
for i,m in enumerate([74,69,65,69,73,69,64,69]):S.add('piano',52+i,piano(m,1.6*b),1.1)
S.add('str',52,strings([62,65],4*b,.8),.8);S.add('str',56,strings([61,64,69],4*b,.6),1)
for i in range(16):S.add('snare',56+i*.25,Sn,.08+.035*i)
riser(54,59.8,1);rev(60)
boom(60);full(60,92,1)
# cierre
for q in(92,):boom(q,1.3)
S.add('pad',92,pad([38,50,57,62,65],10*b,1600,.02),1.6);S.add('str',92,strings([50,62,69,74],9*b,.03),1.3)
for sd in(-1,1):S.add('gtr',92,gtr(38,7*b,0),1,sd*.8)
for i,m in enumerate([74,77,81,86]):S.add('piano',94+i*.5,piano(m,5*b),1);S.add('brass',94+i*.5,brassv(m-12,b*(.45 if i<3 else 4)),.6)
boom(100,.8);boom(105,1.1);S.add('pad',105,pad([38,50,57,62],8*b,900,.02),1.2);S.add('piano',100,piano(50,4*b),1.2)
mix=dict(kick=(1.15,.03),snare=(.85,.25),hat=(.26,.12),bass=(.8,0),gtr=(.5,.12),pad=(.8,.45),lead=(.55,.45),str=(1,.5),tom=(.8,.4),piano=(1,.6),brass=(.8,.5),boom=(1.1,.25),fx=(.5,.4))
n=S.n;e=np.abs(S.t['kick'][0]);e=np.maximum.reduceat(e,np.arange(0,n,256));d=np.interp(np.arange(n),np.arange(len(e))*256,e/e.max());kk=np.exp(-np.arange(int(.16*SR))/(.05*SR));d=1-.4*np.clip(cconv(d,kk)/(kk.sum()*.35),0,1)
o=np.zeros((2,n));w=np.zeros((2,n))
for k,x in S.t.items():
    g,s=mix[k];x=x*g*(d if k in('pad','bass','str','gtr') else 1);o+=x;w+=x*s
R=[ir(2.2,101,6500,.018),ir(2.2,102,6500,.022)];w=np.stack([band(cconv(w[c],R[c]),180,None) for c in(0,1)]);M=(o+w*1.0)[:,:N];M=np.stack([rfft_eq(c,[20,34,60,200,450,2500,8000,14000,20000],[-40,-6,1.5,0,-1.5,0,1.5,1.5,-6]) for c in M])
i0,i1=int(24*b*SR),int(48*b*SR);M/=np.sqrt((M[:,i0:i1]**2).mean());M=np.tanh(M*.42)
# ---------- efectos del juego ----------
F=np.zeros((2,N));t=lambda q:q*b
def put(x,q,g=1,pan=0,dur=None,fi=.01,fo=.05,loop=False):
    x=np.atleast_2d(x);x=np.vstack([x,x]) if len(x)==1 else x
    if dur:
        L=int(dur*SR);x=np.tile(x,(1,L//x.shape[1]+1))[:,:L] if loop else x[:,:L]
    x=x.copy();L=x.shape[1];a=min(L,int(fi*SR));z=min(L,int(fo*SR));x[:,:a]*=np.linspace(0,1,a);x[:,L-z:]*=np.linspace(1,0,z)
    i=int(t(q)*SR);L=min(L,N-i);F[0,i:i+L]+=x[0,:L]*g*min(1,1-pan);F[1,i:i+L]+=x[1,:L]*g*min(1,1+pan)
EN={k:load(f'on{k}').mean(0) for k in(4500,6500,8800,11200)}
def motor(q0,q1,rp,g=.5,pan=0,fi=.05,fo=.08):  # mezcla de capas por revoluciones
    n=int((q1-q0)*b*SR);u=np.linspace(0,1,n);f=np.interp(u,*zip(*rp));y=np.zeros(n);ks=list(EN)
    for i,k in enumerate(ks):
        lo=ks[i-1] if i else 0;hi=ks[i+1] if i<3 else 99999;wt=np.clip(np.minimum((f-lo)/(k-lo) if i else 1,(hi-f)/(hi-k)),0,1);x=EN[k];ph=np.cumsum(f/k)%(len(x)-1);j=ph.astype(int);y+=x[j]*wt**.6
    y/=np.sqrt((y**2).mean())+1e-9;put(y*.36,q0,g,pan,fi=fi,fo=fo)
def marchas(k,lo=7600,hi=11600):  # k cambios de marcha
    p=[]
    for i in range(k):a,z=i/k,(i+1)/k;p+=[(a+.004,lo+i*250),(z-.012,hi)]
    return p
X={k:load(k) for k in('crowd','cheer','light','go','pass','rain','thunder','crash1','crash2','debris','gun2','jack','snap','skid','wind','turbo','shift','ooh','road','camera')}
for k in X:X[k]=X[k]/(np.abs(X[k]).max()+1e-9)
put(X['crowd'],0,.18,dur=t(8),fi=1.5,loop=True);motor(0,8,[(0,4300),(.3,4400),(.36,7800),(.44,4600),(.62,4500),(.69,9200),(.8,4700),(1,4500)],.35)
put(X['crowd'],8,.5,dur=t(4),loop=True);put(X['cheer'],8,.55,dur=t(5),fo=.6)
motor(12,20,[(0,4600),(.35,5200),(.6,8200),(.72,7600),(.86,9800),(1,11200)],.27)
for i in range(5):put(X['light'],14+i,.8)
put(X['go'],20,.6);
motor(20,28,[(0,8600),(.40,11200),(.55,10600),(.66,8200),(1,7600)],.38);q=28*0+20+8*.56;put(X['pass'],q-np.abs(X['pass']).max(0).argmax()/SR/b,1.0);put(X['pass'],q+.9-np.abs(X['pass']).max(0).argmax()/SR/b,.6,.3)
motor(28,32,marchas(2),.45);put(X['turbo'],28,.45,dur=t(4),loop=True)
motor(32,40,marchas(3,7400),.62);put(X['wind'],32,.25,dur=t(8),loop=True);[put(X['shift'],32+8*(i+1)/3,.5) for i in range(2)]
motor(40,48,[(0,8000),(.7,10400),(1,11400)],.3);put(X['wind'],40,.4,dur=t(8),loop=True);motor(48,52,marchas(2),.5)
put(X['rain'],52,.5,dur=t(8),fo=.3,loop=True);put(X['thunder'],52,.95);motor(52,60,[(0,7000),(1,9000)],.22)
motor(60,62,[(0,9000),(1,11300)],.5);put(X['skid'],61.2,.5,dur=t(1),loop=True);put(X['crash1'],62,1.2);put(X['crash2'],62.05,.8);put(X['debris'],62.3,.9);motor(62.2,68,[(0,5200),(.5,5000),(1,6800)],.25)
for i in range(4):put(X['gun2'],69.3+i*.33,.55,(-1)**i*.5);put(X['gun2'],72.2+i*.33,.55,(-1)**i*-.5)
put(X['jack'],69,.6);put(X['snap'],72,.5);put(X['jack'],74.2,.6);motor(68,76,[(0,5200),(.7,4600),(.8,6000),(1,10500)],.3)
q=78.3;put(X['pass'],q-np.abs(X['pass']).max(0).argmax()/SR/b,1.0);motor(76,80,[(0,10800),(.6,11200),(.75,8400),(1,8000)],.35);motor(80,84,marchas(2),.5)
put(X['crowd'],84,.55,dur=t(11),fo=2,loop=True);put(X['cheer'],84,.8);put(X['cheer'],88,.45,.3);[put(X['camera'],84+k,.4,p) for k,p in((.9,.4),(2.2,-.5),(3.1,.2),(4.7,-.2),(6,.5))]
motor(93,99,[(0,5000),(.2,8800),(.35,5200),(.6,10800),(.8,6000),(1,4600)],.22,fo=1)
F*=.62;e=np.abs(F).max(0);e=np.maximum.reduceat(e,np.arange(0,N,512));e=np.convolve(e,np.ones(9)/9,'same');duck=1-.32*np.clip(np.interp(np.arange(N),np.arange(len(e))*512,e)*1.6,0,1)
Y=M*.62*duck+F;Q=F;F=np.zeros((2,N));bm=S.t['boom'][:,:int(2.5*SR)]*.5;put(bm,.6/b,.8);put(X['pass'],.1/b,.35);motor(1.1/b,2.95/b,[(0,4400),(.35,9800),(.5,5600),(1,11300)],.45,fi=.15,fo=.2);P=F[:,:int(PRE*SR)];F=Q;z=int(2.6*SR);Y[:,-z:]*=np.linspace(1,0,z)**1.3
Y=np.concatenate([P,Y],1);pk=np.abs(Y).max();print('pico previo',pk.round(2));
def lvl(a,z,A):x=A[:,int(t(a)*SR):int(t(z)*SR)];return round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
for n in json.load(open('tl.json')):print(n['n'],'música',lvl(n['ba'],n['bz'],M*.62*duck),'efectos',lvl(n['ba'],n['bz'],F),'total',lvl(n['ba'],n['bz'],Y))
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=level_in=1:limit=0.84:attack=4:release=60:level=0,loudnorm=I=-14:TP=-1.2:LRA=9','-ar','48000','mix.wav'],input=Y.T.astype(np.float32).tobytes(),check=True)
