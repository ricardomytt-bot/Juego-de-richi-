# Capítulo 1 en Blender/Cycles. python episodio.py carpeta toma[,toma] ancho muestras [paso|c:indices]
import sys,os,time,json,math,random; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import bpy, frutas as f
from mathutils import Vector
J=json.load(open(D+'/tiempos.json')); FPS=J['fps']; rad=math.radians; S=None; sin,cos,pi=math.sin,math.cos,math.pi
def habla(l,T):
    L=J['lineas'][l]; i=int((T-L['t'])*60); e=J['env'][l]; return e[i] if 0<=i<len(e) else 0
def ss(a,b,x): x=max(0,min(1,(x-a)/(b-a))); return x*x*(3-2*x)
def reb(x): return 1-math.exp(-6*x)*cos(11*x) if x>0 else 0   # entrada con rebote
EMO=dict( # párpado, pupila, ceja dz, ceja giro (interior arriba -), boca cerrada ancho
 neutro=(-36,1,0,0,.8),shock=(-64,.68,.1,-18,1.05),triste=(-24,1.05,.03,-24,.7),llanto=(-34,1.12,.06,-28,.85),enojo=(-26,.82,-.05,24,.9),sospecha=(-4,1,-.02,10,.65),serio=(-20,.95,-.02,6,.7),miedo=(-60,.6,.08,-22,.75),tierno=(-30,1.25,.06,-8,.7),malo=(-6,.9,-.02,20,.8))
def act(r,t,emo='neutro',h=0,ojos=(0,0),br=None,z=0,rx=0,ry=0,sq=0,sem=0,mezcla=None):
    a=EMO[emo]
    if mezcla: b=EMO[mezcla[0]]; k=mezcla[1]; a=tuple(p+(q-p)*k for p,q in zip(a,b))
    p=(t+sem*.7)%2.7; bl=max(0,1-abs(p-.16)/.1) if a[1]>.75 else 0
    for q in r['parp']: q.rotation_euler.x=rad(a[0]+(84-a[0])*bl)
    for q in r['ojos']: q.scale=(a[1],1,a[1]); q.rotation_euler=(rad(ojos[1]),0,rad(ojos[0]))
    for i,q in enumerate(r['cejas']):
        if 'z0' not in q: q['z0']=q.location.z
        q.location.z=q['z0']+a[2]+h*.03; q.rotation_euler.y=rad(a[3]*(1 if i==0 else -1))
    r['boca'].scale=(a[4]*(1.08-.18*h)+.2*h,1,.17+1.25*h)
    c=r['cuerpo']
    if 'z0' not in c: c['z0']=c.location.z
    s=1+.012*sin(t*3.1+sem)+sq+.035*h; c.scale=(1/math.sqrt(s),1/math.sqrt(s),s); c.location.z=c['z0']+z; c.rotation_euler=(rad(rx),rad(ry+1.5*sin(t*2+sem)),0)
    if br:
        for (b,_),q in zip(r['br'],br): b.rotation_euler=tuple(rad(v) for v in q)
def luz(p,t,e,s,c):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=f.lin(c)[:3]; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return l
def cam(p,t,lens=54,fs=2.6,foco=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.dof.use_dof=True; c.dof.focus_distance=foco or (Vector(p)-Vector(t)).length; c.dof.aperture_fstop=fs
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.camera=o; return o
def pon(n,x=0,y=0,a=0,e=1,z=0): r=f.TODOS[n](); r['raiz'].location=(x,y,z); r['raiz'].rotation_euler.z=a; r['raiz'].scale=(e,)*3; return r
def texto(s,p,tam,m,ext=.03,par=None,rot=(pi/2,0,0)):
    c=bpy.data.curves.new('x','FONT'); c.font=bpy.data.fonts.load(D+'/poppins-900.ttf',check_existing=True); c.body=s; c.size=tam; c.extrude=ext; c.bevel_depth=ext*.35; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(m)
    o=bpy.data.objects.new('x',c); S.collection.objects.link(o); o.location=p; o.rotation_euler=rot; o.parent=par; return o
def mundo(c,e): w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=f.lin(c); b.inputs[1].default_value=e
def lagrimas(r,y,z,dx):
    m=f.mat('lagrima','BFE9FF',rough=.03,coat=1,sss=.1); L=[f.sph((0,0,0),(.03,.022,.045),m,r['cuerpo'],seg=16) for _ in range(4)]
    def g(t):
        for i,o in enumerate(L):
            s=-1 if i%2 else 1; k=(t*1.1+i*.27)%1; o.location=(s*(dx+.05*k),y+.07*k,z-.02-.5*k); o.scale=(.03*min(1,k*5),.022*min(1,k*5),.05*min(1,k*5))
    return g
# ---------- escenarios
def cuarto(oscuro=False):
    k=.35 if oscuro else 1; mundo('5C6BC8',.3*(.8 if oscuro else 1)); cu=f.mat('cuna','FFFFFF',rough=.35,coat=.4); pa=f.mat('pared','4FA7B8','62B9C6',rough=.85,esc=.6)
    for q,d in [((-4.15,4,3),(7.7,.2,9)),((5.85,4,3),(8.3,.2,9)),((.7,4,.4),(2,.2,3.8)),((.7,4,5.9),(2,.2,3.2))]: f.box(q,d,pa,bev=0)
    f.box((0,3.86,.75),(16,.1,1.5),f.mat('zocalo','E9F3EE',rough=.5),bev=.02); f.box((0,0,-.05),(16,14,.1),f.mat('piso','DCEBE6',rough=.16),bev=0)
    f.box((.7,8,3),(12,.1,9),f.mat('noche','2A3C94',emit=.55),bev=0); f.sph((1.45,7.5,4.35),(.36,.03,.36),f.mat('luna','FFF3C4',emit=4))
    for q,d in [((.7,3.87,4.3),(2.2,.14,.12)),((.7,3.87,2.3),(2.3,.2,.12)),((-.3,3.87,3.3),(.12,.14,2)),((1.7,3.87,3.3),(.12,.14,2))]: f.box(q,d,cu,bev=.02)
    for s in(-1,1):
        for i in range(5): f.tube([(.7+s*(.95+i*.09),3.72-(i%2)*.06,4.62),(.7+s*(1.0+i*.09),3.7-(i%2)*.06,2.05)],.075,f.mat('cortina','F2688A',rough=.8,sheen=.4))
    f.tube([(-1,3.7,4.62),(2.4,3.7,4.62)],.04,f.mat('bola','FFC93C',coat=1,rough=.2))
    f.box((-1.95,3.85,3.75),(1.3,.08,.95),f.mat('marco','FFC93C',rough=.4),bev=.04); f.box((-1.95,3.79,3.75),(1.12,.04,.77),f.mat('lamina','FFF6E6',rough=.8),bev=.01); texto('♥' if 0 else 'SHHH',(-1.95,3.74,3.75),.34,f.mat('fresa','E8152B'),.01)
    L=[luz((-3.4,-4.6,5),(0,0,1),430*k,2.4,'FFE0B8'),luz((4,-4,2.5),(0,0,1),95*k,3,'A9C4FF'),luz((3.4,2.6,5),(0,0,1.2),420*(.8 if oscuro else 1),1.4,'9AB8FF'),luz((-3.6,2.6,4.6),(0,0,1.2),300*k,1.4,'FF9AC4')]
    luz((1.9,7.2,4.6),(.6,4.7,3),110,.8,'9FB6FF'); return L
def cuna(y=-1.0,x0=0):
    cu=f.mat('cuna','FFFFFF',rough=.35,coat=.4); b=f.mat('bola','FFC93C',coat=1,rough=.2); f.box((x0,y,.42),(1.5,1.0,.1),cu,bev=.04); f.sph((x0,y,.52),(.66,.44,.14),f.mat('cobija','8FD3FF','BFE8FF',rough=.9,sheen=.6,esc=12))
    f.box((x0,y-.46,.25),(1.38,.03,.5),f.mat('cobija','8FD3FF'),bev=.01)
    for x in(-.7,.7):
        for v in(-.45,.45): f.tube([(x0+x,y+v,.06),(x0+x,y+v,.86)],.035,cu); f.sph((x0+x,y+v,.9),.06,b)
    f.tube([(x0-.7,y+.45,.84),(x0+.7,y+.45,.84)],.03,cu); f.tube([(x0-.7,y-.45,.55),(x0+.7,y-.45,.55)],.028,cu)
    for i in range(6): x=x0-.5+i*.2; f.tube([(x,y+.45,.45),(x,y+.45,.84)],.016,cu)
def lluvia_(n=170,x=5,y0=-3.5,y1=4,z=6.5):
    m=f.mat('lluvia','CFE4FF',rough=.1,emit=.7); random.seed(3); R=[]
    for i in range(n): o=f.tube([(0,0,0),(.03,0,.34)],.0065,m); R.append((o,random.uniform(-x,x),random.uniform(y0,y1),random.random()))
    def g(t):
        for o,a,b,p in R: k=(p+t*1.9)%1; o.location=(a-.09*k*z,b,z*(1-k)-.2)
    return g
def calle():
    mundo('1C2A66',.55); f.box((0,3,-.05),(24,22,.1),f.mat('asfalto','1E2440','2A3358',rough=.09,coat=.8,esc=1.2),bev=0); f.box((0,6.2,3.5),(24,.3,8),f.mat('muro','6A4A86','5A3E78',rough=.8,esc=.8),bev=0)
    for x in(-3.3,3.3): f.box((x,6.0,3.9),(1.3,.1,1.5),f.mat('ventana','FFD98A',emit=1.6),bev=.03)
    f.box((0,6.0,1.6),(2.5,.12,3.2),f.mat('puerta','FFE7B0',emit=1.5),bev=.03)
    for x in(-1.35,1.35): f.box((x,5.95,1.65),(.18,.25,3.4),f.mat('cuna','FFFFFF',rough=.35,coat=.4))
    f.box((0,5.9,3.75),(3.0,.3,.7),f.mat('letrero','E8304A',rough=.4)); texto('HOSPITAL',(0,5.72,3.75),.42,f.mat('letra','FFFFFF',emit=1.6),.02)
    f.tube([(-2.3,2.2,0),(-2.3,2.2,3.9),(-1.9,2.1,4.2)],.06,f.mat('poste','20243A',rough=.3)); f.sph((-1.75,2.05,4.1),.2,f.mat('foco','FFF0C0',emit=9))
    luz((-1.7,1.9,4.0),(0,0,0),260,.5,'FFD79A'); luz((0,5.4,2.2),(0,0,1.0),260,2,'FFD9A0'); luz((3,-4.6,4.2),(0,0,1),330,2.5,'A9BEFF'); luz((-3,-4,2),(0,0,1),60,3,'FF9AC4')
# ---------- tomas: cada una arma la escena y devuelve anima(t local, T global)
def t_hospital():
    cuarto(); cuna(); luz((0,-2.6,3.6),(0,-1,1),70,.8,'FFF3C4'); P=pon('platano',-.98,.35,.3); F=pon('fresa',.92,.25,-.28); B=pon('bebe',0,-1,0,.92,.62); Z=pon('pina',.62,4.75,.12,.92,1.38)
    cam((0,-8.9,1.75),(0,0,1.78))
    def a(t,T):
        k=reb(t-.3); B['raiz'].location.z=-.55+1.17*k; h=habla('01',T); q=ss(.35,.6,t)
        act(B,t,'tierno',0,(6*sin(t*2),0),[(0,0,0),(0,0,0)],sem=1)
        act(P,t,'tierno',h,(14,-12+26*q*0),[(-105*q,0,-22*q),(-105*q,0,22*q)],z=.16*max(0,sin(min(1,max(0,(t-.4)/.4))*pi)),rx=10*(1-q)-5*q,mezcla=('shock',q))
        act(F,t,'tierno',0,(-22,-10*(1-q)),[(-62*q,0,34*q),(-62*q,0,-34*q)],z=.1*max(0,sin(min(1,max(0,(t-.5)/.35))*pi)),rx=9*(1-q)-3*q,mezcla=('shock',q),sem=2)
        s=ss(2.3,2.6,t); act(Z,t,'malo',0,(-6+10*sin(t*2),-16),sem=3); Z['raiz'].location.z=1.38-1.6*s
    return a
def cu(quien,emo,y=0,zc=1.2,d=4.2,oj=(0,0),lens=60,ang=0,lag=None):
    def g():
        cuarto(); r=pon(quien,0,0,ang); cam((0,-d,zc+.05),(0,0,zc),lens,2.2,d-.55); luz((0,-3.4,1.2),(0,0,zc),30,1.6,'FFE8D0')
        l=lagrimas(r,*lag) if lag else None
        def a(t,T): act(r,t,emo,0,(oj[0]+3*sin(t*3),oj[1]),[(-70,0,30),(-70,0,-30)] if emo in('llanto','shock') else None); l and l(t)
        return a
    return g
def t_fresa_jura():
    cuarto(); F=pon('fresa',0,0,-.12); lag=lagrimas(F,-.74,.06,.30); cam((-.2,-4.9,1.3),(0,0,1.16),54,2.4,4.3); luz((0,-3.6,1.2),(0,0,1.1),35,1.6,'FFE8D0')
    def a(t,T): h=habla('03',T); w=6*sin(t*9); act(F,t,'llanto',h,(-14,4),[(-92+w,0,38),(-92-w,0,-38)],ry=4*sin(t*5),z=.03*h); lag(t)
    return a
def t_platano_corona():
    cuarto(); P=pon('platano',0,0,.14); cam((.2,-5.6,1.65),(0,0,1.5),50,2.4,5.1); luz((0,-3.6,1.2),(0,0,1.3),35,1.6,'FFE8D0')
    def a(t,T):
        h=habla('04',T); q=ss(1.0,1.25,t); act(P,t,'enojo',h,(12,0),[(-60-95*q+10*sin(t*12)*h,0,-18-22*q),(-60-95*q-10*sin(t*12)*h,0,18+22*q)],ry=5*sin(t*7),z=.07*abs(sin(t*7))*(h>.2),rx=-3)
    return a
def t_abuela():
    cuarto(); A=pon('abuela',0,0,.1,1,.28); si=f.mat('silla','8A4B2A','6E3A20',rough=.5,esc=6); f.box((0,.42,1.05),(1.5,.14,1.9),si,bev=.06); f.box((0,.05,.28),(1.5,1.0,.12),si,bev=.05)
    for x in(-.68,.68): f.box((x,-.05,.78),(.12,.95,.1),si); f.tube([(x,-.45,0),(x,-.45,.78)],.05,si)
    ag=f.mat('aguja','DDE3EA',metal=1,rough=.2); es=f.mat('estambre','FF9A3C','F57F17',rough=.95,sheen=.7,esc=30)
    G=f.emp('tejido',(0,-.88,.72)); te=[f.tube([(0,0,0),(s*.3,-.05,.42)],.014,ag,G) for s in(-1,1)]; f.box((0,-.02,-.12),(.42,.06,.34),es,G,bev=.03); f.sph((.95,-.75,.2),.2,es); cam((0,-4.7,1.35),(0,0,1.12),52,2.4,4.1); luz((0,-3.6,1.2),(0,0,1.1),30,1.6,'FFE8D0')
    def a(t,T):
        h=habla('05',T); w=7*sin(t*11)*(h<.1 or 1); q=ss(1.1,1.4,t); act(A,t,'sospecha',h,(-24*q,-16*(1-q)+3),[(-38+w,0,34),(-38-w,0,-34)],ry=3*sin(t*2)-4*q)
        te[0].rotation_euler.y=rad(w*1.4); te[1].rotation_euler.y=rad(-w*1.4+4)
    return a
def t_mama():
    cuarto(); F=pon('fresa',0,0,.1); cam((0,-4.3,1.3),(0,0,1.2),56,2.4,3.7); luz((0,-3.4,1.2),(0,0,1.2),35,1.6,'FFE8D0')
    def a(t,T): h=habla('06',T); act(F,t,'shock',h,(20,0),[(-80,0,30),(-80,0,-30)],z=.13*max(0,sin(min(1,t/.4)*pi)))
    return a
def sobre(par,p):
    G=f.emp('sobre',p,par); f.box((0,0,0),(.52,.03,.34),f.mat('papel','FFF8EA',rough=.8),G,bev=.01); f.tube([(-.25,-.02,.16),(0,-.025,-.02),(.25,-.02,.16)],.008,f.mat('pliegue','D8C9A8'),G); f.sph((0,-.03,-.02),(.055,.02,.055),f.mat('sello','E0203A',rough=.3,coat=.8),G); texto('ADN',(-.14,-.03,-.10),.09,f.mat('tinta','2B3A67'),.002,G); return G
def t_doctor_entra():
    cuarto(); L=pon('limon',0,0,0); G=sobre(L['raiz'],(0,-.98,.60)); cam((0,-4.9,1.3),(0,0,1.10),52,2.4,4.2); luz((0,-3.6,1.2),(0,0,1.1),35,1.6,'FFE8D0')
    def a(t,T):
        k=ss(0,.65,t); h=habla('07',T); L['raiz'].location.x=3.2*(1-k); L['raiz'].rotation_euler.z=-.9*(1-k); u=J['lineas']['07']; fin=ss(u['d']*.55,u['d']*.68,T-u['t'])
        act(L,t,'serio',h,(18*sin(t*1.4)*(1-fin),0),[(-34,0,32),(-34,0,-32)],z=.08*abs(sin(t*13))*(1-k),ry=6*sin(t*13)*(1-k),rx=5*fin,mezcla=('sospecha',fin*.7)); G.rotation_euler=(0,rad(4*sin(t*3)),0); G.location.z=.60+.05*fin
    return a
def t_doctor_adn():
    cuarto(); L=pon('limon',0,0,0); G=f.emp('hoja',(0,-1.02,.40),L['raiz']); f.box((0,0,0),(.62,.02,.62),f.mat('papel','FFF8EA',rough=.8),G,bev=.008); cam((0,-4.7,1.28),(0,0,1.12),56,2.6,4.0); luz((0,-3.4,1.2),(0,0,1.2),35,1.6,'FFE8D0')
    texto('ADN',(0,-.02,.2),.13,f.mat('tinta','2B3A67'),.002,G); texto('0%',(0,-.02,-.06),.3,f.mat('sello','E0203A',rough=.3,coat=.8),.004,G)
    def a(t,T): h=habla('08',T); act(L,t,'triste',h,(-10,-3),[(-28,0,36),(-28,0,-36)],ry=3*sin(t*2.2),mezcla=('serio',.4)); G.rotation_euler=(rad(-6),rad(2*sin(t*2.4)),0)
    return a
def t_nooo():
    cuarto(); P=pon('platano',0,0,0); cam((0,-3.6,1.15),(0,0,1.62),40,2.6,3.0); luz((0,-3.0,.6),(0,0,1.6),60,1.2,'FF7A6A')
    def a(t,T): h=max(habla('09',T),0); act(P,t,'miedo',h*1.15,(0,8),[(-150+6*sin(t*20),0,-25),(-150-6*sin(t*20),0,25)],rx=-7*h,ry=3*sin(t*17)*h,mezcla=('llanto',.4))
    return a
def t_lluvia():
    calle(); R=lluvia_(); P=pon('platano',.1,.2,.25); lag=lagrimas(P,-.60,.28,.27); cam((0,-6.4,1.35),(0,0,1.5),50,2.4,5.9)
    an=f.tor((0,-.02,-.10),.07,.018,f.mat('oro','E8B23A',metal=1,rough=.2),P['br'][1][1],(1.2,0,0))
    def a(t,T): R(t); lag(t*.7); h=habla('10',T); act(P,t,'triste',h,(-6,-16*(1-ss(.5,.9,t))),[(4,0,0),(-58,0,-30)],rx=8*(1-ss(.5,.9,t)),ry=2*sin(t*2))
    return a
def t_puerta():
    calle(); R=lluvia_(); F=pon('fresa',.25,3.0,-.05,1.05); lag=lagrimas(F,-.74,.06,.30); P=pon('platano',-.72,-1.1,-.12); cam((.1,-6.6,1.7),(.05,2.0,1.35),58,2.6,9.0)
    def a(t,T):
        R(t+3); lag(t); h=habla('11',T); act(F,t,'llanto',h,(-8,0),[(-88+8*sin(t*8),0,25),(-88-8*sin(t*8),0,-25)],z=.05*h,ry=4*sin(t*6)); act(P,t,'triste',0,(-6,-16),[(4,0,0),(4,0,0)],rx=7,ry=5*sin(t*6)); P['raiz'].location=(-.66-.10*t,-1.1-.28*t,.05*abs(sin(t*6)))
    return a
def t_pulsera():
    cuarto(True); S.view_settings.exposure=-.25; L=pon('limon',0,.1,0); G=f.emp('pulsera',(0,-1.05,.52),L['raiz']); f.box((0,0,0),(1.02,.03,.27),f.mat('banda','FFFFFF',rough=.4,coat=.5),G,bev=.02); f.box((0,-.012,.1),(1.0,.02,.05),f.mat('banda2','FF7FB0'),G,bev=.005); texto('PIÑA JR.',(0,-.022,-.03),.17,f.mat('tinta','2B3A67'),.003,G)
    cam((0,-4.9,1.35),(0,0,1.12),54,2.6,3.95); la=luz((0,-3.2,.5),(0,0,1.0),75,.7,'FFE2B0')
    def a(t,T): h=habla('12',T); q=ss(.45,.75,t); act(L,t,'serio',h,(3*sin(t*9)*q,-18*(1-q)),[(-32+2*sin(t*24)*q,0,36),(-32-2*sin(t*24)*q,0,-36)],rx=6*(1-q)-3*q,mezcla=('miedo',q)); G.rotation_euler=(0,rad(1.6*sin(t*24)*q),0)
    return a
def t_auto():
    mundo('141C4A',.35); f.box((0,9,3),(40,.2,14),f.mat('noche','2A3C94',emit=.25),bev=0); cu=f.mat('cuero','4A1626','3A101E',rough=.4,coat=.5,esc=8); ne=f.mat('tablero','15131F',rough=.35,coat=.6)
    f.box((0,.95,1.35),(2.3,.35,2.3),cu,bev=.15); f.box((0,.95,2.75),(1.2,.3,.55),cu,bev=.14); f.box((0,-1.75,.18),(5,.7,.75),ne,bev=.12); f.box((0,2.0,4.75),(6,5,.2),ne,bev=.05)
    for s in(-1,1): f.tube([(s*2.15,-1.4,.5),(s*1.95,-.2,3.6),(s*1.9,.8,4.7)],.11,ne)
    P=pon('pina',-.26,0,.1); B=pon('bebe2',.50,-1.12,-.12,.84,.46); f.sph((.50,-1.02,.70),(.56,.44,.36),f.mat('cobija2','FFE3A0','FFD27A',rough=.95,sheen=.6,esc=14)); f.sph((.50,-.86,.96),(.50,.28,.44),f.mat('cobija2','FFE3A0'))
    ru=f.emp('volante',(-.95,-1.45,.92)); f.tor((0,0,0),.42,.045,ne,ru,(1.25,0,0)); f.box((0,0,0),(.8,.04,.07),ne,ru)
    m=[f.sph((0,7,0),(.22,.05,.22),f.mat('farol'+c,c,emit=9)) for c in('FFC46A','FF8A5A','FFE2A0','8FC4FF')]; cam((0,-6.2,1.75),(.05,0,1.62),50,2.2,5.1)
    luz((-2.6,-4.4,3.4),(0,0,1.4),170,1.6,'FFD9A8'); lf=luz((2.4,-2.6,3.2),(0,0,1.4),150,1,'FFB46A'); luz((0,3.6,4.2),(0,.4,2),240,1.4,'6A8CFF'); luz((.5,-3.6,1.2),(.4,-1,1.1),28,1,'FFE8D0')
    def a(t,T):
        h=habla('13',T)
        for i,o in enumerate(m): k=(t*.55+i*.25)%1; o.location=(-5+10*k,7.5,2.5+.6*(i%2))
        lf.energy=60+190*max(0,sin(t*3.4*1.02))**2; q=ss(2.6,3.0,t); act(P,t,'malo',h,(20*(1-q),-20*(1-q)),[(-30,0,10+3*sin(t*2)),(-36,0,-34)],ry=2.5*sin(t*2.6),rx=4*(1-q),mezcla=('tierno',.35*(1-q))); act(B,t,'tierno',.12*max(0,sin(t*4)),(-22,10),None,ry=3*sin(t*2.6),sem=1.4); P['raiz'].location.z=.012*sin(t*19)
    return a
def t_final():
    mundo('1A0B2E',.25); f.box((0,3.6,3),(24,.2,12),f.mat('telon','4A1A6A','3A1256',rough=.7,sheen=.4,esc=.5),bev=0); f.box((0,0,-.05),(24,14,.1),f.mat('pisoF','2A1244',rough=.12,coat=.8),bev=0)
    pe=f.mat('pedestal','FFC93C',rough=.25,coat=.8)
    for x in(-.72,.72): bpy.ops.mesh.primitive_cylinder_add(radius=.58,depth=.5,vertices=64,location=(x,0,.25)); f.put(bpy.context.object,pe,None)
    A=pon('bebe',-.72,0,.18,1.12,.5); B=pon('bebe2',.72,0,-.18,1.18,.43); q=texto('?',(0,1.5,2.95),1.7,f.mat('signo','FFD21F',rough=.25,coat=.8,emit=.25),.05); cam((0,-6.9,1.75),(0,0,1.75),52,3.2,6.7)
    luz((-.8,-2.2,5),(-.8,0,.8),260,.5,'FFF0D0'); luz((.8,-2.2,5),(.8,0,.8),260,.5,'FFF0D0'); luz((0,-5,1.6),(0,0,1),50,3,'FF9AD0'); luz((0,2.9,4.6),(0,0,1.5),260,1.5,'9A7AFF')
    def a(t,T):
        u=J['lineas']['14']; k=ss(2.5,2.9,t); act(A,t,'neutro',0,(24*(1-k)*sin(t*1.7),0),[(0,0,0)]*2,ry=4*sin(t*3),mezcla=('miedo',k*.8)); act(B,t,'neutro',.0,(-24*(1-k)*sin(t*1.7),0),[(0,0,0)]*2,ry=-4*sin(t*3),mezcla=('miedo',k*.8),sem=1.5); q.rotation_euler.z=.5*sin(t*1.6); q.location.z=2.95+.07*sin(t*2.4); e=reb(t); q.scale=(e,)*3
    return a
TOMAS=dict(hospital=t_hospital,cu_fresa=cu('fresa','llanto',zc=1.16,d=4.1,lag=(-.74,.06,.30)),cu_platano=cu('platano','shock',zc=1.66,d=4.6),cu_bebe=cu('bebe','tierno',zc=.66,d=3.3,oj=(0,4)),fresa_jura=t_fresa_jura,platano_corona=t_platano_corona,abuela=t_abuela,mama=t_mama,doctor_entra=t_doctor_entra,doctor_adn=t_doctor_adn,nooo=t_nooo,lluvia=t_lluvia,puerta=t_puerta,pulsera=t_pulsera,auto=t_auto,final=t_final)
def main():
    global S
    O,q,W,sp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); paso=sys.argv[5] if len(sys.argv)>5 else '1'; os.makedirs(O,exist_ok=True)
    for c in J['tomas']:
        if q!='todas' and c['n'] not in q.split(','): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); f.M.clear(); S=bpy.context.scene; f.C=bpy.context
        R=S.render; R.engine='CYCLES'; R.resolution_x=W; R.resolution_y=W*16//9; R.use_persistent_data=True; R.image_settings.file_format='JPEG'; R.image_settings.quality=95
        Y=S.cycles; Y.samples=sp; Y.use_denoising=True; Y.max_bounces=3; Y.diffuse_bounces=2; Y.glossy_bounces=2; Y.use_adaptive_sampling=True; Y.adaptive_threshold=.08; Y.caustics_reflective=Y.caustics_refractive=False; Y.sample_clamp_indirect=3
        S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'; S.view_settings.exposure=.5
        a=TOMAS[c['n']](); g0=round(c['t0']*FPS); I=[int(c['nf']*float(x)) for x in paso[2:].split(',')] if paso.startswith('c:') else range(0,c['nf'],int(paso)); t0=time.time(); n=0
        for i in I:
            p=f'{O}/{g0+i:05d}.jpg'
            if os.path.exists(p): continue
            a(i/FPS,c['t0']+i/FPS); Y.seed=i; R.filepath=p; bpy.ops.render.render(write_still=True); n+=1
        print('TOMA',c['n'],n,'cuadros',round((time.time()-t0)/max(1,n),1),'s/c',flush=True)
main()
