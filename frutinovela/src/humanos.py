# Frutas antropomórficas: cabeza de fruta con cara, cuerpo humano estilizado y ropa. Frente hacia -Y.
from frutas import *
def perfil(ps,m,par,sy=.62,p=(0,0,0)):
    """cuerpo por anillos: ps=[(z,radio_x,desfase_y)]"""
    n=48; V=[]; Fc=[]
    for z,r,dy in ps: V+=[(r*math.cos(i*math.tau/n),dy+r*sy*math.sin(i*math.tau/n),z) for i in range(n)]
    for k in range(len(ps)-1): Fc+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    Fc+=[tuple(range(n))[::-1],tuple(range((len(ps)-1)*n,len(ps)*n))]
    me=bpy.data.meshes.new('c'); me.from_pydata(V,[],Fc); me.update(); o=bpy.data.objects.new('c',me); C.collection.objects.link(o); o.location=p
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; return put(o,m,par)
def mano(H,s,m,k=1):
    sph((0,0,-.05*k),(.055*k,.035*k,.07*k),m,H)
    for i in range(4): x=(-.036+i*.024)*k; tube([(x,0,-.09*k),(x*1.1,-.012*k,-.145*k),(x*1.1,-.03*k,-.19*k+abs(i-1.5)*.01)],.0135*k,m,H,[1,1,.8])
    tube([(-s*.045*k,-.01,-.03*k),(-s*.08*k,-.035*k,-.07*k),(-s*.078*k,-.05*k,-.115*k)],.016*k,m,H,[1.1,1,.8])
def brazoH(P,s,x,z,piel,tela,pose,k=1,manga=1):
    A=emp('brazo',(s*x,0,z),P); q=[(s*a,b,c) for a,b,c in pose]
    tube(q,.058*k,piel,A,[1.15,.9,.72])
    if manga: tube([q[0],q[1],[a+(b-a)*manga for a,b in zip(q[1],q[2])]] if manga>.3 else [q[0],[a+(b-a)*.5 for a,b in zip(q[0],q[1])]],.074*k,tela,A,[1.2,1,.92] if manga>.3 else [1.25,1.1])
    sph((-s*.012,0,-.012),(.092*k,.088*k,.092*k) if manga else (.072*k,)*3,tela if manga else piel,A)
    H=emp('mano',q[2],A); d=Vector(q[2])-Vector(q[1]); H.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); mano(H,s,piel,k); return A,H
BAJO=[(0,0,0),(.13,.02,-.36),(.14,-.10,-.68)]; CADERA=[(0,0,0),(.27,.06,-.30),(.04,-.13,-.50)]; PECHO=[(0,0,0),(.13,-.02,-.36),(-.10,-.30,-.20)]
def hombre(nm,piel,traje,camisa,corb,L=BAJO,R=BAJO):
    P=emp(nm); t=mat('tr'+traje,traje,rough=.8,sheen=.4,bump=.08); z=mat('zap','1B1210',rough=.2,coat=.8); ca=mat('ca'+camisa,camisa,rough=.7)
    for s in(-1,1):
        tube([(s*.13,0,1.05),(s*.145,-.02,.56),(s*.15,.02,.10)],.115,t,P,[1.25,.92,.78]); sph((s*.16,-.09,.055),(.082,.19,.06),z,P)
    B=emp('cuerpo',(0,0,1.0),P)
    perfil([(-.12,.10,0),(-.09,.235,0),(.0,.272,0),(.16,.26,0),(.38,.31,0),(.58,.38,0),(.70,.36,0),(.76,.20,0),(.78,.10,0)],t,B)
    # camisa en V, solapas y corbata
    def tri(pts,m,y=.0,g=.012):
        me=bpy.data.meshes.new('v'); me.from_pydata(pts,[],[tuple(range(len(pts)))]); o=bpy.data.objects.new('v',me); C.collection.objects.link(o)
        q=o.modifiers.new('s','SOLIDIFY'); q.thickness=g; b=o.modifiers.new('b','BEVEL'); b.width=.004; return put(o,m,B,False)
    tri([(-.12,-.165,.76),(.12,-.165,.76),(.09,-.245,.6),(0,-.215,.26),(-.09,-.245,.6)],ca)
    so=mat('so'+traje,traje,rough=.35,coat=.2)
    for s in(-1,1): tri([(s*.12,-.16,.77),(s*.21,-.225,.60),(s*.16,-.25,.53),(s*.01,-.235,.24),(s*.085,-.262,.58)][::s],so); box((s*.05,-.18,.745),(.10,.03,.05),ca,B,(.3,s*.45,0),.012)
    c=mat('co'+corb,corb,rough=.45); sph((0,-.215,.70),(.032,.025,.03),c,B); tube([(0,-.235,.67),(0,-.262,.52),(0,-.245,.30)],.03,c,B,[.6,1.1,1.2])
    for k in(.18,.06): sph((0,-.178,k),(.016,.01,.016),z,B)
    tube([(0,0,.74),(0,-.01,.96)],.095,piel,B)
    r=dict(raiz=P,cuerpo=B,br=[brazoH(B,s,.325,.60,piel,t,p,1.08,.93) for s,p in((-1,L),(1,R))]); r['cab']=emp('cab',(0,-.02,1.28),B); return r
def mujer(nm,piel,tela,L=CADERA,R=BAJO,largo=.52,tac='1B1210'):
    P=emp(nm); t=mat('ve'+tela,tela,rough=.42,sheen=.5,coat=.15); z=mat('tac'+tac,tac,rough=.15,coat=1)
    for s in(-1,1):
        tube([(s*.115,0,1.0),(s*.12,-.02,.56),(s*.115,.03,.15)],.09,piel,P,[1.35,.82,.5]); sph((s*.115,-.05,.08),(.058,.15,.05),z,P,(.32,0,0)); tube([(s*.115,.09,.12),(s*.115,.105,0)],.018,z,P,[1.3,.6])
    B=emp('cuerpo',(0,0,1.0),P)
    perfil([(largo-1,.235,0),(largo-.99,.245,0),(-.18,.285,0),(0,.30,0),(.13,.235,0),(.25,.185,0),(.38,.225,-.01),(.50,.25,-.03),(.565,.235,-.02)],t,B)
    perfil([(.50,.225,0),(.60,.255,0),(.67,.25,0),(.72,.15,0),(.76,.08,0)],piel,B)
    for s in(-1,1): tube([(s*.17,-.12,.55),(s*.17,-.06,.70),(s*.16,.10,.60)],.016,t,B)
    tube([(0,0,.70),(0,-.01,.96)],.068,piel,B)
    r=dict(raiz=P,cuerpo=B,br=[brazoH(B,s,.235,.645,piel,t,p,.82,0) for s,p in((-1,L),(1,R))]); r['cab']=emp('cab',(0,-.02,1.24),B); return r
def mango(nm='Mango'):
    m=mat('mango','FF9A1F','E8452C',sss=.28,coat=.4,rough=.34,esc=1.3,bump=.06); r=hombre(nm,m,'1F2A4D','FFFFFF','C81E3A',PECHO,BAJO); H=r['cab']
    F=lambda v:Vector((v.x*(.36+.03*v.z)+.05*v.z*v.z,v.y*.33,v.z*.45)); sph((0,0,.06),1,m,H,f=F,seg=72)
    tube([(.05,0,.48),(.07,0,.60)],.03,mat('rama','5B3A16',rough=.8),H); g=mat('hoja','3E9B35','7CCB4A',sss=.25,rough=.45,esc=3,bump=.2)
    for a,l in((1.2,.36),(-1.0,.3),(.2,.26)): leaf((.06,0,.53),l,.075,g,H,(-.5,a,0),.2)
    r.update(cara(H,-.262,.13,.128,.135,'5A3414',m,False,'5A2208',.095,-.315,-.215,.03)); return r
def sandia(nm='Sandia'):
    def g(v): a=math.atan2(v.y,v.x); return .5+.5*math.sin(a*9+1.1*math.sin(v.z*9)+.4*math.sin(v.z*21))
    ca=mat('sandia','8FD46A','1F7A35',attr=True,coat=.55,rough=.28,sss=.15); m=mat('sandP','8FD46A',coat=.4,rough=.3,sss=.2)
    r=mujer(nm,m,'E8204A'); H=r['cab']; F=lambda v:Vector((v.x*.40,v.y*.36,v.z*.39)); q=lambda v:g(v)*min(1,max(0,(abs(v.x)-.52)*6)+max(0,(abs(v.z)-.66)*6)+(1 if v.y>0 else 0))
    sph((0,0,.04),1,ca,H,f=F,seg=160,g=q)
    # melena de pulpa ondulada con semillas
    p=mat('pelo','E8274B','FF6A7E',rough=.38,coat=.35,sss=.2,esc=3)
    for i in range(13):
        a=math.pi*(-.02+i/12*1.04); x,y=math.cos(a),math.sin(a); w=.05*(-1)**i
        tube([(x*.10,y*.05-.06,.42),(x*.37,y*.33-.05,.27),(x*.45+w,y*.40,-.02),(x*.40-w,y*.42,-.32),(x*.44+w,y*.38,-.56)],.085,p,H,[.7,1,1.1,.9,.06])
    for s in(-1,1): tube([(s*.02,-.20,.41),(s*.20,-.30,.33),(s*.37,-.22,.14),(s*.43,-.12,-.10)],.07,p,H,[.7,1,.9,.08])
    k=mat('semN','1A1010',rough=.2,coat=1)
    for s in(-1,1): tor((s*.36,-.2,-.24),.045,.011,mat('oro','FFC84A',metal=1,rough=.2),H,(math.pi/2,0,.4))
    r.update(cara(H,-.285,.07,.135,.142,'2F8F6B',m,True,'5E1020',.085,-.325,-.215,.02)); lb=mat('labio','D81E48',rough=.2,coat=.8,sss=.2); r['boca'].children[1].data.materials[0]=lb
    return r
def higo(nm='Higo'):
    m=mat('higo','5A2A6E','8E3F7F',sss=.25,coat=.3,rough=.4,esc=2.2,bump=.1); r=hombre(nm,m,'7A1626','15121A','E0B040',BAJO,CADERA); H=r['cab']
    F=lambda v:Vector((v.x*.40*(1-.42*max(0,v.z)**1.6),v.y*.36*(1-.42*max(0,v.z)**1.6),v.z*.40+max(0,v.z)**3*.14)); sph((0,0,.02),1,m,H,f=F,seg=72)
    tube([(0,0,.50),(.02,0,.62),(.07,0,.70)],.045,mat('hojaH','6E9B3A',rough=.6),H,[1.3,.9,.8])
    r.update(cara(H,-.28,.06,.125,.138,'8A6A1E',m,False,'1E0A26',.095,-.33,-.225,.032)); b=mat('bigote','1E0A26',rough=.6)
    for s in(-1,1): tube([(s*.005,-.40,-.115),(s*.09,-.385,-.125),(s*.17,-.33,-.075)],.024,b,H,[1,1.1,.2])
    return r
TODOS=dict(mango=mango,sandia=sandia,higo=higo)
