# cards.py NOMBRE1 NOMBRE2 : tarjetas de entrada (90 cuadros) y final (105) con el logo de la compañía
import sys,os;A1,A2=sys.argv[1],sys.argv[2];ONEC=os.environ.get('ONEC');sys.argv=['x','0','0','/dev/null.mp4'];os.environ['ONE']='';src=open('comp.py').read().split("ff=subprocess")[0].replace("OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]","OUT=0,0,''");exec(src)
def logo():
    m=Image.open('logo.png').convert('RGBA').resize((330,330),Image.LANCZOS);t=text([('RM',WH)],190);s=text([('STUDIOS',(255,60,44,255))],64,25,'BoldItalic')
    if VT:
        m=m.resize((430,430)) if 0 else Image.open('logo.png').convert('RGBA').resize((460,460),Image.LANCZOS);t=text([('RM ',WH),('STUDIOS',RD)],112);L=Image.new('RGBA',(900,680),(0,0,0,0));L.alpha_composite(m,(220,0));L.alpha_composite(t,(450-t.width//2,490));return L
    L=Image.new('RGBA',(1000,340),(0,0,0,0));L.alpha_composite(m,(0,5));L.alpha_composite(t,(340,8));L.alpha_composite(s,(352,216));return L.crop(L.getbbox())
def stores():  # botones propios, solo con texto (sin insignias oficiales)
    bw,bh,g=(440,118,36) if VT else (400,104,32);J=Image.new('RGBA',(bw*2+g+20,bh+20),(0,0,0,0));d=ImageDraw.Draw(J)
    for i,(a,b) in enumerate((('Próximamente en','App Store'),('Próximamente en','Google Play'))):
        x=10+i*(bw+g);d.rounded_rectangle((x,10,x+bw,10+bh),26,fill=(16,17,21,255),outline=(255,255,255,235),width=3);f=F(26,'MediumItalic');h=F(52 if VT else 47,'BoldItalic');d.text((x+bw/2,10+bh*.27),a,font=f,fill=(255,255,255,215),anchor='mm');d.text((x+bw/2,10+bh*.65),b,font=h,fill=WH,anchor='mm')
    return J
LG=logo();DA=text([('15 DE ENERO ',WH),('DE 2027',RD)],118);PR=text([('presenta',(255,255,255,210))],38,8,'MediumItalic');T2=text([('GRAN PREMIO ',WH),('TURBO',RD)],72);J=stores();C=text([('© 2027 '+A1+' '+A2.title()+'  ·  Escenas grabadas dentro del juego  ·  Pilotos, equipos y marcas inventados',(255,255,255,150))],25,.5,'MediumItalic')
if VT:DA=text([('15 DE ENERO',WH)],140);DB=text([('DE 2027',RD)],180);T2=text([('GRAN PREMIO ',WH),('TURBO',RD)],92);C=text([('© 2027 RM Studios  ·  Escenas grabadas dentro del juego',(255,255,255,165))],27,.5,'MediumItalic');C2=text([('Pilotos, equipos y marcas inventados',(255,255,255,165))],27,.5,'MediumItalic')
def bg(k,cy):
    g=Image.new('L',(W//10,H//10),0);cy=cy*H//1080;ImageDraw.Draw(g).ellipse((W//50,cy-22,W//10-W//50,cy+22),fill=int(120*k));g=g.filter(ImageFilter.GaussianBlur(16)).resize((W,H),Image.BICUBIC);im=Image.new('RGB',(W,H),(0,0,0));im.paste((120,14,8),(0,0),g);return im
def intro(i):
    k=i/90;a=ease((i-8)/22);z=min(1,max(0,(88-i)/12));im=bg(a*z,52);s=.92+.0012*i;put(im,LG,W/2-LG.width*s/2-(1-a)*260,H/2-LG.height*s/2-30,a*z,s)
    if 10<i<34:  # destello que barre
        x=int((i-10)/24*(W+600))-300;g=Image.new('L',(W,H),0);ImageDraw.Draw(g).polygon([(x,H/2-(330 if VT else 190)),(x+70,H/2-(330 if VT else 190)),(x-40,H/2+170),(x-110,H/2+170)],fill=90);im.paste((255,210,200),(0,0),g.filter(ImageFilter.GaussianBlur(24)))
    put(im,PR,W/2-PR.width/2,H/2+(300 if VT else 165),ease((i-34)/18)*z);return im
def fin(i):
    a=ease(i/14);z=min(1,max(0,(103-i)/16));im=bg(a*z,46);s=1.12-.12*a+.0006*i
    if VT:
        put(im,T2,W/2-T2.width/2,470,a*z);put(im,DA,W/2-DA.width*s/2,650,a*z,s);put(im,DB,W/2-DB.width*s/2,800,a*z,s);put(im,J,W/2-J.width/2,1064,ease((i-10)/14)*z);put(im,LG,W/2-LG.width*.55/2,1232,ease((i-20)/16)*z,.55);put(im,C,W/2-C.width/2,1590,ease((i-26)/16)*z);put(im,C2,W/2-C2.width/2,1632,ease((i-26)/16)*z);return im
    put(im,T2,W/2-T2.width/2,250,a*z);put(im,DA,W/2-DA.width*s/2,370,a*z,s);put(im,J,W/2-J.width/2,548,ease((i-10)/14)*z);l=.42;put(im,LG,W/2-LG.width*l/2,722,ease((i-20)/16)*z,l);put(im,C,W/2-C.width/2,905,ease((i-26)/16)*z);return im
for nm,fn,n in(('v0' if VT else 'c0',intro,90),('v9' if VT else 'c9',fin,105)):
    if ONEC:fn(55).save(nm+'.png');continue
    ff=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-threads','2',nm+'.mp4'],stdin=subprocess.PIPE)
    for i in range(n):ff.stdin.write(fn(i).tobytes())
    ff.stdin.close();ff.wait()
