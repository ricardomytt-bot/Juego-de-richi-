# Une cuadros + cámara + subtítulos + títulos: python montaje.py cuadros salida.mp4 parte total  (o  python montaje.py cuadros hoja.jpg t1,t2,..)
import sys,os,json,math,subprocess,re
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
D=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(D+'/tiempos.json')); F=sys.argv[1]; W,H=1080,1920; FPS=30
COL=dict(platano='#FFD21F',fresa='#FF7A8A',abuela='#E0A0FF',doctor='#D9F24A',pina='#FFA63C',narrador='#FFFFFF'); L=J['lineas']; X={o['n']:o for o in J['tomas']}
fu={}
def fo(n):
    n=int(n)
    if n not in fu: fu[n]=ImageFont.truetype(D+'/poppins-900.ttf',n)
    return fu[n]
CAP=[]
for k,l in L.items():
    if k=='09': continue # ya va en grande
    # subtítulos: grupos de hasta 3 palabras, tiempo proporcional a las letras
    ws=l['texto'].split(); g=[]; 
    for w in ws:
        if g and len(g[-1])<3 and sum(map(len,g[-1]))+len(w)<15 and not re.search(r'[.!?,]$',g[-1][-1]): g[-1].append(w)
        else: g.append([w])
    p=[len(w)+(2.5 if re.search(r'[.!?]$',w) else 1) for w in ws]; tot=sum(p); t=l['t']; i=0
    for q in g:
        a=t; b=[]
        for w in q: b.append((w,t)); t+=l['d']*p[i]/tot; i+=1
        CAP.append((a,t,b,COL[l['quien']]))
for i in range(len(CAP)-1):
    a,b,c,d=CAP[i]
    if CAP[i+1][0]-b<.3: CAP[i]=(a,CAP[i+1][0],c,d)
    else: CAP[i]=(a,b+.12,c,d)
TIT=[(X['cu_fresa']['t0']+.3,X['cu_fresa']['t0']+1.6,'ELLA','#FF7A8A',150),(X['cu_platano']['t0']+.1,X['cu_platano']['t0']+1.33,'ÉL','#FFD21F',170),(X['cu_bebe']['t0']+1.85,X['cu_bebe']['t0']+3.2,'¡¿PIÑA?!','#FFA63C',190),
 (X['abuela']['t0']+.1,X['abuela']['t0']+1.3,'la suegra','#E0A0FF',84),(X['nooo']['t0']+.05,X['nooo']['t0']+2,'¡NOOOO!','#FF4A55',210),(X['pulsera']['t0']+.7,X['pulsera']['t0']+1.5,'¿¡QUÉ!?','#FFD21F',170),
 (X['auto']['t0']+.1,X['auto']['t0']+1.5,'Mientras tanto…','#FFFFFF',92),(L['14']['t']+L['14']['d']*.5,99,'PARTE 2','#FFD21F',190)]
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(max(0,min(1,(x-a)/(b-a))))
Z=dict(hospital=(1,1.10,.5,.60),cu_fresa=(1.02,1.12,.5,.45),cu_platano=(1.02,1.14,.5,.42),cu_bebe=(1.0,1.16,.5,.5),fresa_jura=(1,1.09,.45,.5),platano_corona=(1,1.12,.5,.45),abuela=(1,1.12,.5,.48),mama=(1.12,1.18,.5,.5),doctor_entra=(1,1.14,.5,.5),doctor_adn=(1,1.10,.5,.45),nooo=(1.0,1.22,.5,.45),lluvia=(1.02,1.10,.5,.45),puerta=(1.0,1.10,.5,.5),pulsera=(1.0,1.16,.5,.52),auto=(1.0,1.12,.5,.6),final=(1.06,1.0,.5,.5))
def letra(im,s,x,y,n,c,rot=0,esc=1,bo=.12):
    n=int(n*esc); f=fo(n); b=max(4,int(n*bo)); w=int(f.getlength(s))+b*4; h=int(n*1.7)+b*2; q=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(q); d.text((w/2,h/2+b*.5),s,font=f,fill='#1A0B2E',stroke_width=b,stroke_fill='#1A0B2E',anchor='mm'); d.text((w/2,h/2),s,font=f,fill=c,stroke_width=b,stroke_fill='#1A0B2E',anchor='mm'); d.text((w/2,h/2),s,font=f,fill=c,anchor='mm')
    if rot: q=q.rotate(rot,expand=True,resample=Image.BICUBIC)
    im.paste(q,(int(x-q.width/2),int(y-q.height/2)),q)
def cuadro(i):
    t=i/FPS; o=[o for o in J['tomas'] if o['t0']<=t+1e-6][-1]; u=t-o['t0']; k=round(o['t0']*15)+min(o['nf']-1,int(u*15+1e-6)); im=Image.open(f'{F}/{k:05d}.jpg').convert('RGB'); w,h=im.size
    a,b,cx,cy=Z[o['n']]; z=a+(b-a)*ss(0,o['d'],u); sx=sy=0
    sac=lambda t0,d,am:am*max(0,1-(t-t0)/d) if t>=t0 else 0
    q=sac(X['hospital']['t0']+.5,.4,.008)+sac(X['cu_bebe']['t0']+1.85,.5,.014)+sac(L['04']['t']+1,.35,.01)+(.007 if o['n']=='nooo' else 0)+sac(X['pulsera']['t0']+.62,.35,.008)+(sac(L['14']['t']+L['14']['d'],.4,.012))
    sx=q*math.sin(t*71); sy=q*math.cos(t*83); z+=.03*bool(q)*0+.0; z=max(z,1+2.2*q)
    cw,ch=w/z,h/z; x0=min(max((w-cw)*cx+sx*w,0),w-cw); y0=min(max((h-ch)*cy+sy*h,0),h-ch); im=im.resize((W,H),Image.LANCZOS,box=(x0,y0,x0+cw,y0+ch))
    f=max((max(0,1-(t-t0)/.28)*g if t>=t0 else 0) for t0,g in [(X['cu_bebe']['t0']+1.8,.5),(X['nooo']['t0'],.35)])
    if f>.01: im=Image.blend(im,Image.new('RGB',(W,H),'#E8EEFF'),f)
    if o['n'] in('cu_fresa','cu_platano','cu_bebe'): im=ImageEnhance.Color(im).enhance(1.1)
    if t<2.6: e=1+.35*max(0,1-t/.15); letra(im,'EL BEBÉ',540,190,104,'#FFFFFF',3,e); letra(im,'NO ES MÍO',540,310,136,'#FFD21F',3,e)
    for a,b,s,c,n in TIT:
        if a<=t<b: p=min(1,(t-a)/.16); e=.4+.6*p+.18*math.sin(p*math.pi); letra(im,s,540,300,n,c,3 if n>100 else 0,e)
    for a,b,q,c in CAP:
        if a<=t<b:
            n=76; sp=32; ws=[w.upper() for w,_ in q]; tw=sum(fo(n).getlength(w) for w in ws)+sp*(len(ws)-1); n2=n*min(1,960/tw); r=n2/n; x=540-tw*r/2; e=1+.12*max(0,1-(t-a)/.1)
            for w,(_,tw0) in zip(ws,q): l=fo(n2).getlength(w); letra(im,w,x+l/2,1690 if o['n'] in('pulsera','doctor_adn') else 1500,n2,c if t>=tw0 else '#FFFFFF',0,e,.15); x+=l+sp*r
    if t>J['dur']-.12: im=Image.blend(im,Image.new('RGB',(W,H)),min(1,(t-J['dur']+.12)/.12))
    return im
NT=int(round(J['dur']*FPS))
if len(sys.argv)==4:
    ts=[float(x) for x in sys.argv[3].split(',')]; c=min(8,len(ts)); hoja=Image.new('RGB',(c*225,-(-len(ts)//c)*400))
    for i,t in enumerate(ts): hoja.paste(cuadro(int(t*FPS)).resize((225,400)),(i%c*225,i//c*400))
    hoja.save(sys.argv[2],quality=90)
else:
    k,n=int(sys.argv[3]),int(sys.argv[4]); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',sys.argv[2]],stdin=subprocess.PIPE)
    for i in range(NT*k//n,NT*(k+1)//n): p.stdin.write(cuadro(i).tobytes())
    p.stdin.close(); p.wait()
