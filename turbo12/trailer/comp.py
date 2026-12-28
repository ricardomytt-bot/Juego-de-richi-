# comp.py a z salida : compone cuadros a..z con franjas, títulos y destellos → H.264
import sys,json,subprocess,os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import imageio_ffmpeg
VT=bool(os.environ.get('VERT'));W,H,FPS=(1080,1920,30) if VT else (1920,1080,30);A,Z,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];TL=json.load(open('tl.json'));BAR=0 if VT else 104;DIR='fv' if VT else 'full';D='/usr/share/fonts/opentype/inter/InterDisplay-'
b2=lambda f:f/FPS*152/60
def F(s,w='BlackItalic'):return ImageFont.truetype(D+w+'.otf',s)
def text(parts,size,track=0,w='BlackItalic'):
    f=F(size,w);ws=[[f.getlength(c)+track for c in t] for t,_ in parts];tw=int(sum(map(sum,ws)))+80;im=Image.new('RGBA',(tw,int(size*1.5)),(0,0,0,0));d=ImageDraw.Draw(im);x=40
    for (t,c),q in zip(parts,ws):
        for ch,k in zip(t,q):d.text((x,size*.12),ch,font=f,fill=c);x+=k
    a=im.split()[3];sh=Image.new('RGBA',im.size,(0,0,0,0));sh.putalpha(a.filter(ImageFilter.GaussianBlur(size*.12)).point(lambda v:min(255,int(v*.95))));sh.alpha_composite(im);return sh
WH=(255,255,255,255);RD=(255,42,30,255)
T=[(1.2,4.2,'l',text([('OCHO ',WH),('PILOTOS',RD)],104)),(4.8,7.8,'l',text([('UNA SOLA ',WH),('COPA',RD)],104)),(41,47.6,'l',text([('4 ',RD),('CIRCUITOS',WH)],112)),(53,59.5,'l',text([('EL CLIMA ',WH),('CAMBIA',RD)],112)),(63,67.6,'l',text([('CADA GOLPE ',WH),('CUENTA',RD)],112)),(69,75.6,'l',text([('BOXES EN ',WH),('2 SEGUNDOS',RD)],112)),(85.5,91.6,'l',text([('HAZ ',WH),('HISTORIA',RD)],112))]
if VT:T=[(a,z,k,None) for a,z,k,_ in T];TV=[[('OCHO',WH),('PILOTOS',RD)],[('UNA SOLA',WH),('COPA',RD)],[('4',RD),('CIRCUITOS',WH)],[('EL CLIMA',WH),('CAMBIA',RD)],[('CADA GOLPE',WH),('CUENTA',RD)],[('BOXES EN',WH),('2 SEGUNDOS',RD)],[('HAZ',WH),('HISTORIA',RD)]];TV=[[text([p],142) for p in t] for t in TV];GP=text([('GRAN PREMIO',WH)],140);TU=text([('TURBO',RD)],250)
TI=text([('GRAN PREMIO ',WH),('TURBO',RD)],152);SU=text([('REALISTA',WH)],54,34,'BoldItalic') if os.path.exists(D+'BoldItalic.otf') else text([('REALISTA',WH)],54,34);SM=text([('15 DE ENERO ',WH),('DE 2027',RD)],84 if not VT else 78)
def put(im,o,x,y,a=1,s=1):
    if a<=0:return
    if s!=1:o=o.resize((int(o.width*s),int(o.height*s)),Image.BICUBIC)
    if a<1:o=o.copy();o.putalpha(o.split()[3].point(lambda v:int(v*a)))
    im.paste(o,(int(x),int(y)),o)
ease=lambda u:1-(1-min(1,max(0,u)))**4
def lights(im,q):
    d=ImageDraw.Draw(im);R=34;x0=W/2-2*110;oy=250 if VT else 0
    d.rounded_rectangle((x0-70,170+oy,x0+4*110+70,170+130+oy),26,fill=(8,9,12))
    for i in range(5):
        x,y=x0+i*110,235+oy;on=q>=14+i
        if on:
            g=Image.new('L',(240,240),0);ImageDraw.Draw(g).ellipse((70,70,170,170),fill=190);g=g.filter(ImageFilter.GaussianBlur(26));im.paste((255,30,16),(int(x-120),int(y-120)),g)
        d=ImageDraw.Draw(im);d.ellipse((x-R,y-R,x+R,y+R),fill=(255,44,26) if on else (38,12,12));on and d.ellipse((x-R*.55,y-R*.6,x+R*.35,y+R*.2),fill=(255,120,96))
ff=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-threads','2',OUT],stdin=subprocess.PIPE)
one=os.environ.get('ONE')
for f in ([int(x) for x in one.split(',')] if one else range(A,Z)):
    s=next(s for s in TL if s['a']<=f<s['z']);i=f-s['a'];q=b2(f);im=Image.open(f"{DIR}/{s['n']}/{i:04d}.jpg").convert('RGB')
    if s['n']=='podio' and not VT:m=Image.new('RGB',(W,H));m.paste(im,(0,98));im=m
    if q<2:im=Image.eval(im,lambda v:int(v*min(1,q/1.6)))
    for ti,(a,z,_,o) in enumerate(T):
        if VT and a<=q<z:
            u=ease((q-a)/.9);v=max(0,(q-z+.5)/.5)
            for j,o in enumerate(TV[ti]):put(im,o,W/2-o.width/2+(-1 if j==0 else 1)*(150*(1-u)-(q-a)*3)*(-1 if j==0 else 1)*(1 if j else -1),1290+j*138,u*(1-v))
        elif a<=q<z:
            u=ease((q-a)/.9);v=max(0,(q-z+.5)/.5);put(im,o,70-90*(1-u)+(q-a)*5+v*60,H-BAR-190,u*(1-v))
    if 13.4<=q<20:lights(im,q)
    if VT and q>=92.9:
        u=ease((q-92.9)/1.2);sc=1+.35*(1-u);put(im,GP,W/2-GP.width*sc/2,330,u,sc);u=ease((q-93.4)/1.2);sc=1+.35*(1-u);put(im,TU,W/2-TU.width*sc/2,455,u,sc);put(im,SU,W/2-SU.width/2+17,760,ease((q-95.5)/1.2));put(im,SM,W/2-SM.width/2,1400,ease((q-96.6)/1.2))
    elif q>=92.9:
        u=ease((q-92.9)/1.2);sc=1.0+.35*(1-u)+.006*(q-93);put(im,TI,W/2-TI.width*sc/2,205-(sc-1)*100,u,sc);v=ease((q-95.5)/1.2);put(im,SU,W/2-SU.width/2+17,392,v);put(im,SM,W/2-SM.width/2,H-BAR-150,ease((q-96.6)/1.2))
    fl=max([0]+[(1-(q-c)/w)*g for c,w,g in((20,.9,.85),(60,.7,.6),(62,.35,.5),(92,.9,.8),(12,.5,.25),(52,.5,.35)) if c<=q<c+w])
    if fl>0:im=Image.eval(im,lambda v:int(v+(255-v)*fl))
    if q>102.2:im=Image.eval(im,lambda v:int(v*max(0,1-(q-102.2)/2.2)))
    d=ImageDraw.Draw(im);BAR and (d.rectangle((0,0,W,BAR),fill=0),d.rectangle((0,H-BAR,W,H),fill=0))
    if one:im.save(f'one{f}.png')
    else:ff.stdin.write(im.tobytes())
ff.stdin.close();ff.wait()
