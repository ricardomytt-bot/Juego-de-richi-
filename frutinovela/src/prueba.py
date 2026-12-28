# python prueba.py salida.png ancho muestras   -> foto de reparto
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math; bpy.ops.wm.read_factory_settings(use_empty=True)
import frutas as f; from mathutils import Vector
S=bpy.context.scene; W=int(sys.argv[2]); S.render.engine='CYCLES'; S.cycles.samples=int(sys.argv[3]); S.cycles.use_denoising=True; S.cycles.max_bounces=6; S.render.resolution_x=W; S.render.resolution_y=W*9//16; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'; S.view_settings.exposure=.35
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=f.lin('8FB4FF'); w.node_tree.nodes['Background'].inputs[1].default_value=.35
for i,(n,x,y,a) in enumerate([('pina',-2.75,.5,.25),('platano',-1.45,0,.12),('fresa',-.1,-.1,0),('bebe',.92,-.75,-.1),('limon',1.75,.1,-.15),('abuela',2.95,-.1,-.3)]): r=f.TODOS[n]()['raiz']; r.location=(x,y,0); r.rotation_euler.z=a
bk=f.mat('fondo','FFB38A','FF9F8A',rough=.9,esc=.3); f.box((0,3,2),(30,.2,14),bk); f.box((0,0,-.05),(30,16,.1),f.mat('piso','F7D9B8',rough=.35),bev=0)
def luz(p,t,e,s,c):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=f.lin(c)[:3]; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
luz((-4,-6,6),(0,0,1),620,3,'FFE6C4'); luz((5,-5,3),(0,0,1),160,4,'BFD4FF'); luz((3,2.6,5),(0,0,1),380,2,'FF9AD0'); luz((-4,2.6,4),(0,0,1),260,2,'9AD0FF')
c=bpy.data.cameras.new('c'); c.lens=55; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=(0.1,-11.6,1.9); o.rotation_euler=(Vector((.1,0,1.35))-o.location).to_track_quat('-Z','Y').to_euler(); S.camera=o
t=time.time(); S.render.filepath=sys.argv[1]; bpy.ops.render.render(write_still=True); print('render',round(time.time()-t,1),'s')
