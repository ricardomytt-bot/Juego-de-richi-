# Línea de tiempo + mezcla del corto de las gallinas: python sonido.py audio/voces src/tomas.json
# Reutiliza las voces, efectos e instrumentos de video/src/sonido.py
import os
__file__=os.path.abspath(__file__); src=open(os.path.join(os.path.dirname(__file__),'../../video/src/sonido.py')).read()
Ia=src.index('# separación antes de cada línea'); Ib=src.index('t=0;E=[]'); Ic=src.index('# --- efectos ---'); Id=src.index('# --- música'); Ie=src.index('tema(0,E[1]-.02)'); If=src.index('for l in L: put(vo'); Ig=src.index('# reverberación corta'); Ih=src.index('e=np.convolve((np.abs(vo)>.02)')
exec(src[:Ia])
gap=dict(n1=('#',0,.2),v1=('#',.75,.3),n2=1.0,m1=('#',.7,.3),r1=1.15,n3=('#',1.35,.2),r2=('#',.3,.25),r3=.35,t1=1.5,n4=('#',1.7,.2),v2=.4,r4=.3,v3=.3,r5=.3,a1=1.5,a2=.45)
exec(src[Ib:Ic].replace("t+=1.25;E.append","t+=1.7;E.append"))
def voc(f0,f1,d,fm=(950,1900,3100)): # cacareo: tren de pulsos con formantes
    u=T(d);x=u/d;f=f0+(f1-f0)*np.sin(np.pi*x*.8)+rng.normal()*12;p=2*np.pi*np.cumsum(f*(1+.02*np.sin(2*np.pi*31*u)))/SR;s=sum(np.sin(k*p)/k**.6 for k in range(1,14))+.35*rng.normal(size=len(u))
    y=sum(sosfilt(butter(2,[q*.82,q*1.2],'band',fs=SR,output='sos'),s)*w for q,w in zip(fm,(1,.8,.4)));return y*np.minimum(1,u/.008)*np.minimum(1,(d-u)/.04)*.13
coc=lambda k=1:voc(330*k,410*k,.085)
def cacareo(t,k=1.,g=1.,n=3,w=fx): # bok bok bok BAGAAAWK
    for i in range(n): put(w,coc(k),t+i*.15,.75*g)
    put(w,voc(430*k,760*k,.42),t+n*.15+.02,1.15*g)
def poof(t,g=1): put(fx,whoosh(.3,300,6000),t-.12,1.3*g);put(fx,plop(),t,1.2*g);put(fx,bp(boom(),None,1500)[:SR]*np.linspace(1,0,SR),t,.4*g)
def claxon(t,f=392,d=.35,g=1): u=T(d);y=np.sign(np.sin(2*np.pi*f*u))+np.sign(np.sin(2*np.pi*f*1.26*u));put(fx,bp(y,300,3500)*np.minimum(1,np.minimum(u/.01,(d-u)/.03))*.07,t,g)
def grillo(t): u=T(.42);put(fx,np.sin(2*np.pi*4300*u)*(np.sin(2*np.pi*22*u)>0)*np.sin(np.pi*u/.42)*.07,t)
# 1 gancho
X1=st('n1')+K['n1']['d']*.62;poof(X1);poof(X1+.18,.6);poof(X1+.3,.6);cacareo(en('n1')+.05,1,1.1,2);[put(fx,golpe(120,.15),.1+i*.21,.35) for i in range(int((X1-.2)/.21))]
# 2 tránsito
X2=en('v1')+.05;claxon(E[1]+.02,392,.25);claxon(E[1]+.3,392,.5,.8);poof(X2);cacareo(X2+.25,.8,1.1,2)
for i in range(16): claxon(st('n2')+rng.random()*(E[2]-st('n2')-.4),[330,392,440,523,294][i%5],.12+.25*rng.random(),.4)
for i in range(22): put(fx,coc(.8+.5*rng.random()),st('n2')+rng.random()*(E[2]-st('n2')-.15),.4)
# 3 casa
X3=en('m1')+.04;poof(X3);cacareo(X3+.2,1.15,1.2,3);C=en('r1')+.62;cacareo(en('r1')+.02,1.2,1.,1);put(fx,whoosh(.3),C-.25,1.4);put(fx,paf(),C,1.4);put(fx,golpe(70),C,1);[put(fx,campana(1500+i*260,.3),C+.15+i*.12,.5) for i in range(4)]
# 4-5 función
for i in range(5): put(fx,coc(.8+.1*i),E[3]+.1+i*.37,.35)
for i in range(2): put(fx,golpe([150,190][i],.2),en('r3')+.06+i*.13,.9)
put(fx,platillo(),en('r3')+.36,1.3);[grillo(en('r3')+.62+i*.36) for i in range(2)];put(fx,plop(),en('r3')+1.12,1.1)
for i in range(9): poof(st('t1')+.55+i*.13,.45)
for i in range(26): put(fx,bp(no(.03),900,5000)*np.exp(-T(.03)*90),en('t1')-.5+rng.random()*2,.35)
# 6 final
put(fx,coc(.75),st('v2')-.22,1);put(fx,coc(.75),st('v3')-.2,1)
X6=en('r5')+.05;put(fx,sw(120,900,K['r5']['d'],2)*.1*np.linspace(.2,1,len(T(K['r5']['d']))),st('r5'));poof(X6,1.2);cacareo(X6+.3,1.35,1.3,3)
for i in range(3): put(fx,golpe(55,.5),st('a1')-.55+i*.27,.6)
put(fx,golpe(60,.8),st('a2')-.1,1);put(fx,clanc(),st('a2')-.1,.45);cacareo(en('a2')+.15,1.5,1.3,2)
q=st('a2')
while q<E[6]-.1: put(fx,sw(180,420,.08)*np.exp(-T(.08)*20)*.3,q,.6);q+=.09+rng.random()*.08
exec(src[Id:Ie])
tema(0,E[1]-.02);tema(E[1],X2,5,1.2);tema(X2+.2,E[2]-.02,5,1.2);tema(E[2],X3,3,1,True,False);tema(X3+.4,C,3,.6,True,False)
pad(E[3],E[4],(45,52,57,60),1.3);tema(E[4],en('r2')+.1,0,.45,False,False);tema(st('t1')+.4,E[5]-.02,3,1.2,True,False)
tema(E[5],st('r5')-.1,0,.6,True,False);pad(st('r5'),X6,(44,50,56),1.8);pad(X6+.4,st('a1')-.1,(45,57),1);tema(st('a1')-.05,st('a2')-.2,0,.5);pad(st('a2')-.1,E[6],(33,39,45,51),2.2)
exec(src[If:Ig]+src[Ih:])
json.dump(dict(json.load(open(A+'/tiempos.json')),X=dict(X1=X1,X2=X2,X3=X3,C=C,X6=X6,H=en('r3')+1.12)),open(A+'/tiempos.json','w'),ensure_ascii=False)
