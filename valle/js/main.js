'use strict';
const $ = id => document.getElementById(id);
const TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && innerWidth < 900;
const QUALITY = {
  low:  { pr: 1,    shadow: 0,    grass: 3500,  range: 22, trees: 0.45, rocks: 0.5, aa: false },
  mid:  { pr: 1.25, shadow: 1024, grass: 10000, range: 32, trees: 0.7,  rocks: 0.8, aa: true },
  high: { pr: 2,    shadow: 2048, grass: 24000, range: 45, trees: 1,    rocks: 1,   aa: true }
};
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('valle.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('valle.' + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
};

function init() {
  const qName = QUALITY[store.get('quality')] ? store.get('quality') : TOUCH ? 'low' : 'high';
  const Q = QUALITY[qName];
  $('quality').value = qName;
  $('quality').onchange = e => { store.set('quality', e.target.value); location.reload(); };
  $('reset').onclick = () => { store.set('found', []); store.set('hour', 8.5); store.set('pos', null); location.reload(); };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: Q.aa, powerPreference: 'high-performance' });
  } catch {
    $('play').textContent = 'Tu navegador no soporta WebGL 2';
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.pr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = Q.shadow > 0;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1200);
  camera.rotation.order = 'YXZ';
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 82 : 70;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  buildHeights();
  const hTex = heightTexture();
  buildTerrain(scene);
  const water = buildWater(scene, hTex);
  const sky = buildSky(scene, renderer, Q.shadow);
  const sites = buildRuins(scene);
  buildForest(scene, Q.trees);
  buildRocks(scene, Q.rocks);
  const moveGrass = buildGrass(scene, hTex, Q.grass, Q.range);

  const lamp = new THREE.SpotLight(0xffe2b0, 0, 45, 0.55, 0.6, 1.2);
  lamp.position.set(0.25, -0.2, 0); lamp.target.position.set(0, 0, -5);
  camera.add(lamp, lamp.target); scene.add(camera);

  // ---------- Estado ----------
  const saved = store.get('found', []);
  sites.forEach((s, i) => { if (saved.includes(i)) markFound(s); });
  const start = store.get('pos') || { x: 24, z: 132, yaw: 0.55 };
  const P = { x: start.x, z: start.z, y: heightAt(start.x, start.z), vy: 0, yaw: start.yaw, pitch: 0.02, ground: true, bob: 0, swim: false };
  let hour = store.get('hour', 8.5), playing = false, lampOn = false, mapOn = false, storyT = 0, time = 0, saveT = 0, near = null;
  const keys = new Set(), stick = { x: 0, y: 0 };
  let runToggle = false;

  function markFound(s) { s.found = true; s.crystal.visible = s.beam.visible = false; s.light.intensity = 3; }
  const count = () => sites.filter(s => s.found).length;
  function story(text, sec) { $('story').textContent = text; $('story').classList.remove('hidden'); storyT = sec; }
  function save() { store.set('pos', { x: P.x, z: P.z, yaw: P.yaw }); store.set('hour', hour); }

  function use() {
    if (!near) return;
    markFound(near);
    Sound.chime();
    store.set('found', sites.flatMap((s, i) => s.found ? [i] : []));
    $('found').textContent = count();
    const i = sites.indexOf(near);
    story(count() === sites.length
      ? `${STORIES[i]} — Has reunido los siete cristales. El Valle de Richi despierta. Puedes seguir explorándolo.`
      : `${near.name}. ${STORIES[i]}`, 9);
    near = null;
  }
  function toggleLamp() { lampOn = !lampOn; }
  function toggleMap() { mapOn = !mapOn; $('map').classList.toggle('hidden', !mapOn); }
  function jump() { if (P.ground && !P.swim) { P.vy = 5.2; P.ground = false; } }

  // ---------- Entrada ----------
  function setPlaying(v) {
    playing = v;
    $('menu').classList.toggle('hidden', v);
    $('hud').classList.toggle('hidden', !v);
    $('touch').classList.toggle('hidden', !v || !TOUCH);
    keys.clear(); stick.x = stick.y = 0;
    if (v) Sound.start();
    else {
      Sound.pause(); save(); mapOn = false; $('map').classList.add('hidden');
      $('play').textContent = 'Continuar';
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }
  const lock = () => {
    if (TOUCH || document.pointerLockElement) return;
    try { $('c').requestPointerLock()?.catch?.(() => {}); } catch { /* se puede mirar arrastrando */ }
  };
  $('play').disabled = false;
  $('play').textContent = saved.length ? 'Continuar' : 'Explorar';
  $('play').onclick = () => { setPlaying(true); lock(); if (!count() && !time) story('Las columnas de luz señalan las ruinas. Camina hacia ellas.', 7); };
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing && !TOUCH) setPlaying(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlaying(false); });

  addEventListener('keydown', e => {
    if (!playing) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    keys.add(e.code);
    if (e.repeat) return;
    if (e.code === 'Space') jump();
    if (e.code === 'KeyE') use();
    if (e.code === 'KeyF') toggleLamp();
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'KeyT') hour = (hour + 2) % 24;
    if (e.code === 'Escape') setPlaying(false);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const look = (dx, dy, k) => { P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.45, 1.45); };
  let drag = false;
  addEventListener('mousemove', e => { if (playing && !TOUCH && (document.pointerLockElement || drag)) look(e.movementX, e.movementY, 0.0022); });
  $('c').addEventListener('mousedown', () => { if (playing) { drag = true; lock(); } });
  addEventListener('mouseup', () => { drag = false; });

  // Táctil: mitad izquierda camina, mitad derecha mira.
  const fingers = new Map(), knob = $('stick').firstElementChild;
  $('c').addEventListener('pointerdown', e => {
    if (!playing || !TOUCH) return;
    const move = e.clientX < innerWidth / 2 && ![...fingers.values()].some(f => f.move);
    fingers.set(e.pointerId, { move, x: e.clientX, y: e.clientY });
    if (move) { $('stick').style.left = e.clientX - 55 + 'px'; $('stick').style.bottom = innerHeight - e.clientY - 55 + 'px'; }
  });
  addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    if (f.move) {
      let dx = (e.clientX - f.x) / 55, dy = (e.clientY - f.y) / 55;
      const m = Math.max(1, Math.hypot(dx, dy));
      stick.x = dx / m; stick.y = dy / m;
      knob.style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`;
    } else { look(e.clientX - f.x, e.clientY - f.y, 0.0055); f.x = e.clientX; f.y = e.clientY; }
  });
  const release = e => {
    if (fingers.get(e.pointerId)?.move) { stick.x = stick.y = 0; knob.style.transform = ''; }
    fingers.delete(e.pointerId);
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  for (const b of document.querySelectorAll('#touch button')) b.addEventListener('pointerdown', e => {
    e.preventDefault();
    const k = b.dataset.k;
    if (k === 'jump') { jump(); if (P.swim) P.vy = 1.5; }
    if (k === 'use') use();
    if (k === 'lamp') { toggleLamp(); b.classList.toggle('on', lampOn); }
    if (k === 'run') { runToggle = !runToggle; b.classList.toggle('on', runToggle); }
    if (k === 'map') toggleMap();
    if (k === 'pause') setPlaying(false);
  });

  // ---------- Física ----------
  function collide() {
    const cx = Math.floor(P.x / 8), cz = Math.floor(P.z / 8);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++)
      for (const c of colliders.get(i + ',' + j) || []) {
        if (P.y > c.top - 0.3) continue;
        const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz), min = c.r + 0.35;
        if (d < min && d > 1e-4) { P.x = c.x + dx / d * min; P.z = c.z + dz / d * min; }
      }
  }
  function updatePlayer(dt) {
    let ix = stick.x, iz = stick.y;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
    const len = Math.max(1, Math.hypot(ix, iz)); ix /= len; iz /= len;
    const run = runToggle || keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = P.swim ? 2.6 : run ? 8.5 : 4.2;
    const sin = Math.sin(P.yaw), cos = Math.cos(P.yaw);
    let dx = (ix * cos + iz * sin) * speed * dt, dz = (-ix * sin + iz * cos) * speed * dt;
    // Las laderas empinadas frenan la subida.
    const rise = heightAt(P.x + dx, P.z + dz) - heightAt(P.x, P.z), dist = Math.hypot(dx, dz);
    if (P.ground && rise > dist * 1.15) { dx *= 0.08; dz *= 0.08; }
    P.x += dx; P.z += dz;
    const r = Math.hypot(P.x, P.z);
    if (r > 265) { P.x *= 265 / r; P.z *= 265 / r; }
    collide();

    const ground = heightAt(P.x, P.z);
    P.swim = ground < WATER - 1.35 && P.y < WATER - 1.1;
    if (P.swim) {
      const up = keys.has('Space') ? 1.2 : 0;
      P.vy += ((WATER - 1.35 + up * 0.2 - P.y) * 6 - P.vy * 3) * dt;
      P.y = Math.max(P.y + P.vy * dt, ground);
      P.ground = false;
    } else {
      P.vy -= 15 * dt;
      P.y += P.vy * dt;
      // Pegarse al suelo al bajar cuestas.
      if (P.y <= ground || (P.ground && P.vy <= 0 && P.y - ground < 0.5)) { P.y = ground; P.vy = 0; P.ground = true; }
      else P.ground = false;
    }
    const before = P.bob;
    if (dist > 1e-4 && (P.ground || P.swim)) P.bob += dist * (P.swim ? 1.2 : run ? 1.7 : 2.3);
    if (Math.floor(before / Math.PI) !== Math.floor(P.bob / Math.PI)) {
      const onStone = sites.some(s => Math.hypot(P.x - s.x, P.z - s.z) < 6.5);
      Sound.step(P.y < WATER ? 'water' : onStone ? 'stone' : P.y < 1.3 ? 'sand' : 'grass');
    }
  }

  // ---------- Brújula y mapa ----------
  const compass = $('compass').getContext('2d');
  function drawCompass() {
    const g = compass, W = 600, FOV = Math.PI * 0.75;
    g.clearRect(0, 0, W, 44);
    g.fillStyle = '#0007'; g.beginPath(); g.roundRect?.(0, 4, W, 30, 15); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const at = bearing => {
      const d = Math.atan2(Math.sin(bearing - heading), Math.cos(bearing - heading));
      return Math.abs(d) < FOV / 2 ? W / 2 + d / FOV * W : null;
    };
    const heading = -P.yaw; // 0 = norte (-z), positivo hacia el este
    g.font = '18px Georgia'; g.fillStyle = '#f4efe2';
    ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].forEach((n, i) => { const x = at(i * Math.PI / 4); if (x !== null) g.fillText(n, x, 20); });
    g.fillStyle = '#6fe6ff';
    for (const s of sites) {
      if (s.found) continue;
      const x = at(Math.atan2(s.x - P.x, -(s.z - P.z)));
      if (x === null) continue;
      g.font = '18px Georgia'; g.fillText('✦', x, 12);
      g.font = '11px Georgia'; g.fillText(Math.round(Math.hypot(s.x - P.x, s.z - P.z)) + ' m', x, 39);
    }
  }
  const mapBase = makeCanvas(256);
  {
    const g = mapBase.getContext('2d'), img = g.createImageData(256, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const x = (i / 255 - 0.5) * 560, z = (j / 255 - 0.5) * 560, h = heightAt(x, z);
      const shade = 1 + clamp((h - heightAt(x + 4, z + 4)) * 0.06, -0.3, 0.3);
      const c = h < 0 ? [62, 108, 128] : h < 1.5 ? [198, 178, 130] : h < 18 ? [128, 140, 82] : h < 40 ? [96, 112, 72] : h < 68 ? [138, 126, 108] : [230, 232, 236];
      img.data.set([c[0] * shade, c[1] * shade, c[2] * shade, 255], (j * 256 + i) * 4);
    }
    g.putImageData(img, 0, 0);
  }
  function drawMap() {
    const g = $('map').getContext('2d'), m = v => (v / 560 + 0.5) * 512;
    g.drawImage(mapBase, 0, 0, 512, 512);
    g.textAlign = 'center'; g.font = '15px Georgia'; g.lineWidth = 3; g.strokeStyle = '#000a';
    for (const s of sites) {
      g.fillStyle = s.found ? '#ffd86b' : '#6fe6ff';
      const text = (s.found ? '✔ ' + s.name : '✦ ?');
      g.strokeText(text, m(s.x), m(s.z)); g.fillText(text, m(s.x), m(s.z));
    }
    g.save(); g.translate(m(P.x), m(P.z)); g.rotate(-P.yaw);
    g.fillStyle = '#ff5a3c'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }

  // ---------- Bucle ----------
  $('found').textContent = count();
  const clock = new THREE.Clock(), focus = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (playing) {
      time += dt;
      hour = (hour + dt / 25) % 24; // un día completo dura 10 minutos
      updatePlayer(dt);
      saveT += dt; if (saveT > 5) { saveT = 0; save(); }
    }
    wind.value += dt;
    const bob = playing && (P.ground || P.swim) ? Math.sin(P.bob * 2) * 0.028 : 0;
    camera.position.set(P.x, P.y + 1.68 + bob, P.z);
    camera.rotation.set(P.pitch, P.yaw, 0);
    focus.copy(camera.position);
    sky.update(hour, time, focus);
    water.update(wind.value);
    moveGrass(camera.position);
    lamp.intensity = lampOn ? 60 : 0;
    near = null;
    for (const s of sites) {
      if (s.found) continue;
      s.crystal.rotation.y += dt;
      s.crystal.position.y = s.y + 2 + Math.sin(time * 2 + s.x) * 0.15;
      if (Math.hypot(P.x - s.x, P.z - s.z) < 3) near = s;
    }
    $('prompt').classList.toggle('hidden', !near);
    if (near) $('prompt').textContent = TOUCH ? 'Pulsa ✋ para tocar el cristal' : 'E · Tocar el cristal';
    if (playing) {
      if (storyT > 0 && (storyT -= dt) <= 0) $('story').classList.add('hidden');
      drawCompass();
      if (mapOn) drawMap();
      const shore = 1 - clamp((heightAt(P.x, P.z) - WATER) / 6, 0, 1);
      Sound.update(time, P.y, shore, sky.night);
    }
    renderer.render(scene, camera);
  });
  window.__valle = { P, sites, renderer, setHour: h => { hour = h; }, play: () => setPlaying(true) };
}
// Deja que el menú se pinte antes de generar el mundo.
requestAnimationFrame(() => setTimeout(init, 30));
