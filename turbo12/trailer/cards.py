# cards.py NOMBRE1 NOMBRE2 : tarjetas de entrada (90 cuadros) y final (105) con el logo de la compañía
import sys,os;A1,A2=sys.argv[1],sys.argv[2];ONEC=os.environ.get('ONEC');sys.argv=['x','0','0','/dev/null.mp4'];os.environ['ONE']='';src=open('comp.py').read().split("ff=subprocess")[0].replace("OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]","OUT=0,0,''");exec(src)
def logo():
    L=Image.new('RGBA',(1300,420),(0,0,0,0));d=ImageDraw.Draw(L)
    for i,(w,c) in enumerate([(150,(255,42,30,255)),(105,(255,255,255,255)),(62,(255,42,30,255))]):  # estela de velocidad
        y=92+i*54;x=30+i*26;d.polygon([(x+w*.0+150-w,y+40),(x+150-w+16,y),(x+166,y),(x+150,y+40)],fill=c)
    t=text([(A1,WH)],190);L.alpha_composite(t,(190,40));e=190+t.width-70;s=text([(A2,(255,60,44,255))],58,30,'BoldItalic');L.alpha_composite(s,(212,246));b=L.getbbox();return L.crop(b)
LG=logo();DA=text([('15 DE ENERO ',WH),('DE 2027',RD)],118);PR=text([('presenta',(255,255,255,210))],38,8,'MediumItalic');T2=text([('GRAN PREMIO ',WH),('TURBO',RD)],72);J=text([('Juégalo en tu navegador',(255,255,255,235))],44,1,'MediumItalic');C=text([('© 2027 '+A1.title()+' '+A2.title()+'  ·  Escenas grabadas dentro del juego  ·  Pilotos, equipos y marcas inventados',(255,255,255,150))],25,.5,'MediumItalic')
def bg(k,cy):
    g=Image.new('L',(192,108),0);ImageDraw.Draw(g).ellipse((40,cy-22,152,cy+22),fill=int(120*k));g=g.filter(ImageFilter.GaussianBlur(16)).resize((W,H),Image.BICUBIC);im=Image.new('RGB',(W,H),(0,0,0));im.paste((120,14,8),(0,0),g);return im
def intro(i):
    k=i/90;a=ease((i-8)/22);z=min(1,max(0,(88-i)/12));im=bg(a*z,52);s=.92+.0012*i;put(im,LG,W/2-LG.width*s/2-(1-a)*260,H/2-LG.height*s/2-30,a*z,s)
    if 10<i<34:  # destello que barre
        x=int((i-10)/24*(W+600))-300;g=Image.new('L',(W,H),0);ImageDraw.Draw(g).polygon([(x,H/2-190),(x+70,H/2-190),(x-40,H/2+170),(x-110,H/2+170)],fill=90);im.paste((255,210,200),(0,0),g.filter(ImageFilter.GaussianBlur(24)))
    put(im,PR,W/2-PR.width/2,H/2+165,ease((i-34)/18)*z);return im
def fin(i):
    a=ease(i/14);z=min(1,max(0,(103-i)/16));im=bg(a*z,46);s=1.12-.12*a+.0006*i;put(im,T2,W/2-T2.width/2,250,a*z);put(im,DA,W/2-DA.width*s/2,370,a*z,s);put(im,J,W/2-J.width/2,545,ease((i-12)/16)*z);l=.42;put(im,LG,W/2-LG.width*l/2,700,ease((i-20)/16)*z,l);put(im,C,W/2-C.width/2,905,ease((i-26)/16)*z);return im
for nm,fn,n in(('c0',intro,90),('c9',fin,105)):
    if ONEC:fn(55).save(nm+'.png');continue
    ff=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-threads','2',nm+'.mp4'],stdin=subprocess.PIPE)
    for i in range(n):ff.stdin.write(fn(i).tobytes())
    ff.stdin.close();ff.wait()
