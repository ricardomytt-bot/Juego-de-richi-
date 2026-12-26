'use strict';
// Cielo, sol, luna, nubes, niebla y luces según la hora (0–24).
const KEYS = [ // hora, cenit, horizonte, color del sol, intensidad sol, cielo (hemisférica)
  [0,  0x040818, 0x14223c, 0x8fa8d8, 0.55, 0.55],
  [5,  0x0b1430, 0x3a3550, 0x8fa8d8, 0.2,  0.3],
  [6.5,0x33558c, 0xf2a46a, 0xffa860, 1.5,  0.6],
  [9,  0x2f68b8, 0xb4d2ea, 0xffe8c8, 2.7,  0.9],
  [13, 0x2560b4, 0xbcd8ee, 0xfff4e4, 3.0,  1.0],
  [17, 0x31619f, 0xd8cdb8, 0xffdcaa, 2.4,  0.8],
  [19, 0x2c3f70, 0xf08550, 0xff8040, 1.3,  0.55],
  [20.5,0x0a1230,0x4a3048, 0x8fa8d8, 0.2,  0.3],
  [24, 0x040818, 0x14223c, 0x8fa8d8, 0.55, 0.55]
];

function buildSky(scene, renderer, shadowSize) {
  const U = {
    top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, time: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
      varying vec3 d; uniform vec3 top, hor, sunCol, sunDir; uniform float night, time;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){
        vec3 v = normalize(d);
        vec3 c = mix(hor, top, pow(clamp(v.y,0.,1.), .55));
        float s = max(dot(v, sunDir), 0.);
        float day = 1. - night;
        c += sunCol * (pow(s, 8.)*.25 + pow(s, 180.)*.6) * day;
        c += sunCol * smoothstep(.99955, .9998, s) * 14. * day;
        float m = dot(v, -sunDir);
        c += vec3(.75,.8,.9) * (smoothstep(.99965,.9998,m)*1.6 + pow(max(m,0.),300.)*.12) * night;
        vec3 sp = floor(v*220.);
        c += step(.9975, h(sp.xy + sp.z*17.)) * night * smoothstep(0.,.25,v.y) * (.6+.4*sin(time*2.+sp.x));
        if (v.y > 0.) {
          vec2 p = v.xz / (v.y + .12) * 1.6 + time*.006;
          float cl = smoothstep(.48, .82, fbm(p));
          vec3 cc = mix(hor*1.1, sunCol, .45*day) * mix(.82, 1.12, fbm(p*2.3+3.)) * mix(1., .3, night);
          c = mix(c, cc, cl * smoothstep(0., .18, v.y) * .9);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  scene.add(dome);

  scene.fog = new THREE.FogExp2(0xbcd8ee, 0.0032);
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = shadowSize > 0;
  if (shadowSize) {
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    const c = sun.shadow.camera;
    c.left = c.bottom = -55; c.right = c.top = 55; c.near = 10; c.far = 320;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  }
  const hemi = new THREE.HemisphereLight(0xbcd8ee, 0x4a4230, 1);
  scene.add(sun, sun.target, hemi);

  // Reflejos e iluminación ambiental: el propio cielo capturado cada cierto rato.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(dome.geometry, mat));
  let envRT = null, lastEnvHour = -99;
  const tmp = new THREE.Color();

  return {
    night: 0,
    update(hour, t, focus) {
      let i = 0;
      while (i < KEYS.length - 2 && hour > KEYS[i + 1][0]) i++;
      const a = KEYS[i], b = KEYS[i + 1], f = clamp((hour - a[0]) / (b[0] - a[0]), 0, 1);
      U.top.value.set(a[1]).lerp(tmp.set(b[1]), f);
      U.hor.value.set(a[2]).lerp(tmp.set(b[2]), f);
      U.sunCol.value.set(a[3]).lerp(tmp.set(b[3]), f);
      const ang = (hour - 6) / 12 * Math.PI;
      U.sunDir.value.set(Math.cos(ang), Math.sin(ang) * 0.85, 0.42).normalize();
      this.night = U.night.value = 1 - sstep(-0.12, 0.12, Math.sin(ang));
      U.time.value = t;
      scene.fog.color.copy(U.hor.value);
      sun.color.copy(U.sunCol.value);
      sun.intensity = lerp(a[4], b[4], f);
      hemi.intensity = lerp(a[5], b[5], f);
      hemi.color.copy(U.hor.value).lerp(U.top.value, 0.5);
      // De noche la luz principal es la luna.
      const dir = U.sunDir.value.clone();
      if (dir.y < 0) dir.negate();
      dir.y = Math.max(dir.y, 0.16); dir.normalize();
      // Ajuste a la rejilla de la sombra para que no parpadee al caminar.
      const sx = Math.round(focus.x / 2) * 2, sz = Math.round(focus.z / 2) * 2;
      sun.target.position.set(sx, focus.y, sz);
      sun.position.set(sx + dir.x * 160, focus.y + dir.y * 160, sz + dir.z * 160);
      dome.position.copy(focus);
      if (Math.abs(hour - lastEnvHour) > 0.3) {
        lastEnvHour = hour;
        const old = envRT;
        envRT = pmrem.fromScene(envScene, 0, 1, 1000);
        scene.environment = envRT.texture;
        if (old) old.dispose();
      }
    }
  };
}
