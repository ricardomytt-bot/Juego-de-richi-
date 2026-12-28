# python foto2.py salida ancho alto muestras personajes(coma) modo[cara|full]
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math; bpy.ops.wm.read_factory_settings(use_empty=True)
import reparto2 as R; fr=R.fr; from mathutils import Vector
S=bpy.context.scene; out,W,Hh,n,qs,modo=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(','),sys.argv[6]
S.render.threads_mode='FIXED'; S.render.threads=2; S.render.engine='CYCLES'; c=S.cycles; c.samples=n; c.use_denoising=True; c.max_bounces=6; c.diffuse_bounces=3; c.transparent_max_bounces=6; c.sample_clamp_indirect=4; S.render.resolution_x=W; S.render.resolution_y=Hh; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.35
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=fr.lin('7C8FC9'); b.inputs[1].default_value=.35; t=time.time(); xs=[(i-(len(qs)-1)/2)*.98 for i in range(len(qs))]
for q,x in zip(qs,xs): r=R.TODOS[q](cuerpo=modo in('full','grupo') or '+' in modo); r['raiz'].location.x=x; r['raiz'].rotation_euler.z=-.22*(1 if x>0 else -1 if x<0 else 0)
print('modelos',round(time.time()-t,1),flush=True)
fr.box((0,2.6,2),(14,.2,8),fr.mat('pared2','5B2F4A','7A3F52',rough=.9,esc=.5)); fr.box((0,0,-.05),(14,9,.1),fr.mat('piso2','6B3A2A','8A4E34',rough=.22,coat=.4,esc=2),bev=0)
g=__import__('random').Random(2)
for i in range(34): fr.sph((g.uniform(-3,3),2.3,g.uniform(.6,3.4)),g.uniform(.02,.05),fr.mat('foco%d'%(i%3),['FFC46B','FF8A5A','FFE2A8'][i%3],emit=14),seg=12)
def luz(p,q,e,s,k):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=fr.lin(k)[:3]; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler()
luz((-2.2,-2.8,3.1),(0,0,1.5),130,1.3,'FFE2BF'); luz((2.6,-2.2,1.7),(0,0,1.4),32,2,'A9B8FF'); luz((1.9,1.7,2.9),(0,0,1.5),150,.8,'FF9FC4'); luz((-1.9,1.7,2.6),(0,0,1.5),110,.8,'8FC4FF')
k=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',k); S.collection.objects.link(o); S.camera=o; k.dof.use_dof=True
if modo=='full': k.lens=70; o.location=(0,-6.3,1.45); T=(0,0,1.17); k.dof.aperture_fstop=1.4
elif modo=='grupo': k.lens=56; o.location=(0,-7.4,1.5); T=(0,0,1.26); k.dof.aperture_fstop=1.4
else: k.lens=78; o.location=(0,-4.5,1.95); T=(0,0,1.90); k.dof.aperture_fstop=1.2
o.rotation_euler=(Vector(T)-o.location).to_track_quat('-Z','Y').to_euler(); k.dof.focus_distance=abs(o.location.y)-.32
t=time.time(); S.render.filepath=out; bpy.ops.render.render(write_still=True); print('render',round(time.time()-t,1))
