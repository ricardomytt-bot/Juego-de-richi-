# Reparto de "La prueba de amor" esculpido en estilo de película animada 3D. Diseños propios.
from escultor import *
fr.M  # materiales compartidos
def ruido(v,e,s=0): return .5+.25*(np.sin(v[:,0]*e+1.7*np.sin(v[:,2]*e*.7+s))+np.sin(v[:,2]*e*1.3+1.3*np.sin(v[:,1]*e+s*2)))
def lola_v(p,d):
    x,y,z=p[...,0],p[...,1],p[...,2]; a=np.arctan2(y,x); t=np.clip((1.03-z)/.55,0,1); R=.098+.165*t**.85; f=np.maximum((np.sqrt(x*x+((y-.01)/.86)**2)-R-.010*np.sin(a*13+np.sin(z*9))*t),z-1.025); d=smin(d,f,.05)
    for k in(-1,1): d=smin(d,ell(p,(k*.185,.014,1.262),(.062,.062,.062))+.004*np.sin(z*150),.03)
    return smax(smax(d,z-1.315-.05*np.clip(np.abs(x)-.09,-.05,.03),.012),.47-z,.012)
def cuerpo_f(P,cl,me,mp,tela=('satin','C4122F','FF7A8C',340,.5,.36,.35),zap='A00D25',escote=True,vuelo=0):
    def torso(p):
        d=smin(ell(p,(0,.005,1.20),(.145,.105,.15)),cap(p,(0,.0,.98),(0,0,1.16),.098),.10); d=smin(d,ell(p,(0,.012,.86),(.175,.135,.13)),.10)
        for k in(-1,1): d=smin(d,ell(p,(k*.066,-.075,1.205),(.070,.062,.068)),.05); d=smin(d,cap(p,(0,.012,1.315),(k*.15,.012,1.30),.042,.046),.07)
        return smin(d,cap(p,(0,.012,1.30),(0,-.005,1.56),.050,.046),.07)
    br={-1:[(-.165,.012,1.295),(-.315,.05,1.06),(-.185,-.075,.93)],1:[(.165,.012,1.295),(.285,-.03,1.07),(.255,-.24,1.21)]}
    def piel_c(p):
        d=torso(p)+.004
        for k in(-1,1):
            a,b,m=br[k]; d=smin(d,smin(cap(p,a,b,.044,.034),cap(p,b,m,.034,.023),.02),.045)
        d=smin(d,mano_sdf(p,br[-1][2],(.75,-.35,-.55),(.3,-.8,.4),(.6,.5,.4),.92,.5),.02); d=smin(d,mano_sdf(p,br[1][2],(.05,-.35,.95),(-.9,-.3,0),(.0,-.9,-.4),.92,.55),.02)
        for k in(-1,1): d=smin(d,smin(cap(p,(k*.085,.01,.80),(k*.082,-.005,.46),.082,.046),smin(cap(p,(k*.082,-.005,.46),(k*.082,.03,.30),.046,.047),cap(p,(k*.082,.03,.30),(k*.080,.02,.10),.047,.024),.03),.03),.03)
        for k in(-1,1): d=smin(d,cap(p,(k*.08,.01,.085),(k*.083,-.09,.03),.024,.02),.03)
        return d
    def pc(v): return mez(np.tile(cl,(len(v),1)),me,ruido(v,14)*.6+.1)*(1-.0)
    malla('cuerpo',piel_c,(-.42,-.42,.0),(.42,.24,1.62),.0065,mat_piel(mp),pc,P)
    def vestido(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; a=np.arctan2(y,x); d=torso(p)-.012; t=np.clip((.90-z)/.42,0,1)*(1-vuelo); s=ell(p,(0,.012,.86),(.187,.147,.40)); n=1-.42*ss(.86,1.02,z); q=np.sqrt((x/((.185-.02*t)*n))**2+((y-.012)/((.147-.012*t)*n))**2)-1; s=np.maximum(q*.12,z-1.01); d=smin(d,s,.05)
        d=d+.0045*np.sin(z*34+x*24+3*np.sin(a*2))*np.exp(-((z-1.0)/.09)**2)+.004*np.sin(a*9+z*4)*ss(.8,.5,z)
        esc=1.262-.030*np.exp(-(x/.022)**2)+.012*np.cos(np.clip(np.abs(x)-.066,-.1,.1)*24); return smax(smax(d,z-esc,.012),.485-z,.012) if escote else lola_v(p,d)
    malla('vestido',vestido,(-.3,-.3,.45),(.3,.3,1.33),.0065,mat_tela(*tela),None,P)
    z_=fr.mat('charol'+zap,zap,rough=.12,coat=1)
    for k in(-1,1):
        f=lambda p,k=k:smax(smin(smin(cap(p,(k*.081,.03,.075),(k*.084,-.085,.026),.032,.030),cap(p,(k*.084,-.085,.026),(k*.083,-.135,.020),.030,.014),.03),cap(p,(k*.081,.045,.075),(k*.081,.055,.0),.016,.006),.02),-ell(p,(k*.082,-.005,.125),(.030,.075,.055)),.008); malla('tacon',f,(k*.082-.07,-.19,-.012),(k*.082+.07,.11,.15),.005,z_,None,P,1)
    return vestido
T_M=('14224A','6E8BE0','0C1634','F3F4FA','B3122B','FF6A7A')
def cuerpo_m(P,am,na,mp,t=T_M):
    def torso(p):
        d=smin(ell(p,(0,.01,1.27),(.205,.125,.18)),ell(p,(0,.01,1.02),(.155,.115,.16)),.12); d=smin(d,ell(p,(0,.01,.86),(.160,.120,.10)),.08)
        for k in(-1,1): d=smin(d,cap(p,(0,.012,1.40),(k*.205,.015,1.365),.052,.062),.07)
        return smin(d,cap(p,(0,.01,1.38),(0,-.008,1.66),.066,.062),.05)
    br={-1:[(-.225,.015,1.35),(-.325,.045,1.08),(-.245,-.13,.95)],1:[(.225,.015,1.35),(.31,.03,1.07),(.10,-.20,1.13)]}
    def manos(p):
        d=smin(cap(p,(0,.01,1.4),(0,-.008,1.66),.062,.058),smin(cap(p,(-.262,-.09,.967),br[-1][2],.026),cap(p,(.15,-.143,1.115),br[1][2],.026),.001),.001); d=smin(d,mano_sdf(p,br[-1][2],(.25,-.55,-.8),(.75,-.35,.35),(.6,.7,-.2),1.12,.4),.02); return smin(d,mano_sdf(p,br[1][2],(-.93,-.15,.2),(.2,-.2,.95),(0,.95,.2),1.12,.35),.02)
    malla('manos',manos,(-.4,-.4,.7),(.4,.2,1.72),.0065,mat_piel(mp),lambda v:mez(np.tile(am,(len(v),1)),na,.55+.5*(ruido(v,9)-.5)),P)
    def V(p): return np.abs(p[...,0])-np.clip((p[...,2]-1.085)*.36,-.05,.098)
    def saco(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; d=torso(p)-.030; d=smin(d,np.maximum(np.sqrt((x/.192)**2+((y-.01)/.150)**2)*.16-.16,np.abs(z-.86)-.12),.08)
        for k in(-1,1):
            a,b,m=br[k]; e=smin(cap(p,a,b,.070,.056),cap(p,b,A(m)+(A(b)-A(m))*.16,.056,.046),.03); e=e+.004*np.sin(((p-A(b,'f'))**2).sum(-1)*620)*np.exp(-((p-A(b,'f'))**2).sum(-1)/.007); d=smin(d,e,.05)
        d=d+.003*np.sin(z*40+x*20)*np.exp(-((z-1.05)/.07)**2); ap=np.maximum(np.maximum(V(p),y),1.04-z); d=smax(d,-ap,.008); d=smax(d,z-1.49,.01); d=smax(d,-(cap(p,(0,.0,1.4),(0,-.05,1.7),.082,.10)),.01)
        ab=np.maximum(np.maximum(np.abs(x-.012*0)-np.clip((1.02-z)*.30,0,.07),y),z-1.0); d=smax(d,-ab,.008); return smax(d,.765-z,.012)
    tz=mat_tela('lana'+mp,t[0],t[1],420,.7,.85); malla('saco',saco,(-.45,-.3,.72),(.45,.24,1.52),.0065,tz,None,P)
    def solapa(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; v=V(p); an=.075*ss(1.09,1.30,z)*(1-ss(1.395,1.44,z)*.55)-.028*np.exp(-((z-1.335)/.012)**2); d=np.abs(torso(p)-.036)-.0065; return smax(smax(smax(d,-v-.004,.006),v-an,.006),np.maximum(np.maximum(y,1.09-z),z-1.47),.006)
    malla('solapa',solapa,(-.25,-.25,1.05),(.25,.1,1.5),.005,mat_tela('raso'+mp,t[2],t[1],500,.4,.35,.3),None,P)
    bl=mat_tela('popelina'+mp,t[3],'FFFFFF',600,.3,.7); malla('camisa',lambda p:np.maximum(np.maximum(torso(p)-.012,p[...,2]-1.45),.9-p[...,2]),(-.27,-.25,.88),(.27,.2,1.5),.007,bl,None,P)
    def cuello(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; r=np.sqrt(x*x+((y-.0)/1.0)**2); rz=.076+.55*np.clip(1.512-z,0,.08)*.7; d=np.abs(r-rz)-.006; d=np.maximum(d,np.maximum(z-1.512,1.455-.045*ss(.0,-.08,y)*ss(.10,.02,np.abs(x))-z)); return smax(d,-np.maximum(np.abs(x)-np.clip((1.505-z)*.42,0,.05),y),.004)
    malla('cuello',cuello,(-.15,-.15,1.39),(.15,.15,1.53),.0045,bl,None,P); yt=lambda z:-.140+.10*max(0,z-1.33)**1*1.0
    co=mat_tela('seda'+mp,t[4],t[5],420,.4,.4,.3)
    def corbata(p):
        x,z=p[...,0],p[...,2]; d=np.abs(torso(p)-.021)-.009; w=.014+.026*ss(1.42,1.12,z); e=np.maximum(np.abs(x)-w,np.maximum(z-1.44,1.02-z)); d=smax(d,e,.008); return smin(np.where(p[...,1]>0,1,d),ell(p,(0,-.093,1.452),(.027,.022,.024)),.006)
    malla('corbata',corbata,(-.07,-.22,1.0),(.07,.0,1.5),.0045,co,None,P)
    for z in(1.045,.95): fr.sph((.0+.012,-.168 if z>1 else -.166,z),(.011,.006,.011),fr.mat('boton','0A0F22',rough=.25,coat=.8),P)
    fr.box((.115,-.148,1.275),(.055,.012,.022),bl,P,(.12,0,.35),.004)
    def pant(p):
        d=ell(p,(0,.01,.84),(.168,.128,.11))
        for k in(-1,1): d=smin(d,smin(cap(p,(k*.085,.01,.80),(k*.092,-.004,.45),.088,.066),cap(p,(k*.092,-.004,.45),(k*.095,.02,.075),.066,.056),.03),.03)
        z=p[...,2]; d=d+.0035*np.sin(z*60+p[...,0]*30)*(np.exp(-((z-.45)/.05)**2)+np.exp(-((z-.10)/.05)**2)); return smax(d,.055-z,.008)
    malla('pantalon',pant,(-.27,-.18,.04),(.27,.2,.97),.007,tz,None,P)
    for k in(-1,1): f=lambda p,k=k:smax(smin(cap(p,(k*.095,.03,.055),(k*.10,-.12,.04),.052,.047),cap(p,(k*.10,-.12,.04),(k*.10,-.17,.035),.045,.034),.03),.004-p[...,2],.006); malla('zapato',f,(k*.1-.09,-.24,-.01),(k*.1+.09,.11,.14),.006,fr.mat('cuero2','1A0D08',rough=.18,coat=.8),None,P,1)
def sandy(boca=.45,mira=(0,0),res=.006,cuerpo=True):
    P=fr.emp('Sandy'); H=fr.emp('cab',(0,-.02,1.80),P); cl,os_,me=rgb('A9DB74'),rgb('1E6B2C'),rgb('7CC255')
    def piel(v):
        a=np.arctan2(v[:,0],-v[:,1]); w=a*10+1.0*np.sin(v[:,2]*13)+.5*np.sin(v[:,2]*31+a*3); r=ss(.25,.8,np.sin(w)); f=.34+.62*ss(.75,1.25,np.abs(a)+.55*np.clip(np.abs(v[:,2]-.02)-.2,0,1)*3); c=mez(np.tile(cl,(len(v),1)),me,ruido(v,16)*.5); return mez(c,os_,r*f)
    base=lambda p:smin(ell(p,(0,.03,.07),(.335,.33,.33)),ell(p,(0,-.06,-.17),(.20,.19,.17)),.22)
    c=Cabeza(H,base,piel,mat_piel('pSandy'),ox=.138,oz=.055,e=.122,bz=-.205,bw=.085,nz=-.075,labio='D3163F',lg=.021,iris='1E7A4E',iris2='7FE08A',res=res,abierto=boca,sonrisa=.028,parpado=.36,sombra='B8436F',nariz=(.027,.042,.024),dentro=.66,mira=mira)
    c.cejas(H,mat_pelo('cS','8E1F35','B53048'),alto=.185,ang=(.03,.03),gr=.011,arco=.045,n=420); c.pestanas(H,.075)
    G=[];R=[]; g=np.random.default_rng(3)
    for i in range(58): # melena con raya de lado y ondas
        k=1 if i%2 else -1; t=(i//2)/28; az=math.radians(66+t*112); sx,sy=math.sin(az)*k,-math.cos(az); x0=-.09
        o=A([x0+k*.012,-.17+.40*t,.405-.03*t]); w=lambda u:.028*math.sin(u*15+t*5+k)*u
        l=1.02+.12*g.random(); fz=[.375,.20,-.06,-.34*l,-.56*l,-.80*l]; rr=[.24,.355,.40,.40,.39,.33]
        if t<.2: rr=[.235,.365,.425,.45,.43,.36]
        ps=[o]+[A([sx*r+w(j/6)*k,sy*r*.92+.02,z]) for j,(r,z) in enumerate(zip(rr,fz),1)]
        q=curva(ps,26); u=np.linspace(0,1,26); q[:,0]+=.045*np.sin(u*20+t*4)*u*k; q[:,1]+=.036*np.cos(u*20+t*4)*u; G.append(q); R.append(.055+.015*g.random())
    pelo('melena',G,R,330,mat_pelo('pS','C80A24','F0382C',.45),H,.0024,2,.008,.30); fr.sph((0,.05,.075),(.342,.335,.315),fr.mat('cuero','A82A40',rough=.8),H,f=lambda q:Vector((q.x,max(q.y,-.35+.0*q.z) if q.z<.55 else q.y,max(q.z,-.6))))
    for k in(-1,1):
        fr.tor((k*.335,-.10,-.20),.042,.006,fr.mat('oro2','FFC861',metal=1,rough=.16),H,(math.pi/2,0,k*.6)); fr.sph((k*.335,-.10,-.153),.011,fr.M['oro2'],H)
    r=dict(raiz=P,cab=H,c=c)
    if not cuerpo: return r
    cuerpo_f(P,cl,me,'pSandy'); return r
def mateo(boca=.35,mira=(0,0),res=.006,cuerpo=True):
    P=fr.emp('Mateo'); H=fr.emp('cab',(0,-.02,1.93),P); am,na,ro=rgb('FFB52B'),rgb('FF8A1C'),rgb('D93A22')
    def piel(v):
        t=np.clip(.5+.9*v[:,0]+.75*v[:,2]+.35*(ruido(v,7)-.5),0,1); c=mez(mez(np.tile(am,(len(v),1)),na,t*1.7),ro,ss(.62,1.0,t)*.85); m=np.sin(v[:,0]*95+3*np.sin(v[:,2]*40))*np.sin(v[:,2]*88+2*np.sin(v[:,0]*52))*np.sin(v[:,1]*80); return mez(c,rgb('7A2A12'),ss(.80,.93,m)*.35)
    base=lambda p:smin(smin(ell(p,(.0,.02,.12),(.30,.29,.33)),ell(p,(.0,-.03,-.14),(.235,.225,.215)),.22),ell(p,(0,-.14,-.27),(.10,.09,.07)),.12)
    c=Cabeza(H,base,piel,mat_piel('pMateo',poros=.14,esc=55),ox=.122,oz=.055,e=.106,bz=-.195,bw=.10,nz=-.085,lg=.0135,iris='5A2E0C',iris2='C77A2A',res=res,abierto=boca,sonrisa=.034,parpado=.30,nariz=(.040,.060,.032),dentro=.60,mira=mira,lado=.012)
    c.cejas(H,mat_pelo('cM','1E0A03','3E1808'),alto=.158,ang=(.015,.045),gr=.022,arco=.028,n=520)
    for k in(-1,1): # orejas
        f=lambda p,k=k:smax(ell(p,(k*.292,.03,-.01),(.028,.048,.07)),-ell(p,(k*.318,.012,-.005),(.02,.030,.048)),.015); malla('oreja',f,(k*.29-.06,-.05,-.12),(k*.29+.07,.11,.1),.0055,mat_piel('pMateo'),lambda v:np.tile(na,(len(v),1)),H)
    gh=mat_piel('hojaP',.25,.5,.1,.25,40)
    hojas=[(-.16,-.13,.36,-1.25,.30),(-.06,-.18,.40,-.75,.34),(.05,-.19,.41,-.35,.36),(.14,-.15,.38,.15,.31),(-.10,-.02,.43,-1.0,.33),(.03,-.03,.45,-.2,.34),(.13,.0,.42,.55,.29),(-.13,.12,.38,-1.3,.26),(.02,.12,.42,.1,.28),(.14,.13,.37,.9,.25)]
    for i,(x,y,z,g,l) in enumerate(hojas): # tupé de hojas
        n=(26,14); u=np.linspace(0,1,n[0]); s=np.linspace(-1,1,n[1]); U,S_=np.meshgrid(u,s,indexing='ij'); w=.060*np.sin(math.pi*np.clip(U,0,1)**.62)*(1-U**5*.3)+.004; L=1.5*l*U; X=S_*w; Yq=-.10*np.sin(U*2.6)-.05*U*U; Z=L*.86-.16*U**3+.022*S_**2*(1-U)+.004*np.cos(S_*3+U*26)*np.abs(S_); cg,sg=math.cos(g),math.sin(g)
        V=np.stack([x+X*cg+Z*sg,y+Yq,z-.05-X*sg*.8+Z*(.45+.55*cg)],-1).reshape(-1,3); F=[(a*n[1]+b,a*n[1]+b+1,(a+1)*n[1]+b+1,(a+1)*n[1]+b) for a in range(n[0]-1) for b in range(n[1]-1)]
        m=bpy.data.meshes.new('h'); m.from_pydata(V.tolist(),[],F); q=(np.abs(S_)<.09)*.7+(np.abs(np.sin((U*9-np.abs(S_)*2.2)*math.pi))<.13)*.35; k=mez(mez(np.tile(rgb('17601C'),(U.size,1)),rgb('4FA82A'),U.ravel()*.75+.06*i%.3),rgb('A8DE5E'),q.ravel()*.7); at=m.attributes.new('col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[k,np.ones(len(k))].astype('f').ravel())
        o=bpy.data.objects.new('hoja',m); C.collection.objects.link(o); e=o.modifiers.new('s','SOLIDIFY'); e.thickness=.007; b=o.modifiers.new('u','SUBSURF'); b.levels=b.render_levels=1; fr.put(o,gh,H)
    r=dict(raiz=P,cab=H,c=c)
    if not cuerpo: return r
    cuerpo_m(P,am,na,'pMateo'); return r
def higinio(boca=.3,mira=(0,0),res=.006,cuerpo=True):
    P=fr.emp('Higinio'); H=fr.emp('cab',(0,-.02,1.93),P); mo,ma,ve=rgb('5B2A78'),rgb('8E3E86'),rgb('8FA544')
    def piel(v):
        a=np.arctan2(v[:,0],-v[:,1]); c=mez(np.tile(mo,(len(v),1)),ma,.55*ruido(v,9)+.25*np.sin(a*17+v[:,2]*3)*ss(.0,.35,v[:,2])); c=mez(c,ve,ss(.36,.58,v[:,2])*.9); return mez(c,rgb('C98BC0'),ss(.90,.97,np.sin(v[:,0]*83)*np.sin(v[:,2]*77+v[:,0]*20))*.4)
    base=lambda p:smin(smin(ell(p,(0,.02,-.01),(.325,.31,.31)),cap(p,(0,.02,.18),(0,.02,.44),.17,.055),.20),cap(p,(0,.02,.44),(.05,.02,.58),.045,.035),.05)
    c=Cabeza(H,base,piel,mat_piel('pHigo',poros=.14),ox=.125,oz=.05,e=.100,bz=-.185,bw=.095,nz=-.075,lg=.012,iris='7A5A10',iris2='E8C24A',res=res,abierto=boca,sonrisa=.04,parpado=.52,nariz=(.042,.075,.034),dentro=.62,mira=mira,lado=.022)
    pb=mat_pelo('bH','0A0410','2A1236'); c.cejas(H,pb,alto=.140,ang=(-.02,.07),gr=.014,arco=.035,n=480); G=[];R=[]
    for k in(-1,1):
        for j in range(3): xs=[.006,.045,.085,.125]; zs=[-.128,-.140,-.140,-.105+.012*j]; G.append(curva([(k*x,c.sup(c.c0,k*x,z)-.012,z-.004*j) for x,z in zip(xs,zs)],12)); R.append(.013)
    pelo('bigote',G,R,110,pb,H,.0022,4,.002,.1)
    if cuerpo: cuerpo_m(P,mo,ma,'pHigo',('5A0F20','D8707E','2A060E','17131C','D9A436','FFE39A'))
    return dict(raiz=P,cab=H,c=c)
def lola(boca=.3,mira=(0,0),res=.006,cuerpo=True):
    P=fr.emp('Lola'); H=fr.emp('cab',(0,-.02,1.79),P); vg,ro,pk=rgb('E3E070'),rgb('F6B98A'),rgb('FF8F8A')
    def piel(v): c=mez(np.tile(vg,(len(v),1)),ro,.75*ss(.25,-.25,v[:,2]+.25*(ruido(v,8)-.5))); c=mez(c,pk,.5*ss(-.05,-.35,v[:,2])); return mez(c,rgb('A9A23C'),ss(.86,.95,np.sin(v[:,0]*90+v[:,2]*13)*np.sin(v[:,2]*85))*.4)
    base=lambda p:smin(ell(p,(0,.03,.05),(.325,.32,.32)),ell(p,(0,-.05,-.15),(.225,.21,.18)),.22)
    c=Cabeza(H,base,piel,mat_piel('pLola'),ox=.135,oz=.045,e=.122,bz=-.200,bw=.085,nz=-.085,labio='E0565E',lg=.017,iris='4A2410',iris2='B5692C',res=res,abierto=boca,sonrisa=.038,parpado=.24,nariz=(.027,.042,.024),dentro=.64,mira=mira)
    pb=mat_pelo('pL','1A0B07','4A2314',.35); c.cejas(H,pb,alto=.180,ang=(.0,.0),gr=.012,arco=.035,n=420); c.pestanas(H,.058); G=[];R=[]
    for i in range(48): # peinado hacia atrás con raya al medio
        k=1 if i%2 else -1; t=(i//2)/23; az=math.radians(38+t*140); sx,sy=math.sin(az)*k,-math.cos(az)
        G.append(curva([(k*.008,-.20+.40*t,.375+.02*math.sin(t*3)),(sx*.20,sy*.20-.01,.36),(sx*.335,sy*.325+.02,.18),(sx*.34+k*.006,sy*.25+.06,-.04),(k*.20,.25,-.20),(k*.03,.28,-.24)],22)); R.append(.040)
    pelo('peinado',G,R,300,pb,H,.0023,3,.004,.5); fr.sph((0,.06,.07),(.325,.31,.305),fr.mat('cuero3','1A0B07',rough=.9),H,f=lambda q:Vector((q.x,max(q.y,-.30-.6*max(0,q.z-.55)),q.z)))
    G=[];R=[]; u=np.linspace(0,1,60)
    for f in(0,2.094,4.188): # trenza al hombro
        cx=curva([(.02,.28,-.23),(.17,.20,-.36),(.25,.02,-.45),(.235,-.13,-.58),(.215,-.15,-.76),(.21,-.14,-.90)],60); w=.036*(1-.45*u); cx[:,0]+=w*np.sin(u*30+f); cx[:,1]+=.55*w*np.sin(2*(u*30+f)); G.append(cx); R.append(.032)
    pelo('trenza',G,R,420,pb,H,.0023,5,.003,.55); fr.tor((.21,-.14,-.885),.024,.012,fr.mat('liga','E8437A',rough=.5),H)
    pet=mat_piel('petalo',.3,.5,.05,.1); fx,fy,fz=-.335,-.17,.19
    for i in range(7): a=i*math.tau/7; o=fr.sph((fx+.0,fy,fz),1,fr.mat('petalo2','FF5C93','FFB3CB',sss=.35,rough=.5,esc=14),H,(0,0,0),lambda q:Vector((q.x*.030,q.y*.007+.02*q.z*q.z,.045+q.z*.043)),24); o.rotation_euler=(0,a,-.95)
    fr.sph((fx-.012,fy-.012,fz),(.018,.018,.018),fr.mat('centro','FFD04A',rough=.7,bump=.8),H)
    if cuerpo:
        T=cuerpo_f(P,vg,ro,'pLola',('algodon','F2C230','FFF0B0',300,.6,.85),'7A3E1E',False)
        def man(p):
            x,y,z=p[...,0],p[...,1],p[...,2]; d=np.abs(T(p)-.009)-.005; w=np.where(z>1.0,.075,.15+.02*np.sin(z*20)); return smax(smax(d,np.abs(x)-w,.01),np.maximum(np.maximum(y,z-1.27),.56-z),.01)
        malla('mandil',man,(-.25,-.36,.5),(.25,.02,1.3),.006,mat_tela('manta','FFF7EC','FFFFFF',260,.4,.9),None,P)
    return dict(raiz=P,cab=H,c=c)
TODOS=dict(sandy=sandy,mateo=mateo,higinio=higinio,lola=lola)
