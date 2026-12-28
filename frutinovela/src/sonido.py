# Música, efectos y mezcla: python sonido.py voces salida.wav
import sys,os,json,glob,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; D=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(D+'/tiempos.json')); N=int((J['dur'])*SR); rng=np.random.default_rng(5)
mus=np.zeros(N+SR*4); fx=np.zeros(N+SR*4); voz=np.zeros(N+SR*4); X={o['n']:o['t0'] for o in J['tomas']}; L=J['lineas']
def pon(b,x,t,g=1): i=int(t*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def fil(x,a,b=None,t='low',o=2): return sosfilt(butter(o,[a,b] if b else a,'band' if b else t,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def cuerda(m,d,at=.12,br=2600,re=.4): # sección de cuerdas
    t=T(d+re); x=sum(((t*hz(m)*2**(c/1200)+p)%1*2-1) for c,p in [(-9,.1),(-3,.4),(4,.7),(10,.2)])/4; x+=.0; v=1+.004*np.sin(2*np.pi*5.4*t)
    return fil(x,br)*np.clip(t/at,0,1)*np.clip((d+re-t)/re,0,1)*(1+.06*np.sin(2*np.pi*5.4*t))*v
def piano(m,d=1.6,g=1):
    t=T(d); f=hz(m); return g*sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t*(1.6+.9*k))/k**1.3 for k in range(1,8))*np.clip(t/.004,0,1)
def acorde(ms,t,d,g,at=.12,br=2600): [pon(mus,cuerda(m,d,at,br),t,g/len(ms)**.5) for m in ms]
def golpe(t,ms=(38,50,53,57,62,65),g=.55): # ¡chan!
    [pon(mus,cuerda(m,.55,.008,4200,.9),t,g/len(ms)**.5) for m in ms]; [pon(mus,piano(m,2.2),t,g*.35) for m in(26,38,45)]; q=T(1.2); pon(mus,np.sin(2*np.pi*(48+40*np.exp(-q*22))*q)*np.exp(-q*4.5),t,g*.9)
def nudo(d): return rng.standard_normal(int(d*SR))
def trueno(t,g=.6): q=T(2.6); x=fil(nudo(2.6),180,o=3)*4*np.exp(-q*1.5)*np.clip(q/.02,0,1)*(1+.6*np.sin(q*17)*np.exp(-q)); x[:int(.12*SR)]+=fil(nudo(.12),900,5000)*np.linspace(1,0,int(.12*SR))**2; pon(fx,x,t,g)
def silbido(t,d,a,b,g=.2): q=T(d); x=nudo(d); f=np.linspace(0,1,len(q)); y=fil(x,a,b); pon(fx,y*np.sin(np.pi*f)**2,t,g)
def pop(t,g=.4): q=T(.16); pon(fx,np.sin(2*np.pi*(300+900*(q/.16)**.6)*q)*np.exp(-q*18)*np.clip(q/.003,0,1),t,g)
def campana(t,m,g=.12): q=T(1.6); pon(fx,sum(np.sin(2*np.pi*hz(m)*k*q)*np.exp(-q*(3+k)) for k in(1,2.76,5.4)),t,g)
def papel(t,g=.25): q=T(.28); pon(fx,fil(nudo(.28),2500,9000)*np.abs(np.sin(q*70))*np.exp(-q*7),t,g)
def paso(t,g=.3): q=T(.12); pon(fx,(np.sin(2*np.pi*(150-500*q)*q)+.3*fil(nudo(.12),2000))*np.exp(-q*38),t,g)
# 1 cuna de cajita musical -> golpe
for i,m in enumerate([76,79,84]): campana(.0+i*.12,m,.07)
pop(X['hospital']+.32,.45); golpe(X['hospital']+.5,g=.5)
# 2 presentación: suspenso + golpe en "piña"
acorde((50,57,62,65),X['cu_fresa'],1.6,.16); acorde((48,55,60,64),X['cu_platano'],1.33,.17); acorde((46,53,58,62),X['cu_bebe'],2.0,.18)
pin=J['tomas'][3]['t0']+1.85; trueno(pin-.1,.55); golpe(pin,(34,46,53,58,61,64),.5); 
for k in range(4): campana(X['cu_bebe']+.05+k*.12,88-k,.03)
# 3-4 pelea: ostinato
a=X['fresa_jura']; b=X['abuela']; t=a; i=0
while t<b-.05: pon(mus,cuerda([50,50,53,50,57,50,53,56][i%8]-(0 if t<X['platano_corona'] else -1),.09,.008,3200,.07),t,.17); (i%4==0) and pon(mus,piano(38 if t<X['platano_corona'] else 39,1.0),t,.16); t+=.17; i+=1
golpe(L['04']['t']+1.0,(39,51,54,58,63,66),.4)
# 5 abuela: pizzicato chismoso
for i,m in enumerate([50,None,57,None,56,None,53,None,50,None,57,58]):
    if m: pon(mus,piano(m,.35),X['abuela']+.05+i*.25,.3)
for i in range(12): q=T(.03); pon(fx,np.sin(2*np.pi*3800*q)*np.exp(-q*160),X['abuela']+i*.27,.06)
golpe(X['mama']+.0,(41,53,56,59,65),.32); silbido(X['mama'],.25,600,3000,.12)
# 7 doctor: pasos y tensión creciente
for i in range(5): paso(X['doctor_entra']+.05+i*.13,.35)
d=J['tomas'][8]['d']+J['tomas'][9]['d']; q=T(d); tr=cuerda(62,d,2.2,2200,.1)[:len(q)]*(.6+.4*np.sin(2*np.pi*(6+3*q/d)*q))+.8*cuerda(38,d,1.5,700,.1)[:len(q)]; pon(mus,tr*np.linspace(.25,1,len(q)),X['doctor_entra']+.6,.17)
for i in range(9): q=T(.2); [pon(mus,np.sin(2*np.pi*52*q)*np.exp(-q*22),X['doctor_entra']+.8+i*.62+o,.38) for o in(0,.17)]
papel(X['doctor_adn']+.02,.3); papel(X['doctor_adn']+.15,.22)
mus[int((X['nooo'])*SR):int((X['nooo']+.02)*SR)]*=1
golpe(X['nooo'],(35,47,50,53,59,62),.6); trueno(X['nooo']+.05,.5)
# 10-11 lluvia y piano triste
ll=X['pulsera']-X['lluvia']; r=fil(nudo(ll+.5),900,7000)*.5+fil(nudo(ll+.5),400)*.5; e=np.clip(T(ll+.5)/.15,0,1)*np.clip((ll+.5-T(ll+.5))/.5,0,1); pon(fx,r[:len(e)]*e,X['lluvia'],.11)
for i,(o,m) in enumerate([(0,69),(.55,72),(1.1,76),(1.65,74),(2.35,72),(2.9,69),(3.45,71),(4.1,72),(4.7,76),(5.3,68)]): pon(mus,piano(m,2.0),X['lluvia']+.1+o,.2)
acorde((45,52,57,60),X['lluvia'],2.4,.16,.5); acorde((41,53,57,60),X['puerta'],1.7,.18,.3); acorde((40,52,56,59),X['puerta']+1.7,1.8,.2,.3)
# 12 pulsera
acorde((38,45,50),X['pulsera'],3.5,.16,.4,900); golpe(X['pulsera']+.62,(33,45,48,51,57,63),.38); 
for i in range(6): q=T(.2); [pon(mus,np.sin(2*np.pi*55*q)*np.exp(-q*22),X['pulsera']+.75+i*.45+o,.34) for o in(0,.14)]
# 13 auto: motor + arrullo siniestro
d=J['tomas'][14]['d']; q=T(d); mo=fil(((q*46)%1*2-1)+.6*((q*69.3)%1*2-1),260)*(1+.25*np.sin(2*np.pi*11*q)); pon(fx,mo*np.clip(q/.2,0,1)*np.clip((d-q)/.25,0,1),X['auto'],.12)
for i,m in enumerate([76,74,76,72,71,72,69,68]): campana(X['auto']+.1+i*.56,m,.075)
acorde((33,45,52,57),X['auto'],2.4,.16,.5,1200); acorde((32,44,52,56),X['auto']+2.4,2.4,.18,.3,1300)
# 14 final
golpe(X['final'],(38,50,53,57,62),.42); q0=X['final']+.7; acorde((46,53,58,62),q0,1.4,.16); acorde((45,52,57,61),q0+1.5,1.5,.18); f=L['14']['t']+L['14']['d']; golpe(min(f+.05,J['dur']-.85),(26,38,50,53,57,62,69),.62); trueno(min(f,J['dur']-.9),.4)
for o in J['tomas'][1:]: silbido(max(0,o['t0']-.1),.22,500,2600,.035)
# voces
for p in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    x,_=sf.read(p); pon(voz,x,L[os.path.basename(p)[:2]]['t'],1.15 if '05_' in p or '12_' in p else 1)
ir=rng.standard_normal(int(1.3*SR))*np.exp(-T(1.3)*5.5); ir=fil(ir,300,5000); ir/=np.sqrt((ir**2).sum())
mus=mus+.22*fftconvolve(mus,ir)[:len(mus)]; fx=fx+.12*fftconvolve(fx,ir)[:len(fx)]
e=np.convolve(np.abs(voz)[::48],np.ones(120)/120,'same'); g=1-.62*np.clip(e/.045,0,1); g=np.convolve(g,np.hanning(160)/np.hanning(160).sum(),'same'); g=np.interp(np.arange(len(voz)),np.arange(len(g))*48,g)
irc=fil(rng.standard_normal(int(.35*SR))*np.exp(-T(.35)*16),300,4000); irc/=np.sqrt((irc**2).sum()); v=voz+.05*fftconvolve(voz,irc)[:len(voz)]
m=(v*1.0+(mus*.72+fx*.8)*g*.75)[:N]; m[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); m*=.8/max(.8,np.abs(m).max()/1.25); sf.write('/tmp/_m.wav',m,SR,subtype='FLOAT')
os.system(f'ffmpeg -v error -y -i /tmp/_m.wav -af "alimiter=limit=0.84:level=false,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 {sys.argv[2]}'); os.remove('/tmp/_m.wav'); print('voz',round(20*np.log10(np.sqrt(np.mean(voz[np.abs(voz)>.01]**2))),1),'cama',round(20*np.log10(np.sqrt(np.mean(((mus*.72+fx*.8)*g*.75)[:N]**2))),1))
