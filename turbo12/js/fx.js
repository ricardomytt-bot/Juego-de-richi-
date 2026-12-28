/* Las técnicas, cada una con su interruptor. Las 12 primeras son las del video. */
window.FX = (() => {
  const T = THREE, V3 = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), col = h => new T.Color(h).convertSRGBToLinear();
  const LIST = [
    ['noise', 'Ruido procedural', 'Asfalto, pasto, nieve, árboles y montañas con textura natural'],
    ['normal', 'Normal maps', 'Relieve: grava, grietas y huellas de llantas'],
    ['rough', 'Roughness map', 'El hielo y la pintura brillan; el caucho no'],
    ['ao', 'Oclusión ambiental', 'Sombra en rincones, bajo autos y árboles'],
    ['hdri', 'Cielo HDRI', 'El cielo ilumina todo el circuito'],
    ['shadow', 'Sombras suaves', 'Autos y bosque proyectan sombra'],
    ['mirror', 'Reflejo planar', 'Lagos y pista mojada como espejo'],
    ['sss', 'Subsurface scattering', 'La luz atraviesa las hojas y la nieve'],
    ['parts', 'Partículas', 'Polvo, nieve, agua, humo y chispas'],
    ['vol', 'Luz volumétrica', 'Rayos de sol y conos de luz de noche'],
    ['blur', 'Motion blur', 'Sensación de velocidad'],
    ['grade', 'Color grade', 'Color, brillo y grano de película'],
    ['body', 'Carrocería esculpida', 'Autos de una sola pieza con curvas de Fórmula 1'],
    ['carbon', 'Fibra de carbono', 'Trama tejida en alerones, piso y halo'],
    ['heat', 'Frenos al rojo', 'Los discos brillan cuando frenas fuerte'],
    ['stand', 'Gradas de estadio', 'Acero, techo, butacas y barandales'],
    ['crowd', 'Público real', 'Miles de personas que aplauden y saludan'],
    ['skin', 'Piel con poros', 'Poros, brillo y sangre bajo la piel'],
    ['eyes', 'Ojos húmedos', 'Córnea con reflejo e iris con profundidad'],
    ['hair', 'Cabello por mechones', 'Brillo que recorre el pelo'],
    ['cloth', 'Tela con pliegues', 'Arrugas, costuras y tejido del traje'],
    ['face', 'Expresiones', 'Parpadean, sonríen, hablan y respiran'],
    ['eng', 'Motor por capas', 'Seis sonidos que se mezclan según las revoluciones'],
    ['tod', 'Hora viva', 'El sol se mueve: sales de día y llegas al atardecer'],
    ['wx', 'Clima cambiante', 'Las nubes se cierran, llueve o nieva y la pista se seca'],
    ['dmg', 'Daños y piezas sueltas', 'Alerones que se rompen, astillas y chispas'],
    ['grass', 'Pasto y relieve 3D', 'Colinas, matas y briznas que se mueven con el viento'],
    ['far', 'Sombras lejanas', 'Bosque, casas y gradas también dan sombra a lo lejos'],
    ['back', 'Fondos vivos', 'Mar con veleros, globos, ciudad de neón y teleférico'],
    ['air', 'Aire con luz', 'Bruma que toma el color del sol y da profundidad'],
    ['inter', 'Ventanas con interior', 'Cuartos con profundidad detrás del vidrio'],
    ['spat', 'Sonido 3D y Doppler', 'Oyes por qué lado te pasan los rivales'],
    ['aa', 'Bordes MSAA ×4', 'Cuatro muestras por píxel: sin dientes de sierra'],
    ['sharp', 'Reescalado nítido', 'Recupera el detalle fino en toda la pantalla']];
  const on = {}; LIST.forEach(l => { on[l[0]] = true; });
  const LV = { low: { mir: .25, ao: 0, blur: 5, sh: 1024, trees: 300, rays: 0, dpr: 1.75, sc: .72, ms: 0 }, med: { mir: .35, far: 2048, ao: 8, blur: 7, sh: 1536, trees: 480, rays: 14, dpr: 2, sc: .8, ms: 2 }, high: { mir: .5, far: 4096, ao: 14, blur: 11, sh: 2048, trees: 800, rays: 24, dpr: 2, sc: .92, ms: 4 } };
  let ren, level = 'high', q = LV.high, hdr = false, W = null, time = 0;

  /* ---------- 1 y 2: texturas de ruido hechas en el momento ---------- */
  function makeNoise() {
    const n = 512, hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const layer = (p, s) => { const g = new Float32Array(p * p), o = new Float32Array(n * n); for (let i = 0; i < p * p; i++) g[i] = hash(i % p, i / p | 0, s); for (let y = 0; y < n; y++) { const fy = y / n * p, y0 = fy | 0, y1 = (y0 + 1) % p; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty); for (let x = 0; x < n; x++) { const fx = x / n * p, x0 = fx | 0, x1 = (x0 + 1) % p; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx); const a = g[y0 * p + x0], b = g[y0 * p + x1], c = g[y1 * p + x0], d = g[y1 * p + x1]; o[y * n + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty; } } return o; };
    const fbm = (p, oct, s) => { const o = new Float32Array(n * n); let amp = .5, sum = 0; for (let k = 0; k < oct; k++) { const l = layer(p << k, s + k); for (let i = 0; i < o.length; i++) o[i] += l[i] * amp; sum += amp; amp *= .5; } for (let i = 0; i < o.length; i++) o[i] = clamp((o[i] / sum - .5) * 1.5 + .5, 0, 1); return o; };
    const cells = (p, s) => { const pts = []; for (let y = 0; y < p; y++) for (let x = 0; x < p; x++) pts.push([x + hash(x, y, s), y + hash(x, y, s + 9)]); const f1 = new Float32Array(n * n), ed = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const px = x / n * p, py = y / n * p, cx = px | 0, cy = py | 0; let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const gx = cx + i, gy = cy + j, wx = (gx + p) % p, wy = (gy + p) % p, q0 = pts[wy * p + wx], dx = q0[0] - wx + gx - px, dy = q0[1] - wy + gy - py, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } f1[y * n + x] = a; ed[y * n + x] = b - a; } return [f1, ed]; };
    const A = fbm(4, 6, 3), B = fbm(6, 5, 40), G = fbm(64, 3, 80), [, crack] = cells(9, 5), [peb] = cells(56, 17), lump = fbm(10, 5, 120), d1 = new Uint8Array(n * n * 4), d2 = new Uint8Array(n * n * 4);
    const at = (h, x, y) => h[((y + n) % n) * n + (x + n) % n], pack = v => clamp(Math.round((v * .5 + .5) * 255), 0, 255);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, k = i * 4; d1[k] = A[i] * 255; d1[k + 1] = G[i] * 255; d1[k + 2] = clamp(1 - crack[i] * 11, 0, 1) * 255; d1[k + 3] = B[i] * 255; const N = (h, s) => [(at(h, x - 1, y) - at(h, x + 1, y)) * s, (at(h, x, y - 1) - at(h, x, y + 1)) * s], p = N(peb, 2.6), l = N(lump, 9); d2[k] = pack(p[0]); d2[k + 1] = pack(p[1]); d2[k + 2] = pack(l[0]); d2[k + 3] = pack(l[1]); }
    return [d1, d2].map(d => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; });
  }

  /* uniforms compartidos por todos los materiales: encender o apagar es instantáneo */
  const U = { uN: { value: 0 }, uM: { value: 0 }, uR: { value: 0 }, uW: { value: 0 }, uS: { value: 0 }, uGr: { value: 0 }, uMask: { value: 0 }, uNoise: { value: null }, uNrm: { value: null }, uMir: { value: null }, uMirM: { value: new T.Matrix4() }, uSun: { value: V3(0, 1, 0) }, uSunC: { value: new T.Color(1, 1, 1) }, uTime: { value: 0 }, uWet: { value: 0 }, uKind: { value: 0 }, uSkin: { value: 1 }, uEye: { value: 1 }, uHair: { value: 1 }, uCloth: { value: 1 }, uCarb: { value: 1 }, uDirt: { value: 0 }, uNight: { value: 0 }, uLamp: { value: 100 }, uInt: { value: 1 }, uLake: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 0, -1, 0)) } };
  const HEAD = `
uniform float uInt,uDirt,uSkin,uEye,uHair,uCloth,uCarb,uN,uM,uR,uW,uS,uGr,uMask,uTime,uWet,uKind,uNight,uLamp;uniform sampler2D uNoise,uNrm,uMir;uniform mat4 uMirM;uniform vec3 uSun,uSunC;uniform vec4 uLake[4];
varying vec3 vWP;varying vec3 vOP;
vec3 bumpH(vec3 P,vec3 n,float h){vec3 a=dFdx(P),b=dFdy(P),q1_=cross(b,n),q2_=cross(n,a);float d=dot(a,q1_);vec3 g=sign(d)*(dFdx(h)*q1_+dFdy(h)*q2_);return normalize(abs(d)*n-g);}
float sr(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h11(float p){return fract(sin(p*91.7)*4375.5);}
`;
  // en superficies ásperas el reflejo ya es igual a la luz difusa del cielo: se reutiliza en vez de volver a leerlo
  const MAPS = T.ShaderChunk.lights_fragment_maps.replace(/radiance\s*\+=\s*(getLightProbeIndirectRadiance\([^;]*\));/, 'if(material.specularRoughness>.6)radiance+=iblIrradiance*RECIPROCAL_PI;else radiance+=$1;');
  // segunda sombra, fija y de todo el circuito: toma el relevo donde termina la nítida que sigue al auto
  T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(/(directionalLightShadow = directionalLightShadows\[ i \];\s*)(directLight\.color \*=[^;]*;)(\s*#endif\s*)(RE_Direct\([^;]*;)/, (_, a, b, c, d) => `${a}
		#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
		if( directLight.visible && receiveShadow ) { vec2 e_=abs(vDirectionalShadowCoord[0].xy-.5)*2.;float k_=smoothstep(.82,.97,max(e_.x,e_.y)),n_=k_<1.?getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] ):1.,f_=k_>0.?getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ):1.;directLight.color*=mix(n_,f_,k_); }
		#else
		${b}
		#endif${c}
		#if UNROLLED_LOOP_INDEX == 0 || NUM_DIR_LIGHT_SHADOWS < 2
		${d}
		#endif`);
  function patch(m, defs, o) {
    m.defines = Object.assign(m.defines || {}, defs);
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, o.uni || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vOP;uniform float uTime;\n' + (o.vh || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vb || '')).replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWP=(modelMatrix*wp_).xyz;vOP=transformed;}');
      let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + (o.fh || ''));
      f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || '')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.metal || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emis || ''));
      f = f.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', (o.out || '') + '\ngl_FragColor = vec4( outgoingLight, ' + (o.alpha || 'diffuseColor.a') + ' );'); s.fragmentShader = f.replace('#include <lights_fragment_maps>', MAPS);
    }; const key = o.key; m.customProgramCacheKey = () => key; return m;
  }

  /* ---------- suelo, pista y agua ---------- */
  const SURF = {
    fh: `
#ifdef ROAD
varying vec3 vRd;
#endif
#ifdef GROUND
varying vec3 vTN;
#endif
vec3 waterN(vec2 w){vec2 a=texture2D(uNrm,w*.05+vec2(uTime*.018,uTime*.011)).ba-.5,b=texture2D(uNrm,w*.13-vec2(uTime*.027,-uTime*.02)).ba-.5;return normalize(vec3((a+b)*.32,1.).xzy);}
`,
    color: `
vec2 w=vWP.xz;float dist=length(cameraPosition-vWP),nearK=1.-sr(35.,150.,dist);
vec4 a_=texture2D(uNoise,w*.0083),b_=texture2D(uNoise,w*.071),c_=texture2D(uNoise,w*.63);
float rgh=.95,mirK=0.,hh=0.,snow=0.,ice=0.,water=0.,pebK=0.,lmpK=0.,glow_=0.;vec3 nW=vec3(0.,1.,0.);

#ifdef GROUND
nW=normalize(vTN);
#endif
bool sn_=uKind>2.5,sand_=uKind>.5&&uKind<1.5,city_=uKind>1.5&&uKind<2.5;
#ifdef ROAD
 float x=vRd.x,d=vRd.y,ax=abs(x),asph=1.-sr(6.95,7.05,ax),kerb=(1.-asph)*(1.-sr(8.35,8.45,ax)),verge=1.-asph-kerb;
 float line=-clamp(vRd.z*560.,-3.1,3.1),rx=x-line+sin(d*.011)*.7,rut=exp(-pow((abs(rx)-.86)/.36,2.)),rub=exp(-pow(rx/1.9,2.));
 float strk=texture2D(uNoise,vec2(x*.23,d*.0043)).r,strk2=texture2D(uNoise,vec2(x*.9+.3,d*.012)).a;
 float patch_=step(.8,h11(floor(d/23.)))*step(-2.5+5.*h11(floor(d/23.)+7.),x)*asph;
 vec2 wj=vec2(x+(texture2D(uNoise,vec2(d*.02,.3)).r-.5)*.5,d);float jl=min(abs(wj.x-3.42),abs(wj.x+3.42)),crk=asph*(1.-sr(.006,.014+fwidth(x),jl))*min(1.,.02/(fwidth(x)+.004))*sr(.35,.6,a_.a)*.55;
 vec3 b0=diffuseColor.rgb;
 float grain=mix(1.,.72+.56*c_.g,nearK);
 b0=mix(b0,vec3(dot(b0,vec3(.33)))*vec3(1.06,1.,.95),asph*.9);vec3 asC=b0*(.62+.75*a_.r)*(.82+.36*b_.r)*grain;asC=mix(asC,b0*.55,patch_*.6);asC*=1.-crk*.62;
 asC*=1.-clamp(rub*.34+rut*.42,0.,.68)*(.45+.75*strk);asC=mix(asC,vec3(.17,.155,.13),sr(4.6,6.8,ax)*.38*b_.a);
 float kw=abs(fract(d*1.35)-.5)*2.,kr=sr(.12,.42,kw);hh+=kerb*(kr*.03+(ax-7.)*.02);vec3 kC=mix(b0,vec3(dot(b0,vec3(.3,.6,.1))),.28)*(.55+.45*kr*nearK+.45*(1.-nearK))*(.62+.5*b_.r)*(1.-.35*sr(.55,.8,c_.r))*(1.-.45*sr(.45,.8,strk2)*(1.-sr(7.2,8.4,ax)));
 vec4 gv_=texture2D(uNoise,w*2.3);b0=mix(b0,mix(vec3(dot(b0,vec3(.33))),b0,.72)*.74,sn_?0.:verge*uN);vec3 vC=b0*(.42+.85*b_.r)*(.75+.5*a_.a)*mix(1.,(.5+.8*c_.g)*(.55+.9*gv_.r),nearK);vC=mix(vC,vC*vec3(.45,.55,.32),sr(.55,.75,b_.a+(ax-10.)*.12)*(sn_||sand_?0.:.75));hh+=verge*gv_.r*.02*nearK;
 diffuseColor.rgb=mix(b0,asC*asph+kC*kerb+vC*verge,uN);
 rgh=mix(.95,asph*mix(.93,.62,clamp(rub*.5+rut*.5,0.,1.))+kerb*.42+verge*.97,uR);
 pebK=asph*.42+verge*.95+kerb*.12;lmpK=verge*.75;hh-=crk*.02;
 if(sn_){float cov=sr(.45,.68,ax/7.*.42+a_.r*.33+b_.r*.3-rut*.34-rub*.1);cov=max(cov*asph,cov*kerb*.55);cov=max(cov,verge);cov*=1.;snow=cov*uN;
  ice=asph*(1.-cov)*sr(.46,.62,a_.a*.8+b_.a*.2)*uR;
  float tr=sr(.25,.75,abs(fract(d*2.6+abs(rx)*1.5)-.5)*2.);hh+=cov*(.03+.05*b_.r)-rut*cov*asph*(.02+.012*tr);lmpK=max(lmpK,cov*.8);}
 if(uWet>.01){float pud=sr(.5,.6,a_.r*.55+b_.a*.38+sr(4.,7.,ax)*.09+rut*.05)*(asph+kerb*.2);diffuseColor.rgb*=1.-uWet*.42*uN;rgh=mix(rgh,mix(.42,.05,pud),uWet*uR);mirK=max(mirK,uWet*asph*mix(.32,1.,pud));water=max(water,pud*uWet*uR);}
 if(uNight>.5){float li=(d-20.)/uLamp,i_=floor(li+.5),dd=(li-i_)*uLamp,sd=mod(i_,2.)>.5?1.:-1.;float r2=dd*dd+pow(x-sd*10.,2.);glow_=2.6/pow(1.+r2/52.,1.7);}
#else
 vec3 b0=diffuseColor.rgb,g_=b0;
 if(sn_){g_=mix(vec3(.72,.8,.92),vec3(.93,.95,.98),a_.r*.6+b_.r*.5);float rk=sr(.72,.8,a_.a*.7+b_.r*.4);g_=mix(g_,vec3(.2,.19,.19)*(.6+c_.g),rk);snow=(1.-rk)*uN;}
 else if(sand_){float rp=sin((w.x*.9+w.y*.5)*1.6+b_.r*9.)*.5+.5;g_=b0*(.66+.55*a_.r+.2*b_.r)*(1.-.16*rp*nearK);hh+=rp*.035*nearK;}
 else if(city_){g_=b0*(.6+1.*a_.r)*(.7+.6*c_.g);}
 else{float dry=sr(.5,.78,a_.a*.75+b_.r*.3);g_=mix(vec3(.038,.062,.016),vec3(.088,.112,.034),b_.r);g_=mix(g_,vec3(.20,.165,.08),dry*.7);g_*=.66+.7*c_.g;g_*=.8+.4*a_.r;if(uKind<.5){float bc=sr(-.5,-2.2,vWP.y+(a_.r-.5)*1.6);g_=mix(g_,vec3(.50,.40,.25)*(.78+.3*b_.r)*(1.-.45*sr(-3.9,-4.7,vWP.y)),bc);}}
 diffuseColor.rgb=mix(b0,g_,uN);rgh=mix(1.,sn_?.78:.96,uR);pebK=sand_?.35:.55;lmpK=1.;
 float lk=9.;for(int i=0;i<4;i++)if(uLake[i].z>0.)lk=min(lk,length(w-uLake[i].xy)/uLake[i].z+(a_.r-.5)*.42);
 if(uW>.5&&lk<1.12){float sh=1.-sr(1.,1.12,lk);diffuseColor.rgb=mix(diffuseColor.rgb,sn_?vec3(.62,.72,.82):diffuseColor.rgb*.42+vec3(.05,.04,.02),sh*.8);snow*=1.-sh*.6;
  float wa=1.-sr(.985,1.,lk);if(wa>0.){water=wa;snow*=1.-wa;float dp=sr(1.,.6,lk);
   if(sn_){float ck=max(texture2D(uNoise,w*.02).b,texture2D(uNoise,w*.057+.4).b*.7);vec3 ic=mix(vec3(.16,.3,.38),vec3(.05,.13,.19),dp);ic=mix(ic,vec3(.62,.76,.84),ck*.75);float fr=sr(.5,.75,b_.r*.6+a_.a*.45);ic=mix(ic,vec3(.8,.87,.93),fr*.7);diffuseColor.rgb=mix(diffuseColor.rgb,ic,wa);rgh=mix(rgh,mix(.07,.6,fr),wa);mirK=wa*(1.-fr*.8);pebK*=1.-wa;lmpK*=1.-wa*.85;ice=wa;}
   else{diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.13,.12),vec3(.008,.035,.055),dp)*(uNight>.5?.35:1.),wa);rgh=mix(rgh,.05,wa);mirK=wa;pebK*=1.-wa;lmpK*=1.-wa;nW=normalize(mix(nW,waterN(w),wa*(1.-sr(40.,260.,dist)*.8)));}}}
#endif
if(snow>0.){vec3 sc=mix(vec3(.8,.86,.95),vec3(.95,.965,.985),b_.r)*(.93+.1*c_.g);diffuseColor.rgb=mix(diffuseColor.rgb,sc,snow);rgh=mix(rgh,.7,snow*uR);}
if(ice>0.){diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.8+vec3(.015,.03,.045),ice*.7);rgh=mix(rgh,.09,ice*.85);mirK=max(mirK,ice*.75);}
`,
    rough: `roughnessFactor=rgh;`,
    normal: `
vec2 pn=(texture2D(uNrm,w*.8).rg-.5)*2.,ln=(texture2D(uNrm,w*.1).ba-.5)*2.,l2=(texture2D(uNrm,w*.021).ba-.5)*2.;
vec2 nn=(pn*pebK*nearK*.75*(1.-snow*.7)+ln*lmpK*(1.-sr(60.,260.,dist))*.75+l2*lmpK*.4)*uM*(1.-water*.96);
nW=normalize(vec3(nW.x+nn.x,nW.y,nW.z+nn.y));if(uM>.5&&dist<90.)nW=normalize(mix(nW,bumpH(vWP,nW,hh),1.-sr(45.,90.,dist)));
normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
`,
    emis: `
totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.62)*glow_*max(uN,uR);
#ifdef ROAD
if(uNight>.5&&uGr>.5&&ax>6.55&&ax<6.9)totalEmissiveRadiance+=b0*2.2;
#endif
`,
    out: `
vec3 V_=normalize(cameraPosition-vWP);
if(uS>.5&&snow>0.){float bk=pow(saturate(dot(V_,-uSun)*.5+.5),3.);float sh_=1.-saturate(dot(nW,uSun));outgoingLight+=snow*(vec3(.035,.075,.14)*(.35+.65*sh_)+uSunC*vec3(.2,.11,.07)*bk*.55*(.6+.7*b_.r))*(1.-uNight*.8);float sp=step(.86,texture2D(uNoise,w*3.1).g)*step(.8,texture2D(uNoise,w*2.3+V_.xz*.7).g);outgoingLight+=uSunC*sp*nearK*snow*1.3;}
if(mirK>0.&&uW>.5){vec4 mc=uMirM*vec4(vWP.x,0.,vWP.z,1.);vec2 mu=mc.xy/mc.w+nW.xz*vec2(.35,.12)*(water>0.?1.:.35);float fr=.03+.97*pow(1.-saturate(dot(nW,V_)),4.);fr=mix(fr,max(fr,.34),ice);float bl=clamp(rgh,.0,.6);vec3 rf=texture2D(uMir,mu).rgb;if(bl>.12){vec2 e=vec2(.004,.012)*bl*3.;rf=(rf+texture2D(uMir,mu+e).rgb+texture2D(uMir,mu-e).rgb+texture2D(uMir,mu+e*vec2(-1.,1.8)).rgb+texture2D(uMir,mu+e*vec2(1.,-1.8)).rgb)*.2;}
 outgoingLight=mix(outgoingLight,rf,clamp(fr*mirK*1.15,0.,.94));}
`};
  const road = () => patch(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 }), { ROAD: 1 }, Object.assign({ key: 'road', vh: 'attribute vec3 rd;varying vec3 vRd;', vb: 'vRd=rd;' }, SURF));
  const ground = c => patch(new T.MeshStandardMaterial({ color: col(c), roughness: 1 }), { GROUND: 1 }, Object.assign({ key: 'ground', vh: 'varying vec3 vTN;', vb: 'vTN=normalize(mat3(modelMatrix)*normal);' }, SURF));
  const wall = () => patch(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .6 }), {}, { key: 'wall', color: `float s_=texture2D(uNoise,vec2((vWP.x+vWP.z)*.05,vWP.y*.35)).r,g2=texture2D(uNoise,vWP.xz*.21+vWP.y).a;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.55+.7*s_)*(.72+.28*sr(0.,.5,vWP.y+g2*.2)),uN);`, rough: `roughnessFactor=mix(.6,.3+.5*g2,uR);`, emis: `if(uNight>.5&&uGr>.5&&max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))>.25)totalEmissiveRadiance+=diffuseColor.rgb*1.4;` });

  /* ---------- edificios con ventanas ---------- */
  const tower = c => patch(new T.MeshStandardMaterial({ color: col(c), roughness: .5, metalness: .2 }), {}, { key: 'tower', vh: 'varying vec3 vWN;', vb: 'vWN=normal;', fh: 'varying vec3 vWN;', color: `float side_=1.-step(.5,abs(vWN.y)),u_=abs(vWN.x)>.5?vWP.z:vWP.x;vec2 g3=vec2(u_/2.1,vWP.y/3.3),id=floor(g3),f3=fract(g3);float win=side_*sr(.1,.14,f3.x)*(1.-sr(.86,.9,f3.x))*sr(.2,.24,f3.y)*(1.-sr(.84,.88,f3.y))*uN*step(2.5,vWP.y),rnd=h11(id.x*3.7+id.y*17.3+floor(vWP.x/40.)*5.1),far_=1.-sr(250.,900.,length(cameraPosition-vWP))*.6;vec3 bC=diffuseColor.rgb*(.55+.6*texture2D(uNoise,vec2(u_,vWP.y)*.03).r);diffuseColor.rgb=mix(mix(diffuseColor.rgb,bC,uN),vec3(.03,.045,.065),win*far_);`, rough: `roughnessFactor=mix(roughnessFactor,mix(.85,.08,win),uR);`, emis: `totalEmissiveRadiance+=win*uNight*step(.7,rnd)*mix(vec3(1.,.66,.32),vec3(.45,.8,1.),step(.93,rnd))*(.1+.75*fract(rnd*13.));` });

  /* ---------- autos: pintura con laca, suciedad y máscara para el motion blur ---------- */
  const cars = [], cache = new Map();
  function carMat(m, paint, tyre) {
    const k = m.uuid + (paint ? 'p' : tyre ? 't' : ''), X = m.userData.fx || {}; if (cache.has(k)) return cache.get(k); let n;
    if (m.isMeshStandardMaterial) { n = new T.MeshPhysicalMaterial({ color: m.color, roughness: m.roughness, metalness: m.metalness, side: m.side, vertexColors: m.vertexColors, envMapIntensity: m.envMapIntensity, clearcoatRoughness: .06 }); n.userData = { cc: m.userData.cc !== undefined ? m.userData.cc : paint && m.roughness < .6 ? 1 : 0 }; patch(n, {}, { uni: X.uni, vh: X.vh, vb: X.vb, fh: X.fh, normal: X.normal, metal: X.metal, emis: X.emis, key: 'car' + (X.key || '') + (paint ? 1 : tyre ? 2 : 0), alpha: '1.-uMask', color: (X.color || '') + `vec4 n1=texture2D(uNoise,vOP.zy*.7+vOP.x*.31),n2=texture2D(uNoise,vOP.xz*2.3+vOP.y);float dirt=0.;` + (paint ? `dirt=sr(.62,.16,vOP.y+(n1.r-.5)*.55)*sr(1.9,-2.2,vOP.z)*.75*uN*uDirt;vec3 dc=uKind>2.5?vec3(.82,.87,.93):uKind>.5&&uKind<1.5?vec3(.42,.29,.16):vec3(.09,.075,.06);dirt=sr(.35,.62,dirt*(.6+.9*n2.g));diffuseColor.rgb=mix(diffuseColor.rgb,dc,dirt*.8);` : tyre && !X.own ? `diffuseColor.rgb*=mix(1.,.6+.9*n2.g,uN);` : ''), rough: (X.rough || '') + (paint ? `roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*(.75+.5*n1.g),.92,dirt),uR);` : tyre ? `roughnessFactor=mix(roughnessFactor,.72+.28*n2.r,uR);` : '') }); cars.push(n); syncCar(n); }
    else { n = m.clone(); n.onBeforeCompile = s => { s.uniforms.uMask = U.uMask; s.fragmentShader = 'uniform float uMask;\n' + s.fragmentShader.replace('#include <encodings_fragment>', '#include <encodings_fragment>\n' + (m.transparent ? '' : 'gl_FragColor.a=1.-uMask;')); }; n.customProgramCacheKey = () => 'carb' + m.transparent; if (!m.map && !m.transparent) n.userData = { hot: m.color.clone() }, cars.push(n); }
    cache.set(k, n); return n;
  }
  const syncCar = n => { if (n.userData.cc !== undefined) n.clearcoat = on.rough ? n.userData.cc : 0; if (n.userData.hot) n.color.copy(n.userData.hot).multiplyScalar(on.grade && hdr ? 4 : 1); };
  function car(root, paint, tyre) { root.traverse(o => { if (!o.isMesh) return; if (o.userData.fake) return; const m = o.material; o.material = carMat(m, paint.includes(m), m === tyre); if (!m.transparent && m.isMeshStandardMaterial) o.castShadow = o.receiveShadow = true; }); }

  /* ---------- árboles, rocas y montañas ---------- */
  function leafTex(kind) {
    const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const x = c.getContext('2d'); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; x.lineCap = 'round';
    if (kind === 'pine' || kind === 'snow') { x.strokeStyle = '#4a3222'; x.lineWidth = 7; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 24); x.stroke(); for (let k = 0; k < 950; k++) { const y = 10 + r() * 240, w = (y / 256) * 108 + 12, sd = r() < .5 ? -1 : 1, x0 = 128 + sd * r() * w * .75, a = -.9 + r() * .5, l = 16 + r() * 22, g = 60 + r() * 85; x.strokeStyle = `rgb(${g * .42 | 0},${g | 0},${g * .5 | 0})`; x.lineWidth = 1.6 + r() * 1.8; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + sd * Math.cos(a) * l, y + Math.sin(a) * l * .6); x.stroke(); } if (kind === 'snow') for (let k = 0; k < 260; k++) { const y = 10 + r() * 235, w = (y / 256) * 104 + 10, x0 = 128 + (r() * 2 - 1) * w; x.fillStyle = `rgba(238,245,252,${.6 + r() * .4})`; x.beginPath(); x.ellipse(x0, y, 5 + r() * 11, 2 + r() * 5, r() * .8 - .4, 0, 7); x.fill(); } }
    else if (kind === 'palm') { x.strokeStyle = '#7d8a3a'; x.lineWidth = 8; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 6); x.stroke(); for (let y = 250; y > 6; y -= 5) for (const sd of [-1, 1]) { const l = 112 * Math.sin(Math.min(1, (262 - y) / 120) * 1.57) * (y < 70 ? .35 + y / 108 : 1), g = 95 + r() * 80; x.strokeStyle = `rgb(${g * .62 | 0},${g | 0},${g * .3 | 0})`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(128, y); x.lineTo(128 + sd * l, y - 34 - r() * 10); x.stroke(); } }
    else for (let k = 0; k < 330; k++) { const a = r() * 6.3, d = Math.sqrt(r()) * 108, g = 75 + r() * 105; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * 6.3); x.fillStyle = `rgb(${g * .52 | 0},${g | 0},${g * .27 | 0})`; x.beginPath(); x.ellipse(0, 0, 14 + r() * 7, 6 + r() * 4, 0, 0, 7); x.fill(); x.restore(); }
    // rellena el borde transparente con el mismo tono para que no salgan halos
    const im = x.getImageData(0, 0, n, n), d = im.data, cc = kind === 'snow' ? [120, 145, 130] : kind === 'pine' ? [38, 88, 44] : kind === 'palm' ? [80, 130, 40] : [66, 125, 34]; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = cc[0]; d[i + 1] = cc[1]; d[i + 2] = cc[2]; d[i + 3] = 0; }
    const t = new T.DataTexture(new Uint8Array(d.buffer), n, n, T.RGBAFormat); t.flipY = true; t.encoding = T.sRGBEncoding; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function treeGeo(kind) {
    const pos = [], nor = [], uv = [], tp = [], tn = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const quad = (a, b, c, d, n) => { for (const [p, u] of [[a, [0, 0]], [b, [1, 0]], [c, [1, 1]], [a, [0, 0]], [c, [1, 1]], [d, [0, 1]]]) { pos.push(p.x, p.y, p.z); uv.push(u[0], u[1]); const q = n(p); nor.push(q.x, q.y, q.z); } };
    const trunk = (pts, rad, sides = 6) => { for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sides; k++) { const P = (j, m) => { const a = m / sides * 6.283, R = rad[j]; return [V3(pts[j].x + Math.cos(a) * R, pts[j].y, pts[j].z + Math.sin(a) * R), V3(Math.cos(a), .1, Math.sin(a))]; }, [a, na] = P(i, k), [b, nb] = P(i, k + 1), [c, nc] = P(i + 1, k + 1), [d, nd] = P(i + 1, k); for (const [p, n] of [[a, na], [c, nc], [b, nb], [a, na], [d, nd], [c, nc]]) { tp.push(p.x, p.y, p.z); tn.push(n.x, n.y, n.z); } } };
    if (kind === 'pine' || kind === 'snow') { trunk([V3(0, -.5, 0), V3(0, 4, 0), V3(0, 11, 0)], [.34, .24, .03]); const C = V3(0, 4, 0), nf = p => V3(p.x, 1.1, p.z).normalize(); for (let t = 0; t < 11; t++) { const y = 1.5 + t * .92, R = 3.1 * Math.pow(1 - t / 11.6, .85) + .2, m = t > 8 ? 4 : 6; for (let k = 0; k < m; k++) { const a = k / m * 6.283 + t * 1.9 + r() * .4, dx = Math.cos(a), dz = Math.sin(a), w = R * .52, up = R * .28, dr = R * .36; quad(V3(dx * .05 - dz * w, y + up, dz * .05 + dx * w), V3(dx * .05 + dz * w, y + up, dz * .05 - dx * w), V3(dx * R + dz * w * .8, y - dr, dz * R - dx * w * .8), V3(dx * R - dz * w * .8, y - dr, dz * R + dx * w * .8), nf); } } for (let k = 0; k < 2; k++) { const dx = k ? 0 : 1, dz = k ? 1 : 0; quad(V3(-dx * .9, 9.6, -dz * .9), V3(dx * .9, 9.6, dz * .9), V3(dx * .5, 12.4, dz * .5), V3(-dx * .5, 12.4, -dz * .5), () => V3(0, 1, 0)); } }
    else if (kind === 'palm') { const pts = [0, 1, 2, 3, 4].map(i => V3(Math.pow(i / 4, 2) * 1.3, i * 2.1 - .3, 0)); trunk(pts, [.32, .24, .21, .19, .2]); const c = pts[4]; for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283 + r() * .3, el = .75 - (k % 3) * .42, dx = Math.cos(a), dz = Math.sin(a); let p = c.clone(), e = el; for (let i = 0; i < 4; i++) { const n = V3(p.x + dx * Math.cos(e) * 1.05, p.y + Math.sin(e) * 1.05, p.z + dz * Math.cos(e) * 1.05), w = .82, v0 = i / 4, v1 = (i + 1) / 4, i0 = uv.length; quad(V3(p.x - dz * w, p.y, p.z + dx * w), V3(p.x + dz * w, p.y, p.z - dx * w), V3(n.x + dz * w, n.y, n.z - dx * w), V3(n.x - dz * w, n.y, n.z + dx * w), () => V3(dx * .35, 1, dz * .35).normalize()); for (let j = i0 + 1; j < uv.length; j += 2) uv[j] = uv[j] ? v1 : v0; p = n; e -= .42; } } }
    else { trunk([V3(0, -.5, 0), V3(.1, 2.4, 0), V3(.25, 5, .1)], [.38, .27, .12]); const LB = [[.1, 6, 0, 1], [1.35, 5, .5, .72], [-1.1, 5.2, .9, .7], [-.3, 4.9, -1.35, .74], [.5, 7.2, -.3, .62]]; for (let k = 0; k < 75; k++) { const lb = LB[k % 5], C = V3(lb[0], lb[1], lb[2]), y = 1 - 2 * ((k / 5 | 0) + .5) / 15, rr = Math.sqrt(1 - y * y), a = k * 2.39996, R = 1.75 * lb[3] * (.72 + r() * .5), n = V3(Math.cos(a) * rr, y, Math.sin(a) * rr), p = C.clone().add(V3(n.x * R * 1.1, n.y * R * .86, n.z * R * 1.1)), t1 = V3(r() - .5, r() - .5, r() - .5).cross(n).normalize(), t2 = n.clone().cross(t1).add(n.clone().multiplyScalar(r() * .7 - .35)).normalize(), z = .95 + r() * .5; t1.multiplyScalar(z); t2.multiplyScalar(z); quad(p.clone().sub(t1).sub(t2), p.clone().add(t1).sub(t2), p.clone().add(t1).add(t2), p.clone().sub(t1).add(t2), q0 => q0.clone().sub(V3(.1, 5.3, 0)).normalize().multiplyScalar(.6).add(q0.clone().sub(C).normalize()).add(V3(0, .3, 0)).normalize()); } }
    const g = (p, n, u) => { const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); if (u) o.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return o; }; return [g(tp, tn), g(pos, nor, uv)];
  }
  const LEAF = {};
  function leafMat(kind) {
    if (LEAF[kind]) return LEAF[kind]; const map = leafTex(kind), sway = 'float sw_=max(0.,position.y-2.)*.012;transformed.xz+=vec2(sin(uTime*1.7+instanceMatrix[3].x),cos(uTime*1.3+instanceMatrix[3].z))*sw_;';
    const m = patch(new T.MeshStandardMaterial({ map, alphaTest: .42, side: T.DoubleSide, roughness: .85 }), {}, { key: 'leaf', alpha: '1.', vb: sway, color: `float ty=texture2D(uNoise,vWP.xz*.011).r;diffuseColor.rgb*=(.6+.7*ty)*(.6+.4*sr(0.,6.,vOP.y));diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.68)*mix(vec3(1.),vec3(1.25,1.02,.7),ty*.8);`, normal: `normal=normalize(vNormal);`, out: `if(uS>.5){vec3 V_=normalize(cameraPosition-vWP);float t_=pow(saturate(dot(V_,-uSun)),2.5),wr=saturate(dot(normalize((vec4(normal,0.)*viewMatrix).xyz),-uSun)*.5+.6);float gr_=1.-sr(.25,.6,diffuseColor.b)*.8;outgoingLight+=diffuseColor.rgb*uSunC*gr_*(vec3(1.2,1.05,.4)*t_*1.1+vec3(.34,.36,.14)*wr*.3);}` });
    const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .42 }); dm.side = T.DoubleSide; dm.onBeforeCompile = s => { s.uniforms.uTime = U.uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + sway); }; m.userData.depth = dm; return LEAF[kind] = m;
  }
  const rockMat = patch(new T.MeshStandardMaterial({ roughness: .95 }), {}, { key: 'rock', color: `vec4 q1_=texture2D(uNoise,vWP.xz*.09+vWP.y*.07),q2_=texture2D(uNoise,vWP.xz*.4+vWP.y*.31);diffuseColor.rgb=(uKind>.5&&uKind<1.5?vec3(.46,.29,.17):vec3(.24,.235,.23))*(.45+.8*q1_.r)*(.65+.7*q2_.g);`, normal: `normal=normalize(normal+(viewMatrix*vec4((texture2D(uNrm,vWP.xz*.25+vWP.y*.2).bar-.5)*.9*uM,0.)).xyz);vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);if(uKind>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.97),sr(.45,.7,wn.y+q1_.r*.25));` });
  // montañas: roca en lo empinado, bosque o arena abajo y nieve arriba, con bruma azulada por la distancia
  const hillMat = patch(new T.MeshStandardMaterial({ roughness: 1 }), {}, { key: 'hill', vh: 'varying vec3 vMN;', vb: 'vMN=normal;', fh: 'varying vec3 vMN;', color: `vec3 mn_=normalize(vMN);vec4 q1_=texture2D(uNoise,vWP.xz*.0031+vWP.y*.0013),q2_=texture2D(uNoise,vWP.xz*.019+vWP.y*.012),q3_=texture2D(uNoise,vWP.xz*.083+vWP.y*.05);float st_=1.-mn_.y,al=vWP.y/210.;
vec3 rk=mix(vec3(.13,.122,.112),vec3(.27,.255,.235),q2_.r)*(.6+.7*q3_.r)*(.75+.5*q1_.a),lo_=mix(vec3(.022,.04,.016),vec3(.075,.092,.036),q2_.a)*(.45+1.0*q3_.r);float rkK=sr(.24,.42,st_+(q2_.r-.5)*.22+al*.22);
if(uKind>.5&&uKind<1.5){rk=mix(vec3(.34,.17,.085),vec3(.55,.33,.18),q2_.r)*(.6+.6*q3_.r)*(.82+.25*sin(vWP.y*.34+q1_.r*6.));lo_=vec3(.52,.36,.2)*(.7+.5*q2_.r);rkK=sr(.10,.3,st_);}
if(uKind>1.5&&uKind<2.5){rk*=.3;lo_*=.3;}diffuseColor.rgb=mix(lo_,rk,rkK);
if(uKind>2.5){float fo=sr(.42,.6,q3_.r*.5+q2_.a*.5+.12)*sr(.55,.12,al);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.92)*(.85+.2*q2_.r),sr(.62,.36,st_+(q3_.r-.5)*.25));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.045,.036)*(.5+q3_.g),fo*.85);}`, normal: `{vec3 b_=(texture2D(uNrm,vWP.xz*.009+vWP.y*.006).bar-.5)*vec3(1.1,.2,1.1)+(texture2D(uNrm,vWP.xz*.041+vWP.y*.03).bar-.5)*vec3(.9,.15,.9);normal=normalize((viewMatrix*vec4(normalize(mn_+b_*uM),0.)).xyz);}` });

  /* ---------- 5: cielo HDRI ---------- */
  const skyU = { uTop: { value: new T.Color() }, uLow: { value: new T.Color() }, uGrd: { value: new T.Color() }, uDisc: { value: 1 }, uCl: { value: .5 }, uDk: { value: 0 }, uNoise: U.uNoise, uSun: U.uSun, uSunC: U.uSunC, uTime: U.uTime, uNight: U.uNight };
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, fog: false, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
varying vec3 vD;uniform vec3 uTop,uLow,uGrd,uSun,uSunC;uniform float uDisc,uCl,uDk,uTime,uNight;uniform sampler2D uNoise;
float sr(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float dens(vec2 p){float w=texture2D(uNoise,p*.17+.6).r-.5;p+=w*.35;float n=texture2D(uNoise,p*.29,3.6).r*.52+texture2D(uNoise,p*.77+.2,2.6).a*.27+texture2D(uNoise,p*1.9,1.6).r*.14+texture2D(uNoise,p*4.7).g*.07;return sr(1.-uCl*.78,1.14-uCl*.5,n+.18);}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),s=max(dot(d,uSun),0.),dy=1.-uNight,ls=sr(.5,.1,uSun.y);
 vec3 c=mix(uLow,uTop,1.-pow(1.-y,3.2));vec2 hd=normalize(d.xz),sd=normalize(uSun.xz);float hz=max(dot(hd,sd),0.);
 c=mix(c,uLow*mix(vec3(1.),vec3(1.22,.86,.62),ls)+uSunC*.10,exp(-y*7.)*pow(hz,2.)*.75*dy*(1.-uDk));c+=uSunC*(pow(s,5.)*.13+pow(s,34.)*.34+pow(s,300.)*.9)*(1.-uDk)*dy;c=mix(c,uLow*1.06,exp(-y*16.)*.5);
 if(uNight>.5){vec2 g=d.xz/(y+.3)*26.;vec2 i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.98,78.2)))*43758.5);c+=step(.9,h)*sr(.13,.0,length(f))*y*(.6+1.9*fract(h*91.))*uDisc;
  float mw=exp(-pow(dot(d,normalize(vec3(.6,.35,-.7)))*3.6,2.));c+=mix(vec3(.10,.09,.22),vec3(.22,.13,.24),texture2D(uNoise,d.xz*.9).r)*mw*pow(texture2D(uNoise,d.xz*.7+d.y*.4).r,1.5)*.55*y;
  c+=vec3(.62,.16,.55)*exp(-y*6.5)*.30+vec3(.75,.34,.12)*exp(-y*15.)*.22;c+=vec3(.5,.6,.95)*(pow(s,70.)*.10+pow(s,900.)*.35);
  float md=sr(.99905,.99925,s);c=mix(c,vec3(.95,.96,1.05)*(1.7-1.1*texture2D(uNoise,(d.xz-uSun.xz)*7.+.3).r),md*uDisc);}
 // nubes altas y finas
 if(d.y>.02){vec2 q=d.xz/(d.y+.3)*.55-uTime*.0006;float ci=sr(.52,.86,texture2D(uNoise,q*vec2(.21,.75),6.).r*.62+texture2D(uNoise,q*vec2(.6,1.9)+.4,5.5).a*.38);c=mix(c,uLow*.75+uSunC*(.22+.6*pow(s,5.)),ci*.42*sr(.02,.3,d.y)*(1.-uDk)*(1.-uNight*.75));}
 // cúmulos con luz del sol en el borde y sombra abajo
 if(d.y>.0){vec2 p=d.xz/(d.y+.16)*.42+uTime*.0016;float a=dens(p);if(a>0.){vec2 st=uSun.xz/(uSun.y+.35);float o=dens(p+st*.03)*.55+dens(p+st*.075)*.45,sh=exp(-o*1.9);vec3 dk=uTop*.62+uLow*.30,hi=uLow*.42+uSunC*(.62+1.3*pow(s,7.)*(1.-a*.6));if(uNight>.5)hi=uLow*.8+vec3(.16,.07,.17),dk=uTop*.7+vec3(.05,.025,.06);vec3 lt=mix(dk,hi,sh);lt+=uSunC*pow(1.-a,2.)*pow(s,3.)*.5*dy;lt=mix(lt,vec3(dot(lt,vec3(.33)))*.62,uDk);c=mix(c,lt,a*sr(.0,.14,d.y)*.95);}
  // banco de nubes en el horizonte
  if(uNight<.5){vec2 q=hd*1.35;float n=texture2D(uNoise,q+uTime*.0004).r*.62+texture2D(uNoise,hd*(3.1+y*3.)).a*.25+texture2D(uNoise,hd*(7.5+y*16.)).g*.13,tp=max(0.,n-.36)*.52,k=sr(tp,tp-.022,y)*sr(.0,.03,y);if(k>0.){float e=y/max(tp,.001),n2=texture2D(uNoise,hd*(3.1+y*3.)+sd*.05).a;vec3 lt=mix(uTop*.35+uLow*.52,uLow*.5+uSunC*(.42+.55*pow(s,4.)),sr(.1,.95,e*.75+(n2-.4)*.8));lt=mix(lt,uLow,.30);c=mix(c,lt,k*.82*(1.-uDk));}}}
 c+=uSunC*sr(.99945,.9998,s)*24.*uDisc*(1.-uDk)*dy;if(d.y<0.)c=mix(uLow,uGrd,sr(0.,-.12,d.y));
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}` });
  const SETS = [
    { top: '#1f5fbe', low: '#b5d3e8', gr: [.10, .115, .085], sun: [.62, .62, -.52], sc: [1, .945, .84], si: 3.5, hemi: .62, cl: .5, kind: 0, tree: 'leaf', fog: [420, 3000], ex: .86, tint: [1.02, 1, .97], sh: [.99, 1, 1.02] },
    { top: '#33599e', low: '#f5c493', gr: [.24, .15, .08], sun: [.8, .27, .52], sc: [1, .68, .4], si: 3.9, hemi: .6, cl: .45, kind: 1, tree: 'palm', fog: [380, 2600], ex: .9, tint: [1.05, .995, .92], sh: [.98, .98, 1.05] },
    { top: '#070a20', low: '#2b2348', gr: [.03, .03, .05], sun: [-.5, .55, .5], sc: [.55, .66, 1], si: 1.1, hemi: .5, cl: .40, kind: 2, tree: 'leaf', fog: [300, 2200], ex: 1.3, tint: [1.02, .99, 1.02], sh: [.96, .98, 1.08] },
    { top: '#2f6cc0', low: '#e2d8d6', gr: [.42, .45, .5], sun: [-.62, .34, -.6], sc: [1, .84, .66], si: 3.1, hemi: .24, cl: .42, kind: 3, tree: 'snow', fog: [380, 2800], ex: .74, tint: [1.03, 1, .96], sh: [.96, .99, 1.06] }];
  // cómo termina la carrera en cada circuito: atardecer, anochecer, amanecer y cumbres encendidas
  const END = [
    { top: '#33508f', low: '#ffb985', sun: [.80, .19, -.55], sc: [1, .62, .34], si: 3.6, hemi: .55, cl: .52, ex: 1.04, tint: [1.05, 1, .93], sh: [.98, .98, 1.05] },
    { top: '#33437f', low: '#f2a878', sun: [.88, .11, .46], sc: [1, .6, .36], si: 3.4, hemi: .55, cl: .5, ex: 1.12, tint: [1.03, 1, .95], sh: [.97, .97, 1.07] },
    { top: '#22345e', low: '#b98474', sun: [-.7, .30, .6], sc: [.95, .72, .8], si: 1.3, hemi: .5, cl: .46, ex: 1.16, tint: [1.03, .99, 1], sh: [.97, .98, 1.06] },
    { top: '#3a4c8c', low: '#f3b6a6', sun: [-.78, .17, -.58], sc: [1, .6, .42], si: 3.3, hemi: .34, cl: .46, ex: .92, tint: [1.05, .99, .95], sh: [.96, .98, 1.07] }];
  const envs = {}, dyn = [null, null]; let dynKey = '', dynI = 0, pm = null, skyKey = '', skyS = null;
  const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lc = (a, b, t) => col(a).lerp(col(b), t);
  // i = circuito, r = lluvia (0 a 1), t = hora (0 al salir, 1 en la meta)
  function useSky(i, r, t = 0) {
    r = +r || 0; const key = i + '|' + r.toFixed(3) + '|' + t.toFixed(3); if (key === skyKey) return skyS.env; skyKey = key;
    const s = SETS[i], e = END[i], g = v => v[0] + (v[1] - v[0]) * t, S = skyS = { env: null, si: g([s.si, e.si]), hemi: g([s.hemi, e.hemi]), ex: g([s.ex, e.ex]), sc: lerp3(s.sc, e.sc, t), tint: lerp3(s.tint, e.tint, t), sh: lerp3(s.sh, e.sh, t) };
    skyU.uTop.value.copy(lc(s.top, e.top, t)); skyU.uLow.value.copy(lc(s.low, e.low, t));
    if (r) { const n = i === 2; skyU.uTop.value.lerp(new T.Color(.165, .187, .24).multiplyScalar(n ? .12 : 1 - t * .35), .85 * r); skyU.uLow.value.lerp(new T.Color(.42, .46, .52).multiplyScalar(n ? .22 : 1 - t * .3), .85 * r); }
    skyU.uGrd.value.setRGB(...s.gr); skyU.uCl.value = g([s.cl, e.cl]) + (.98 - s.cl) * r; skyU.uDk.value = .85 * r; U.uSun.value.set(...lerp3(s.sun, e.sun, t)).normalize(); U.uSunC.value.setRGB(...S.sc).multiplyScalar((i === 2 ? .35 : 1) * (1 - .7 * r)); U.uKind.value = s.kind; U.uNight.value = i === 2 ? 1 : 0;
    // la luz del cielo se vuelve a calcular solo cuando el cambio ya se nota
    const make = () => { if (!mkEnv) { mkEnv = new T.Scene(); mkEnv.add(new T.Mesh(new T.SphereGeometry(400, 32, 20), skyMat)); } pm = pm || new T.PMREMGenerator(ren); skyU.uDisc.value = 0; const o = pm.fromScene(mkEnv, .012, 1, 900); skyU.uDisc.value = 1; return o; };
    if ((r === 0 || r === 1) && t === 0) { S.env = (envs[i + '|' + r] = envs[i + '|' + r] || make()).texture; return S.env; }
    const qk = i + '|' + Math.round(r * 5) + '|' + Math.round(t * 9); if (qk !== dynKey || !dyn[dynI]) { dynKey = qk; dynI ^= 1; const old = dyn[dynI]; dyn[dynI] = make(); old && old.dispose(); } S.env = dyn[dynI].texture; return S.env;
  }
  let mkEnv = null;
  const sky3 = () => useSky(W.ti, on.wx ? W.rk : W.rk > .5 ? 1 : 0, on.tod ? W.tod : 0);

  /* ---------- 9: partículas ---------- */
  class Parts {
    constructor(n, add) { this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n * 2); this.l = new Float32Array(n * 3); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('cl', new T.BufferAttribute(this.c, 4)); g.setAttribute('sz', new T.BufferAttribute(this.s, 2)); this.add = add; this.sc = { value: 500 };
      this.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { uSc: this.sc, uNoise: U.uNoise }, vertexShader: 'attribute vec4 cl;attribute vec2 sz;uniform float uSc;varying vec4 vC;varying float vR;void main(){vC=cl;vR=sz.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=cl.a>.003?min(sz.x*uSc/max(.6,-m.z),300.):0.;vC.a*=smoothstep(1.2,4.5,-m.z);}', fragmentShader: add ? 'varying vec4 vC;varying float vR;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb,vC.a*pow(max(0.,1.-d),1.6));\n#include <encodings_fragment>\n}' : 'uniform sampler2D uNoise;varying vec4 vC;varying float vR;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.,n=texture2D(uNoise,p*.24+vR).r;float a=smoothstep(1.,.15,d+(n-.5)*.9);if(a<.01)discard;gl_FragColor=vec4(vC.rgb*(.8+.4*n),vC.a*a);\n#include <encodings_fragment>\n}' })); this.m.frustumCulled = false; this.m.renderOrder = 5; }
    emit(x, y, z, vx, vy, vz, r, g, b, a, size, life, grow) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([r, g, b, a], i * 4); this.s.set([size, Math.random()], i * 2); this.l.set([life, a / life, grow], i * 3); }
    step(dt) { const { p, v, c, s, l, n } = this; for (let i = 0; i < n; i++) { if (l[i * 3] <= 0) { c[i * 4 + 3] = 0; continue; } l[i * 3] -= dt; c[i * 4 + 3] = Math.max(0, c[i * 4 + 3] - l[i * 3 + 1] * dt); for (let k = 0; k < 3; k++) p[i * 3 + k] += v[i * 3 + k] * dt; v[i * 3 + 1] -= (this.add ? 11 : 1.6) * dt; if (p[i * 3 + 1] < .03) { p[i * 3 + 1] = .03; v[i * 3 + 1] *= -.4; } if (!this.add) { v[i * 3] *= 1 - 2.2 * dt; v[i * 3 + 2] *= 1 - 2.2 * dt; } s[i * 2] += l[i * 3 + 2] * dt; } for (const k of ['position', 'cl', 'sz']) this.g.attributes[k].needsUpdate = true; }
  }
  let dust, sparks;
  function emitCar(m, v, x, steer, boost, brake, k, near) {
    const h = m.rotation.y, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), R = Math.random, off = Math.abs(x) > 6.7, kd = U.uKind.value, wet = W.rain, L = (kd === 2 ? .35 : 1) * (wet ? .75 : 1), n = near ? 2 : 1;
    if (v < 12) return; let c = null, a = 0, sz = .5, up = 2, gr = 2.4;
    if (wet) { c = [.62 * L, .68 * L, .75 * L]; a = .16; up = 3.4; sz = .7; gr = 3.6; } else if (kd === 3) { c = [.9, .93, .98]; a = off ? .6 : .3; up = off ? 3.6 : 2; sz = off ? .55 : .35; gr = 2.4; } else if (kd === 1 && (off || R() < .5)) { c = [.6, .42, .25]; a = off ? .5 : .16; up = 2.6; sz = .6; gr = 3.2; } else if (off) { c = kd === 0 ? [.42, .35, .23] : [.2, .19, .2]; a = .42; up = 2.6; gr = 3; }
    if (near && !off && !wet) { a *= .4; sz *= .55; gr *= .6; }
    if (c) for (let q0 = 0; q0 < (off || wet ? 2 : 1) * n; q0++) for (const s of [-1, 1]) dust.emit(m.position.x + rx * s * .95 - fx * (1.7 + R()), .12 + R() * .2, m.position.z + rz * s * .95 - fz * (1.7 + R()), fx * v * .42 + rx * s * R() * 2.4 + (R() - .5) * 2, up * (.4 + R()), fz * v * .42 + rz * s * R() * 2.4 + (R() - .5) * 2, c[0], c[1], c[2], a * (.6 + R() * .5), sz * (.6 + R() * .6), .45 + R() * .5, gr);
    if (kd === 3 && !wet) for (let q0 = 0; q0 < n; q0++) dust.emit(m.position.x - fx * 2 + rx * (R() - .5) * 2, .2, m.position.z - fz * 2 + rz * (R() - .5) * 2, fx * v * .55 + (R() - .5) * 5, 2 + R() * 4, fz * v * .55 + (R() - .5) * 5, 1, 1, 1, .95, .07 + R() * .07, .5 + R() * .4, 0);
    if (!wet && kd !== 3 && !off && (brake && v > 28 || Math.abs(k) * v * v > 17 && Math.abs(steer) > .5)) for (const s of [-1, 1]) dust.emit(m.position.x + rx * s * .9 - fx * 1.8, .15, m.position.z + rz * s * .9 - fz * 1.8, fx * v * .3, .8 + R(), fz * v * .3, .72 * L, .73 * L, .76 * L, .2, .5, .7, 3.4);
    if (!wet && (boost || v > 74 && R() < .3)) for (let q0 = 0; q0 < (boost ? 4 : 2); q0++) sparks.emit(m.position.x - fx * 2.2 + rx * (R() - .5) * .9, .1, m.position.z - fz * 2.2 + rz * (R() - .5) * .9, fx * v * .5 + (R() - .5) * 6, 1 + R() * 4.5, fz * v * .5 + (R() - .5) * 6, 5, 2.1, .5, 1, .1 + R() * .08, .3 + R() * .35, 0);
  }

  /* ---------- mundo: se llama al construir cada circuito ---------- */
  function track(o) {
    W = o; o.rain = !!o.rain; o.swap = o.swap || []; const { world, P, R, N, free, ti } = o, S0 = SETS[ti], rnd = Math.random;
    U.uLamp.value = o.L / 30; W.hidden = []; const K0 = [world.fog.color.clone(), world.fog.near, world.fog.far, world.environment]; W.old = K0;
    // lagos: cerca de la pista, sin tocarla
    const lk = U.uLake.value; lk.forEach(v => v.set(0, 0, -1, 0)); let nl = 0; for (const r of [64, 46, 32]) for (let k = 30; k < N && nl < 4; k += 23) for (const s of [-1, 1]) { const R0 = r * 1.24, v = P[k].clone().addScaledVector(R[k], s * (R0 + 14)); if (nl < 4 && !(ti === 0 && s * R[k].dot(P[k]) > 0 && window.FONDO.bay(v.x, v.z) > 0) && free(v, R0 + 13.5) && o.stands.every(q0 => q0.distanceTo(v) > R0 + 15) && lk.every(l => l.z < 0 || Math.hypot(l.x - v.x, l.y - v.z) > 230) && (ti !== 2 && ti !== 0 || Math.max(Math.abs(v.x), Math.abs(v.z)) > 118 + r)) { lk[nl++].set(v.x, v.z, r, k); break; } }
    const FO = window.FONDO, keep = FO.plan(ti, free), world3 = window.WORLD, dry = (v, m = 6) => keep.every(l => Math.hypot(l.x - v.x, l.z - v.z) > l.r + m) && lk.every(l => l.z < 0 || Math.hypot(l.x - v.x, l.y - v.z) > l.z * 1.24 + m);
    const G = W.neu = new T.Group(); world.add(G);
    const inst = (geo, m, arr, f) => { const me = new T.InstancedMesh(geo, m, arr.length), t = new T.Object3D(); arr.forEach((v, i) => { t.position.copy(v); t.rotation.set(0, 0, 0); t.scale.setScalar(1); f(t, i); t.updateMatrix(); me.setMatrixAt(i, t.matrix); }); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; G.add(me); return me; };
    world3.build(o, G, { patch, U, col, q, on, dry, level: () => level, groundM: o.surf.find(s0 => s0.mesh.geometry.type === 'PlaneGeometry').neu });
    W.back = FO.build(o, G, { patch, U, skyU, keep, on }); if (ti === 0) W.noMir.push(W.back);
    const rg = new T.IcosahedronGeometry(1, 2), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), f = 1 + .22 * Math.sin(x * 3.1 + y * 2) + .16 * Math.sin(z * 4.7 - x * 2.2); rp.setXYZ(i, x * f, y * f * .7, z * f); } const rn = rp.clone(); for (let i = 0; i < rn.count; i++) { const v = V3(rn.getX(i), rn.getY(i) * 1.6, rn.getZ(i)).normalize(); rn.setXYZ(i, v.x, v.y, v.z); } rg.setAttribute('normal', rn);
    const rocks = []; for (let i = 0; i < 2500 && rocks.length < (ti === 2 ? 40 : 170); i++) { const k = rnd() * N | 0, v = P[k].clone().addScaledVector(R[k], (rnd() < .5 ? -1 : 1) * (15 + rnd() * 60)); if (free(v, 14.5) && dry(v, -6) && o.stands.every(s => s.distanceTo(v) > 15)) v.y = world3.H(v.x, v.z) - .15, rocks.push(v); } inst(rg, rockMat, rocks, t => { const s = .35 + Math.pow(rnd(), 3) * 3.2; t.scale.set(s * (1 + rnd() * .6), s, s); t.rotation.y = rnd() * 6; });
    // montañas con relieve de ruido
    { const nd = U.uNoise.value.image.data, smp = (x, y, c) => { x = ((x % 1) + 1) % 1 * 512; y = ((y % 1) + 1) % 1 * 512; const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, g = (a, b) => nd[((b & 511) * 512 + (a & 511)) * 4 + c] / 255; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; };
      const na = level === 'low' ? 300 : 460, nr = level === 'low' ? 36 : 56, pos = [], ix = [], H = [185, 120, 70, 290][ti], rid = (x, z, f, c) => { const v = 1 - Math.abs(smp(x * f, z * f, c) * 2 - 1); return v * v; };
      for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const a = i / na * 6.28318, t = j / nr, rr = 585 + t * 760, x0 = Math.sin(a) * rr, z0 = Math.cos(a) * rr, wx = (smp(x0 * .0011, z0 * .0011, 0) - .5) * 190, wz = (smp(x0 * .0011 + .5, z0 * .0011, 3) - .5) * 190, x = x0 + wx, z = z0 + wz; let h; if (ti === 1) { const m = smp(x * .0011, z * .0011, 3); h = clamp((m - .38) * 5, 0, 1) * .62 + clamp((m - .6) * 6, 0, 1) * .3 + smp(x * .004, z * .004, 0) * .14; } else { const r1 = rid(x, z, .00052, 0), r2 = rid(x, z, .0013, 3), r3 = rid(x, z, .0034, 0); h = r1 * .56 + r1 * r2 * .5 + r2 * .1 + r1 * r3 * .2 + smp(x * .011, z * .011, 3) * .07; } h *= H * Math.pow(Math.sin(Math.min(1, t * 1.5) * 1.5708), 1.45) * (1.1 - t * .2); if (ti === 0) { const b = FO.bay(x0, z0); if (b > 0) h = h * (1 - b) + b * (FO.isle(x0, z0) * (.55 + .9 * smp(x0 * .006, z0 * .006, 0)) - 11); } pos.push(x0, h - 2.5, z0); }
      for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; ix.push(a, b, c, b, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(na * 3) < 0) { g.setIndex(ix.map((_, k, A) => A[k - k % 3 + [0, 2, 1][k % 3]])); g.computeVertexNormals(); } const hm = new T.Mesh(g, hillMat); hm.renderOrder = 7; hm.receiveShadow = false; G.add(hm); }
    // luz volumétrica de noche: conos bajo las farolas
    W.cones = new T.Group(); world.add(W.cones); if (ti === 2) { const g = new T.CylinderGeometry(.35, 5.2, 9, 20, 1, true), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uNoise: U.uNoise, uTime: U.uTime }, vertexShader: 'varying vec3 vN,vV,vP;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 vN,vV,vP;uniform sampler2D uNoise;uniform float uTime;void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),2.2),h=clamp(vP.y/9.,0.,1.),n=texture2D(uNoise,vP.xy*.045+vec2(uTime*.02,vP.z*.04)).r;gl_FragColor=vec4(vec3(1.,.84,.58)*e*(h*h*.5+.05)*(.55+.8*n),1.);\n#include <encodings_fragment>\n}' }), me = new T.InstancedMesh(g, m, 30), t = new T.Object3D(); for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1; o.place(t, i * o.L / 30 + 20, s * 11.8); t.position.y = 4.5; t.updateMatrix(); me.setMatrixAt(i, t.matrix); } me.frustumCulled = false; me.renderOrder = 4; W.cones.add(me); }
    W.lamp = new T.PointLight(0xffdca0, 0, 30, 1.6); world.add(W.lamp);
    // luz solar con sombras
    const l = o.sun; W.sunI = l.intensity; W.sunC = l.color.clone(); W.sunP = l.position.clone(); W.hemiI = o.hemi.intensity; world.add(l.target); l.shadow.mapSize.set(q.sh, q.sh); const c = l.shadow.camera; c.left = -54; c.right = 54; c.top = 54; c.bottom = -54; c.near = 10; c.far = 420; l.shadow.bias = -.0006; l.shadow.normalBias = .06; l.shadow.radius = 2.2;
    world.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.parent === o.still) { m.castShadow = m.receiveShadow = m.material.isMeshStandardMaterial === true; } }); o.surf.forEach(s => { s.mesh.receiveShadow = true; }); o.crowd.forEach(m => { m.castShadow = true; m.receiveShadow = true; });
    // de cerca a lejos: lo tapado ya no se calcula
    o.surf.forEach(s => { s.mesh.renderOrder = s.mesh.geometry.type === 'PlaneGeometry' ? 6 : s.wall ? 3 : 4; }); W.sky.renderOrder = 9;
    if (q.far) { const f = W.far = new T.DirectionalLight(0x000000, 1), k = f.shadow.camera; f.castShadow = true; f.shadow.autoUpdate = false; f.shadow.mapSize.set(q.far, q.far); k.left = k.bottom = -500; k.right = k.top = 500; k.near = 100; k.far = 2200; f.shadow.bias = -.0012; f.shadow.normalBias = .5; f.shadow.radius = 1.4; W.farKey = ''; world.add(f, f.target); } else W.far = null;
    dust = new Parts(level === 'low' ? 320 : 640); sparks = new Parts(260, true); world.add(dust.m, sparks.m); W.rk = +o.rain; W.tod = 0; W.wet = +o.rain; apply();
  }
  function rain(r) { sky(+!!r, W ? W.tod : 0, +!!r); }
  // lluvia, hora y agua en la pista; se puede llamar en cada cuadro
  function sky(r, t, wet) { if (!W) return; W.rk = clamp(r, 0, 1); W.tod = clamp(t, 0, 1); W.wet = wet === undefined ? W.rk : wet; W.rain = W.wet > .3; light(); }
  function light() {
    const env = sky3(), s = skyS, w = W.world, l = W.sun, k = on.wx ? W.rk : +(W.rk > .5), S = SETS[W.ti]; U.uWet.value = W.wet; if (!on.hdri) { w.environment = W.old[3]; return; }
    w.environment = env; w.fog.color.copy(skyU.uLow.value).multiplyScalar(1 - .1 * k); w.fog.near = S.fog[0] * (1 - .65 * k); w.fog.far = S.fog[1] * (1 - .45 * k); l.color.setRGB(...s.sc); l.intensity = s.si * (1 - .7 * k); W.hemi.intensity = s.hemi * (1 + .25 * k); const hc = W.hemi.color.copy(skyU.uTop.value).lerp(skyU.uLow.value, .45), hm = Math.max(hc.r, hc.g, hc.b, .001); hc.multiplyScalar(1 / hm); if (W.ti === 2) hc.lerp(new T.Color(.75, .8, 1), .6); const hg = W.hemi.groundColor.setRGB(...S.gr), gm = Math.max(hg.r, hg.g, hg.b); hg.multiplyScalar(.55 / gm);
    if (W.glowM && W.ti !== 2) W.glowM.color.copy(W.glowC).multiplyScalar(on.grade && hdr ? 1.4 + 3.4 * Math.max(k, sr1(.45, .9, on.tod ? W.tod : 0)) : 1);
  }
  const sr1 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- encendido y apagado ---------- */
  function apply() {
    hdr = post() && canHdr; U.uN.value = +on.noise; U.uM.value = +on.normal; U.uR.value = +on.rough; U.uW.value = +on.mirror; U.uS.value = +on.sss; U.uGr.value = +(on.grade && hdr); U.uSkin.value = +on.skin; U.uEye.value = +on.eyes; U.uHair.value = +on.hair; U.uCloth.value = +on.cloth; U.uCarb.value = +on.carbon; cars.forEach(syncCar); if (!W) return; const surf = on.noise || on.normal || on.rough || on.mirror || on.sss;
    W.surf.forEach(m => { m.mesh.material = surf ? m.neu : m.old; if (m.wall) m.mesh.visible = !on.noise; else if (m.mesh.geometry.type === 'PlaneGeometry') m.mesh.position.y = on.noise ? (W.ti === 0 ? -16 : -.7) : -.1; }); U.uInt.value = +on.inter; W.oldG.forEach(g => { g.visible = !on.noise; }); W.neu.visible = on.noise; window.FONDO.show(on.back); W.towers && W.towers.forEach(m => { m.mesh.material = on.noise ? m.neu : m.old; });
    const w = W.world, l = W.sun; W.sky.material = on.hdri ? skyMat : W.skyOld; 
    if (!on.hdri) { w.fog.color.copy(W.old[0]); w.fog.near = W.old[1]; w.fog.far = W.old[2] * (on.noise ? 1.35 : 1); l.color.copy(W.sunC); l.intensity = W.sunI; W.hemi.intensity = W.hemiI; W.hemi.color.set(0xdfeaff); W.hemi.groundColor.set(0x4a4238); }
    l.castShadow = on.shadow; if (W.far) W.far.castShadow = on.shadow && on.far; dust.m.visible = sparks.m.visible = on.parts; W.cones.visible = on.vol; W.glowM && (W.glowM.color.copy(W.glowC).multiplyScalar(on.grade && hdr ? (W.ti === 2 ? 5 : 1.4) : 1)); W.lamp.visible = W.ti === 2 && on.vol; light();
  }
  const post = () => on.ao && q.ao > 0 || on.vol && q.rays > 0 || on.blur || on.grade;

  /* ---------- pasadas de pantalla: 4, 10, 11 y 12 ---------- */
  let canHdr = false, maxMs = 0, scale = 1, main, aoT, rayT, blA, blB, ldr, mir, wPx = 0, hPx = 0; const fsS = new T.Scene(), fsC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQ = new T.Mesh(new T.PlaneGeometry(2, 2)); fsQ.frustumCulled = false; fsS.add(fsQ);
  const FV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (fs, un) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: un, vertexShader: FV, fragmentShader: 'varying vec2 u;\n' + fs }), PM = {};
  function buildPasses() {
    const t = () => ({ value: null }), D = 'uniform sampler2D tD;uniform mat4 uIP;vec3 vp(vec2 p){vec4 q=uIP*vec4(p*2.-1.,texture2D(tD,p).x*2.-1.,1.);return q.xyz/q.w;}\nfloat ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
    PM.ao = pass(D + `uniform vec2 px;uniform float uPr;void main(){vec2 u0=(floor(u/px+.25)+.5)*px;float z0=texture2D(tD,u0).x;if(z0>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u0);float fade=1.-smoothstep(70.,150.,-p.z);if(fade<=0.){gl_FragColor=vec4(1.);return;}vec3 r=vp(u0+vec2(px.x,0.)),l=vp(u0-vec2(px.x,0.)),t=vp(u0+vec2(0.,px.y)),b=vp(u0-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));vec2 b4=mod(floor(gl_FragCoord.xy),4.);float a=(b4.x+b4.y*4.)*.3927,o=0.,R=1.8+min(-p.z*.045,3.2);for(int i=0;i<NS;i++){float f=(float(i)+.5)/float(NS),an=a+float(i)*2.39996;vec2 q=u0+vec2(cos(an),sin(an))*sqrt(f)*R*uPr/-p.z*vec2(px.x/px.y,1.);q=(clamp(floor(q/px),vec2(0.),floor(1./px+.01)-1.)+.5)*px;vec3 v=vp(q)-p;float d2=dot(v,v);o+=max(0.,dot(n,v)/sqrt(d2+1e-4)-.12)*max(0.,1.-d2/(R*R));}o=clamp(1.-o/float(NS)*2.9,0.,1.);gl_FragColor=vec4(mix(1.,o,fade));}`, { tD: t(), uIP: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, uPr: { value: 1 } });
    PM.ray = pass(`uniform sampler2D tC,tD;uniform vec2 uS2;uniform float uI,uAs;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 d=(uS2-u)/float(NS)*.95,p=u+d*ign(gl_FragCoord.xy);float s=0.,w=1.;for(int i=0;i<NS;i++){if(p.x>0.&&p.y>0.&&p.x<1.&&p.y<1.){float sk=step(.99999,texture2D(tD,p).x);vec3 c=texture2D(tC,p).rgb;vec2 q=(p-uS2)*vec2(uAs,1.);s+=sk*w*(min(dot(c,vec3(.33)),3.)*.25+.75)*exp(-dot(q,q)*3.2);}w*=.965;p+=d;}gl_FragColor=vec4(vec3(s/float(NS)*uI),1.);}`, { tC: t(), tD: t(), uS2: { value: new T.Vector2() }, uI: { value: 0 }, uAs: { value: 1 } });
    PM.br = pass(`uniform sampler2D tC;uniform vec2 px;vec3 ok3(vec3 c){float s_=c.r+c.g+c.b;return s_>=0.&&s_<2e4?c:vec3(0.);}void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)*2.-1.,float(i/2)*2.-1.)*px;c+=min(ok3(texture2D(tC,u+o).rgb),vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.3,3.2,l),1.);}`, { tC: t(), px: { value: new T.Vector2() } });
    PM.gb = pass(`uniform sampler2D tC;uniform vec2 px;void main(){vec3 c=texture2D(tC,u).rgb*.2;c+=(texture2D(tC,u+px*1.4).rgb+texture2D(tC,u-px*1.4).rgb)*.2+(texture2D(tC,u+px*3.3).rgb+texture2D(tC,u-px*3.3).rgb)*.13+(texture2D(tC,u+px*5.6).rgb+texture2D(tC,u-px*5.6).rgb)*.07;gl_FragColor=vec4(c,1.);}`, { tC: t(), px: { value: new T.Vector2() } });
    PM.fin = pass(D + `uniform sampler2D tC,tA,tR,tB;uniform mat4 uIV,uPV;uniform vec2 px,uS2;uniform float uAo,uRay,uBl,uGrd,uEx,uT,uSh;uniform vec3 uRc,uTi,uTs,uSd,uAc,uAs;uniform float uAir;
vec3 ok3(vec3 c){float s_=c.r+c.g+c.b;return s_>=0.&&s_<2e4?c:vec3(0.);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 c0=texture2D(tC,u);vec3 c=c0.rgb;float s0_=c.r+c.g+c.b;if(!(s0_>=0.&&s0_<2e4)){c=ok3(texture2D(tC,u+vec2(0.,px.y*2.)).rgb);if(c.g<=0.)c=ok3(texture2D(tC,u-vec2(px.x*2.,0.)).rgb);c0=vec4(c,0.);}
 if(uBl>.5&&c0.a>.5){vec4 w=uIV*vec4(vp(u),1.),q=uPV*vec4(w.xyz,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*uSh*smoothstep(.10,.52,length((u-vec2(.5,.52))*vec2(1.,.8)));float l=length(v);v*=min(1.,.020/max(l,1e-5));if(l>px.y*1.2){float n=1.,j=ign(gl_FragCoord.xy)-.5;for(int i=0;i<NS;i++){float f=(float(i)+.5+j)/float(NS)-.5;vec4 s=texture2D(tC,u+v*f);float k=smoothstep(.4,.9,s.a);c+=min(ok3(s.rgb),vec3(12.))*k;n+=k;}c/=n;}}
 if(uAo>.5){float a=0.;vec2 u4=floor(u/px*.5+.5)*px*2.;for(int i=0;i<4;i++)a+=texture2D(tA,u4+(vec2(mod(float(i),2.),float(i/2))*2.-1.)*px*2.).r;a*=.25;c*=mix(vec3(a),vec3(1.),vec3(.12,.1,.08));}
 if(uAir>0.&&texture2D(tD,u).x<.99999){vec3 v_=vp(u);float L_=length(v_);vec3 r_=(uIV*vec4(v_/L_,0.)).xyz;float wy=(uIV*vec4(v_,1.)).y,m_=(1.-exp(-L_*uAir))*(.35+.65*exp(-max(wy,0.)/75.)),s_=max(dot(r_,uSd),0.);c=mix(c,uAc+uAs*(pow(s_,3.)*.30+pow(s_,14.)*.55),m_);}
 if(uRay>.5)c+=uRc*texture2D(tR,u).r;
 if(uGrd>.5){c+=texture2D(tB,u).rgb*.2;c*=uEx;float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(uTs,uTi,smoothstep(.03,.75,l));c=aces(c*.92);c=max(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.05),0.);c=mix(c,c*c*(3.-2.*c),.1);vec2 q=u-.5;c*=1.-dot(q,q)*.3;}
 c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
 gl_FragColor=vec4(c,1.);}`, { tC: t(), tD: t(), tA: t(), tR: t(), tB: t(), uIP: PM.ao.uniforms.uIP, uIV: { value: new T.Matrix4() }, uPV: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, uS2: { value: new T.Vector2() }, uAo: { value: 0 }, uRay: { value: 0 }, uBl: { value: 0 }, uGrd: { value: 0 }, uEx: { value: 1 }, uT: { value: 0 }, uSh: { value: 1 }, uRc: { value: new T.Color() }, uSd: U.uSun, uAc: skyU.uLow, uAs: U.uSunC, uAir: { value: 0 }, uTi: { value: V3(1, 1, 1) }, uTs: { value: V3(1, 1, 1) } });
    PM.aa = pass(`uniform sampler2D tC;uniform vec2 px;uniform float uShp,uGn,uT;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 cub(vec2 p){vec2 s=p/px,b=floor(s-.5)+.5,f=s-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(b+w2/w)*px,l=(b-1.)*px,h=(b+2.)*px;vec4 c=vec4(texture2D(tC,vec2(m.x,l.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(tC,vec2(l.x,m.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(tC,m).rgb,1.)*w.x*w.y+vec4(texture2D(tC,vec2(h.x,m.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(tC,vec2(m.x,h.y)).rgb,1.)*w.x*w3.y;return c.rgb/c.a;}
void main(){vec3 n=texture2D(tC,u+vec2(0.,px.y)).rgb,s=texture2D(tC,u-vec2(0.,px.y)).rgb,e=texture2D(tC,u+vec2(px.x,0.)).rgb,w=texture2D(tC,u-vec2(px.x,0.)).rgb,m=uShp>0.?cub(u):texture2D(tC,u).rgb,c=m;
 float ln=L(n),ls=L(s),le=L(e),lw=L(w),lm=L(m),mn=min(lm,min(min(ln,ls),min(le,lw))),mx=max(lm,max(max(ln,ls),max(le,lw)));
 if(mx-mn>max(.09,mx*.2)){float a=L(texture2D(tC,u+vec2(-1.,-1.)*px).rgb),b=L(texture2D(tC,u+vec2(1.,-1.)*px).rgb),k=L(texture2D(tC,u+vec2(-1.,1.)*px).rgb),d=L(texture2D(tC,u+px).rgb);vec2 g=vec2(-((a+b)-(k+d)),(a+k)-(b+d));float r=max((a+b+k+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-4.,4.)*px;vec3 A=.5*(texture2D(tC,u+g*(1./3.-.5)).rgb+texture2D(tC,u+g*(2./3.-.5)).rgb);c=mix(m,A,.6);}
 vec3 lo=min(m,min(min(n,s),min(e,w))),hi=max(m,max(max(n,s),max(e,w))),amp=sqrt(clamp(min(lo,1.-hi)/max(hi,1e-3),0.,1.));c=clamp(c+(c-(n+s+e+w)*.25)*uShp*(.35+.65*amp),lo-.015,hi+.015);
 c+=(fract(sin(dot(gl_FragCoord.xy+uT*61.7,vec2(12.98,78.23)))*43758.5)-.5)*uGn;gl_FragColor=vec4(c,1.);}`, { tC: t(), px: { value: new T.Vector2() }, uShp: { value: 1 }, uGn: { value: 0 }, uT: { value: 0 } });
    setNS();
  }
  function setNS() { const s = (m, n) => { m.defines = { NS: Math.max(1, n) }; m.needsUpdate = true; }; s(PM.ao, q.ao); s(PM.ray, q.rays); s(PM.fin, q.blur); }
  function targets() {
    const z = ren.getDrawingBufferSize(new T.Vector2()), w = Math.round(z.x * scale), h = Math.round(z.y * scale); if (w === wPx && h === hPx && main) return; wPx = w; hPx = h; for (const t of [main, aoT, rayT, blA, blB, ldr, mir]) t && t.dispose(); const o = { type: canHdr ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: false, depthBuffer: false }, R = (k, p) => new T.WebGLRenderTarget(Math.max(4, w * k | 0), Math.max(4, h * k | 0), Object.assign({}, o, p));
    const ms = on.aa ? Math.min(q.ms, maxMs) : 0; if (ms) { main = new T.WebGLMultisampleRenderTarget(w, h, Object.assign({}, o, { depthBuffer: true })); main.samples = ms; } else main = R(1, { depthBuffer: true }); main.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); main.depthTexture.minFilter = main.depthTexture.magFilter = T.NearestFilter; aoT = R(.5, { type: T.UnsignedByteType }); rayT = R(.25); blA = R(.25); blB = R(.25); ldr = R(1, { type: T.UnsignedByteType }); mir = R(q.mir, { depthBuffer: true }); U.uMir.value = mir.texture;
  }
  const blit = (m, t) => { fsQ.material = m; ren.setRenderTarget(t); ren.render(fsS, fsC); };
  const mCam = new T.PerspectiveCamera(), prevPV = new T.Matrix4(), tmp = V3(0, 0, 0), tmpM = new T.Matrix4(); let hadPrev = false, mirT = 0;
  // 7: reflejo planar: se dibuja el mundo visto desde debajo del espejo
  function mirror(scene, cam, hide) {
    mCam.projectionMatrix.copy(cam.projectionMatrix); mCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); cam.updateMatrixWorld(); const f = V3(0, 0, -1).applyQuaternion(cam.quaternion), up = V3(0, 1, 0).applyQuaternion(cam.quaternion); mCam.position.set(cam.position.x, -cam.position.y, cam.position.z); mCam.up.set(up.x, -up.y, up.z); mCam.lookAt(cam.position.x + f.x, -(cam.position.y + f.y), cam.position.z + f.z); mCam.updateMatrixWorld(); mCam.matrixWorldInverse.copy(mCam.matrixWorld).invert();
    U.uMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mCam.projectionMatrix).multiply(mCam.matrixWorldInverse); const vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const au = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false; const w = U.uW.value, k = U.uMask.value; U.uW.value = 0; U.uMask.value = 0; ren.setRenderTarget(mir); ren.render(scene, mCam); ren.setRenderTarget(null); U.uW.value = w; U.uMask.value = k; ren.shadowMap.autoUpdate = au; hide.forEach((o, i) => { o.visible = vis[i]; });
  }
  const frus = new T.Frustum(), sph = new T.Sphere(), inView = l => { sph.center.set(l.x, 0, l.y); sph.radius = l.z * 1.2; return frus.intersectsSphere(sph); };
  // la sombra lejana solo se vuelve a dibujar cuando el sol ya se movió; los autos no entran en ella
  const farT = new T.WebGLRenderTarget(4, 4), farC = new T.PerspectiveCamera(1, 1, .1, 1); farC.position.y = -4000; farC.rotation.x = -1.57;
  function farShadow(cam, cs) { const f = W.far; if (!f || !f.castShadow) return; const d = on.hdri ? U.uSun.value : tmp.copy(W.sunP).normalize(), k = [Math.round(d.x * 45), Math.round(d.y * 60), Math.round(d.z * 45), on.noise, level].join(); if (k === W.farKey) return; W.farKey = k; f.position.copy(d).multiplyScalar(1000); f.target.position.set(0, 0, 0); f.updateMatrixWorld(); f.target.updateMatrixWorld(); const v = cs.map(c => c.visible); cs.forEach(c => { c.visible = false; }); W.world.updateMatrixWorld(); f.shadow.needsUpdate = true; const l = W.sun.shadow, au = l.autoUpdate, sm = ren.shadowMap.autoUpdate; l.autoUpdate = false; ren.shadowMap.autoUpdate = true; ren.setRenderTarget(farT); ren.render(W.world, farC); ren.setRenderTarget(null); l.autoUpdate = au; ren.shadowMap.autoUpdate = sm; cs.forEach((c, i) => { c.visible = v[i]; }); }
  function draw(scene, cam, o = {}) {
    const race = W && scene === W.world; targets(); if (race) { sky3(); U.uWet.value = W.wet; } U.uDirt.value = race ? .55 : 0; if (!race) U.uWet.value = o.wet || 0; time += o.dt || 0; U.uTime.value = time; cam.updateMatrixWorld(); frus.setFromProjectionMatrix(tmpM.multiplyMatrices(cam.projectionMatrix, tmpM.copy(cam.matrixWorld).invert()));
    if (race) {
      const s = SETS[W.ti], me = o.me, l = W.sun, sd = on.hdri ? U.uSun.value : tmp.copy(W.sunP).normalize(); const f = 36, tx = me.position.x + Math.sin(o.h) * f, tz = me.position.z + Math.cos(o.h) * f, st = 108 / q.sh * 4; const X = Math.round(tx / st) * st, Z = Math.round(tz / st) * st; l.target.position.set(X, 0, Z); l.position.set(X, 0, Z).addScaledVector(sd, 200); if (!on.shadow && !on.hdri) { l.position.copy(W.sunP); l.target.position.set(0, 0, 0); } l.target.updateMatrixWorld();
      o.cars.forEach(c => { if (c.fake) c.fake.visible = !on.shadow; }); if (W.lamp.visible) { const i = Math.round((o.d - 20) / (W.L / 30)), dd = Math.abs((o.d - 20) / (W.L / 30) - i) * 2; W.place(W.lamp, i * W.L / 30 + 20, ((i % 2 + 2) % 2 ? 1 : -1) * 9); W.lamp.position.y = 7.5; W.lamp.intensity = 2.4 * (1 - dd * dd); }
      if (on.parts) { dust.sc.value = sparks.sc.value = hPx / (2 * Math.tan(cam.fov * Math.PI / 360)); }
      window.WORLD.step(cam); if (on.back) window.FONDO.step(cam.position, time); farShadow(cam, o.cars);
      mirT++; if (on.mirror && (mirT % 2 || mir.fresh !== W) && (W.rain && on.rough || U.uLake.value.some(l => l.z > 0 && Math.hypot(l.x - cam.position.x, l.y - cam.position.z) < l.z * 1.3 + 260 && inView(l)))) mir.fresh = W, mirror(scene, cam, [...W.surf.filter(x => !x.wall).map(x => x.mesh), ...W.noMir, dust.m, sparks.m, W.cones, ...(o.drops ? [o.drops] : [])]);
    } else if (o.floor && on.mirror) mirror(scene, cam, o.floor);
    if (!hdr) { U.uMask.value = 0; ren.setRenderTarget(null); ren.render(scene, cam); hadPrev = false; return; }
    const dr = race && o.drops; if (dr) dr.visible = false; U.uMask.value = 1; ren.setRenderTarget(main); ren.render(scene, cam); U.uMask.value = 0;
    const P = PM.fin.uniforms, ao = on.ao && q.ao > 0, D = main.depthTexture; PM.ao.uniforms.uIP.value.copy(cam.projectionMatrixInverse); P.uIV.value.copy(cam.matrixWorld);
    if (ao) { const a = PM.ao.uniforms; a.tD.value = D; a.px.value.set(1 / wPx, 1 / hPx); a.uPr.value = cam.projectionMatrix.elements[5] * .5; blit(PM.ao, aoT); }
    let ray = 0; if (race && on.vol && q.rays && !W.rain && W.ti !== 2) { const sp = tmp.copy(U.uSun.value).multiplyScalar(500).add(cam.position).project(cam), f = V3(0, 0, -1).applyQuaternion(cam.quaternion).dot(U.uSun.value); if (f > .1) { ray = clamp((f - .1) * 2.2, 0, 1); const r = PM.ray.uniforms; r.tC.value = main.texture; r.tD.value = D; r.uS2.value.set(sp.x * .5 + .5, sp.y * .5 + .5); r.uI.value = ray; r.uAs.value = wPx / hPx; blit(PM.ray, rayT); P.uRc.value.copy(U.uSunC.value).multiplyScalar(W.ti === 1 ? .2 : .09); } }
    if (on.grade) { PM.br.uniforms.tC.value = main.texture; PM.br.uniforms.px.value.set(1.4 / wPx, 1.4 / hPx); blit(PM.br, blA); const g = PM.gb.uniforms; for (let i = 0; i < 2; i++) { g.tC.value = blA.texture; g.px.value.set((1 + i * 1.6) / blA.width, 0); blit(PM.gb, blB); g.tC.value = blB.texture; g.px.value.set(0, (1 + i * 1.6) / blA.height); blit(PM.gb, blA); } }
    P.tC.value = main.texture; P.tD.value = D; P.tA.value = aoT.texture; P.tR.value = rayT.texture; P.tB.value = blA.texture; P.px.value.set(1 / wPx, 1 / hPx); P.uAo.value = +ao; P.uAir.value = race && on.air && on.hdri ? [.00030, .00042, .00016, .00026][W.ti] * (1 + W.rk * 1.5) : 0; P.uRay.value = +(ray > 0); P.uBl.value = +(race && on.blur && hadPrev && !o.still); P.uPV.value.copy(prevPV); P.uSh.value = clamp(.34 * (1 / 60) / Math.max(.004, o.dt || .016), .1, 1.4); P.uGrd.value = +on.grade; const s = race || o.wet !== undefined ? skyS : o.set !== undefined ? SETS[o.set] : null; P.uEx.value = s ? s.ex : 1; P.uTi.value.set(...(s ? s.tint : [1.01, 1, .99])); P.uTs.value.set(...(s ? s.sh : [.99, 1, 1.02])); P.uT.value = time % 7; blit(PM.fin, ldr); PM.aa.uniforms.tC.value = ldr.texture; PM.aa.uniforms.px.value.set(1 / wPx, 1 / hPx); PM.aa.uniforms.uShp.value = on.sharp ? .85 : 0; PM.aa.uniforms.uGn.value = on.grade ? .012 : 0; PM.aa.uniforms.uT.value = time % 7; blit(PM.aa, null); if (dr) { dr.visible = true; dr.updateMatrixWorld(true); ren.autoClear = false; ren.render(dr, cam); ren.autoClear = true; }
    prevPV.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse); hadPrev = race;
  }
  function init(r, lv) {
    ren = r; const g = ren.getContext(); if (ren.capabilities.isWebGL2) { canHdr = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); } if (canHdr) try { maxMs = Math.max(0, ...g.getInternalformatParameter(g.RENDERBUFFER, g.RGBA16F, g.SAMPLES)); } catch (e) { } ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; [U.uNoise.value, U.uNrm.value] = makeNoise(); if (lv && LV[lv]) { level = lv; q = LV[lv]; } scale = q.sc; buildPasses(); apply();
  }
  function setLevel(l) { if (!LV[l] || l === level) return; level = l; q = LV[l]; scale = q.sc; main && main.dispose(); main = null; setNS(); if (W) { W.sun.shadow.mapSize.set(q.sh, q.sh); if (W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null; } } apply(); }
  // plataforma del garaje: pulida, refleja el auto
  const floor = c => patch(new T.MeshStandardMaterial({ color: col(c), roughness: .35, metalness: .5 }), {}, { key: 'gfloor', color: `vec4 f1=texture2D(uNoise,vWP.xz*.16),f2=texture2D(uNoise,vWP.xz*1.7);vec2 jt=abs(fract(vWP.xz/4.)-.5);float jw=fwidth(vWP.x)+fwidth(vWP.z),jn=sr(.4985-jw*.3,.4995,max(jt.x,jt.y))*min(1.,.012/max(jw,.012));diffuseColor.rgb*=mix(1.,(.8+.22*f1.r+.12*f2.g)*(1.-.5*jn),uN);`, rough: `roughnessFactor=mix(.35,.2+.22*f1.a+.1*f2.g,uR);`, out: `if(uW>.5&&vWP.y<.02){vec3 V_=normalize(cameraPosition-vWP);vec4 mc=uMirM*vec4(vWP.x,0.,vWP.z,1.);vec2 m2=mc.xy/mc.w,e=vec2(.003,.006)*(.4+f1.a);vec3 rf=(texture2D(uMir,m2).rgb*2.+texture2D(uMir,m2+e).rgb+texture2D(uMir,m2-e).rgb+texture2D(uMir,m2+e*vec2(-1.,1.)).rgb+texture2D(uMir,m2+e*vec2(1.,-1.)).rgb)/6.;outgoingLight=mix(outgoingLight,rf,(.10+.55*pow(1.-saturate(V_.y),3.))*(1.-.4*f1.a));}` });
  return { patch, sky, get mood() { return skyS; }, U, on, LIST, init, track, rain, apply, draw, car, road, ground, wall, tower, floor, emit: emitCar, spark: (...a) => { if (sparks && on.parts) sparks.emit(...a); }, step: dt => { if (dust && on.parts) { dust.step(dt); sparks.step(dt); } }, setLevel, get level() { return level; }, get world() { return W; }, get maxDpr() { return q.dpr; }, get hdr() { return canHdr; }, get info() { return { hdr, wPx, hPx, lakes: U.uLake.value.map(v => v.toArray()) }; }, get scale() { return scale; }, get base() { return q.sc; }, setScale: v => { scale = v; }, useSky, skyMat, SETS, all: v => { if (main) { main.dispose(); main = null; } LIST.forEach(l => { on[l[0]] = v; }); apply(); }, set: (k, v) => { if (k === 'aa' && on.aa !== v && main) { main.dispose(); main = null; } on[k] = v; apply(); }, lost: () => { hadPrev = false; }, dry: v => U.uLake.value.every(l => l.z < 0 || Math.hypot(l.x - v.x, l.y - v.z) > l.z * 1.24 + 6) };
})();
