# Personajes de la frutinovela: Blender (bpy), Z arriba, frente hacia -Y. Cada personaje es un Empty con partes animables.
import bpy, math, random
from mathutils import Vector, noise
C=bpy.context; M={}
def lin(h): return [((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in (int(h[i:i+2],16)/255 for i in(0,2,4))]+[1]
def mat(n,c,c2=None,rough=.38,sss=0,coat=0,metal=0,emit=0,esc=4,bump=0,attr=False,trans=0,sheen=0):
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; N=T.nodes; b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.45,.25); b.inputs['Subsurface Scale'].default_value=.12
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
    if c2:
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=lin(c); x.inputs[7].default_value=lin(c2)
        if attr: a=N.new('ShaderNodeAttribute'); a.attribute_name='g'; T.links.new(a.outputs['Fac'],x.inputs[0])
        else:
            o=N.new('ShaderNodeTexCoord'); a=N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=esc; a.inputs['Detail'].default_value=4
            r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.42; r.inputs[2].default_value=.68
            T.links.new(o.outputs['Object'],a.inputs['Vector']); T.links.new(a.outputs['Fac'],r.inputs[0]); T.links.new(r.outputs[0],x.inputs[0])
        T.links.new(x.outputs[2],b.inputs['Base Color'])
    if bump:
        o=N.new('ShaderNodeTexCoord'); a=N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=38; u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.02
        T.links.new(o.outputs['Object'],a.inputs['Vector']); T.links.new(a.outputs['Fac'],u.inputs['Height']); T.links.new(u.outputs[0],b.inputs['Normal'])
    M[n]=m; return m
def put(o,m,par,smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth: o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if par: o.parent=par
    return o
def emp(n,p=(0,0,0),par=None):
    o=bpy.data.objects.new(n,None); C.collection.objects.link(o); o.location=p; o.parent=par; return o
def sph(p,s,m,par=None,rot=(0,0,0),f=None,seg=32,g=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=seg,ring_count=seg//2); o=C.object
    v=o.data.vertices
    if g:
        a=o.data.attributes.new('g','FLOAT','POINT'); a.data.foreach_set('value',[g(q.co.copy()) for q in v])
    for q in v: q.co=f(q.co.copy()) if f else q.co
    o.location=p; o.scale=s if hasattr(s,'__len__') else (s,)*3; o.rotation_euler=rot; return put(o,m,par)
def tube(pts,r,m,par=None,taper=None):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; c.resolution_u=10
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(s.bezier_points,pts)): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=taper[i] if taper else 1
    o=bpy.data.objects.new('t',c); C.collection.objects.link(o); c.materials.append(m); o.parent=par; return o
def tor(p,R,r,m,par=None,rot=(0,0,0),s=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=48,minor_segments=14); o=C.object; o.location=p; o.rotation_euler=rot; o.scale=s; return put(o,m,par)
def box(p,s,m,par=None,rot=(0,0,0),bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1); o=C.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False); o.location=p; o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4
    return put(o,m,par,False)
def leaf(p,l,w,m,par,rot,curl=.35):
    def f(v): t=(v.z+1)/2; k=math.sin(math.pi*min(1,t**.7))*.9+.1*(1-t); return Vector((v.x*w*k,v.y*w*.16-curl*l*t*t+abs(v.x)*w*.3*k*-1,t*l))
    return sph(p,1,m,par,rot,f,24)
E0=dict(iris='5A3414')
def cara(P,y,z,e=.23,dx=.23,iris='5A3414',piel='C',pest=False,ceja='3A2010',boca=.17,my=None,mz=-.36,cg=.035,by=0):
    """ojos, párpados, cejas y boca; y,z = superficie frontal"""
    W=mat('ojo','FFFFFF',rough=.08,coat=1,sss=.05); K=mat('pup','050505',rough=.05,coat=1); I=mat('iris'+iris,iris,rough=.12,coat=1); H=mat('brillo','FFFFFF',emit=4)
    R={'ojos':[],'parp':[],'cejas':[]}
    for s in(-1,1):
        E=emp('ojo',(s*dx,y,z),P); G=emp('mira',(0,0,0),E); R['ojos'].append(G)
        sph((0,0,0),(e,e*.72,e*1.12),W,E,seg=96)
        sph((0,-e*.40,0),(e*.60,e*.37,e*.66),I,G,seg=96); sph((0,-e*.60,0),(e*.36,e*.22,e*.42),K,G,seg=64); sph((-e*.2,-e*.80,e*.24),e*.12,H,G); sph((e*.17,-e*.80,-e*.17),e*.05,H,G)
        L=emp('parpado',(0,0,0),E); R['parp'].append(L)
        def cap(v): return Vector((v.x,v.y,max(v.z,0)))
        sph((0,.01,0),(e*1.13,e*1.11,e*1.27),piel,L,f=cap,seg=128); L.rotation_euler.x=math.radians(-38)
        if pest:
            for i in(0,1,2): a=.45+i*.38; tube([(s*e*1.0*math.sin(a),-e*.62*math.cos(a)-.02,.02),(s*e*1.28*math.sin(a),-e*.95*math.cos(a)-.04,.07+.02*i),(s*e*1.45*math.sin(a),-e*1.05*math.cos(a)-.04,.15+.02*i)],.013,mat('pest','1A0E08'),L,[1.2,1,.2])
        J=emp('ceja',(s*dx,y-e*.55,z+e*1.52),P); R['cejas'].append(J)
        tube([(-e*.85,.03,-.02),(0,-.02,.05),(e*.85,.03,-.02)],cg,mat('ceja'+ceja,ceja,rough=.8),J,[.6,1.15,.6])
    B=emp('boca',(0,(y if my is None else my),z+mz),P); R['boca']=B
    sph((0,.02,0),(boca,.09,boca*.72),mat('bocaI','4A0A10',rough=.5),B); tor((0,-.012,0),boca,.024,piel,B,(math.pi/2,0,0),(1,.74,1.6))
    def dn(v): return Vector((v.x,v.y,max(v.z,.35)))
    sph((0,-.03,0),(boca*.82,.055,boca*.62),mat('diente','FFFDF5',rough=.15,coat=1),B,f=dn); sph((0,-.045,-boca*.42),(boca*.55,.05,boca*.24),mat('lengua','E8505B',sss=.3,coat=.6),B)
    return R
def brazo(P,s,h,x,m,mano=.115,pts=None,y=-.05):
    A=emp('brazo',(s*x,0,h),P); q=pts or [(0,0,0),(s*.22,-.05,-.22),(s*.2,-.25,-.45)]
    tube(q,.062,m,A,[1.15,.95,.9]); H=emp('mano',q[-1],A); sph((0,0,0),(mano,mano*.8,mano),m,H)
    for i in range(3): a=(-.6+i*.6); sph((math.sin(a)*mano*1.0,-.02,-math.cos(a)*mano*1.05),(mano*.36,mano*.36,mano*.55),m,H,(0,-a,0))
    sph((-s*mano*.95,-.05,.02),(mano*.5,mano*.36,mano*.36),m,H); return A,H
def piernas(P,h,x,m,zap):
    for s in(-1,1): tube([(s*x,0,h),(s*x*1.1,-.02,h*.5),(s*x,0,.08)],.07,m,P); sph((s*x,-.07,.085),(.13,.21,.1),zap,P); 
def dirs(n):
    for i in range(n): z=1-2*(i+.5)/n; r=math.sqrt(1-z*z); a=i*2.39996; yield Vector((r*math.cos(a),r*math.sin(a),z))
def fresa(nm='Fresa'):
    P=emp(nm); B=emp('cuerpo',(0,0,1.02),P); m=mat('fresa','E8152B','FF4A3D',sss=.28,coat=.55,rough=.3,esc=2.5,bump=.12)
    F=lambda v:Vector((v.x*(.68+.2*v.z-.06*v.z*v.z),v.y*(.6+.17*v.z-.05*v.z*v.z),v.z*.76)); sph((0,0,0),1,m,B,f=F,seg=64)
    sm=mat('semilla','FFD35A',rough=.35,coat=.5)
    for d in dirs(120):
        p=F(d)
        if d.y<0 and abs(p.x)<.52 and -.3<p.z<.5 or d.z>.86: continue
        sph(p*1.0,(.022,.022,.038),sm,B,(0,0,0),seg=10).rotation_euler=d.to_track_quat('Y','Z').to_euler()
    g=mat('hoja','3E9B35','7CCB4A',sss=.25,rough=.45,esc=3,bump=.2)
    for i in range(9): a=i*math.tau/9; leaf((.05*math.cos(a),.05*math.sin(a),.76),.5+.1*(i%2),.16,g,B,(math.radians(80),0,a+math.pi/2),.14)
    tube([(0,0,.7),(.02,0,.86),(.1,0,.98)],.05,g,B,[1.2,.9,1])
    r=cara(B,-.60,.19,.235,.25,'2E7D4F',m,True,'5E0A12',.15,-.64,-.36)
    ch=mat('rubor','FF8C8C',sss=.3); 
    for s in(-1,1): sph((s*.44,-.52,-.08),(.085,.03,.06),ch,B,(0,0,s*.6))
    # moño y bata
    w=mat('lazo','FFF2F6','FFC7DA',sheen=.5,rough=.7,esc=9)
    for s in(-1,1): sph((-.36+s*.12,-.42,.70),(.13,.06,.095),w,B,(0,s*.4,0))
    sph((-.36,-.46,.70),.05,w,B)
    r['br']=[brazo(B,s,-.02,.62,m) for s in(-1,1)]; piernas(P,.42,.2,m,mat('zapF','FFF2F6',rough=.5)); r.update(raiz=P,cuerpo=B); return r
def platano(nm='Platano'):
    P=emp(nm); B=emp('cuerpo',(0,0,1.32),P); m=mat('platano','FFD21F','F7B500',sss=.3,coat=.35,rough=.36,esc=1.6,bump=.05); br=mat('punta','5B3A16',rough=.7)
    def F(v):
        a=math.atan2(v.y,v.x); t=v.z; h=max(0,t-.55)/.45; k=.46*(1+.035*math.cos(5*a+.5))*(1-.12*t); q=Vector((v.x*k+.16*t*t-.06,v.y*k*.95,t*1.12)); q.z+=.16*h*h; return q
    sph((0,0,0),1,m,B,f=F,seg=72)
    tube([(.05,0,.98),(.09,0,1.14),(.15,0,1.28),(.24,0,1.42)],.1,m,B,[2.35,1.45,.95,.8]); tube([(.23,0,1.40),(.27,0,1.47)],.09,br,B); sph((.09,0,-1.09),(.12,.12,.07),br,B)
    random.seed(4)
    for d in dirs(60):
        if d.y<0 and abs(d.x)<.75 or abs(d.z)>.85 or random.random()>.5: continue
        sph(F(d),(.012,random.uniform(.012,.03),random.uniform(.02,.05)),br,B,(0,0,math.atan2(d.y,d.x)),seg=10)
    r=cara(B,-.42,.42,.225,.215,'6B3E12',m,False,'4A2C0C',.15,-.43,-.40,.045)
    z=mat('camisa','2F6FDE','1E4FB0',rough=.75,sheen=.4,esc=30)
    def Cc(v): q=F(Vector((v.x,v.y,min(max(v.z,-.93),-.32)))); return Vector(((q.x-.02)*1.045+.02,q.y*1.045,q.z))
    sph((0,0,0),1,z,B,f=Cc,seg=72); w=mat('cuello','FFFFFF',rough=.7)
    for s in(-1,1): box((s*.11-.02,-.47,-.36),(.19,.035,.1),w,B,(.1,s*.5,s*-.12),.02)
    c=mat('corbata','E23B4A',rough=.5); sph((-.02,-.505,-.40),(.05,.035,.04),c,B); sph((-.02,-.50,-.60),(.065,.03,.17),c,B)
    r['br']=[brazo(B,s,-.38,.44,m) for s in(-1,1)]; piernas(P,.4,.17,m,mat('zapP','3B2314',rough=.3,coat=.6)); r.update(raiz=P,cuerpo=B); return r
def corona(B,z,n,l,m,ab=1,r0=.05):
    for k,(q,inc) in enumerate([(9,66),(8,44),(7,24),(4,8)]):
        for i in range(q): a=i*math.tau/q+k*.4; leaf((r0*math.cos(a),r0*math.sin(a),z+k*.03),l*(.75+.12*k),.075*n,m,B,(math.radians(inc*ab),0,a+math.pi/2),.28)
def pina_cuerpo(R,H,esc=9):
    def pat(v):
        a=math.atan2(v.y,v.x); t=math.asin(max(-1,min(1,v.z)))
        return abs(math.sin(esc*a/2+t*esc*.75))*abs(math.sin(esc*a/2-t*esc*.75))
    def F(v):
        c=1
        if v.y<0: c=min(1,max(0,(abs(v.x)-.5)*5)+max(0,(abs(v.z-.12)-.62)*5))
        k=1+(.09*pat(v)**.45-.05)*c+(1-c)*.02; return Vector((v.x*R*k,v.y*R*.95*k,v.z*H*k))
    return F,lambda v:pat(v)**.35 if F(v) else 0
def bebe(nm='Bebe'):
    P=emp(nm); B=emp('cuerpo',(0,0,.5),P); F,g=pina_cuerpo(.42,.46,10); m=mat('pinaB','C97A12','FFC93C',attr=True,sss=.3,coat=.35,rough=.4); sk=mat('pinaBp','FFC93C',sss=.3,coat=.3)
    sph((0,0,0),1,m,B,f=F,seg=128,g=lambda v:max(g(v),1 if v.y<0 and abs(v.x)<.55 and abs(v.z-.12)<.65 else 0))
    corona(B,.40,.95,.42,mat('hojaB','4DB04A','9BE06A',sss=.25,rough=.45,esc=4),1)
    r=cara(B,-.36,.06,.175,.165,'4A2A10',sk,False,'8A5210',.07,-.40,-.24,.022)
    sph((0,.02,-.27),(.37,.36,.2),mat('panal','FFFFFF','EAF4FF',rough=.85,sheen=.5),B)
    ch=mat('chupon','FF7FB0',rough=.25,coat=.8); C_=emp('chupon',(0,-.44,-.19),B); sph((0,0,0),(.105,.03,.075),ch,C_); tor((0,-.045,-.01),.05,.014,mat('chupon2','8FE3FF',rough=.2,coat=1),C_,(1.2,0,0)); r['chupon']=C_
    r['br']=[brazo(B,s,-.05,.38,sk,.075,[(0,0,0),(s*.09,-.06,-.02),(s*.14,-.14,.06)]) for s in(-1,1)]
    for s in(-1,1): sph((s*.17,-.3,-.40),(.09,.13,.09),sk,B)
    r.update(raiz=P,cuerpo=B); return r
def bebe2(nm='Bebe2'):
    # el bebé verdadero: fresita con copete de plátano
    P=emp(nm); B=emp('cuerpo',(0,0,.5),P); m=mat('fresaB','FF4A55','FF7A70',sss=.35,coat=.5,rough=.3,esc=2.5)
    F=lambda v:Vector((v.x*(.40+.10*v.z-.03*v.z*v.z),v.y*(.37+.09*v.z),v.z*.44)); sph((0,0,0),1,m,B,f=F,seg=64)
    sm=mat('semilla','FFD35A',rough=.35,coat=.5)
    for d in dirs(70):
        p=F(d)
        if d.y<0 and abs(p.x)<.33 and -.2<p.z<.3 or d.z>.86: continue
        sph(p,(.015,.015,.025),sm,B,seg=10).rotation_euler=d.to_track_quat('Y','Z').to_euler()
    g=mat('hoja','3E9B35','7CCB4A',sss=.25,rough=.45,esc=3,bump=.2)
    for i in range(7): a=i*math.tau/7; leaf((.03*math.cos(a),.03*math.sin(a),.44),.26,.09,g,B,(math.radians(80),0,a+math.pi/2),.14)
    y=mat('platano','FFD21F','F7B500',sss=.3,coat=.35,rough=.36,esc=1.6,bump=.05); br=mat('punta','5B3A16',rough=.7)
    for q in [((0,0,.42),(-.02,-.02,.6),(.06,-.06,.78)),((.05,0,.42),(.12,-.01,.55),(.24,-.05,.64)),((-.05,0,.42),(-.12,-.01,.55),(-.22,-.05,.62))]: tube(q,.055,y,B,[1.1,1.1,.55]); sph(q[-1],.036,br,B)
    r=cara(B,-.37,.08,.16,.165,'6B3E12',m,True,'8A1A22',.065,-.41,-.22,.02)
    ch=mat('rubor','FF9C9C',sss=.3)
    for s in(-1,1): sph((s*.27,-.33,-.08),(.055,.02,.04),ch,B,(0,0,s*.6))
    r['br']=[brazo(B,s,-.05,.36,m,.07,[(0,0,0),(s*.09,-.06,-.02),(s*.14,-.14,.06)]) for s in(-1,1)]
    r.update(raiz=P,cuerpo=B); return r
def pina(nm='DonPina'):
    P=emp(nm); B=emp('cuerpo',(0,0,1.3),P); F,g=pina_cuerpo(.62,.86,14); m=mat('pinaD','9A5A0C','F2AC26',attr=True,sss=.2,coat=.4,rough=.4); sk=mat('pinaDp','F2AC26',sss=.25,coat=.3)
    sph((0,0,0),1,m,B,f=F,seg=160,g=lambda v:max(g(v),1 if v.y<0 and abs(v.x)<.55 and abs(v.z-.12)<.65 else 0))
    corona(B,.78,1.5,.85,mat('hojaD','1F6B33','4C9C3C',sss=.15,rough=.4,esc=4),.9,.1)
    r=cara(B,-.54,.24,.2,.225,'2F8F4E',sk,False,'1C1008',.15,-.59,-.40,.06)
    for q in r['parp']: q.rotation_euler.x=math.radians(-8)
    k=mat('bigote','1C1008',rough=.55)
    for s in(-1,1): tube([(s*.02,-.66,.02),(s*.16,-.68,.03),(s*.30,-.62,-.03),(s*.37,-.58,.07)],.042,k,B,[1,1.2,.8,.15])
    t=mat('traje','241A3A','32264F',rough=.6,sheen=.4,esc=20)
    def Ct(v): q=F(Vector((v.x,v.y,min(max(v.z,-.97),-.40)))); return Vector((v.x*.68,v.y*.65,q.z*1.03))
    sph((0,0,0),1,t,B,f=Ct,seg=72); sph((0,-.58,-.44),(.05,.04,.05),mat('mono','E0203A',rough=.4),B)
    for s in(-1,1): sph((s*.11,-.575,-.44),(.09,.035,.065),mat('mono','E0203A'),B,(0,s*.2,0))
    r['br']=[brazo(B,s,-.36,.6,t) for s in(-1,1)]; piernas(P,.5,.24,t,mat('zapD','120C0A',rough=.15,coat=1)); r.update(raiz=P,cuerpo=B); return r
def limon(nm='DrLimon'):
    P=emp(nm); B=emp('cuerpo',(0,0,1.02),P); m=mat('limon','F4E12A','D6DE2E',sss=.3,coat=.45,rough=.35,esc=2,bump=.35)
    F=lambda v:Vector((v.x*.60,v.y*.55,v.z*.62+.17*v.z**9)); sph((0,0,0),1,m,B,f=F,seg=64)
    gl=mat('hoja','3E9B35','7CCB4A',sss=.25,rough=.45,esc=3,bump=.2); tube([(0,0,.74),(.02,0,.86)],.05,gl,B); leaf((0,0,.80),.42,.12,gl,B,(math.radians(65),0,-1.2),.2)
    r=cara(B,-.49,.16,.19,.215,'3B5B7A',m,False,'7A6A10',.13,-.53,-.36,.035)
    a=mat('armazon','20242C',rough=.2,coat=1)
    for s in(-1,1): tor((s*.215,-.69,.16),.225,.02,a,B,(math.pi/2,0,0)); tube([(s*.43,-.68,.18),(s*.56,-.3,.2)],.016,a,B)
    tube([(-.03,-.70,.2),(0,-.71,.22),(.03,-.70,.2)],.018,a,B)
    w=mat('bata','FFFFFF','EEF3FA',rough=.8,sheen=.4)
    def Cb(v): q=F(Vector((v.x,v.y,min(max(v.z,-.95),-.42)))); return Vector((q.x*1.07,q.y*1.07,q.z))
    sph((0,0,0),1,w,B,f=Cb,seg=64); e=mat('esteto','2B7FFF',rough=.3,coat=.6); tube([(-.34,-.42,-.24),(-.2,-.58,-.42),(0,-.60,-.50),(.2,-.58,-.42),(.34,-.42,-.24)],.022,e,B); sph((0,-.60,-.53),(.06,.03,.06),mat('metal','DDE3EA',metal=1,rough=.2),B)
    r['br']=[brazo(B,s,-.12,.55,w) for s in(-1,1)]; piernas(P,.42,.18,mat('pantD','6FB7C9',rough=.7),mat('zapL','FFFFFF',rough=.4)); r.update(raiz=P,cuerpo=B); return r
def abuela(nm='AbuelaPasa'):
    P=emp(nm); B=emp('cuerpo',(0,0,.92),P); m=mat('pasa','2E1030','7A3A6E',attr=True,sss=.2,coat=.5,rough=.35)
    def w(v): return abs(noise.noise(Vector((v.x*3.2,v.y*3.2,v.z*1.6))))*2
    def F(v): c=.35 if v.y<-.35 and abs(v.x)<.62 else 1; k=1-.17*c*max(0,.55-w(v)); return Vector((v.x*.54*k,v.y*.5*k,v.z*.58*k))
    sph((0,0,0),1,m,B,f=F,seg=128,g=lambda v:min(1,.25+w(v)))
    sk=mat('pasaP','7A3A6E',sss=.25,coat=.3); h=mat('canas','F1EEF5','CFC8DC',rough=.6,sheen=.6,esc=14)
    sph((0,.06,.40),(.47,.45,.27),h,B); sph((0,.08,.74),(.2,.2,.18),h,B); tor((0,.08,.62),.13,.03,mat('lazoA','E05A9A',rough=.5),B)
    r=cara(B,-.46,.08,.165,.19,'5B3A7A',sk,False,'E6E0EE',.12,-.47,-.31,.035)
    a=mat('oro','E8B23A',metal=1,rough=.2)
    for s in(-1,1): tor((s*.19,-.64,.07),.195,.013,a,B,(math.pi/2,0,0)); sph((s*.5,-.05,-.12),.045,mat('perla','FFF6EC',rough=.15,coat=1),B)
    tube([(-.03,-.65,.09),(.03,-.65,.09)],.012,a,B)
    c=mat('chal','E05A9A','B83A7A',rough=.85,sheen=.6,esc=18)
    def Cs(v): q=F(Vector((v.x,v.y,min(max(v.z,-.9),-.42)))); return Vector((q.x*1.13,q.y*1.13,q.z))
    sph((0,0,0),1,c,B,f=Cs,seg=64); sph((0,-.50,-.28),(.05,.03,.05),a,B)
    r['br']=[brazo(B,s,-.18,.5,sk) for s in(-1,1)]; piernas(P,.4,.16,sk,mat('zapA','5B3A7A',rough=.5)); r.update(raiz=P,cuerpo=B); return r
TODOS=dict(platano=platano,fresa=fresa,limon=limon,abuela=abuela,bebe=bebe,bebe2=bebe2,pina=pina)
