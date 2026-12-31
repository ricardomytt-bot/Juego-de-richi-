# Modela la gallina de bloques, el coche descapotable, el micrófono y la olla: python gallina_blender.py salida.glb
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../video/src/modelos_blender.py')).read().split('# ---------- cuerpo base')[0])
pluma=mat('pluma','FFFFFF',.55); pluma2=mat('pluma2','F1E3CF',.6); pico=mat('pico','FF9D1E',.35); cresta=mat('cresta','F0263A',.4); pata=mat('pata','FFA62B',.45)
# cuerpo: pecho, cola escalonada, plumitas (frente hacia -Y; origen en la base del cuerpo)
g=[box((0,.05,.95),(1.9,2.1,1.6),pluma,.38,seg=6), box((0,-.55,1.25),(1.6,1.1,1.5),pluma,.4,seg=6), box((0,-1.0,.95),(1.15,.35,.8),pluma2,.16)]
for i,(y,z,w,h,r) in enumerate([(1.05,1.55,1.3,.9,-.5),(1.32,1.95,1.0,1.0,-.35),(1.5,2.35,.66,.9,-.2)]): g.append(box((0,y,z),(w,.36,h),[pluma,pluma2,pluma][i],.15,rot=(r,0,0),seg=4))
for s in(-1,1): g.append(box((s*.42,1.3,1.9),(.34,.3,1.1),pluma2,.13,rot=(-.35,s*.35,0)))
group('g_cuerpo',g)
g=[box((0,0,.05),(1.16,1.1,1.15),pluma,.3,seg=6), box((0,.05,-.55),(1.05,1.0,.6),pluma,.25,seg=5)]
for s in(-1,1): g+=[sph((s*.3,-.52,.2),(.2,.12,.24),blanco), sph((s*.27,-.62,.19),(.105,.06,.14),negro), sph((s*.27-.03,-.675,.25),(.035,.02,.045),blanco), sph((s*.5,-.42,-.12),(.1,.07,.07),mat('chapa','FF9DB0',.6))]
g+=[box((0,-.72,.0),(.44,.5,.17),pico,.07,seg=4)]
group('g_cabeza',g)
group('g_ojosfuria',[box((s*.3,-.6,.43),(.42,.16,.12),negro,.04,rot=(0,s*-.42,0)) for s in(-1,1)])
group('g_pico2',[box((0,-.22,-.05),(.36,.42,.12),pico,.05,seg=4)])
group('g_papada',[sph((s*.12,-.6,-.32),(.12,.09,.22),cresta) for s in(-1,1)])
group('g_cresta',[box((0,y,z),(.2,.36,h),cresta,.09,seg=4) for y,z,h in[(-.34,.72,.42),(-.02,.82,.6),(.3,.74,.44)]])
group('g_ala',[box((0,.05,-.42),(.26,1.35,.95),pluma,.12,seg=4), box((.04,.35,-.72),(.22,1.1,.6),pluma2,.1), box((.02,.72,-.5),(.18,.7,.5),pluma,.09)])
g=[cyl((0,0,-.35),.1,.75,pata,.02,v=16)]
for a in(-.5,0,.5): g.append(box((a*.42,-.24,-.7),(.13,.5,.1),pata,.04,rot=(0,0,a*.9)))
g.append(box((0,.14,-.7),(.13,.26,.1),pata,.04)); group('g_pata',g)
# coche descapotable: 'azul' se recolorea
g=[box((0,0,.95),(3.9,7.2,.8),azul,.24,seg=5), box((0,-2.3,1.42),(3.6,2.5,.4),azul,.17,seg=4), box((0,2.75,1.42),(3.6,1.6,.5),azul,.2,seg=4), box((0,.5,1.38),(3.0,3.0,.1),mat('cuero','7A3B22',.6),.03),
   box((0,1.75,2.0),(2.9,.5,1.3),mats['cuero'],.2,seg=4), box((0,-1.05,1.95),(3.2,.12,.95),mat('parab','BFEAFF',.05),.05,rot=(-.3,0,0)), box((0,-1.2,2.42),(3.35,.14,.12),plata,.04), tor((0,-.45,2.0),.5,.08,negro,rot=(1.15,0,0))]
for s in(-1,1):
    g+=[box((s*1.75,.4,1.55),(.35,3.4,.5),azul,.13,seg=4), box((s*1.66,-1.12,1.95),(.12,.14,1.0),plata,.04,rot=(-.3,0,0)), cyl((s*1.25,-3.6,1.12),.3,.16,luzB,.05,rot=(math.pi/2,0,0)), box((s*1.4,3.6,1.12),(.6,.12,.3),luzR,.06), box((s*2.05,-.9,1.9),(.36,.22,.28),azul,.08)]
    for y in(-2.25,2.25): g+=[cyl((s*1.72,y,.62),.68,.62,hule,.1,rot=(0,math.pi/2,0)), cyl((s*2.02,y,.62),.38,.08,plata,.03,rot=(0,math.pi/2,0))]
g+=[box((0,-3.65,.7),(3.6,.3,.32),plata,.1), box((0,3.65,.7),(3.6,.3,.32),plata,.1), box((0,-3.62,1.08),(1.4,.1,.34),negro,.05)]
group('coche',g)
group('micro',[cyl((0,0,-.35),.12,.8,negro,.03,r2=.17), sph((0,0,.18),(.26,.26,.28),plata), tor((0,0,.06),.2,.05,oro)])
g=[cyl((0,0,1.25),2.0,2.3,plata,.14,v=48,seg=4,r2=2.05), tor((0,0,2.4),2.02,.12,plata), cyl((0,0,2.2),1.9,.12,mat('caldo','FFB52E',.2),.02,v=48)]
for s in(-1,1): g.append(tor((s*2.25,0,1.8),.4,.12,negro,rot=(math.pi/2,0,0)))
for i,c in enumerate([mat('zana','FF7A1A',.5),verde,oro,mats['zana'],verde,oro,mats['zana']]): a=i*.9; g.append(cyl((math.cos(a)*1.25,math.sin(a)*1.25,2.27),.26,.16,c,.04))
group('ollota',g)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_apply=True,export_yup=True); print('ok',len(bpy.data.objects))
