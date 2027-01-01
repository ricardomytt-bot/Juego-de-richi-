# Línea de tiempo + mezcla del corto de las gallinas: python sonido.py audio/voces src/tomas.json
# Reutiliza las voces, efectos e instrumentos de video/src/sonido.py
import os
__file__=os.path.abspath(__file__); src=open(os.path.join(os.path.dirname(__file__),'../../video/src/sonido.py')).read()
Ia=src.index('# separación antes de cada línea'); Ib=src.index('t=0;E=[]'); Ic=src.index('# --- efectos ---'); Id=src.index('# --- música'); Ie=src.index('tema(0,E[1]-.02)'); If=src.index('for l in L: put(vo'); Ig=src.index('# reverberación corta'); Ih=src.index('e=np.convolve((np.abs(vo)>.02)')
exec(src[:Ia].replace("get(l['who'],1.0)","get(l['who'],1.13)")) # voces 13 % más rápidas, mismo tono
gap=dict(n1=('#',0,.2),s1=('#',.55,.15),s2=.1,b1=('#',1.25,.2),r1=.15,b2=.95,n2=.75,n3=.3,n4=('#',1.0,.35),s3=.35,d1=.2,s4=1.5,n5=('#',.35,.2),m1=.12,j1=('#',.9,.25),m2=.35,a1=.95,r2=.95,j2=('#',.75,.15),r3=.3,r4=.25,j3=('#',.75,.2),r5=.3,j4=.25,r6=.9,n6=1.15,d2=1.35)
exec(src[Ib:Ic].replace("t+=1.25;E.append","t+=1.9;E.append"))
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
def cristal(t):
    for i in range(14): put(fx,campana(1800+rng.random()*3600,.25),t+rng.random()*.28,.5)
    put(fx,bp(no(.3),3000)*np.exp(-T(.3)*14)*.3,t)
def pic(t,g=1): put(fx,bp(no(.03),900,5000)*np.exp(-T(.03)*80),t,.7*g);put(fx,golpe(300,.07),t,.5*g)
def patada(t): put(fx,golpe(110,.2),t,1);put(fx,whoosh(.4),t+.03,1.2)
def gallo(t,g=1,k=1): # quiquiriquí
    for f0,f1,d,o in((520,700,.14,0),(560,760,.14,.17),(620,900,.2,.34),(760,980,.75,.56)): put(fx,voc(f0*k,f1*k,d),t+o,1.5*g)
def tension(a,z): d=z-a;u=T(d);put(fx,sw(110,900,d,2)*.1*np.linspace(.15,1,len(u)),a)
def aplauso(a,d,n=120,g=.3):
    for i in range(n): put(fx,bp(no(.03),900,5000)*np.exp(-T(.03)*90),a+rng.random()*d,g)
# 1 gancho
X0=st('n1')+K['n1']['d']*.62;poof(X0);poof(X0+.18,.6);poof(X0+.3,.6);cacareo(en('n1')-.15,1,.9,1);[put(fx,golpe(120,.15),.1+i*.21,.35) for i in range(int((X0-.2)/.21))]
# 2 panadería
X1=en('s2')+.05;poof(X1);cacareo(X1+.22,1.1,1.1,2);cacareo(X1+.5,.85,.8,2)
# 3 partido
K1=en('r1')+.02;patada(K1);cristal(K1+.55);X2=en('b2')+.05;poof(X2);cacareo(X2+.2,1.25,.9,2);K2=en('n3')+.1;patada(K2);cristal(K2+.6);cacareo(K2+.3,1.3,1,2)
# 4 Don Roco
gallo(E[3]-.05+.1,.8,.72);R1=en('d1')+.1
for i in range(15): pic(R1+i*.1,1)
cacareo(R1+.25,.7,1.1,2);[pic(st('s4')+i*.16,.1) for i in range(int((E[4]-st('s4'))/.16))]
# 5 tacos
for i in range(int((E[5]-E[4])/.11)): put(fx,bp(no(.1),4000)*np.hanning(SR//10)*.03,E[4]+i*.11)
put(fx,golpe(60,.5),st('m1')-.06,1);put(fx,frenazo(.35),st('m1')-.3,.5)
# 6 concurso
[put(fx,campana(f,.4),E[5]+i*.09,.8) for i,f in enumerate((523,659,784,1046))];aplauso(en('j1')-.1,.6)
X4=en('m2')+.3;X5=en('a1')+.3;tension(en('m2')-.3,X4);tension(en('a1')-.2,X5);poof(X4);cacareo(X4+.15,1.15,.9,1);poof(X5);cacareo(X5+.15,.85,.9,1)
[put(fx,campana(2600,.08),st('r2')-.45+i*.11,.5) for i in range(9)]
# 7 gana
[put(fx,campana(f,.6),E[6]+i*.08,1) for i,f in enumerate((523,659,784,1046,1318))];put(fx,platillo(.9),E[6]+.1,1.6);aplauso(E[6]+.1,2.6,200)
put(fx,campana(1568,.5),en('r4')+.05,.8)
# 8 broma
u=T(.9);put(fx,np.sign(np.sin(2*np.pi*np.cumsum(330*(1-.25*u/.9))/SR))*.05*(1-u/.9),E[7]-.25,1)
for i in range(3): put(fx,bp(no(.04),900,5000)*np.exp(-T(.04)*70),en('j4')+.12+i*.22,1.1)
X6=en('r6')+.05;tension(st('r6'),X6);poof(X6,1.3);cacareo(X6+.2,1.35,1.3,3)
P0=st('n6')-.15;[pic(P0+i*.105,1) for i in range(int((st('d2')-.75-P0)/.105))];cacareo(en('n6')+.05,1.4,.9,2);[put(fx,golpe(55,.5),st('d2')-.7+i*.24,.7) for i in range(3)]
gallo(en('d2')+.15,1.1,.9)
exec(src[Id:Ie])
tema(0,E[2]-.02);tema(E[2],X2,5,1.2);tema(X2+.3,E[3]-.02,5,1,True,False)
pad(E[3],st('s3')-.1,(45,52,57),1.3);tema(E[3]+.6,st('d1')-.05,0,.45,False);tema(R1,E[4]-.02,0,1.2)
tema(E[4],st('m1')-.1,3,.7,True,False);tema(E[5],en('j1')+.1,5,1.2,True,False);pad(en('j1')+.2,E[6]-.05,(44,50,56),1.3);tema(E[6],E[7]-.3,3,1.2,True,False)
pad(E[7],st('r6'),(45,51,57),1.2);pad(st('r6'),X6,(44,50,56),1.9);tema(X6+.5,st('d2')-.75,0,1.3);pad(st('d2')-.7,E[8],(45,52,57,60),1.7);tema(en('d2')+.1,E[8],0,.7,True)
exec(src[If:Ig]+src[Ih:])
json.dump(dict(json.load(open(A+'/tiempos.json')),X=dict(X0=X0,X1=X1,K1=K1,X2=X2,K2=K2,R1=R1,X4=X4,X5=X5,X6=X6,P0=P0)),open(A+'/tiempos.json','w'),ensure_ascii=False)
