# Modela personajes y utilería en Blender y exporta assets/modelos.glb
# Uso: python modelos_blender.py salida.glb   (pip install bpy)
# Se modela en Z arriba, frente hacia -Y (glTF lo convierte a Y arriba, frente +Z)
import bpy, bmesh, math, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context
mats={}
def mat(name,hexc,rough=.35,metal=0,emit=0):
    if name in mats: return mats[name]
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    c=[int(hexc[i:i+2],16)/255 for i in (0,2,4)]
    lin=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
    b.inputs['Base Color'].default_value=lin
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit:
        b.inputs['Emission Color'].default_value=lin; b.inputs['Emission Strength'].default_value=emit
    mats[name]=m; return m
def fin(o,m,bev=.06,seg=3,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    C.view_layer.objects.active=o
    for x in C.selected_objects: x.select_set(False)
    o.select_set(True)
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(35)
        bpy.ops.object.modifier_apply(modifier='b')
    if smooth: bpy.ops.object.shade_auto_smooth(angle=math.radians(40)) if False else bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o
def box(p,s,m,bev=.06,rot=(0,0,0),seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=C.object; o.scale=s
    return fin(o,m,bev,seg)
def cyl(p,r,h,m,bev=.04,rot=(0,0,0),v=32,r2=None,seg=3):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=p,rotation=rot,vertices=v)
    return fin(C.object,m,bev,seg)
def sph(p,s,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=p,rotation=rot,segments=28,ring_count=16); C.object.scale=s
    return fin(C.object,m,0)
def tor(p,R,r,m,rot=(0,0,0),sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=36,minor_segments=12); C.object.scale=sc
    return fin(C.object,m,0)
def tube(pts,r,m,closed=False):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=4; cu.use_fill_caps=True
    s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3; s.use_cyclic_u=closed
    for q,p in zip(s.points,pts): q.co=(*p,1)
    o=bpy.data.objects.new('c',cu); C.collection.objects.link(o)
    for x in C.selected_objects: x.select_set(False)
    o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); o=C.object
    return fin(o,m,0)
def extr(outline,h,m,bev=.05,z=0):
    me=bpy.data.meshes.new('e'); bm=bmesh.new()
    f=bm.faces.new([bm.verts.new((x,y,z)) for x,y in outline])
    r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=bpy.data.objects.new('e',me); C.collection.objects.link(o)
    return fin(o,m,bev)
def group(name,objs,origin=(0,0,0)):
    for x in C.selected_objects: x.select_set(False)
    for o in objs: o.select_set(True)
    C.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=C.object; C.scene.cursor.location=origin; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.location=(0,0,0); o.name=name; o.data.name=name; return o

# paleta
piel=mat('piel','F3B98A',.45); negro=mat('negro','17171C',.3); blanco=mat('blanco','F7F7F7',.35)
azul=mat('azul','1F4FD6',.35); marino=mat('marino','16265C',.35); oro=mat('oro','FFC52E',.22,.75)
rojo=mat('rojo','E8262C',.3); rosa=mat('rosa','FF5FA8',.35); morado=mat('morado','8A3FE0',.5)
cafe=mat('cafe','4A2616',.5); gris=mat('gris','8B93A3',.4); plata=mat('plata','C9D0DC',.25,.8)
cana=mat('cana','E4E4EE',.55); vidrio=mat('vidrio','20283C',.08,.3); hule=mat('hule','23232A',.8)
luzR=mat('luzR','FF2030',.3,0,3); luzA=mat('luzA','2060FF',.3,0,3); luzB=mat('luzB','FFF3C4',.3,0,3)
suet=mat('sueter','FF7A1A',.9); crema=mat('crema','FFF0D0',.8); turq=mat('turquesa','19C8C0',.4)
madera=mat('madera','A9682F',.55); verde=mat('verde','3FBF4B',.6)

# ---------- cuerpo base (proporciones de figura de bloques) ----------
group('cabeza',[cyl((0,0,0),.62,1.16,None or mat('piel_base','F3B98A',.45),.2,v=48,seg=6)])
group('torso',[box((0,0,0),(2,1,2),mat('ropa_base','FFFFFF',.4),.07)])
group('brazo',[box((0,0,-.6),(.96,.96,1.98),mats['ropa_base'],.08)])          # pivote en hombro
group('mano',[box((0,0,-1.42),(.985,.985,.42),mat('piel_base','F3B98A',.45),.1)])
group('pierna',[box((0,0,-1),(.97,.97,1.98),mats['ropa_base'],.07)])
group('zapato',[box((0,-.07,-1.86),(1.0,1.16,.32),mat('zapato_base','FFFFFF',.4),.08)])

# ---------- Richi ----------
h=[sph((0,.06,.42),(.72,.72,.42),cafe)]
for i,(x,y,z,r) in enumerate([(-.42,-.46,.5,.15),(-.15,-.56,.5,.15),(.16,-.55,.51,.15),(.44,-.42,.49,.14),(-.62,-.05,.2,.2),(.62,-.05,.2,.2),(-.5,.42,.1,.26),(0,.6,.08,.28),(.5,.42,.1,.26)]):
    h.append(sph((x,y,z),(r,r,r*1.35),cafe))
group('pelo_richi',h)
g=[sph((0,.03,.62),(.76,.76,.46),rojo), extr([(math.cos(a)*.62,-.5-abs(math.sin(a))*.62) for a in [i*math.pi/20 for i in range(21)]],.09,rojo,.035,.56),
   sph((0,.03,1.07),(.1,.1,.06),blanco), extr([(x*.9,y*.9) for x,y in [(.02,.3),(-.2,-.06),(-.03,-.06),(-.1,-.32),(.2,.08),(.04,.08),(.14,.3)]],.1,oro,.02)]
R_=g[-1]; R_.location=(0,-.66,.9); R_.rotation_euler=(math.radians(66),0,0)
group('gorra',g)

# ---------- Mamá policía ----------
h=[sph((0,.1,.3),(.78,.76,.56),cafe), sph((-.6,.1,-.18),(.24,.42,.5),cafe), sph((.6,.1,-.18),(.24,.42,.5),cafe), sph((0,.5,-.1),(.62,.3,.62),cafe)]
for z,y,n in [(.62,-.38,3),(.82,.02,3),(.62,.44,3)]:
    for i in range(n):
        x=(i-(n-1)/2)*.5
        h.append(cyl((x,y,z),.21,.44,rosa,.05,rot=(0,math.pi/2,0)))
        for k in(-.14,0,.14): h.append(tor((x+k,y,z),.2,.03,blanco,rot=(0,math.pi/2,0)))
group('tubos',h)
g=[cyl((0,0,.98),.66,.22,marino,.05,v=40), cyl((0,0,1.2),.72,.3,marino,.1,r2=.86,v=40), cyl((0,0,.93),.68,.1,negro,.02,v=40),
   extr([(math.cos(a)*.62,-.42-abs(math.sin(a))*.58) for a in [i*math.pi/20 for i in range(21)]],.07,negro,.03,.86),
   cyl((0,-.80,1.2),.17,.08,oro,.03,rot=(math.pi/2,0,0),v=6)]
group('gorra_poli',g)
g=[]
for x in(-.29,.29): g+= [box((x,-.62,.08),(.5,.09,.32),negro,.09), box((x-.1,-.672,.13),(.05,.01,.2),blanco,0,rot=(0,.5,0))]
g+=[box((0,-.62,.14),(.2,.07,.07),negro,.02), box((-.58,-.3,.14),(.05,.66,.06),negro,.02), box((.58,-.3,.14),(.05,.66,.06),negro,.02)]
group('lentes',g)
# accesorios del torso: corbata, placa, cinturón, mandil
g=[box((0,-.53,-.86),(2.08,.12,.26),negro,.04), box((0,.53,-.86),(2.08,.12,.26),negro,.04), box((1.02,0,-.86),(.1,1.1,.26),negro,.03), box((-1.02,0,-.86),(.1,1.1,.26),negro,.03),
   box((0,-.6,-.86),(.36,.08,.3),oro,.04), box((0,-.54,.36),(.2,.06,.9),negro,.03), box((0,-.56,.85),(.26,.1,.2),negro,.04),
   box((-.62,-.53,.88),(.62,.08,.24),marino,.04,rot=(0,.25,0)), box((.62,-.53,.88),(.62,.08,.24),marino,.04,rot=(0,-.25,0)),
   cyl((.58,-.55,.32),.24,.08,oro,.03,rot=(math.pi/2,0,0),v=5), cyl((.58,-.6,.32),.11,.05,azul,.02,rot=(math.pi/2,0,0)),
   box((-.58,-.52,.25),(.6,.04,.5),marino,.03)]
for s in(-1,1): g.append(box((s*.8,0,1.02),(.42,.8,.07),oro,.03))
group('uniforme',g)
group('hoyuelo',[sph((0,0,0),(.05,.05,.05),negro)])

# ---------- Abuela ----------
h=[sph((0,.08,.26),(.76,.74,.56),cana), sph((0,.2,1.0),(.4,.4,.36),cana), tor((0,.17,.76),.3,.07,morado), sph((-.56,-.05,.0),(.2,.34,.34),cana), sph((.56,-.05,.0),(.2,.34,.34),cana), sph((0,.5,-.1),(.56,.26,.5),cana)]
for x in(-.62,.62): h.append(sph((x,-.12,-.36),(.08,.08,.08),oro))
group('chongo',h)
g=[]
for x in(-.27,.27): g.append(tor((x,-.68,.03),.2,.035,oro,rot=(math.pi/2,0,0)))
g+=[box((0,-.7,.05),(.14,.05,.05),oro,.015),box((-.54,-.36,.05),(.04,.64,.04),oro,.01),box((.54,-.36,.05),(.04,.64,.04),oro,.01)]
group('anteojos',g)
g=[box((0,0,.72),(2.3,1.26,.66),morado,.2), box((-.52,-.62,.1),(.5,.14,1.2),morado,.08,rot=(0,-.42,0)), box((.52,-.62,.1),(.5,.14,1.2),morado,.08,rot=(0,.42,0)), cyl((0,-.72,.42),.17,.1,oro,.04,rot=(math.pi/2,0,0))]
for i in range(9): g.append(sph(((i-4)*.26,-.66,.4),(.075,.075,.1),blanco))
group('chal',g)
group('falda',[cyl((0,0,-.2),1.36,1.5,mat('falda','D93C7A',.6),.08,r2=1.04,v=40)]); 
group('baston',[tube([(0,0,-1.9),(0,0,-.5),(0,0,.5),(0,0,.95),(0,-.12,1.2),(0,-.38,1.2),(0,-.46,.95)],.085,madera), cyl((0,0,-1.9),.12,.16,hule,.03)])

# ---------- Vecino ----------
group('pelo_vecino',[sph((0,.2,.42),(.7,.6,.36),negro), sph((-.58,.12,.02),(.14,.36,.34),negro), sph((.58,.12,.02),(.14,.36,.34),negro)])
group('bigote',[sph((-.17,-.66,-.2),(.22,.07,.09),negro,rot=(0,.3,0)), sph((.17,-.66,-.2),(.22,.07,.09),negro,rot=(0,-.3,0))])

# ---------- Suéter de lana (torso + mangas) ----------
def lana(p,s,m,rib=9):
    o=[box(p,s,m,.16,seg=4)]
    for i in range(rib):
        z=p[2]-s[2]/2+.16+(i+.5)*(s[2]-.32)/rib
        o.append(box((p[0],p[1],z),(s[0]+.05,s[1]+.05,(s[2]-.3)/rib*.62),m,.05,seg=2))
    return o
t=lana((0,0,0),(2.2,1.22,2.02),suet,8)+[tor((0,0,1.06),.56,.17,crema), box((0,0,-.96),(2.28,1.3,.2),crema,.08)]
for i in range(8):
    t.append(box(((i-3.5)*.27,-.655,.12+(.1 if i%2 else -.1)),(.2,.05,.2),crema,.02,rot=(0,math.pi/4,0)))
group('sueter',t)
group('manga',lana((0,0,-.5),(1.16,1.16,1.6),suet,6)+[box((0,0,-1.22),(1.2,1.2,.2),crema,.08)])

# ---------- Chancla ----------
def suela(k=1):
    L=[]
    for i in range(48):
        a=i/48*2*math.pi; y=math.sin(a)*1.05; w=.44+.07*math.sin(a)-.10*math.exp(-((y+.1)/.35)**2)
        L.append((math.cos(a)*w*k,y*(k if k==1 else .97)))
    return L
g=[extr(suela(),.14,rosa,.045,0), extr(suela(.93),.07,blanco,.03,.12), extr(suela(.9),.05,rosa,.02,.17),
   tube([(0,.62,.2),(-.1,.5,.4),(-.32,.1,.42),(-.45,-.22,.16)],.075,morado), tube([(0,.62,.2),(.1,.5,.4),(.32,.1,.42),(.45,-.22,.16)],.075,morado),
   sph((0,.6,.32),(.1,.1,.14),oro)]
group('chancla',g)
g=[box((0,-1.02,.3),(.5,.16,.2),negro,.04), sph((-.17,-1.12,.32),(.08,.05,.08),luzR), sph((.17,-1.12,.32),(.08,.05,.08),luzA), cyl((0,-.75,.5),.03,.6,plata,.01), sph((0,-.75,.84),(.09,.09,.09),luzR)]
for x in(-.42,.42): g+=[box((x*1.35,-.3,.12),(.5,.5,.05),plata,.02,rot=(0,0,.4*(1 if x>0 else -1))), cyl((x,-1.0,.1),.13,.4,gris,.03,rot=(math.pi/2,0,0))]
group('cohete',g)

# ---------- Patrulla con tendedero ----------
g=[box((0,0,1.0),(3.9,7.6,.95),azul,.22,seg=4), box((0,.35,1.05),(3.96,3.0,.8),blanco,.12), box((0,.5,1.85),(3.3,3.7,1.05),azul,.3,seg=4), box((0,.5,2.42),(3.1,3.2,.14),blanco,.05),
   box((0,-1.36,1.9),(2.9,.16,.72),vidrio,.05,rot=(-.14,0,0)), box((0,2.36,1.9),(2.9,.16,.7),vidrio,.05)]
for s in(-1,1):
    g+=[box((s*1.66,-.4,1.9),(.1,1.35,.66),vidrio,.05), box((s*1.66,1.2,1.9),(.1,1.35,.66),vidrio,.05), box((s*1.32,-3.82,1.12),(.7,.12,.36),luzB,.08), box((s*1.4,3.82,1.12),(.6,.12,.3),luzR,.06), box((s*2.1,-1.1,1.72),(.4,.26,.3),azul,.08)]
    for y in(-2.35,2.35): g+=[cyl((s*1.72,y,.62),.68,.62,hule,.1,rot=(0,math.pi/2,0)), cyl((s*2.02,y,.62),.36,.08,plata,.03,rot=(0,math.pi/2,0)), cyl((s*2.05,y,.62),.12,.1,blanco,.03,rot=(0,math.pi/2,0))]
g+=[box((0,-3.88,.72),(3.7,.3,.34),plata,.1), box((0,3.88,.72),(3.7,.3,.34),plata,.1), box((0,-3.86,1.08),(1.5,.1,.3),negro,.04)]
for i in range(5): g.append(box(((i-2)*.28,-3.93,1.08),(.07,.05,.26),plata,.01))
g+=[box((0,-.5,2.58),(2.3,.5,.12),negro,.04)]
group('patrulla',g)
group('sirena_r',[box((-.62,-.5,2.78),(1.0,.46,.34),luzR,.12)]); group('sirena_a',[box((.62,-.5,2.78),(1.0,.46,.34),luzA,.12)])
g=[]
for y in(.1,2.0): 
    for s in(-1,1): g.append(box((s*1.45,y if False else 1.0+ (y-1.05),3.2),(.09,.09,1.5),madera,.02))
for y in(.05,1.95): g.append(tube([(-1.45,y,3.85),(0,y,3.74),(1.45,y,3.85)],.025,blanco))
cols=[rosa,turq,blanco,oro]
for i in range(4):
    x=(i-1.5)*.68; g.append(box((x,.05,3.44),(.5,.05,.6),[rosa,turq,blanco,mats['verde']][i],.02)); 
    for s in(-1,1): g.append(box((x+s*.3,.05,3.6),(.24,.05,.24),[rosa,turq,blanco,mats['verde']][i],.02,rot=(0,s*.5,0)))
    g.append(box((x,1.95,3.4),(.44,.05,.7),[blanco,rojo,turq,rosa][i],.02)); g.append(box((x,.0,3.8),(.07,.1,.2),madera,.01))
group('tendedero',g)

# ---------- utilería ----------
g=[box((0,.2,.6),(4.2,2.0,.8),turq,.22,seg=4), box((0,1.05,1.5),(4.2,.6,1.9),turq,.25,seg=4)]
for s in(-1,1): g+=[box((s*2.05,.1,.95),(.6,2.2,1.3),turq,.24,seg=4), box((s*.86,-.08,1.12),(1.66,1.6,.4),mat('cojin','5BE3DB',.8),.15), box((s*1.9,-.6,.12),(.2,.2,.24),madera,.03),box((s*1.9,1.0,.12),(.2,.2,.24),madera,.03)]
group('sillon',g)
group('plato',[cyl((0,0,.05),.34,.1,blanco,.03,r2=.6), tor((0,0,.1),.56,.035,mat('azulplato','3E7BFF',.3)), sph((.1,-.05,.12),(.2,.14,.04),mat('salsa','8C2F10',.5))])
g=[box((0,0,.2),(1.5,1.0,.4),rojo,.12), box((0,.18,.46),(.8,.5,.2),rojo,.08), cyl((0,-.2,.44),.34,.08,blanco,.03)]
for i in range(8): a=i/8*6.283; g.append(cyl((math.cos(a)*.22,-.2+math.sin(a)*.22,.5),.05,.05,negro,.01,v=12))
group('telefono',g)
g=[tube([(-.72,0,0),(-.4,0,.16),(.4,0,.16),(.72,0,0)],.12,rojo), cyl((-.72,0,-.08),.24,.24,rojo,.06), cyl((.72,0,-.08),.24,.24,rojo,.06)]
group('auricular',g)
# reja de cárcel
g=[box((0,0,4.9),(5.2,.5,.34),gris,.07), box((0,0,.17),(5.2,.5,.34),gris,.07), box((0,0,2.5),(5.0,.2,.22),gris,.05)]
for i in range(8): g.append(cyl(((i-3.5)*.68,0,2.5),.11,4.7,plata,0,v=20))
group('reja',g)
# árbol y farol
g=[cyl((0,0,1.4),.42,2.8,madera,.08,r2=.3)]
for x,y,z,s in [(0,0,3.9,2.9),(.9,.2,3.4,1.9),(-.9,-.1,3.5,1.8),(.1,-.3,5.1,1.9)]: g.append(box((x,y,z),(s,s,s*.8),verde,.28,rot=(0,0,x*.5+.2),seg=4))
group('arbol',g)
g=[cyl((0,0,2.7),.12,5.4,negro,.02), cyl((0,0,.2),.3,.4,negro,.08), box((0,-.6,5.35),(.16,1.4,.14),negro,.04), box((0,-1.15,5.2),(.5,.7,.24),negro,.08), box((0,-1.15,5.07),(.38,.56,.08),luzB,.03)]
group('farol',g)
# taco y olla para la mesa de la abuela
g=[cyl((0,0,.55),.95,1.0,mat('barro','B5502A',.4),.14,r2=1.05), tor((0,0,1.06),1.02,.09,mats['barro']), cyl((0,0,1.0),.92,.1,mat('mole','4B1D0C',.25),.02)]
for s in(-1,1): g.append(tor((s*1.12,0,.75),.2,.07,mats['barro'],rot=(math.pi/2,0,0)))
group('olla',g)
tor_=mat('tortilla','F4C95D',.7)
g=[]
o=extr([(math.cos(i/24*2*math.pi)*.46,math.sin(i/24*2*math.pi)*.46) for i in range(24)],.05,tor_,.015)
for v in o.data.vertices:
    x,y,z=v.co; a=x*2.9; r=.34; v.co=(math.sin(a)*(r+z),y,-math.cos(a)*(r+z)+r)
g.append(o)
for i in range(5): g.append(sph((0,(i-2)*.15,.33+.04*(i%2)),(.17,.1,.15),[cafe,verde,rojo,cafe,verde][i]))
group('taco',g)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_apply=True,export_yup=True)
print('ok',len(bpy.data.objects),sum(len(o.data.polygons) for o in bpy.data.objects))
