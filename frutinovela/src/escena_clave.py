# python escena_clave.py salida.png ancho muestras  -> la noticia en el hospital (vertical 9:16)
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math; bpy.ops.wm.read_factory_settings(use_empty=True)
import frutas as f; from mathutils import Vector
S=bpy.context.scene; W=int(sys.argv[2]); S.render.engine='CYCLES'; S.cycles.samples=int(sys.argv[3]); S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.resolution_x=W; S.render.resolution_y=W*16//9; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'; S.view_settings.exposure=.5
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=f.lin('5C6BC8'); w.node_tree.nodes['Background'].inputs[1].default_value=.3
rad=math.radians
def pon(n,x,y,a,e=1): r=f.TODOS[n](); r['raiz'].location=(x,y,0); r['raiz'].rotation_euler.z=a; r['raiz'].scale=(e,)*3; return r
def mira(r,x,z):
    for g in r['ojos']: g.rotation_euler=(rad(z),0,rad(x))
P=pon('platano',-.98,.35,.3,1.0); F=pon('fresa',.92,.25,-.28,1.0); Z=pon('pina',.62,4.75,.12,.92); Z['raiz'].location.z=1.38; B=pon('bebe',0,-1.0,0,.92); B['raiz'].location.z=.62
# actuación: Plátano en shock, Fresa asustada, abuela sospechosa, bebé feliz
for q in P['parp']: q.rotation_euler.x=rad(-62)
for q in P['ojos']: q.scale=(.72,1,.72)
P['boca'].scale=(1.1,1,1.65); mira(P,14,14)
for i,q in enumerate(P['cejas']): q.location.z+=.1; q.rotation_euler.y=rad(-18 if i==0 else 18)
for q in F['parp']: q.rotation_euler.x=rad(-55)
mira(F,-22,2); F['boca'].scale=(1.25,1,.62)
for i,q in enumerate(F['cejas']): q.location.z+=.05; q.rotation_euler.y=rad(-20 if i==0 else 20)
mira(Z,-6,-16)
for q in B['parp']: q.rotation_euler.x=rad(-50)
for (b,h),s in zip(P['br'],(-1,1)): b.rotation_euler=(rad(-105),0,rad(s*22))
for (b,h),s in zip(F['br'],(-1,1)): b.rotation_euler=(rad(-62),0,rad(s*-34))
# cuna y cuarto
cu=f.mat('cuna','FFFFFF',rough=.35,coat=.4); f.box((0,-1.0,.42),(1.5,1.0,.1),cu,bev=.04)
f.sph((0,-1.0,.52),(.66,.44,.14),f.mat('cobija','8FD3FF','BFE8FF',rough=.9,sheen=.6,esc=12))
for x in(-.7,.7):
    for y in(-1.45,-.55): f.tube([(x,y,.06),(x,y,.86)],.035,cu); f.sph((x,y,.9),.06,f.mat('bola','FFC93C',coat=1,rough=.2))
f.tube([(-.7,-.55,.84),(.7,-.55,.84)],.03,cu); f.tube([(-.7,-1.45,.55),(.7,-1.45,.55)],.028,cu)
for i in range(6): x=-.5+i*.2; f.tube([(x,-.55,.45),(x,-.55,.84)],.016,cu)
pa=f.mat('pared','4FA7B8','62B9C6',rough=.85,esc=.6)
for q,d in [((-4.15,4,3),(7.7,.2,9)),((5.85,4,3),(8.3,.2,9)),((.7,4,.4),(2,.2,3.8)),((.7,4,5.9),(2,.2,3.2))]: f.box(q,d,pa,bev=0)
f.box((0,3.86,.75),(16,.1,1.5),f.mat('zocalo','E9F3EE',rough=.5),bev=.02); f.box((0,0,-.05),(16,14,.1),f.mat('piso','DCEBE6',rough=.16),bev=0)
f.box((.7,8,3),(12,.1,9),f.mat('noche','2A3C94',emit=.55),bev=0); f.sph((1.45,7.5,4.35),(.36,.03,.36),f.mat('luna','FFF3C4',emit=4))
for q,d in [((.7,3.87,4.3),(2.2,.14,.12)),((.7,3.87,2.3),(2.3,.2,.12)),((-.3,3.87,3.3),(.12,.14,2)),((1.7,3.87,3.3),(.12,.14,2))]: f.box(q,d,cu,bev=.02)
for s in(-1,1):
    for i in range(5): f.tube([(.7+s*(.95+i*.09),3.72-(i%2)*.06,4.62),(.7+s*(1.0+i*.09),3.7-(i%2)*.06,2.05)],.075,f.mat('cortina','F2688A',rough=.8,sheen=.4))
f.tube([(-1,3.7,4.62),(2.4,3.7,4.62)],.04,f.mat('bola','FFC93C',coat=1,rough=.2))
f.box((-1.95,3.85,3.75),(1.3,.08,.95),f.mat('marco','FFC93C',rough=.4),bev=.04); f.box((-1.95,3.79,3.75),(1.12,.04,.77),f.mat('lamina','FFF6E6',rough=.8),bev=.01)
f.sph((-1.95,3.75,3.7),(.2,.03,.24),f.mat('fresa','E8152B')) 
def luz(p,t,e,s,c):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=f.lin(c)[:3]; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
luz((-3.4,-4.6,5),(0,0,1),430,2.4,'FFE0B8'); luz((4,-4,2.5),(0,0,1),95,3,'A9C4FF'); luz((3.4,2.6,5),(0,0,1.2),420,1.4,'9AB8FF'); luz((-3.6,2.6,4.6),(0,0,1.2),300,1.4,'FF9AC4'); luz((0,-2.6,3.6),(0,-1,1),70,.8,'FFF3C4')
luz((1.9,7.2,4.6),(.6,4.7,3),110,.8,'9FB6FF')
c=bpy.data.cameras.new('c'); c.lens=54; c.dof.use_dof=True; c.dof.focus_distance=8.0; c.dof.aperture_fstop=2.6; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=(0,-8.9,1.75); o.rotation_euler=(Vector((0,0,1.78))-o.location).to_track_quat('-Z','Y').to_euler(); S.camera=o
t=time.time(); S.render.filepath=sys.argv[1]; bpy.ops.render.render(write_still=True); print('render',round(time.time()-t,1),'s')
