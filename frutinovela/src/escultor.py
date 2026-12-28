# Escultor: formas orgánicas con campos de distancia (SDF) fusionados -> malla única. Frente hacia -Y, Z arriba.
import numpy as np, bpy, math
from skimage.measure import marching_cubes
import frutas as fr
from mathutils import Vector
A=np.array; C=bpy.context
def ell(p,c,r): q=(p-A(c,'f'))/A(r,'f'); k0=np.sqrt((q*q).sum(-1))+1e-6; q=q/A(r,'f'); return k0*(k0-1)/(np.sqrt((q*q).sum(-1))+1e-6)
def esf(p,c,r): q=p-A(c,'f'); return np.sqrt((q*q).sum(-1))-r
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=A(a,'f'); ba=A(b,'f')-a; pa=p-a; h=np.clip((pa@ba)/(ba@ba+1e-9),0,1); q=pa-h[...,None]*ba; return np.sqrt((q*q).sum(-1))-(ra+(rb-ra)*h)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def malla(n,f,lo,hi,res,mat,col=None,par=None,suave=2):
    lo,hi=A(lo,'f'),A(hi,'f'); N=np.ceil((hi-lo)/res).astype(int)+1; ax=[lo[i]+np.arange(N[i])*res for i in range(3)]; F=np.empty(N,'f')
    for i in range(0,N[0],24): F[i:i+24]=f(np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1).astype('f'))
    v,t,_,_=marching_cubes(F,0,spacing=(res,)*3,gradient_direction='ascent'); v+=lo
    if np.einsum('ij,ij->',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]]))<0: t=t[:,::-1]
    for _ in range(suave): # suavizado laplaciano
        e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); s=np.zeros_like(v); np.add.at(s,e[:,0],v[e[:,1]]); c=np.bincount(e[:,0],minlength=len(v))[:,None]; v=v*.5+.5*s/np.maximum(c,1)
    me=bpy.data.meshes.new(n); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.astype('f').ravel()); me.loops.add(t.size); me.loops.foreach_set('vertex_index',t.astype('i').ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start',np.arange(0,t.size,3,dtype='i')); me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth',np.ones(len(t),bool))
    if col is not None:
        c=np.ones((len(v),4),'f'); c[:,:3]=col(v); a=me.attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',c.ravel())
    o=bpy.data.objects.new(n,me); C.collection.objects.link(o); me.materials.append(mat); o.parent=par; return o
rgb=lambda h:A(fr.lin(h)[:3])
def mez(a,b,t): return a+(b-a)*np.clip(t,0,1)[:,None]
def mat_piel(n,sss=.35,rough=.42,coat=.25,poros=.10,esc=70):
    if n in fr.M: return fr.M[n]
    m=fr.mat(n,'FFFFFF',rough=rough,sss=sss,coat=coat); T=m.node_tree; N=T.nodes; b=N['Principled BSDF']; b.inputs['Coat Roughness'].default_value=.3; b.inputs['Subsurface Scale'].default_value=.05
    a=N.new('ShaderNodeAttribute'); a.attribute_name='col'; T.links.new(a.outputs['Color'],b.inputs['Base Color'])
    t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=esc; t.inputs['Detail'].default_value=3; o=N.new('ShaderNodeTexCoord'); u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=poros; u.inputs['Distance'].default_value=.006
    T.links.new(o.outputs['Object'],t.inputs['Vector']); T.links.new(t.outputs['Fac'],u.inputs['Height']); T.links.new(u.outputs[0],b.inputs['Normal']); return m
def mat_tela(n,c,c2,trama=260,sheen=.6,rough=.8,sat=0):
    if n in fr.M: return fr.M[n]
    m=fr.mat(n,c,rough=rough,sheen=sheen); T=m.node_tree; N=T.nodes; b=N['Principled BSDF']; b.inputs['Sheen Tint'].default_value=fr.lin(c2); o=N.new('ShaderNodeTexCoord'); w=[]
    for d in 'XZ': k=N.new('ShaderNodeTexWave'); k.bands_direction=d; k.inputs['Scale'].default_value=trama/6; k.inputs['Distortion'].default_value=.6; T.links.new(o.outputs['Object'],k.inputs['Vector']); w.append(k)
    x=N.new('ShaderNodeMath'); x.operation='MULTIPLY'; [T.links.new(k.outputs['Fac'],x.inputs[i]) for i,k in enumerate(w)]
    z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=5; T.links.new(o.outputs['Object'],z.inputs['Vector'])
    y=N.new('ShaderNodeMath'); y.operation='MULTIPLY_ADD'; y.inputs[1].default_value=.25; T.links.new(x.outputs[0],y.inputs[0]); T.links.new(z.outputs['Fac'],y.inputs[2])
    u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.35; u.inputs['Distance'].default_value=.02; T.links.new(y.outputs[0],u.inputs['Height']); T.links.new(u.outputs[0],b.inputs['Normal'])
    if sat: b.inputs['Anisotropic'].default_value=.6; b.inputs['Coat Weight'].default_value=sat; b.inputs['Coat Roughness'].default_value=.35
    return m
def mat_pelo(n,c,c2,rough=.32):
    if n in fr.M: return fr.M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; N=T.nodes; N.remove(N['Principled BSDF']); h=N.new('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'; h.inputs['Roughness'].default_value=rough; h.inputs['Radial Roughness'].default_value=.45; h.inputs['Random Roughness'].default_value=.2
    i=N.new('ShaderNodeHairInfo'); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=fr.lin(c); x.inputs[7].default_value=fr.lin(c2); T.links.new(i.outputs['Random'],x.inputs[0]); T.links.new(x.outputs[2],h.inputs['Color']); T.links.new(h.outputs[0],N['Material Output'].inputs['Surface']); fr.M[n]=m; return m
def pelo(n,G,R,porg,m,par,grosor=.0022,seed=1,enro=.012,punta=.35):
    """mechones: G guías [k][puntos,3], R radio de cada mechón; porg hebras por guía"""
    g=np.random.default_rng(seed); P=[]; n_p=G[0].shape[0]; t=np.linspace(0,1,n_p)
    for q,r in zip(G,R):
        d=g.normal(size=(porg,3)); d/=np.linalg.norm(d,axis=1)[:,None]; d*=(g.random((porg,1))**.5)*r; e=np.sin(math.pi*np.clip(t*.85+.12,0,1))**.7*(1-punta)+punta*(1-t)
        f=g.random((porg,1))*6.28; rz=np.stack([np.sin(t*14+f),np.cos(t*14+f),np.sin(t*9+f)],-1)*enro*g.random((porg,1,1))*t[None,:,None]
        P.append(q[None]+d[:,None,:]*e[None,:,None]+rz)
    P=np.concatenate(P).astype('f'); h=bpy.data.hair_curves.new(n); h.add_curves([n_p]*len(P)); h.attributes['position'].data.foreach_set('vector',P.ravel())
    a=h.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',np.tile(grosor*(1-t**3*.85),len(P)).astype('f')); o=bpy.data.objects.new(n,h); C.collection.objects.link(o); h.materials.append(m); o.parent=par; return o
def curva(ps,n=16): # Catmull-Rom
    p=A(ps,'f'); p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); out=[]
    for u in np.linspace(0,len(ps)-1-1e-4,n): i=int(u); t=u-i; a,b,c,d=p[i:i+4]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return A(out)
def ojo(par,p,e,iris,iris2,mira=(0,0)):
    O=fr.emp('ojo',p,par); G=fr.emp('mira',(0,0,0),O); G.rotation_euler=(mira[1],0,mira[0]); ci,c2=rgb(iris),rgb(iris2)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=e,segments=192,ring_count=96,rotation=(math.pi/2,0,0)); o=C.object; bpy.ops.object.transform_apply(rotation=True); n=len(o.data.vertices); v=np.empty(n*3,'f'); o.data.vertices.foreach_get('co',v); v=v.reshape(-1,3)
    a=np.arctan2(np.hypot(v[:,0],v[:,2]),-v[:,1]); th=np.arctan2(v[:,2],v[:,0]); ri,rp=.68,.32; f=.5+.5*np.sin(th*31+3*np.sin(th*7))*np.sin(th*17+1.3); u=np.clip((a-rp)/(ri-rp),0,1)
    k=mez(ci*.55,c2,(1-u)*.75+.35*f)*(.75+.5*np.clip(-np.sin(th),0,1))[:,None]; k=mez(k,k*.12,ss(.78,1,u)); k=mez(k,A([.002]*3),1-ss(rp-.02,rp+.02,a)); W=mez(A([.86,.85,.84]),A([.8,.55,.5]),ss(1.0,1.6,a)*.5); k=mez(k,W,ss(ri-.015,ri+.03,a))
    dent=np.where(a<ri,.10*e*np.cos(a/ri*math.pi/2),0); v=v*(1-dent/e)[:,None]; o.data.vertices.foreach_set('co',v.ravel()); at=o.data.attributes.new('col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[k,np.ones(n)].astype('f').ravel()); fr.put(o,mat_piel('ojoP',.05,.25,0,0),G)
    m=fr.M.get('cornea')
    if not m:
        m=bpy.data.materials.new('cornea'); m.use_nodes=True; T=m.node_tree; N=T.nodes; N.remove(N['Principled BSDF']); x=N.new('ShaderNodeMixShader'); t=N.new('ShaderNodeBsdfTransparent'); s=N.new('ShaderNodeBsdfGlossy'); s.inputs['Roughness'].default_value=.03; l=N.new('ShaderNodeFresnel'); l.inputs[0].default_value=1.45
        T.links.new(l.outputs[0],x.inputs[0]); T.links.new(t.outputs[0],x.inputs[1]); T.links.new(s.outputs[0],x.inputs[2]); T.links.new(x.outputs[0],N['Material Output'].inputs[0]); fr.M['cornea']=m
    def cf(q): b=max(0,-q.y-.78)/.22; q=q*1.012; q.y-=.09*b*b; return q
    fr.sph((0,0,0),e,m,G,f=cf,seg=96)
    fr.sph((-e*.27,-e*1.06,e*.30),(e*.11,e*.03,e*.13),fr.mat('brillo','FFFFFF',emit=5),O); return G
class Cabeza:
    """cfg: base(p)->sdf, piel(v)->rgb, ojos (x,z,e), boca (z,w), labio, etc."""
    def __init__(s,par,base,piel,mp,ox=.135,oz=.06,e=.115,bz=-.185,bw=.095,nz=-.075,labio=None,lg=.016,iris='6B3E12',iris2='D8902A',res=.006,abierto=.3,sonrisa=.03,parpado=.25,sombra=None,nariz=(.036,.05,.03),lado=0,dentro=.62,mejilla=.09,mira=(0,0)):
        s.b=lambda p:smin(smin(base(p),ell(p,(.185,-.19,-.115),(mejilla,.09,.08)),.12),ell(p,(-.185,-.19,-.115),(mejilla,.09,.08)),.12); by=s.sup(s.b,0,nz); sy=s.sup(s.b,ox,oz); E=[A([k*ox,sy+e*dentro,oz],'f') for k in(-1,1)]; s.E=E; s.e=e
        def cara0(p):
            d=smin(s.b(p),ell(p,(0,by-.004,nz),nariz),.05); d=smin(d,ell(p,(0,by+.0,nz+.09),(.02,.03,.09)),.05)
            return d
        s.c0=cara0; o=abierto; xs=np.linspace(-1,1,11); ys=A([s.sup(cara0,x*bw,bz) for x in xs]); al=lambda x:sonrisa*np.abs(x)**1.7+lado*x; up=lambda x:bz+al(x)+(1-x*x)*(.004+.022*o)-.006*np.exp(-(x/.16)**2); lw=lambda x:bz+al(x)-(1-x*x)*(.004+.085*o)
        s.up,s.lw=up,lw; yb=np.poly1d(np.polyfit(xs*bw,ys,4)); s.yb=yb
        def f(p):
            d=cara0(p)
            for c in E: d=smax(d,-esf(p,c,e*1.02),.05); d=smin(d,esf(p,c,e*1.15),.035)
            for c in E:
                k=1 if c[0]>0 else -1; z=p[...,2]-c[2]-.10*k*(p[...,0]-c[0]); q=np.stack([p[...,0],p[...,1],c[2]+z],-1); d=smax(d,-ell(q,(c[0],c[1]-e*.95,c[2]-.02*e),(e*1.0,e*.95,e*.90)),.012); d=np.maximum(d,-esf(p,c,e*1.035))
            for g,r,h in((up,lg*.92,1),(lw,lg*1.12,-1)):
                for i in range(len(xs)-1):
                    x0,x1=xs[i],xs[i+1]; T=lambda x:.42+.58*(1-abs(x)**3); d=smin(d,cap(p,(x0*bw,yb(x0*bw)-.003,g(x0)+h*r*.5),(x1*bw,yb(x1*bw)-.003,g(x1)+h*r*.5),r*T(x0),r*T(x1)),.014)
            X=p[...,0]/bw; Y=yb(np.clip(p[...,0],-bw,bw)); hu=np.maximum(np.maximum(p[...,2]-up(X),lw(X)-p[...,2]),np.maximum((np.abs(X)-.97)*bw,p[...,1]-Y-.12)); return smax(d,-hu,.007)
        lab=rgb(labio) if labio else None
        def col(v):
            c=piel(v); X=v[:,0]/bw; Y=yb(np.clip(v[:,0],-bw,bw)); T=.42+.58*(1-np.clip(np.abs(X),0,1)**3); 
            m=(1-ss(.5,1,(v[:,2]-up(X))/(lg*2.0*T)))*(1-ss(.5,1,(lw(X)-v[:,2])/(lg*2.3*T)))*(np.abs(X)<1.02)*(v[:,1]<Y+.05); c=mez(c,lab if lab is not None else c*A([.80,.52,.5]),m*(1 if labio else .55))
            for k in(-1,1): c=mez(c,mez(c,rgb('FF5A5A'),np.ones(len(v))),.30*np.exp(-(((v[:,0]-k*.2)/.075)**2+((v[:,2]+.10)/.055)**2))*(v[:,1]<0))
            if sombra:
                for q in E: d=np.linalg.norm(v-q,axis=1)/e; c=mez(c,rgb(sombra),.75*(1-ss(1.1,1.32,d))*ss(.25,.6,(v[:,2]-q[2])/e))
            de=(v[:,1]>Y+.022)&(v[:,2]<up(X)+.03)&(v[:,2]>lw(X)-.03)&(np.abs(X)<1.05)&(v[:,1]<Y+.16); c[de]=rgb('5A0E18'); return c
        lo,hi=(-.52,-.55,-.55),(.52,.52,.72); s.o=malla('cabeza',f,lo,hi,res,mp,col,par)
        t=fr.mat('diente','FFFAF0',rough=.18,coat=.7,sss=.1); yo=float(yb(0)); 
        if o>.08:
            fd=lambda p:np.maximum(np.maximum(np.abs(p[...,1]-yb(np.clip(p[...,0],-bw,bw))-.034)-.010,np.abs(p[...,0])-bw*.80),np.maximum(p[...,2]-up(p[...,0]/bw)-.02,up(p[...,0]/bw)-.026-p[...,2]))-.002
            malla('dientes',fd,(-.13,yo-.08,bz-.1),(.13,yo+.16,bz+.12),.004,t,None,par,1); fr.sph((0,yo+.062,float(lw(0))+.012),(bw*.62,.05,.026),fr.mat('lengua2','E2505E',rough=.3,sss=.3,coat=.5),par)
        s.G=[]; s.parp=[]
        for c in E:
            s.G.append(ojo(par,tuple(map(float,c)),e,iris,iris2,mira)); L=fr.emp('parpado',tuple(map(float,c)),par); s.parp.append(L); pc=piel(A([[c[0],c[1]-e,c[2]]]))[0] if not sombra else rgb(sombra)
            n='par'+par.name
            if n not in fr.M: m=fr.mat(n,'FFFFFF',rough=.45,sss=.2); m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*pc,1)
            fr.sph((0,0,0),e*1.028,fr.M[n],L,f=lambda q:Vector((q.x,q.y,max(q.z,0))),seg=96); L.rotation_euler.x=math.radians(-50+72*parpado)
    def sup(s,f,x,z):
        y=np.linspace(-.7,.1,400,dtype='f'); d=f(np.stack([np.full(400,x,'f'),y,np.full(400,z,'f')],-1)); i=np.argmax(d<0); return float(y[i])
    def cejas(s,par,m,alto=.165,largo=.115,ang=(0,0),gr=.017,n=340,arco=.03):
        g=np.random.default_rng(5)
        for k,a in zip((-1,1),ang):
            J=fr.emp('ceja',(0,0,0),par); G=[]
            for i in range(n):
                t=g.random(); x=k*(.045+t*largo*1.55); z=s.E[0][2]+alto+arco*math.sin(math.pi*min(1,t*1.15))-.02*t+a*(t-.5)+g.normal()*gr*.45*(1-.55*t); y=s.sup(s.c0,x,z)-.004; d=A([k*.035,-.004,.012*(1-2.2*t)]); p=A([x,y,z]); G.append(np.stack([p,p+d*.5+A([0,-.007,0]),p+d]))
            q=fr.emp; P=np.stack(G).astype('f'); h=bpy.data.hair_curves.new('ceja'); h.add_curves([3]*n); h.attributes['position'].data.foreach_set('vector',P.ravel()); b=h.attributes.new('radius','FLOAT','POINT'); b.data.foreach_set('value',np.tile(A([.0036,.003,.0006],'f'),n)); o=bpy.data.objects.new('ceja',h); C.collection.objects.link(o); h.materials.append(m); o.parent=J
    def pestanas(s,par,l=.05,n=9):
        m=fr.mat('pest2','120806',rough=.4)
        for c,L in zip(s.E,s.parp):
            k=1 if c[0]>0 else -1; e=s.e*1.03
            for i in range(n):
                t=i/(n-1); a=math.radians(-62+t*150)*k; w=.45+.75*t; p=Vector((math.sin(a)*e,-math.cos(a)*e,.0)); d=Vector((math.sin(a)*.8+k*.25*t,-math.cos(a)*.7-.25,0)).normalized(); fr.tube([p,p+d*l*w*.55+Vector((0,0,.10*l)),p+d*l*w+Vector((0,0,.55*l*w))],.0042,m,L,[1.2,.9,.12])
def mano_sdf(p,m,d,lado,pal,k=1.,cierre=.35):
    """m muñeca, d dirección, lado vector hacia el pulgar, pal normal de la palma"""
    d,l,n=[A(x,'f')/np.linalg.norm(x) for x in(d,lado,pal)]; m=A(m,'f'); q=lambda a,b,c:m+k*(d*a+l*b+n*c); r=cap(p,q(.02,.018,0),q(.075,.026,0),.021*k,.020*k); r=smin(r,cap(p,q(.02,-.012,0),q(.072,-.022,0),.021*k,.019*k),.03)
    for i,(b,L) in enumerate([(.033,.062),(.012,.072),(-.010,.067),(-.031,.052)]):
        a,g=q(.082,b,.002),[]; an=cierre*.6+.08*i; u=[a]
        for j,f in enumerate((.42,.33,.25)): an2=an*(1+j*.8); v=u[-1]+k*L*f*1.12*(d*math.cos(an2)+n*math.sin(an2)+l*b*1.6*(1-cierre)); u.append(v)
        c=np.minimum(np.minimum(cap(p,u[0],u[1],.0125*k,.0115*k),cap(p,u[1],u[2],.0115*k,.0105*k)),cap(p,u[2],u[3],.0105*k,.0095*k)); r=smin(r,c,.010)
    t=smin(cap(p,q(.022,.03,.004),q(.055,.058,.018),.017*k,.0135*k),cap(p,q(.055,.058,.018),q(.088,.064,.030),.0135*k,.011*k),.01); return smin(r,t,.018)
