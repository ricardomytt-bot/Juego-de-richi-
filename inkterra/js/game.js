// Inkterra 3D: motor de juego, combate, historia y menús.
import * as TH from '../vendor/three.module.min.js';
import { G as GU, lerp, smooth } from './kit.js';
import { renderer, render, resize, stage, view, fin, Q, setQuality, isTouch } from './gfx.js';
import { buildMap, U } from './scenery.js';
import { MAPS, SOLID } from './maps.js';
import { person, animateP } from './people.js';
import { doodling, animate } from './doodlings.js';
import { Fx } from './fx.js';
import { cine, desk, thumb, outline } from './sets.js';
import { ac, sfx, music, blip, VOICE, mute, cry, A as AU } from './audio.js';
import { CN, cmult, MV, SP, DEX, OBT, cname, S, maxhp, maxink, mk, movesOf, retoOf, WILD } from './data.js';
/* ===== NÚCLEO ===== */
const $ = id => document.getElementById(id), V3 = (x, y, z) => new TH.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
const QP = new URLSearchParams(location.search), SPEED = +(QP.get('speed') || 1);
const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));
let lang = 'es', mode = 'title', G = null, busy = 0, menuOpen = false, assist = false, muted = false, curStage = null, T0 = 0;
const T = (es, en) => ({ es, en }), L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.es), fillS = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? v[k] : m);
const pn = () => (G && G.name) || 'Ari', tx = (o, v) => fillS(L(o), Object.assign({ p: pn() }, v || {})), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N2 = (es, en, v) => ({ w: null, t: T(fillS(es, v), fillS(en, v)) });
const SAVEKEY = 'inkterra3d_v1';
let fadeA = 0; const setFade = a => { fadeA = a; };
function fadeTo(a, ms) { const s = fadeA, t0 = performance.now(), d = (ms || 350) * 1.5 / SPEED; if (a > s) sfx('whoosh'); return new Promise(res => { (function f() { const k = Math.min(1, (performance.now() - t0) / d); fadeA = s + (a - s) * k; if (k < 1) requestAnimationFrame(f); else res(); })(); }); }
const angd = (a, b) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return d; };

/* ===== CONTROLES ===== */
const keys = {}, joy = { x: 0, y: 0 }, orb = { yaw: -1.5708, pitch: .36, dist: 7.6, hold: 0, id: null };
let jid = null, jc = null; const kn = $('knob'), jz = $('joy');
function moveJ(e) { const dx = (e.clientX - jc.x) / jc.s, dy = (e.clientY - jc.y) / jc.s, m = Math.hypot(dx, dy), k = m > 1 ? 1 / m : 1; joy.x = m * k < .14 ? 0 : dx * k; joy.y = m * k < .14 ? 0 : dy * k; kn.style.transform = `translate(${dx * k * 38}px,${dy * k * 38}px)`; }
const pad = $('pad');
pad.addEventListener('pointerdown', e => { ac(); if (mode !== 'world') return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (_) { }
  if (e.pointerType !== 'mouse' && jid === null && e.clientX < innerWidth * .48 && e.clientY > innerHeight * .3) { jid = e.pointerId; const s = 58; jc = { x: e.clientX, y: e.clientY, s }; jz.style.left = (e.clientX - 64) + 'px'; jz.style.top = (e.clientY - 64) + 'px'; jz.style.bottom = 'auto'; jz.classList.add('on'); joy.x = joy.y = 0; } else if (orb.id === null) { orb.id = e.pointerId; orb.lx = e.clientX; orb.ly = e.clientY; } });
pad.addEventListener('pointermove', e => { if (e.pointerId === jid) moveJ(e); else if (e.pointerId === orb.id) { const k = 5.2 / Math.min(900, Math.max(innerWidth, 420)); orb.yaw -= (e.clientX - orb.lx) * k; orb.pitch = clamp(orb.pitch + (e.clientY - orb.ly) * k * .7, .08, 1.15); orb.lx = e.clientX; orb.ly = e.clientY; orb.hold = 2.2; } });
const endP = e => { if (e.pointerId === jid) { jid = null; joy.x = joy.y = 0; kn.style.transform = ''; jz.classList.remove('on'); jz.style.left = jz.style.top = jz.style.bottom = ''; } if (e.pointerId === orb.id) orb.id = null; };
pad.addEventListener('pointerup', endP); pad.addEventListener('pointercancel', endP); pad.addEventListener('wheel', e => { orb.dist = clamp(orb.dist * (1 + Math.sign(e.deltaY) * .08), 4.2, 13); }, { passive: true });
document.addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); document.addEventListener('gesturestart', e => e.preventDefault());
$('btnA').addEventListener('pointerdown', e => { e.preventDefault(); ac(); pressA(); }); $('btnM').addEventListener('click', () => { ac(); toggleMenu(); });
addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; keys[e.code] = true; if (['Space', 'Enter', 'KeyE', 'KeyZ'].includes(e.code) && !(e.target && e.target.tagName === 'BUTTON' && e.code !== 'KeyE' && e.code !== 'KeyZ')) { e.preventDefault(); if (!e.repeat) { ac(); pressA(); } } if (e.code === 'Escape' || e.code === 'KeyM') toggleMenu(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; }); addEventListener('pointerdown', () => ac(), true);

/* ===== DIÁLOGO ===== */
let dlgResolve = null, dlgTyping = false, dlgFull = '', dlgPos = 0, dlgTimer = null, dlgVoice = null, talker = '', skipMsg = null;
const N = (es, en) => ({ w: null, t: T(es, en) }), SAY = (who, v, es, en) => ({ w: who, v: VOICE[v], t: T(es, en) });
const FACE = { 'Doña Garabata': 'garabata', 'Tizón': 'tizon', 'Don Borrón': 'borron', 'Pili': 'pili', 'Mamá': 'mama', '{p}': 'player', 'Marmalizard': 'marma', 'Maestro Impoluto': 'imp' };
function openBox(ln) { const box = $('dlg'); box.style.display = 'block'; const nm = ln.w ? fillS(L(ln.w), { p: pn() }) : ''; $('dname').textContent = nm; $('dname').style.display = nm ? 'inline-block' : 'none'; box.classList.toggle('narr', !ln.w); talker = FACE[ln.w] || ''; }
function sayOne(ln) { return new Promise(res => { dlgResolve = res; openBox(ln); dlgFull = tx(ln.t); dlgPos = 0; dlgTyping = true; $('dtext').textContent = ''; $('dghost').textContent = dlgFull; $('dnext').style.visibility = 'hidden'; dlgVoice = ln.v || null; clearInterval(dlgTimer); dlgTimer = setInterval(() => { dlgPos++; $('dtext').textContent = dlgFull.slice(0, dlgPos); if (ln.w && dlgPos % 2 === 0 && dlgFull[dlgPos - 1] !== ' ') blip(dlgVoice); if (dlgPos >= dlgFull.length) endType(); }, ln.w ? 27 : 19); if (QP.has('auto')) setTimeout(() => { if (dlgResolve === res) { endType(); dlgAdvance(); } }, 60); }); }
function endType() { clearInterval(dlgTimer); dlgTyping = false; dlgPos = dlgFull.length; $('dtext').textContent = dlgFull; $('dnext').style.visibility = 'visible'; talker = ''; }
async function say(lines) { for (const ln of lines) await sayOne(ln); hideDlg(); }
function hideDlg() { $('dlg').style.display = 'none'; dlgResolve = null; clearInterval(dlgTimer); talker = ''; }
function dlgAdvance() { if (!dlgResolve) return false; if (dlgTyping) { endType(); sfx('tap'); } else { const r = dlgResolve; dlgResolve = null; sfx('tap'); r(); } return true; }
$('dlg').addEventListener('pointerdown', e => { e.preventDefault(); ac(); dlgAdvance(); }); $('dlgtap').addEventListener('pointerdown', e => { if (dlgResolve) { e.preventDefault(); dlgAdvance(); } });
function choose(line, opts) { return new Promise(res => { openBox(line); talker = ''; const s = tx(line.t); $('dtext').textContent = s; $('dghost').textContent = s; $('dnext').style.visibility = 'hidden'; dlgResolve = null; const c = $('choice'); c.innerHTML = ''; c.style.display = 'flex'; opts.forEach((o, i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? '' : ' gold'); b.textContent = tx(o); b.onclick = () => { c.style.display = 'none'; hideDlg(); sfx('ok'); res(i); }; c.appendChild(b); }); }); }
function toast(t) { const e = $('toast'); e.textContent = tx(t); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2300); }
function pressA() { ac(); if (dlgResolve) { dlgAdvance(); return; } if (skipMsg) { skipMsg(); return; } if (mode === 'world' && !busy && !menuOpen) interact(); }
async function seq(fn, e) { busy++; focusEnt = e || null; joy.x = joy.y = 0; try { await fn(); } catch (err) { console.error(err); } finally { busy--; focusEnt = null; if (!busy) hideDlg(); } }

/* ===== GUARDADO ===== */
function newState(name) { return { name: name || 'Ari', team: [], box: [], items: { frasco: 0, tonico: 0 }, flags: {}, owned: {}, seen: {}, map: 'camino', px: 2.5, py: 7.5, battles: 0, lienzo: null, wins: 0 }; }
function saveGame(silent) { if (!G) return; if (cur && mode !== 'cine') { G.map = curId; G.px = Math.floor(P.x / 32); G.py = Math.floor(P.y / 32); } try { localStorage.setItem(SAVEKEY, JSON.stringify({ G, lang, assist, muted })); if (!silent) toast(T('Partida guardada', 'Game saved')); } catch (e) { if (!silent) toast(T('No se pudo guardar aquí', 'Could not save here')); } }
function loadGame() { try { const s = JSON.parse(localStorage.getItem(SAVEKEY) || 'null'); if (s && s.G && s.G.team && MAPS[s.G.map]) return s; } catch (e) { } return null; }
function wpick(map) { const t = WILD[map], tot = t.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot; for (const [id, w] of t) { r -= w; if (r <= 0) return id; } return t[0][0]; }
function escale(extra) { return clamp((extra || .8) + (G ? G.battles : 0) * .025, .7, 1.35); }

/* ===== MUNDO ===== (posiciones lógicas a 32 px por casilla, como el original) */
const K = U / 32; let cur = null, curId = '', ents = [], P = { x: 80, y: 240, fx: 1, fy: 0, ang: 1.5708, spd: 0 }, trail = [], stepAcc = 0, focusEnt = null, trgCool = 0, bleachT = 0, bleachK = 0;
const WS = {}, vis = new Map(); let W = null, hero = null, fol = null, folId = '';
function worldStage(id) {
  if (WS[id]) return WS[id]; const M = MAPS[id], s = stage(Object.assign({}, M.sky)), b = buildMap(M); s.scene.add(b.grp); const w = WS[id] = { s, b, M, fx: new Fx(s.scene, { petals: id === 'primavera' ? 110 : 50, pc: id === 'pliego' ? ['#ffd88a', '#ff9a5a', '#fff4d8', '#e8c25a'] : null }) };
  if (id === 'camino') w.br = [39.6, 46.4]; if (id === 'primavera') w.br = [51.6, 58.4];
  const mk2 = new TH.Group(), gm = new TH.MeshStandardMaterial({ color: '#ffc83a', metalness: .5, roughness: .25, emissive: '#ff9a1e', emissiveIntensity: .7 }); mk2.add(new TH.Mesh(new TH.OctahedronGeometry(.2), gm)); mk2.children[0].scale.set(.8, 1.35, .8); w.mark = mk2; const bm = new TH.Mesh(new TH.CylinderGeometry(.55, .75, 9, 20, 1, true).translate(0, 4.5, 0), new TH.ShaderMaterial({ transparent: true, depthWrite: false, side: TH.DoubleSide, blending: TH.AdditiveBlending, uniforms: { uT: GU.uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT;varying vec2 u;void main(){float a=pow(1.-u.y,2.)*(.5+.18*sin(u.x*25.+uT*1.4)+.12*sin(u.y*24.-uT*5.));gl_FragColor=vec4(vec3(1.,.72,.25)*a*.75,1.);}' })); w.beam = bm; s.scene.add(mk2, bm);
  // cuadros vivos de los Lienzos
  M.m.forEach((row, y) => row.forEach((c, x) => { if (c !== 'L') return; const pm = new TH.Mesh(new TH.PlaneGeometry(1.85, 1.36), new TH.ShaderMaterial({ uniforms: { uT: GU.uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec2 u;void main(){vec3 c=mix(vec3(.75,.9,1.),vec3(.25,.6,.95),u.y);float h=.42+.07*sin(u.x*6.+uT*.4)+.03*sin(u.x*17.-uT*.7);c=mix(c,vec3(1.,.95,.7),smoothstep(.13,.1,length((u-vec2(.74,.78))*vec2(1.35,1.))));c=mix(c,vec3(.3,.68,.28),smoothstep(h+.02,h,u.y));float h2=.25+.06*sin(u.x*9.-uT*.5+2.);c=mix(c,vec3(.52,.82,.3),smoothstep(h2+.02,h2,u.y));vec2 q=fract(u*vec2(9.,7.)+vec2(sin(uT+u.y*9.)*.12,0.))-.5;c=mix(c,vec3(1.,.55,.7),smoothstep(.16,.1,length(q))*step(u.y,.24));gl_FragColor=vec4(c*1.15,1.);}` })); pm.position.set((x + .5) * U, 1.62, (y + .5) * U + .4); pm.rotation.x = -.16; s.scene.add(pm); const l = new TH.PointLight('#a8e0ff', 6, 7); l.position.set((x + .5) * U, 1.8, (y + .5) * U + 1.5); s.scene.add(l); }));
  return w;
}
const gy = (x, y) => { if (!W) return 0; const wx = x * K; if (W.br && wx > W.br[0] - .2 && wx < W.br[1] + .2 && 'b=~'.includes(tileAt(Math.floor(x / 32), Math.floor(y / 32)))) { const k = clamp((wx - W.br[0]) / (W.br[1] - W.br[0]), 0, 1); return Math.max(W.b.hgt(x / 32, y / 32), .17 + Math.sin(k * Math.PI) * .42); } return W.b.hgt(x / 32, y / 32); };
function tileAt(a, b) { if (!cur || b < 0 || a < 0 || b >= cur.h || a >= cur.w) return '#'; return cur.m[b][a]; }
function solidAt(x, y) { return SOLID.includes(tileAt(Math.floor(x / 32), Math.floor(y / 32))); }
function blocked(x, y) { return solidAt(x - 8, y - 6) || solidAt(x + 8, y - 6) || solidAt(x - 8, y + 6) || solidAt(x + 8, y + 6); }
function entBlock(x, y) { for (const e of ents) { if (e.k === 'wild') continue; const R = e.k === 'boss' ? 44 : 15, d = Math.hypot(e.x - x, e.y - y); if (d < R && d < Math.hypot(e.x - P.x, e.y - P.y)) return true; } return false; }
const bossW = () => G && !G.flags.bossDone;
async function gotoMap(id, a, b, noFade) {
  if (!noFade) await fadeTo(1, 300); curId = id; cur = MAPS[id]; for (const o of vis.values()) o.removeFromParent(); vis.clear(); hero && hero.removeFromParent(); fol && fol.removeFromParent(); fol = null; folId = '';
  W = worldStage(id); ents = cur.make(); P.x = (a + .5) * 32; P.y = (b + .5) * 32; P.fx = 1; P.fy = 0; P.ang = 1.5708; P.spd = 0; trail = []; stepAcc = 0; G.map = id; G.px = a; G.py = b; hero = hero || person('player', 1.1); W.s.scene.add(hero); bleachT = bleachK = cur.bleach && bossW() ? 1 : 0; for (let i = 0; i < 40; i++) trail.push({ x: P.x - (40 - i) * 1.4, y: P.y });
  orb.yaw = -1.5708; orb.pitch = .36; camS.on = 0; miniBase = null; backWorld(); if (id !== 'camino' || G.flags.tutDone) saveGame(true); if (!noFade) await fadeTo(0, 350);
}
function backWorld() { mode = 'world'; fin.uniforms.uGray.value = 0; fin.uniforms.uVig.value = .28; if (B === null && curStage && curStage.exit) curStage.exit(); curStage = W.s; document.body.className = 'm-world'; music(cur.music); showHud(true); camS.on = 0; }
function showHud(on) { document.body.classList.toggle('hud', !!on); $('btnA').firstChild.textContent = lang === 'es' ? 'Actuar' : 'Act'; if (!on) { joy.x = joy.y = 0; } }
const NPCS = { 'Doña Garabata': 'garabata', 'Tizón': 'tizon', 'Don Borrón': 'borron', 'Pili': 'pili' };
function entView(e) { let o = vis.get(e); if (o) return o; if (e.k === 'npc') { o = person(NPCS[e.nm], 1.1); e.pid = NPCS[e.nm]; o.rotation.y = 0; } else { o = doodling(e.sp, e.k === 'boss' ? 1.15 : e.k === 'boceto' ? .72 : .8); if (e.k === 'boceto') { o.userData.u.uRev.value = -.2; o.userData.st.sleep = 1; o.rotation.y = Math.atan2(38.5 * 32 - e.x, 7.4 * 32 - e.y); } if (e.k === 'boss') o.rotation.y = -1.5708; } vis.set(e, o); W.s.scene.add(o); return o; }
function lead() { if (curId === 'camino' && !G.flags.tutDone) return 'garabata'; const c = G.team.find(c => c.hp > 0); return c ? c.sp : ''; }
function updWorld(dt, t) {
  if (!cur || !G) return; const free = mode === 'world' && !(busy > 0 || dlgResolve || menuOpen); let dx = 0, dy = 0;
  if (free) { dx = joy.x; dy = joy.y; if (keys.ArrowLeft || keys.KeyA) dx -= 1; if (keys.ArrowRight || keys.KeyD) dx += 1; if (keys.ArrowUp || keys.KeyW) dy -= 1; if (keys.ArrowDown || keys.KeyS) dy += 1; if (keys.KeyQ) { orb.yaw += dt * 2; orb.hold = 1; } if (keys.KeyR) { orb.yaw -= dt * 2; orb.hold = 1; } }
  let m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; m = 1; } const sy = Math.sin(orb.yaw), cy = Math.cos(orb.yaw), mx = cy * dx + sy * dy, my = -sy * dx + cy * dy; P.spd = lerp(P.spd, m > .12 ? m : 0, 1 - Math.exp(-dt * 12));
  if (m > .12) {
    const v = 104 * m * dt, n = Math.hypot(mx, my), ux = mx / n, uy = my / n, ox = P.x, oy = P.y, nx = P.x + ux * v; if (!blocked(nx, P.y) && !entBlock(nx, P.y)) P.x = nx; const ny = P.y + uy * v; if (!blocked(P.x, ny) && !entBlock(P.x, ny)) P.y = ny; P.fx = ux; P.fy = uy; const ta = Math.atan2(ux, uy); P.ang += angd(P.ang, ta) * (1 - Math.exp(-dt * 11)); const mv = Math.hypot(P.x - ox, P.y - oy); if (mv < v * .25) P.spd *= .8;
    trail.push({ x: P.x, y: P.y }); if (trail.length > 90) trail.shift(); if (orb.hold <= 0) { const d = angd(orb.yaw, ta + Math.PI); if (Math.abs(d) < 2.5) orb.yaw += d * dt * .85 * m; }
    P.sa = (P.sa || 0) + mv; const tl = tileAt(Math.floor(P.x / 32), Math.floor(P.y / 32)); if (P.sa > 34) { P.sa = 0; sfx('=bD'.includes(tl) ? 'step' : 'grass'); if (tl === 'B') W.fx.splash(V3(P.x * K, gy(P.x, P.y) + .1, P.y * K), '#3a35a0', 6, .5, -9); }
    if (tl === 'B') { stepAcc += v; if (stepAcc > 110) { stepAcc = 0; if (Math.random() < .4) seq(() => wildBattle(null)); } } else stepAcc = 0;
  } orb.hold -= dt;
  for (const e of ents) { const o = entView(e), st = o.userData.st; if (e.k === 'wild' && !busy) { e.wt -= dt; if (e.wt <= 0) { const a = Math.random() * 6.28; e.vx = Math.random() < .35 ? 0 : Math.cos(a) * 24; e.vy = e.vx ? Math.sin(a) * 24 : 0; e.wt = rnd(1, 3); } const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt, ok = (x, y) => !solidAt(x, y) && tileAt(Math.floor(x / 32), Math.floor(y / 32)) !== 'B'; if (ok(nx, e.y)) e.x = nx; else e.vx *= -1; if (ok(e.x, ny)) e.y = ny; else e.vy *= -1; }
    const d = Math.hypot(e.x - P.x, e.y - P.y); o.visible = d < 850; if (!o.visible) continue; o.position.set(e.x * K, gy(e.x, e.y) + (e.k === 'boceto' ? .16 : 0), e.y * K);
    if (e.k === 'npc') { const look = d < 100 || focusEnt === e, ta = look ? Math.atan2(P.x - e.x, P.y - e.y) : Math.sin(t * .2 + e.x) * .7; o.rotation.y += angd(o.rotation.y, ta) * (1 - Math.exp(-dt * 5)); st.talk = lerp(st.talk, talker && talker === e.pid ? 1 : 0, .2); st.wave = lerp(st.wave, d < 130 && d > 70 && Math.sin(t * .5) > .2 ? 1 : 0, .08); animateP(o, t, dt); }
    else { if (e.k === 'wild') { const mv = Math.hypot(e.vx, e.vy) > 1 && !busy; st.walk = lerp(st.walk, mv ? .75 : 0, .1); const ta = focusEnt === e || d < 60 ? Math.atan2(P.x - e.x, P.y - e.y) : mv ? Math.atan2(e.vx, e.vy) : o.rotation.y; o.rotation.y += angd(o.rotation.y, ta) * (1 - Math.exp(-dt * 6)); } if (e.k === 'boss') o.rotation.y += angd(o.rotation.y, d < 300 ? Math.atan2(P.x - e.x, P.y - e.y) : -1.57) * dt * 1.5; animate(o, t, dt); if (e.k !== 'wild' && d < 500) W.fx.twinkle(o.position, o.userData.h, dt, .8); } }
  for (const [e, o] of vis) if (!ents.includes(e)) { o.removeFromParent(); vis.delete(e); }
  const py = gy(P.x, P.y); P.vy = lerp(P.vy ?? py, py, 1 - Math.exp(-dt * 14)); hero.position.set(P.x * K, P.vy, P.y * K); if (focusEnt) { const ta = Math.atan2(focusEnt.x - P.x, focusEnt.y - P.y); P.ang += angd(P.ang, ta) * (1 - Math.exp(-dt * 7)); } hero.rotation.y = P.ang; hero.userData.st.move = P.spd; hero.userData.st.talk = lerp(hero.userData.st.talk, talker === 'player' ? 1 : 0, .2); animateP(hero, t, dt); GU.uPush.value.set(hero.position.x, 0, hero.position.z);
  // acompañante
  const id = lead(); if (id !== folId) { fol && fol.removeFromParent(); fol = null; folId = id; if (id) { fol = id === 'garabata' ? person(id, 1.1) : doodling(id, .78); W.s.scene.add(fol); fol.userData.px = trail[Math.max(0, trail.length - 34)]?.x ?? P.x - 40; fol.userData.py = trail[Math.max(0, trail.length - 34)]?.y ?? P.y; } }
  if (fol) { const u = fol.userData, st = u.st, tq = trail[Math.max(0, trail.length - 13)] || P, sf = Math.sin(orb.yaw), cf = Math.cos(orb.yaw), so = view.asp < .85 ? 20 : 34, aw = focusEnt && camS.sd ? { x: P.x - camS.sd.x * 46, y: P.y - camS.sd.z * 46 } : null, tg = aw && !blocked(aw.x, aw.y) ? aw : blocked(tq.x - cf * so, tq.y + sf * so) ? tq : { x: tq.x - cf * so, y: tq.y + sf * so }; let ddx = tg.x - u.px, ddy = tg.y - u.py, dd = Math.hypot(ddx, ddy); if (dd > 260) { u.px = tg.x; u.py = tg.y; } const dp = Math.hypot(P.x - u.px, P.y - u.py), sp = dd > 5 ? Math.min(dd * 5, 125) : 0, w = Math.min(dd, sp * dt); if (sp > 0) { u.px += ddx / dd * w; u.py += ddy / dd * w; } st.mv = lerp(st.mv || 0, clamp(sp / 95, 0, 1), .15); const ta = st.mv > .12 && sp ? Math.atan2(ddx, ddy) : Math.atan2((focusEnt || P).x - u.px, (focusEnt || P).y - u.py); fol.rotation.y += angd(fol.rotation.y, ta) * (1 - Math.exp(-dt * 8)); fol.position.set(u.px * K, gy(u.px, u.py), u.py * K); if (id === 'garabata') { st.move = st.mv; st.talk = lerp(st.talk, talker === id ? 1 : 0, .2); animateP(fol, t, dt); } else { st.walk = st.mv; if (u.kind === 'bird') st.fly = lerp(st.fly || 0, st.mv > .4 ? 1 : 0, .08); animate(fol, t, dt); W.fx.twinkle(fol.position, u.h, dt, .7); } }
  if (free && trgCool <= 0 && cur.triggers) { const a = P.x / 32, b = P.y / 32; for (const tr of cur.triggers) if (a >= tr.x && a < tr.x + tr.w && b >= tr.y && b < tr.y + tr.h) { const key = 't_' + tr.id; if (tr.once && G.flags[key]) continue; if (tr.once) G.flags[key] = 1; trgCool = .6; seq(tr.fn); break; } } if (trgCool > 0 && !busy) trgCool -= dt;
  bleachK += clamp(bleachT - bleachK, -dt * .22, dt * .22); if (cur.bleach) GU.uBl.value.set(24 * U + (1 - bleachK) * 90, 47 * U + (1 - bleachK) * 90, bleachK > .01 ? 1 : 0); else GU.uBl.value.z = 0; W.s.scene.userData.sky.material.uniforms.wh.value = cur.bleach ? bleachK * clamp((P.x / 32 - 10) / 34, 0, 1) : 0;
  const nr = free ? near() : null, mr = W.mark; mr.visible = !!nr; $('btnA').classList.toggle('act', !!nr); if (nr) { const h = nr.e ? (vis.get(nr.e)?.userData.h || 1.6) : 2.6; mr.position.set(nr.x * K, gy(nr.x, nr.y) + h + .5 + Math.sin(t * 4) * .1, nr.y * K); mr.rotation.y = t * 2.4; }
  const ob = objective(); W.beam.visible = !!ob && free && Math.hypot(ob.x * 32 - P.x, ob.y * 32 - P.y) > 90; if (ob) W.beam.position.set(ob.x * U, W.b.hgt(ob.x, ob.y) - .1, ob.y * U); setObj(ob); drawMini(ob);
  worldCam(dt); W.fx.cq = W.s.cam.quaternion; W.fx.tick(dt, hero.position); W.b.tick(W.s.cam.position); W.s.focus(hero.position.x, 0, hero.position.z);
}
const camS = { on: 0, p: V3(0, 0, 0), l: V3(0, 0, 0) };
function worldCam(dt) {
  const c = W.s.cam, port = view.asp < .85; c.fov = port ? 52 : 42; let L = V3(P.x * K, P.vy + 1.25, P.y * K), q = null, ds = orb.dist * (port ? 1.05 : 1); const tk = (dlgResolve || $('choice').style.display === 'flex') && focusEnt && focusEnt.x !== undefined;
  if (tk || (dlgResolve && fol && folId === 'garabata' && !focusEnt)) { const F = tk ? V3(focusEnt.x * K, gy(focusEnt.x, focusEnt.y), focusEnt.y * K) : fol.position.clone(), big = focusEnt && focusEnt.k === 'boss', A = V3(P.x * K, P.vy, P.y * K), M = A.clone().add(F).multiplyScalar(.5), d = F.clone().sub(A), sd = V3(-d.z, 0, d.x).normalize(), cur2 = c.position.clone().sub(M); if (sd.dot(cur2) < 0) sd.negate(); camS.sd = sd; const D = Math.max((big ? 7.5 : 3.7) * (port ? 1.35 : 1) + d.length() * .5, (d.length() + (big ? 3.4 : 1.9)) / (2 * Math.tan(c.fov * Math.PI / 360) * view.asp) * 1.08); q = M.clone().addScaledVector(sd, D * .86).addScaledVector(d.clone().setY(0).normalize(), -D * .3); q.y = M.y + (big ? 2.4 : 1.55); L = M.clone(); L.y += (big ? 1.5 : 1.0) - (port ? .5 : .32); }
  else { camS.sd = null; q = L.clone().add(V3(Math.sin(orb.yaw) * Math.cos(orb.pitch) * ds, Math.sin(orb.pitch) * ds, Math.cos(orb.yaw) * Math.cos(orb.pitch) * ds)); if (port) L.y -= .35; }
  const g = W.b.hgt(q.x / U, q.z / U) + .5; if (q.y < g) q.y = g; const k = camS.on ? 1 - Math.exp(-dt * (tk ? 3.6 : 9)) : 1; camS.p.lerp(q, k); camS.l.lerp(L, k); camS.on = 1; c.position.copy(camS.p); c.lookAt(camS.l); c.updateMatrixWorld(); const v = V3(P.x * K, P.vy + 1.5, P.y * K).applyMatrix4(c.matrixWorldInverse); GU.uP.value.set(v.x, v.y, v.z, tk ? 2.2 : 1.35);
}
function near() { let best = null, bd = 54; for (const e of ents) { if (!e.talk) continue; const d = Math.hypot(e.x - P.x, e.y - P.y) - (e.k === 'boss' ? 46 : 0); if (d < bd) { bd = d; best = { e, x: e.x, y: e.y }; } } if (best) return best; const a = Math.floor(P.x / 32), b = Math.floor(P.y / 32); bd = 40; for (let j = b - 2; j <= b + 2; j++) for (let i = a - 2; i <= a + 2; i++) { const c = tileAt(i, j); if (!'LDSP'.includes(c)) continue; const d = Math.hypot((i + .5) * 32 - P.x, (j + .5) * 32 - P.y); if (d < bd) { bd = d; best = { c, key: i + ',' + j, x: (i + .5) * 32, y: (j + .5) * 32 }; } } return best; }
function interact() { const n = near(); if (!n) return; sfx('alert'); const f = { x: n.x, y: n.y }; if (n.e) { seq(() => n.e.talk(n.e), n.e); return; } if (n.c === 'L') seq(lienzoUse, f); else if (n.c === 'D') { const d = cur.doors[n.key]; if (d) seq(d); } else if (n.c === 'S') { const s = cur.signs[n.key]; if (s) seq(() => say(s), f); } else if (n.c === 'P') seq(() => say([N('(La Puerta de Papel está cerrada de este lado. Todavía.)', '(The Paper Door is shut from this side. For now.)')]), f); }
function objective() { const f = G.flags; if (curId === 'camino') { if (!f.t_claro) return { x: 32.5, y: 7.5, t: T('Camina hasta el claro', 'Walk to the clearing') }; if (!f.gotStarter) return { x: 38.5, y: 7.6, t: T('Elige un Boceto del claro', 'Pick a Sketch in the clearing') }; return { x: 43.6, y: 8, t: T('Sigue el camino al este, a Pliego', 'Follow the road east to Pliego') }; } if (curId === 'pliego') { if (!f.tallerDone) return { x: 8.5, y: 7.4, t: T('Entra al Taller de la Pluma Torcida', 'Enter the Crooked Pen Workshop') }; if (!f.gotSecond) return { x: 26, y: 14.3, t: T('Habla con Tizón', 'Talk to Tizón') }; return { x: 38.3, y: 13, t: T('Sal al este, hacia la Primavera', 'Head east, to Spring') }; } if (bossW()) return { x: 57, y: 11.6, t: T('Libera a la criatura blanca', 'Free the white creature') }; return null; }
function setObj(o) { const s = o ? tx(o.t) : ''; if (setObj.s !== s) { setObj.s = s; $('objt').textContent = s; $('obj').style.display = s ? '' : 'none'; } }
let miniBase = null; function drawMini(ob) { const cv = $('mini'), x = cv.getContext('2d'), k = 7; if (!miniBase) { miniBase = document.createElement('canvas'); miniBase.width = cur.w * k; miniBase.height = cur.h * k; const y = miniBase.getContext('2d'); y.fillStyle = '#b9cf8c'; y.fillRect(0, 0, 9e3, 9e3); const c = { '#': '#6d9455', '=': '#f3e6c4', '~': '#3f6fc4', b: '#d9a860', B: '#5a52a8', R: '#c9663b', H: '#a8482c', D: '#ffd24a', L: '#ff6fae', S: '#8a5a34', F: '#3f6fc4', P: '#ffffff', W: '#ffffff' }; for (let j = 0; j < cur.h; j++) for (let i = 0; i < cur.w; i++) { const q = cur.m[j][i]; if (c[q]) { y.fillStyle = c[q]; if (q === '#') { y.beginPath(); y.arc((i + .5) * k, (j + .5) * k, k * .62, 0, 7); y.fill(); } else y.fillRect(i * k, j * k, k + .5, k + .5); } } }
  const z = cv.width, a = P.x / 32 * k, b = P.y / 32 * k; x.clearRect(0, 0, z, z); x.save(); x.beginPath(); x.arc(z / 2, z / 2, z / 2, 0, 7); x.clip(); x.fillStyle = '#7fa35c'; x.fillRect(0, 0, z, z); x.drawImage(miniBase, z / 2 - a, z / 2 - b); for (const e of ents) { x.fillStyle = e.k === 'npc' ? '#8e5fb0' : e.k === 'boss' ? '#fff' : CN[SP[e.sp].col].c; x.strokeStyle = '#2a2733'; x.lineWidth = 1.5; x.beginPath(); x.arc(z / 2 - a + e.x / 32 * k, z / 2 - b + e.y / 32 * k, e.k === 'boss' ? 6 : 3.6, 0, 7); x.fill(); x.stroke(); } if (ob) { let ox = ob.x * k - a, oy = ob.y * k - b; const d = Math.hypot(ox, oy), m = z / 2 - 9; if (d > m) { ox *= m / d; oy *= m / d; } x.fillStyle = '#ffc12e'; x.strokeStyle = '#2a2733'; x.lineWidth = 2; x.beginPath(); x.arc(z / 2 + ox, z / 2 + oy, 5.5 + Math.sin(T0 * 5), 0, 7); x.fill(); x.stroke(); } x.translate(z / 2, z / 2); x.rotate(-P.ang + Math.PI); x.fillStyle = '#d9402f'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -9); x.lineTo(6.5, 7); x.lineTo(0, 3.5); x.lineTo(-6.5, 7); x.closePath(); x.fill(); x.stroke(); x.restore(); }

/* ===== CINEMÁTICAS ===== */
async function openCine(bg, extra) { mode = 'cine'; showHud(false); hideDlg(); const prev = curStage; const s = cine(bg === 'imp' ? 'dark' : bg); if (bg === 'imp') { s.imp.visible = true; s.cup.visible = false; } s.onhit = () => sfx(bg === 'window' ? 'thud' : bg === 'dark' ? 'glass' : 'evo'); if (prev && prev.exit) prev.exit(); GU.uP.value.w = 0; curStage = s; const f = fin.uniforms; f.uGray.value = s.fx && s.fx.uGray || 0; f.uVig.value = .5; document.body.className = 'm-cine'; await fadeTo(0, 400); }
async function scene(bg, lines, extra) { hideDlg(); await fadeTo(1, 350); await openCine(bg, extra); await say(lines); if (bg === 'closet' && curStage.actors) curStage.walk = 1; }
/* ===== COMBATE: vista 3D ===== */
let B = null; const AR = {}; const PSLOT = { a: [V3(27.1, 0, 23.6), V3(24.3, 0, 23.2)], e: [V3(25.1, 0, 18.3), V3(28.0, 0, 18.7)], b: [V3(26.6, 0, 17.8)] }, SLOT = { a: [V3(24.1, 0, 23.4), V3(21.2, 0, 21.9)], e: [V3(28.4, 0, 18.6), V3(31.2, 0, 20.2)], b: [V3(29.6, 0, 18.8)] };
function arenaFor(boss) { const id = curId === 'primavera' ? 'ar_primavera' : 'ar_camino'; if (!AR[id]) { const M = MAPS[id], s = stage(Object.assign({}, M.sky, { sh: 13 })), b = buildMap(M); s.scene.add(b.grp); s.focus(26, 0, 21); AR[id] = { s, b, fx: new Fx(s.scene, { petals: 50, pc: id === 'ar_camino' ? null : null }), cp: V3(26, 3, 32), cl: V3(26, 1, 21) }; const ds = V3(0, 0, 0); void ds; } const A = AR[id]; A.boss = boss; return A; }
function comb(c, side, slot) {
  const boss = !!SP[c.sp].boss, p = V3(0, 0, 0), A = B.A; const old = B.slots[side + slot]; if (old) { old.v.removeFromParent(); old.pl.remove(); }
  const v = doodling(c.sp, boss ? 1.2 : 1.12);  A.s.scene.add(v); const pl = document.createElement('div'); pl.className = 'plate ' + side; pl.innerHTML = '<div class="pn"><i style="background:' + CN[SP[c.sp].col].c + '"></i><b></b><em></em></div><div class="pb hp"><s></s></div><div class="pb ik"><s></s></div>'; $('plates').appendChild(pl); pl.querySelector('b').textContent = cname(c);
  const o = { c, side, slot, v, pl, base: p, off: V3(0, 0, 0), flash: 0, hurt: 0, h: v.userData.h, rev: 0, dead: 0, wv: boss ? 1 : 0, cheer: 0, boss }; placeC(o); v.position.copy(p); B.fk = ''; v.userData.u.uRev.value = -.1; v.userData.st.bl = 1; B.slots[side + slot] = o; A.fx.ring(p, CN[SP[c.sp].col].c, 2); A.fx.rise(p, CN[SP[c.sp].col].c, 14, .8); setTimeout(() => cry(SP[c.sp].idx, boss), 350); return o;
}
function placeC(o) { const s = view.asp < .85 ? PSLOT : SLOT, p = o.base; p.copy(o.boss ? s.b[0] : s[o.side][o.slot]); p.y = B.A.b.hgt(p.x / U, p.z / U); const f = o.side === 'a' ? s.e[0].clone().lerp(s.e[1], .4) : s.a[0].clone().lerp(s.a[1], .4); if (view.asp < .85) f.x += o.side === 'a' ? 1.4 : -.6; o.v.rotation.y = Math.atan2(f.x - p.x, f.z - p.z); }
function floatTxt(cb, txt, col) { if (!cb || !cb.v) return; const d = document.createElement('div'); d.className = 'flt'; d.textContent = txt; d.style.color = col || '#2a2733'; $('plates').appendChild(d); const p = V3(cb.base.x, cb.base.y + cb.h * .75, cb.base.z).project(B.A.s.cam); d.style.left = (p.x * .5 + .5) * view.w + 'px'; d.style.top = (-p.y * .5 + .5) * view.h + 'px'; setTimeout(() => d.remove(), 1150); }
const bmsg = (t, v) => { $('bmsg').textContent = tx(t, v); };
async function msg(t, v, ms) { bmsg(t, v); $('bbtn').innerHTML = ''; $('bpanel').classList.add('say'); await new Promise(r => { const id = setTimeout(fin2, (ms || 850) * 1.12 / SPEED); function fin2() { clearTimeout(id); skipMsg = null; r(); } skipMsg = fin2; }); }
$('bpanel').addEventListener('pointerdown', e => { if (skipMsg && e.target.tagName !== 'BUTTON') skipMsg(); });
function setBtns(list) { $('bpanel').classList.remove('say'); const box = $('bbtn'); box.innerHTML = ''; list.forEach(b => { const e = document.createElement('button'); e.className = 'btn' + (b.gold ? ' gold' : '') + (b.back ? ' back' : ''); e.innerHTML = (b.col ? '<i class="dot" style="background:' + b.col + '"></i>' : '') + '<span>' + esc(b.label) + (b.sub ? '<small>' + esc(b.sub) + '</small>' : '') + '</span>'; if (b.disabled) e.disabled = true; e.onclick = () => { sfx('tap'); b.fn(); }; box.appendChild(e); }); }
function renderOrder() { const all = [...B.allies, ...B.enemies].filter(alive).sort((a, b) => S(b.c, 'spd') - S(a.c, 'spd')); $('order').innerHTML = '<span>' + tx(T('Turnos', 'Order')) + '</span>' + all.map(a => '<div class="' + a.side + '" style="border-color:' + CN[SP[a.c.sp].col].c + '"><img alt="' + esc(SP[a.c.sp].name) + '" src="' + thumb(a.c.sp) + '"></div>').join(''); }
function pickTarget(side) { return new Promise(res => { const L2 = living(side); if (L2.length === 1) { res(L2[0]); return; } B.pick = L2; bmsg(T('¿A quién?', 'Which one?')); const done = t => { B.pick = null; L2.forEach(q => { q.hot = null; }); $('bhot').innerHTML = ''; res(t); }; const hot = $('bhot'); hot.innerHTML = ''; L2.forEach(t => { const d = document.createElement('div'); d.className = 'hot'; d.onclick = () => { sfx('tap'); done(t); }; hot.appendChild(d); t.hot = d; }); setBtns(L2.map(t => ({ label: SP[t.c.sp].name, sub: 'PS ' + t.c.hp + '/' + maxhp(t.c), col: CN[SP[t.c.sp].col].c, fn: () => done(t) })).concat([{ back: 1, label: tx(T('← Atrás', '← Back')), fn: () => done(null) }])); }); }
const ctr = (o, k = .55) => V3(o.base.x + o.off.x, o.base.y + o.h * k, o.base.z + o.off.z);
function anim(ms, f) { const t0 = performance.now(), d = ms / SPEED; return new Promise(r => { (function g() { const k = Math.min(1, (performance.now() - t0) / d); f(k); if (k < 1) requestAnimationFrame(g); else r(); })(); }); }
async function atkAnim(A, ts, mv, idx) {
  const col = mv.col >= 0 ? CN[mv.col].c : SP[A.c.sp].boss ? '#ffffff' : '#3b3560', t = ts[0], d = t.base.clone().sub(A.base).setY(0), D = d.length(); d.normalize(); const st = A.v.userData.st, pw = mv.p, big = pw >= 60 || A.boss; B.focus = { o: A, k: big ? .62 : .3, y: .6 }; B.A.fx.rise(A.base, col, big ? 26 : 12, A.h * .6); if (A.boss) sfx('roar');
  await anim(big ? 420 : 240, k => { st.atk = -.35 * k; A.off.copy(d).multiplyScalar(-.35 * k); if (A.v.userData.kind === 'bird') st.fly = k; }); sfx('brush'); cry(SP[A.c.sp].idx, A.boss); const p0 = ctr(A, .6); ts.forEach((q, i) => { B.A.fx.stroke(p0, ctr(q, .5), col, { w: big ? .6 : pw > 45 ? .42 : .28, turns: big ? 2 : pw > 45 ? 1 : 0, h: big ? 1.7 : .9, sp: 1.7 * SPEED }); if (big) B.A.fx.stroke(p0.clone().add(V3(0, .5, 0)), ctr(q, .4), '#1d1930', { w: .3, turns: 1, h: 2.2, sp: 1.6 * SPEED }); });
  const ln = Math.min(1.6, D * .22); await anim(170, k => { st.atk = lerp(-.35, 1, k); A.off.copy(d).multiplyScalar(lerp(-.35, ln, k)); }); B.focus = { o: t, k: big ? .5 : .28, y: .5 }; await sleep(100); anim(420, k => { st.atk = 1 - k; A.off.copy(d).multiplyScalar(ln * (1 - k)); if (A.v.userData.kind === 'bird') st.fly = 1 - k; });
}
async function hurt(t, d, r, mv) { const col = mv && mv.col >= 0 ? CN[mv.col].c : mv && !mv.c && !mv.steal ? '#f4f4f2' : '#3b3560', p = ctr(t, .5), fx = B.A.fx; t.flash = 1; t.hurt = 1; B.shake = clamp(.12 + d * .012, .1, .55) * (r && r.crit ? 1.5 : 1); fx.splash(p, col, clamp(12 + d, 14, 46), clamp(.8 + d * .018, .8, 1.5), t.base.y); fx.decal(t.base.x + rnd(-.3, .3), t.base.y, t.base.z + rnd(-.3, .3), clamp(.6 + d * .022, .6, 1.5), col); fx.ring(t.base, col, r && r.cm > 1 ? 3 : 1.8); if (r && (r.cm > 1 || r.crit)) fx.stars(p, 12, 1.1); const from = t.c.hp, to = Math.max(0, from - d); await anim(380, k => { t.c.hp = Math.round(lerp(from, to, k)); }); t.c.hp = to; if (to <= 0) { fx.splash(p, '#1d1930', 30, 1.1, t.base.y); cry(SP[t.c.sp].idx + 3, t.boss); } }
function updBattle(dt, t) {
  const A = B.A, cam = A.s.cam, port = view.asp < .85; cam.fov = port ? 46 : 36; const all = Object.values(B.slots);
  for (const o of all) { const st = o.v.userData.st, u = o.v.userData.u; o.rev = Math.min(1, o.rev + dt * 1.25 * SPEED); if (!o.c.boceto) u.uRev.value = o.rev >= 1 ? 9 : lerp(-.05, 1.12, o.rev); else u.uRev.value = o.rev >= 1 ? .45 : lerp(-.05, .45, o.rev); o.flash = Math.max(0, o.flash - dt * 5); u.uFlash.value = o.flash * .8; o.hurt = Math.max(0, o.hurt - dt * 2.4); st.hurt = o.hurt; st.sleep = lerp(st.sleep, o.c.asleep > 0 && o.c.hp > 0 ? 1 : 0, 1 - Math.exp(-dt * 5)); if (o.c.hp <= 0) { o.dead = Math.min(1, o.dead + dt * .9 * SPEED); st.faint = smooth(0, .45, o.dead); u.uFade.value = 1 - smooth(.5, 1, o.dead); if (o.dead >= 1) o.v.visible = false; } st.cheer = lerp(st.cheer, o.cheer && o.c.hp > 0 ? 1 : 0, .1); if (o.boss) u.uWhite.value = 1; o.v.position.copy(o.base).add(o.off); o.v.position.y = o.base.y; animate(o.v, t, dt); if (o.c.hp > 0) A.fx.twinkle(o.base, o.h, dt, o.boss ? 1.6 : .6); }
  // encuadre: alejar hasta que quepan todos
  const pts = []; for (const o of all) if (o.c.hp > 0 || o.dead < .6) { pts.push([o.base.x, o.base.y, o.base.z, o.h, o.boss ? 2.2 : 1.05]); } const dir = port ? V3(-1.5, 3.3, 7.4) : B.cfg.boss ? V3(-5.0, 2.3, 7.4) : V3(-3.9, view.h < 460 ? 2.3 : 2.9, 7.8); dir.normalize(); const say = $('bpanel').classList.contains('say') ? 1 : 0, fk = [view.w, view.h, say, B.hide || 0, all.length].join(); if (B.fk !== fk) { B.fk = fk; all.forEach(placeC); pts.length = 0; for (const o of all) pts.push([o.base.x, o.base.y, o.base.z, o.h, o.boss ? 2 : 1.0]); const ph = $('bpanel').offsetHeight + 16 + (view.h < 460 ? 40 : 54), bot = -1 + 2 * ph / view.h, top = 1 - 2 * (port ? 118 : view.h < 460 ? 52 : 104) / view.h, side = port ? .98 : .9; const c2 = cam.clone(); c2.aspect = view.asp; c2.updateProjectionMatrix(); for (let D = 7; D < 40; D += .5) { let ok = false; for (let ly = -4; ly < 4.6 && !ok; ly += .4) { const l = V3(26.2, ly, 20.9); c2.position.copy(l).addScaledVector(dir, D); c2.lookAt(l); c2.updateMatrixWorld(); ok = pts.every(p => { for (const [a, b] of [[-p[4], 0], [p[4], 0], [0, p[3]]]) { const v = V3(p[0] + a, p[1] + b, p[2]).project(c2); if (v.x < -side || v.x > side || v.y < bot || v.y > top) return false; } return true; }); if (ok) B.fit = { l, D }; } if (ok) break; } if (!B.fit) B.fit = { l: V3(26, 1, 21), D: 18 }; }
  const l = B.fit.l.clone(), D = B.fit.D, sw = Math.sin(t * .22) * .05 + (B.win ? (B.win += dt) * .16 : 0), dd = dir.clone().applyAxisAngle(V3(0, 1, 0), sw), p = l.clone().addScaledVector(dd, D * (B.intro > 0 ? 1 + B.intro * .35 : 1)); B.intro = Math.max(0, B.intro - dt * .8); if (B.focus) { const o = B.focus.o, k = B.focus.k * (port ? .8 : 1), q = ctr(o, B.focus.y || .5); l.lerp(q, k); p.lerp(q.clone().addScaledVector(dd, o.boss ? 9 : 5.4), k); } const e = 1 - Math.exp(-dt * 4.2 * SPEED); if (B.cut) { A.cp.copy(p); A.cl.copy(l); B.cut = 0; } A.cp.lerp(p, e); A.cl.lerp(l, e); B.shake = Math.max(0, (B.shake || 0) - dt * 1.3); cam.position.copy(A.cp); const sh = B.shake * .5; cam.position.x += Math.sin(t * 61) * sh; cam.position.y += Math.sin(t * 73) * sh; cam.lookAt(A.cl); cam.updateMatrixWorld(); GU.uP.value.w = 0; GU.uPush.value.set(0, 0, -999); A.fx.cq = cam.quaternion; A.fx.tick(dt * Math.min(2, SPEED), V3(26, 0, 21)); A.b.tick(cam.position); if (curId === 'primavera' && B.bl) GU.uBl.value.set(20, 50, B.bl); else GU.uBl.value.z = 0;
  const L2 = []; for (const o of all) { const pl = o.pl; if (o.dead > .35) { pl.style.opacity = 0; continue; } const c = o.c, al = o.side === 'a', v = V3(o.base.x, al ? o.base.y - .05 : o.base.y + o.h + .2, o.base.z).project(cam); let x = (v.x * .5 + .5) * view.w, y = (-v.y * .5 + .5) * view.h; const w = pl.offsetWidth || 130, h = pl.offsetHeight || 46; if (al) y += h + 8; x = clamp(x, w / 2 + 6, view.w - w / 2 - 6); y = clamp(y, h + (port ? 62 : view.h < 460 ? 6 : 60), view.h - $('bpanel').offsetHeight - 20); L2.push({ x, y, w, h, pl }); pl.style.opacity = B.hide ? 0 : 1; const hp = clamp(c.hp / maxhp(c), 0, 1), ik = clamp(c.ink / maxink(c), 0, 1), s = pl.querySelectorAll('s'); s[0].style.width = hp * 100 + '%'; s[0].style.background = hp > .5 ? '#59ae5e' : hp > .2 ? '#eab948' : '#d9402f'; s[1].style.width = ik * 100 + '%'; s[1].style.background = c.asleep > 0 ? '#9a96b0' : '#3f7fe0'; const em = (c.star > 1 ? '★' + c.star : '') + (c.asleep > 0 ? ' zzz' : ''); const E = pl.querySelector('em'); if (E.textContent !== em) E.textContent = em; if (o.hot) { const m = ctr(o).project(cam); o.hot.style.left = (m.x * .5 + .5) * view.w + 'px'; o.hot.style.top = (-m.y * .5 + .5) * view.h + 'px'; } }
  L2.sort((a, b) => b.y - a.y); for (let i = 0; i < L2.length; i++) for (let j = 0; j < i; j++) { const a = L2[i], b = L2[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y - b.y) < a.h + 4) if (Math.abs(a.y - b.y) < 12) { const s = a.x < b.x ? -1 : 1, d = (a.w + b.w) / 2 + 5 - Math.abs(a.x - b.x); a.x += s * d / 2; b.x -= s * d / 2; } else a.y = b.y - a.h - 4; } L2.forEach(q => { q.pl.style.transform = `translate(${q.x - q.w / 2}px,${q.y - q.h}px)`; });
}
const ITEMS={frasco:{n:T('Frasco de tinta','Ink flask'),d:T('+20 tinta, despierta','+20 ink, wakes up')},tonico:{n:T('Tónico','Tonic'),d:T('+25 PS','+25 HP')}};

const alive=a=>a&&a.c.hp>0;
const living=side=>(side==='a'?B.allies:B.enemies).filter(alive);
function reserveList(){return G.team.filter(c=>c.hp>0&&!B.allies.some(a=>a&&a.c===c)&&!c.guest);}
function chooseAction(slot){return new Promise(res=>{const a=B.allies[slot],c=a.c,nm=cname(c);
B.focus={o:a,k:.16,y:.7};const done=res;res=x=>{B.focus=null;done(x);};
function main(){bmsg(T('¿Qué hará {n}?','What will {n} do?'),{n:nm});
setBtns([{label:tx(T('Atacar','Attack')),gold:1,fn:attack},{label:tx(T('Equipamiento','Gear')),fn:items},{label:tx(T('Doodlings','Doodlings')),fn:swap}]);}
function attack(){const ms=movesOf(c);bmsg(T('Elige un Trazo. Tinta: {i}/{m}','Pick a Stroke. Ink: {i}/{m}'),{i:c.ink,m:maxink(c)});
const btn=ms.map(id=>{const mv=MV[id];return{label:tx(mv.n),col:mv.col>=0?CN[mv.col].c:'#3b3560',sub:(mv.col>=0?tx(CN[mv.col])+' · ':'')+tx(T('Tinta','Ink'))+' '+mv.c+(mv.all?' · '+tx(T('todos','all')):''),disabled:c.ink<mv.c,fn:async()=>{if(mv.all){res({kind:'move',actor:a,mv:id,tgt:'all'});return;}const t=await pickTarget('e');if(!t){attack();return;}res({kind:'move',actor:a,mv:id,tgt:t});}};});
btn.push({back:1,label:tx(T('← Atrás','← Back')),fn:main});setBtns(btn);}
function items(){bmsg(T('¿Qué usas?','What do you use?'));const btn=Object.keys(ITEMS).map(k=>({label:tx(ITEMS[k].n)+' x'+(G.items[k]||0),sub:tx(ITEMS[k].d),disabled:!(G.items[k]>0),fn:()=>itemTarget(k)}));btn.push({back:1,label:tx(T('← Atrás','← Back')),fn:main});setBtns(btn);}
function itemTarget(k){bmsg(T('¿En quién?','On whom?'));const team=[...B.allies.filter(x=>x).map(x=>x.c),...reserveList()];const btn=team.map(t=>({label:cname(t),sub:'PS '+t.hp+'/'+maxhp(t)+' · '+tx(T('Tinta','Ink'))+' '+t.ink+'/'+maxink(t)+(t.asleep>0?' · zzz':''),disabled:t.hp<=0,fn:()=>res({kind:'item',actor:a,item:k,tgt:t})}));btn.push({back:1,label:tx(T('← Atrás','← Back')),fn:items});setBtns(btn);}
function swap(){const r=reserveList();bmsg(T('¿A quién cambias?','Who comes in?'));const btn=r.map(t=>({label:cname(t),sub:'PS '+t.hp+'/'+maxhp(t)+' · '+tx(T('Tinta','Ink'))+' '+t.ink+'/'+maxink(t),fn:()=>res({kind:'swap',actor:a,to:t})}));if(!r.length)btn.push({label:tx(T('No hay reservas','No reserves')),disabled:true,fn:()=>{}});btn.push({back:1,label:tx(T('← Atrás','← Back')),fn:main});setBtns(btn);}
main();});}

function enemyAI(e){const c=e.c;const ms=movesOf(c).filter(id=>c.ink>=MV[id].c||MV[id].c===0);if(!ms.length)return{kind:'skip',actor:e};
let id;if(SP[c.sp].boss){id=pick(['wb1','wb1','wb2','wb3']);}else{const strong=ms.slice().sort((x,y)=>MV[y].p-MV[x].p);id=Math.random()<.55?strong[0]:pick(ms);}
const mv=MV[id];const tgts=living('a');if(!tgts.length)return{kind:'skip',actor:e};
// prefer a colour-advantage target sometimes
let t=pick(tgts);if(mv.col>=0&&Math.random()<.5){const best=tgts.slice().sort((x,y)=>cmult(mv.col,SP[y.c.sp].col)-cmult(mv.col,SP[x.c.sp].col))[0];t=best;}
return{kind:'move',actor:e,mv:id,tgt:mv.all?'all':t};}

function calcDmg(att,def,mv){const A=S(att,'atk'),D=S(def,'def');const cm=mv.col>=0?cmult(mv.col,SP[def.sp].col):1;const crit=Math.random()<.06;let d=(mv.p*A/D)*.4*cm*(def.asleep>0?1.25:1)*rnd(.9,1.1)*(crit?1.5:1)*(mv.all?.8:1);return{d:Math.max(1,Math.round(d+1)),cm,crit};}
async function doAction(act){const A=act.actor,c=A.c;if(!alive(A))return;const nm=cname(c);
if(act.kind==='skip'){if(c.asleep>0){c.asleep--;await msg(T('{n} duerme profundo... zzz','{n} sleeps soundly... zzz'),{n:nm},750);if(c.asleep===0){c.ink=Math.max(8,Math.round(maxink(c)*.3));sfx('heal');floatTxt(A,'+'+c.ink+' '+tx(T('tinta','ink')),'#3f6fb5');await msg(T('¡{n} despertó con un poco de tinta!','{n} woke up with a little ink!'),{n:nm},800);}}return;}
if(act.kind==='swap'){const old=c;const to=act.to;const cb=comb(to,A.side,A.slot);B.allies[A.slot]=cb;await msg(T('¡{a}, descansa! ¡Adelante, {b}!','{a}, rest! Go, {b}!'),{a:cname(old),b:cname(to)},900);renderOrder();return;}
if(act.kind==='item'){const t=act.tgt;G.items[act.item]--;sfx('heal');if(act.item==='frasco'){t.ink=Math.min(maxink(t),t.ink+20);const wasS=t.asleep>0;t.asleep=0;floatTxt(B.allies.find(x=>x&&x.c===t)||A,'+20 '+tx(T('tinta','ink')),'#3f6fb5');await msg(wasS?T('¡{n} se despertó con la tinta fresca!','{n} woke up with fresh ink!'):T('{n} recupera tinta.','{n} recovers ink.'),{n:cname(t)},850);}
else{t.hp=Math.min(maxhp(t),t.hp+25);floatTxt(B.allies.find(x=>x&&x.c===t)||A,'+25 PS','#4f9d5a');await msg(T('{n} se siente mejor.','{n} feels better.'),{n:cname(t)},800);}return;}
// move
if(c.asleep>0)return;const mv=MV[act.mv];if(c.ink<mv.c){await msg(T('¡{n} no tiene tinta suficiente!','{n} does not have enough ink!'),{n:nm},700);return;}
await msg(T('{n} usa {m}!','{n} uses {m}!'),{n:nm,m:tx(mv.n)},650);
c.ink-=mv.c;sfx('ink');
const opp=A.side==='a'?'e':'a';let targets;
if(act.tgt==='all')targets=living(opp);else{targets=[alive(act.tgt)?act.tgt:pick(living(opp)||[])].filter(Boolean);}
if(!targets.length)return;
const idx=movesOf(c).indexOf(act.mv);
await atkAnim(A,targets,mv,idx);
for(const t of targets){const r=calcDmg(c,t.c,mv);sfx(r.cm>1?'super':r.cm<1?'weak':'hit');await hurt(t,r.d,r,mv);floatTxt(t,'-'+r.d,r.cm>1?'#c9503b':'#2a2733');
if(A.side==='a'){if(r.cm>1)c.rpa=(c.rpa||0)+1;}
if(r.cm>1)await msg(T('¡Muy efectivo!','Very effective!'),null,550);else if(r.cm<1)await msg(T('No es muy efectivo...','Not very effective...'),null,550);if(r.crit)await msg(T('¡Trazo perfecto!','Perfect stroke!'),null,500);
if(mv.steal){const st=Math.min(mv.steal,t.c.ink);t.c.ink-=st;c.ink=Math.min(maxink(c),c.ink+st);if(st>0){sfx('ink');B.A.fx.stroke(ctr(t),ctr(A),'#2f5fd0',{w:.18,h:1.2,sp:2*SPEED});floatTxt(t,'-'+st+' '+tx(T('tinta','ink')),'#3f6fb5');}
if(t.c.ink<3&&t.c.hp>0&&t.c.asleep===0&&!SP[t.c.sp].boss){t.c.ink=0;t.c.asleep=2;}}
if(t.c.hp<=0){sfx('bad');await msg(T('¡{n} quedó debilitado!','{n} was knocked out!'),{n:cname(t.c)},800);}}
B.focus=null;if(A.side==='a'&&idx===1)c.rpm=(c.rpm||0)+1;
if(c.hp>0&&c.ink<3&&!SP[c.sp].boss){c.ink=0;c.asleep=2;sfx('sleep');await msg(T('¡{n} se quedó sin tinta y se durmió!','{n} ran out of ink and fell asleep!'),{n:nm},950);}}

function sideDown(side){return side==='e'?living('e').length===0:(living('a').length===0&&reserveList().length===0);}
async function refill(){for(let i=0;i<2;i++){const a=B.allies[i];if(a&&a.c.hp>0)continue;const r=reserveList();if(!r.length){B.allies[i]=null;continue;}
let to=r[0];if(r.length>1){to=await new Promise(res=>{bmsg(T('¿Quién entra?','Who comes in?'));setBtns(r.map(t=>({label:cname(t),sub:'PS '+t.hp+'/'+maxhp(t)+' · '+tx(T('Tinta','Ink'))+' '+t.ink,fn:()=>res(t)})));});}
B.allies[i]=comb(to,'a',i);await msg(T('¡Adelante, {n}!','Go, {n}!'),{n:cname(to)},800);}renderOrder();}

async function runBattle(cfg){
await fadeTo(1,320);showHud(false);hideDlg();music(cfg.boss?'boss':'battle');
const team=G.team.filter(c=>c.hp>0);let act=team.slice(0,2);
if(cfg.guest){const gst=cfg.guest;gst.guest=true;act=[team[0],gst];}
B={cfg,allies:[],enemies:[],slots:{},boss:!!cfg.boss,intro:1,cut:1,A:arenaFor(!!cfg.boss),bl:cfg.boss?1:(curId==='primavera'?bleachK*clamp((P.x/32-24)/22,0,1):0)};
mode='battle';curStage=B.A.s;document.body.className='m-battle';$('plates').innerHTML='';
act.forEach((c,i)=>{B.allies[i]=comb(c,'a',i);});
cfg.enemies.forEach((e,i)=>{B.enemies[i]=comb(e,'e',i);G.seen[e.sp]=1;});
$('bhot').innerHTML='';$('bbtn').innerHTML='';bmsg('');renderOrder();await fadeTo(0,350);
if(cfg.boss)sfx('roar');await sleep(300);
if(cfg.boss)await msg(T('¡La criatura blanca te bloquea el paso!','The white creature blocks your way!'),null,1400);
else await msg(cfg.enemies.length>1?T('¡Aparecen {a} y {b} salvajes!','Wild {a} and {b} appear!'):T('¡Aparece un {a} salvaje!','A wild {a} appears!'),{a:SP[cfg.enemies[0].sp].name,b:cfg.enemies[1]?SP[cfg.enemies[1].sp].name:''},1300);
if(cfg.tutorial){await msg(T('Cada Trazo gasta TINTA. Si llega a 0, tu Doodling se duerme 2 turnos.','Every Stroke spends INK. At 0, your Doodling sleeps for 2 turns.'),null,2800);await msg(T('Los colores importan: cada color gana a los 2 siguientes del círculo.','Colours matter: each colour beats the next 2 on the wheel.'),null,2800);}
let result='lose',rounds=0;
while(true){rounds++;const acts=[];
for(let i=0;i<2;i++){const a=B.allies[i];if(!alive(a))continue;if(a.c.asleep>0){acts.push({kind:'skip',actor:a});continue;}acts.push(await chooseAction(i));}
for(const e of B.enemies){if(!alive(e))continue;if(e.c.asleep>0){acts.push({kind:'skip',actor:e});continue;}acts.push(enemyAI(e));if(SP[e.c.sp].boss&&e.c.hp>0&&e.c.hp<maxhp(e.c)*.5)acts.push(enemyAI(e));}
const pr=a=>a.kind==='swap'?1000:a.kind==='item'?900:S(a.actor.c,'spd')+Math.random()*1.5;
acts.sort((x,y)=>pr(y)-pr(x));$('bbtn').innerHTML='';
let over=null;
for(const a of acts){if(sideDown('e')){over='win';break;}if(sideDown('a')){over='lose';break;}await doAction(a);if(sideDown('e')){over='win';break;}if(sideDown('a')){over='lose';break;}}
if(over){result=over;break;}
await refill();if(sideDown('a')){result='lose';break;}if(sideDown('e')){result='win';break;}
if(rounds>60){result='lose';break;}}
$('bhot').innerHTML='';
if(result==='win'){sfx('win');B.win=.001;B.allies.forEach(a=>{if(a&&a.c.hp>0){a.cheer=1;B.A.fx.stars(ctr(a,.8),10,1);}});await msg(T('¡Ganaste el combate!','You won the battle!'),null,1200);
G.battles++;G.wins++;
const parts=B.allies.filter(x=>x&&x.c.hp>0).map(x=>x.c).filter(c=>!c.guest);parts.forEach(c=>{c.rpw=(c.rpw||0)+1;});
if(Math.random()<.35){G.items.frasco++;toast(T('¡Encontraste un frasco de tinta!','You found an ink flask!'));}
}else{sfx('bad');await msg(T('Te quedaste sin criaturas...','You ran out of Doodlings...'),null,1400);}
const enemies=B.enemies.map(e=>e.c);const cfgv=cfg;
// restore sleeping state for team
G.team.forEach(c=>{if(c.asleep>0){c.asleep=0;c.ink=Math.max(c.ink,Math.round(maxink(c)*.3));}});
await fadeTo(1,350);Object.values(B.slots).forEach(o=>o.v.removeFromParent());$('plates').innerHTML='';GU.uBl.value.z=0;B=null;mode='trans';
return{result,enemies};}

/* ===== TRAZO: dibujar la silueta y verla levantarse del papel ===== */
let Dk = null; function deskStage() { if (!Dk) { Dk = desk(); Dk.tick = dt => { const o = Dk.obj; if (o) { if (Dk.spin) o.rotation.y += dt * .5 * (Dk.drag ? 0 : 1); animate(o, GU.uT.value, dt); if (Dk.spin) Dk.fxs.twinkle(V3(0, 0, .3), o.userData.h, dt, 1.4); } Dk.fxs.cq = Dk.cam.quaternion; Dk.fxs.tick(dt, V3(0, 0, 0)); Dk.upd && Dk.upd(dt); }; } return Dk; }
function putDesk(id, yaw = .5) { const s = deskStage(); if (s.obj) s.obj.removeFromParent(); s.obj = doodling(id, 1); s.obj.rotation.y = yaw; s.scene.add(s.obj); s.spin = 0; s.upd = null; return s.obj; }
function frameDesk(o, padB, padT, fill = .8) { const c = Dk.cam, bx = o.userData.model.box, sc = o.scale.x, h = bx.max.y * sc, r = Math.max(bx.max.x, -bx.min.x, bx.max.z * .8, -bx.min.z * .8) * sc; c.fov = 32; c.aspect = view.asp; const H = 2 * Math.tan(c.fov * Math.PI / 360), free = 1 - (padB + padT) / view.h, D = Math.max(h / (H * free * fill), 2 * r / (H * view.asp * fill), 3.4) + r * .5; const off = ((padB - padT) / 2 / view.h) * H * D, ly = h * .5 - off; c.position.set(0, ly + D * .2, D); c.lookAt(0, ly, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
function enterDesk(cls) { mode = 'desk'; showHud(false); hideDlg(); fin.uniforms.uGray.value = 0; fin.uniforms.uVig.value = .22; GU.uP.value.w = 0; GU.uBl.value.z = 0; curStage = deskStage(); document.body.className = 'm-desk ' + (cls || ''); }
async function trace(spId, opts) {
  opts = opts || {}; await fadeTo(1, 300); enterDesk('m-trace'); const o = putDesk(spId, .5), u = o.userData.u, fx = Dk.fxs; o.userData.st.bl = 9; animate(o, 0, 0); o.userData.B.body.scale.set(1, 1, 1); u.uRev.value = -.2; u.uFade.value = .2; Dk.tick2 = Dk.tick; const keep = Dk.tick; Dk.tick = dt => { fx.cq = Dk.cam.quaternion; fx.tick(dt, V3(0, 0, 0)); };
  const cvs = $('trc'), tg = cvs.getContext('2d'), sp = SP[spId], col = CN[sp.col].c, N = 84; let pts = [], covered = new Array(N).fill(false), ncov = 0, near = 0, tot = 0, tol = 30, curS = null, raf = 0, done = false; const strokes = [], t0 = performance.now();
  function lay() { const d = Math.min(2, devicePixelRatio || 1); cvs.width = view.w * d; cvs.height = view.h * d; tg.setTransform(d, 0, 0, d, 0, 0); frameDesk(o, 120, 70, .84); pts = outline(o, Dk.cam, N).map(p => ({ x: p[0] * view.w, y: p[1] * view.h })); const ys = pts.map(p => p.y), sz = Math.max(Math.max(...ys) - Math.min(...ys), 200); tol = clamp(sz * .062, 17, 34) * (assist ? 1.6 : 1); const i0 = pts.reduce((b, p, i) => p.y < pts[b].y ? i : b, 0); pts = pts.slice(i0).concat(pts.slice(0, i0)); } lay();
  const rs = () => { setTimeout(() => { if (!done) { lay(); strokes.length = 0; covered.fill(false); ncov = 0; btn.style.display = 'none'; } }, 120); }; addEventListener('resize', rs);
  cvs.style.display = 'block'; const hint = $('trhint'), btn = $('trdone'); $('trui').style.display = 'flex'; btn.textContent = tx(T('Listo', 'Done')); btn.style.display = 'none'; hint.textContent = opts.guided ? tx(T('Traza la línea punteada con el dedo. ¡No tiene que ser perfecto!', 'Trace the dotted line with your finger. It does not have to be perfect!')) : tx(T('Traza la silueta para dibujarlo.', 'Trace the outline to draw it.')); let sn = 0;
  const wait = new Promise(res => { trace.end = res; }); const finish = () => { if (done) return; done = true; trace.end(); };
  function add1(p) { let md = 1e9; for (let i = 0; i < N; i++) { const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y); if (d < md) md = d; if (!covered[i] && d < tol) { covered[i] = true; ncov++; } } tot++; if (md < tol * 1.5) near++; }
  function add(p) { if (curS.length) { const l = curS[curS.length - 1], d = Math.hypot(p.x - l.x, p.y - l.y); if (d < 2.5) return; const n = Math.min(40, Math.ceil(d / 8)); for (let i = 1; i < n; i++) add1({ x: lerp(l.x, p.x, i / n), y: lerp(l.y, p.y, i / n) }); } curS.push(p); if (++sn % 3 === 0) sfx('draw'); add1(p); if (ncov / N >= .5) btn.style.display = ''; if (ncov / N >= .94) finish(); }
  const pos = e => ({ x: e.clientX, y: e.clientY }); cvs.onpointerdown = e => { if (done) return; e.preventDefault(); ac(); try { cvs.setPointerCapture(e.pointerId); } catch (_) { } curS = []; strokes.push(curS); add(pos(e)); }; cvs.onpointermove = e => { if (curS && !done) (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat([e]).forEach(q => !done && curS && add(pos(q))); }; cvs.onpointerup = cvs.onpointercancel = () => { curS = null; }; btn.onclick = () => { sfx('tap'); finish(); };
  let al = 1; function frame() { const t = (performance.now() - t0) / 1000; tg.clearRect(0, 0, view.w, view.h); tg.globalAlpha = al; if (!done) { tg.setLineDash([3, 10]); tg.lineCap = 'round'; tg.lineWidth = 6; tg.strokeStyle = 'rgba(42,39,51,.6)'; tg.beginPath(); pts.forEach((p, i) => i ? tg.lineTo(p.x, p.y) : tg.moveTo(p.x, p.y)); tg.closePath(); tg.stroke(); tg.setLineDash([]); pts.forEach((p, i) => { if (covered[i]) { tg.fillStyle = col; tg.beginPath(); tg.arc(p.x, p.y, 5.5, 0, 6.3); tg.fill(); } }); if (!strokes.length) { const k = 1 + Math.sin(t * 5) * .25; tg.fillStyle = '#c9503b'; tg.beginPath(); tg.arc(pts[0].x, pts[0].y, 11 * k, 0, 6.3); tg.fill(); tg.strokeStyle = '#2a2733'; tg.lineWidth = 2.5; tg.stroke(); const q = pts[Math.floor(t * 9) % N]; tg.fillStyle = 'rgba(201,80,59,.5)'; tg.beginPath(); tg.arc(q.x, q.y, 7, 0, 6.3); tg.fill(); } }
    tg.lineJoin = tg.lineCap = 'round'; for (const s of strokes) { for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], v = Math.hypot(a.x - b.x, a.y - b.y); tg.strokeStyle = '#1b1828'; tg.lineWidth = clamp(9 - v * .16, 3.5, 9); tg.beginPath(); tg.moveTo(a.x, a.y); tg.lineTo(b.x, b.y); tg.stroke(); } } if (!done) { $('trpct').textContent = Math.round(ncov / N * 100) + '%'; } tg.globalAlpha = 1; raf = requestAnimationFrame(frame); } frame();
  trace.dbg = { pts, get done() { return done; } }; await fadeTo(0, 300); await wait; removeEventListener('resize', rs); btn.style.display = 'none'; $('trui').style.display = 'none';
  const cov = ncov / N, prec = tot ? near / tot : 1, score = Math.min(1, cov * .8 + prec * .2), stars = score >= .82 ? 3 : score >= .62 ? 2 : 1, q = stars === 3 ? 1.1 : stars === 2 ? 1.05 : 1; sfx('ink'); u.uFade.value = 1; Dk.tick = keep; o.userData.st.bl = 2; const top = o.userData.h; let last = 0;
  await anim(1700, k => { al = 1 - smooth(.3, .8, k); u.uRev.value = lerp(-.08, 1.15, smooth(0, 1, k)); if (k - last > .05) { last = k; fx.splash(V3(rnd(-.4, .4), top * k, rnd(-.2, .4)), k % .1 < .05 ? col : '#1d1930', 5, .6, 0); } }); u.uRev.value = 9; cancelAnimationFrame(raf); cvs.style.display = 'none'; cvs.onpointerdown = cvs.onpointermove = null; sfx('win'); cry(sp.idx); fx.ring(V3(0, 0, 0), col, 3); fx.stars(V3(0, top * .5, .4), 18, top * .7); o.userData.st.cheer = 1; $('drawn').innerHTML = '<b>' + tx(T('¡Dibujado!', 'Drawn!')) + '</b><i>' + '★'.repeat(stars) + '<u>' + '★'.repeat(3 - stars) + '</u></i>'; $('drawn').classList.add('on'); await sleep(1700); o.userData.st.cheer = 0; $('drawn').classList.remove('on'); return { q, stars };
}
async function nameCreature(c) {
  if (curStage !== Dk || !Dk.obj || Dk.obj.userData.id !== c.sp) { await fadeTo(1, 300); enterDesk(); putDesk(c.sp, .5); } const s = $('screen'); s.className = 'sheet'; s.style.display = 'flex'; s.innerHTML = '<p class="big">' + tx(T('¡Un nuevo Doodling!', 'A new Doodling!')) + '</p><p>' + tx(T('Ponle un nombre (o déjalo vacío)', 'Give it a name (or leave empty)')) + '</p><div class="row"><input id="ni" maxlength="12" placeholder="' + SP[c.sp].name + '" autocomplete="off" enterkeyhint="done"><button class="btn gold" id="nok">' + tx(T('Listo', 'Done')) + '</button></div>'; frameDesk(Dk.obj, s.offsetHeight + 30, 30, .78); Dk.spin = 1; if (fadeA > 0) await fadeTo(0, 300);
  await new Promise(res => { const ok = once(() => { c.nick = ($('ni').value || '').trim().slice(0, 12); document.activeElement && document.activeElement.blur(); sfx('ok'); res(); }); $('nok').onclick = ok; $('ni').onkeydown = e => { if (e.key === 'Enter') ok(); }; if (QP.has('auto')) setTimeout(ok, 200); }); hideScreen(); scrollTo(0, 0); await fadeTo(1, 300); backWorld(); await fadeTo(0, 300);
}
function addCreature(c) { G.owned[c.sp] = 1; G.seen[c.sp] = 1; if (G.team.length < 5) { G.team.push(c); return true; } G.box.push(c); return false; }
async function evolveScene(from, to) {
  await fadeTo(1, 300); enterDesk(); document.body.classList.add('evo'); let o = putDesk(from, .45); const pt = Math.min(200, view.h * .24); frameDesk(o, 50, pt, .8); const fx = Dk.fxs, col = CN[SP[to].col].c; $('drawn').innerHTML = '<b>' + tx(T('¡REDIBUJO!', 'REDRAW!')) + '</b>'; await fadeTo(0, 300); sfx('evo'); let l = 0; await anim(1900, k => { o.userData.u.uFlash.value = k * k * .9; o.rotation.y = .45 + k * k * 14; if (k - l > .04) { l = k; fx.rise(V3(0, 0, 0), k % .08 < .04 ? col : '#1d1930', 8, 1.5 - k * .7); } });
  o = putDesk(to, .45); frameDesk(o, 50, pt, .86); o.userData.u.uFlash.value = 1; $('drawn').classList.add('on'); sfx('super'); fx.splash(V3(0, 1, 0), col, 46, 1.4, 0); fx.ring(V3(0, 0, 0), col, 5); fx.stars(V3(0, 1.2, .5), 26, 2); cry(SP[to].idx, 1); o.userData.st.cheer = 1; await anim(900, k => { o.userData.u.uFlash.value = 1 - k; o.scale.setScalar(lerp(.6, 1, 1 - Math.pow(1 - k, 3))); }); await sleep(1500); $('drawn').classList.remove('on'); await fadeTo(1, 300); backWorld(); await fadeTo(0, 300);
}

/* ===== CUADERNO ===== */
let menuTab = 'team';
function toggleMenu() { if (menuOpen === 'look') return; if (mode !== 'world' || busy || dlgResolve) return; menuOpen = !menuOpen; $('menu').style.display = menuOpen ? 'flex' : 'none'; sfx('tap'); showHud(!menuOpen); if (menuOpen) renderMenu(); }
const bar2 = (v, col) => '<span class="bar"><b style="width:' + Math.round(clamp(v, 0, 1) * 100) + '%;background:' + col + '"></b></span>';
function renderMenu() {
  const tabs = $('mtabs'); tabs.innerHTML = ''; const mb = (t, c, f, p = tabs) => { const b = document.createElement('button'); b.className = 'btn ' + (c || ''); b.textContent = t; b.onclick = () => { sfx('tap'); f(); }; p.appendChild(b); return b; };[['team', T('Equipo', 'Team')], ['dex', T('Bestiario', 'Bestiary')], ['opt', T('Opciones', 'Options')]].forEach(([k, n]) => mb(tx(n), menuTab === k ? 'on' : '', () => { menuTab = k; renderMenu(); })); const g = document.createElement('span'); g.style.flex = '1'; tabs.appendChild(g); const cl = mb('', 'x', toggleMenu); cl.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>'; cl.setAttribute('aria-label', tx(T('Cerrar', 'Close')));
  const body = $('mbody'); body.innerHTML = ''; body.scrollTop = 0;
  if (menuTab === 'team') {
    const card = (c, i, box) => { const s = SP[c.sp], d = document.createElement('div'); d.className = 'card'; const r = retoOf(c), pr = c.rpw || c.rpa || c.rpm ? retoProg(c) : 0; d.innerHTML = '<img alt="" src="' + thumb(c.sp, c.boceto ? 'boceto' : '') + '"><div class="inf"><div class="nm">' + esc(cname(c)) + ' <span class="st">' + '★'.repeat(c.star) + '</span> <span class="ty" style="--c:' + CN[s.col].c + '">' + tx(CN[s.col]) + '</span>' + (c.boceto ? ' <span class="chip">' + tx(T('Boceto', 'Sketch')) + '</span>' : '') + '</div><div class="brs"><span>PS ' + bar2(c.hp / maxhp(c), '#59ae5e') + ' ' + c.hp + '/' + maxhp(c) + '</span><span>' + tx(T('Tinta', 'Ink')) + ' ' + bar2(c.ink / maxink(c), '#3f7fe0') + ' ' + c.ink + '/' + maxink(c) + '</span></div>' + (box ? '' : '<div>' + movesOf(c).map(id => '<span class="chip">' + tx(MV[id].n) + ' · ' + MV[id].c + '</span>').join('') + '</div><div class="ret">' + (c.star >= 2 ? tx(T('Maestría ★2 lograda. Más retos en la versión completa.', 'Mastery ★2 reached. More challenges in the full game.')) : tx(T('Reto', 'Challenge')) + ': ' + esc(retoText(c)) + ' (' + Math.min(pr, r.n) + '/' + r.n + ')') + '</div>') + '</div>'; const bs = document.createElement('div'); bs.className = 'acts'; if (!box && i > 0) mb(tx(T('Subir', 'Move up')), 'sm', () => { const t = G.team[i]; G.team[i] = G.team[i - 1]; G.team[i - 1] = t; renderMenu(); }, bs); if (!box && G.team.length > 1 && i > 0) mb(tx(T('A la caja', 'To box')), 'sm', () => { G.box.push(...G.team.splice(i, 1)); renderMenu(); }, bs); if (box && G.team.length < 5) mb(tx(T('Al equipo', 'To team')), 'sm', () => { G.team.push(...G.box.splice(i, 1)); renderMenu(); }, bs); d.appendChild(bs); body.appendChild(d); };
    G.team.forEach((c, i) => card(c, i)); if (!G.team.length) body.innerHTML = '<p class="note">' + tx(T('Todavía no tienes Doodlings. Busca los Bocetos del claro.', 'You have no Doodlings yet. Look for the Sketches in the clearing.')) + '</p>'; const h = document.createElement('p'); h.className = 'note'; h.textContent = tx(T('Los 2 primeros combaten. Frascos: {f} · Tónicos: {t}', 'The first 2 fight. Flasks: {f} · Tonics: {t}'), { f: G.items.frasco, t: G.items.tonico }) + (G.box.length ? ' · ' + tx(T('En la caja: {n}', 'In the box: {n}'), { n: G.box.length }) : ''); body.appendChild(h); G.box.forEach((c, i) => card(c, i, 1));
  } else if (menuTab === 'dex') {
    const h = document.createElement('p'); h.className = 'big'; h.textContent = tx(T('Dibujados: {a} de {b}', 'Drawn: {a} of {b}'), { a: OBT.filter(k => G.owned[k]).length, b: OBT.length }); body.appendChild(h); const gr = document.createElement('div'); gr.className = 'grid'; DEX.forEach(k => { const s = SP[k], own = G.owned[k], seen = G.seen[k] && !s.locked, d = document.createElement(own ? 'button' : 'div'); d.className = 'card dx' + (own ? ' own' : ''); if (own) d.style.setProperty('--c', CN[s.col].c); d.innerHTML = own || seen ? '<img alt="" src="' + thumb(k, own ? '' : 'sil') + '"><div class="nm">' + s.name + '</div><small>' + tx(own ? CN[s.col] : T('Visto', 'Seen')) + '</small>' : '<div class="qq">?</div><div class="nm">???</div><small>' + (s.locked ? tx(T('Próximamente', 'Coming soon')) : tx(T('Sin descubrir', 'Undiscovered'))) + '</small>'; if (own) d.onclick = () => look(k); gr.appendChild(d); }); body.appendChild(gr);
  } else {
    const sec = (t, l) => { const d = document.createElement('div'); d.className = 'sec'; d.innerHTML = '<div class="nm">' + tx(t) + '</div>'; const r = document.createElement('div'); r.className = 'opts'; l.forEach(([n, on, f]) => mb(n, on ? 'on' : '', () => { f(); if (menuOpen) renderMenu(); }, r)); d.appendChild(r); body.appendChild(d); };
    sec(T('Idioma', 'Language'), [['Español', lang === 'es', () => { lang = 'es'; }], ['English', lang === 'en', () => { lang = 'en'; }]]); sec(T('Sonido y dibujo', 'Sound and drawing'), [[muted ? tx(T('Sonido: apagado', 'Sound: off')) : tx(T('Sonido: encendido', 'Sound: on')), !muted, () => { muted = !muted; mute(muted); }], [assist ? tx(T('Dibujo asistido: sí', 'Assisted drawing: on')) : tx(T('Dibujo asistido: no', 'Assisted drawing: off')), assist, () => { assist = !assist; }]]); sec(T('Gráficos', 'Graphics'), [['low', T('Ligero', 'Light')], ['med', T('Medio', 'Medium')], ['high', T('Alto', 'High')]].map(([k, n]) => [tx(n), Q.level === k, () => { setQuality(k); try { localStorage.setItem('inkterra3d_q', k); } catch (e) { } }])); sec(T('Partida', 'Game'), [[tx(T('Guardar', 'Save')), 0, () => saveGame()], [tx(T('Volver al título', 'Back to title')), 0, async () => { toggleMenu(); saveGame(true); busy++; await fadeTo(1, 300); busy--; showTitle(); await fadeTo(0, 300); }]]);
  }
}
function look(id) { // ver un Doodling de cerca
  menuOpen = 'look'; $('menu').style.display = 'none'; enterDesk(); const o = putDesk(id, .5); Dk.spin = 1; const s = SP[id], sc = $('screen'); sc.className = 'sheet look'; sc.style.display = 'flex'; sc.innerHTML = '<p class="big">' + s.name + ' <span class="ty" style="--c:' + CN[s.col].c + '">' + tx(CN[s.col]) + '</span></p><div class="stats">' + [['PS', s.hp, 60], [tx(T('Ataque', 'Attack')), s.atk, 15], [tx(T('Defensa', 'Defence')), s.def, 15], [tx(T('Velocidad', 'Speed')), s.spd, 15], [tx(T('Tinta', 'Ink')), s.ink, 45]].map(([n, v, m]) => '<span>' + n + '</span>' + bar2(v / m, CN[s.col].c) + '<span>' + v + '</span>').join('') + '</div><div class="row"><button class="btn" id="lk1">' + tx(T('Saludar', 'Say hi')) + '</button><button class="btn gold" id="lk2">' + tx(T('Volver', 'Back')) + '</button></div>'; frameDesk(o, view.asp > 1.1 ? 30 : sc.offsetHeight + 24, 24, .78); if (view.asp > 1.1) Dk.cam.setViewOffset(view.w, view.h, view.w * .16, 0, view.w, view.h);
  cry(s.idx); $('lk1').onclick = () => { cry(s.idx); o.userData.st.cheer = 1; Dk.fxs.stars(V3(0, o.userData.h * .6, .3), 10, 1); setTimeout(() => { o.userData.st.cheer = 0; }, 1300); if (o.userData.kind === 'bird') { o.userData.st.fly = 1; setTimeout(() => { o.userData.st.fly = 0; }, 1500); } }; let lx = null; const cv = pad; const dn = e => { lx = e.clientX; Dk.drag = 1; }, mv = e => { if (lx !== null) { o.rotation.y += (e.clientX - lx) * .012; lx = e.clientX; } }, up = () => { lx = null; Dk.drag = 0; }; cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); addEventListener('pointerup', up);
  $('lk2').onclick = () => { sfx('tap'); cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointermove', mv); removeEventListener('pointerup', up); Dk.cam.clearViewOffset(); hideScreen(); backWorld(); showHud(false); menuOpen = true; $('menu').style.display = 'flex'; const st = menuTab; menuTab = st; renderMenu(); };
}

/* ===== PANTALLAS ===== */
function showScreen(html, cls) { const s = $('screen'); s.className = cls || ''; s.style.display = 'flex'; s.innerHTML = html; return s; }
function hideScreen() { const s = $('screen'); s.style.display = 'none'; s.innerHTML = ''; s.className = ''; }
const once = f => { let d = 0; return (...a) => { if (d) return; d = 1; return f(...a); }; }; // evita dobles toques
let TS = null; function titleStage() { if (!TS) { const A = arenaFor(false === true); const M = MAPS.ar_primavera, s = stage(Object.assign({}, M.sky, { sh: 12, fov: 36 })), b = buildMap(M); void A; s.scene.add(b.grp); const fx = new Fx(s.scene, { petals: 120 }), L = ['foxquill', 'penguill', 'chalkoala', 'brushog', 'inkoon', 'palettle'].map((id, i) => { const o = doodling(id, 1.05), a = (i - 2.5) * .16, c = i % 3 - 1, fr = i > 2 ? 1 : 0, x = 26 + c * 2.15 + (fr ? 0 : c * .5), z = (fr ? 24.6 : 21.9) - Math.abs(c) * .3; o.position.set(x, b.hgt(x / U, z / U), z); o.rotation.y = -a * .45; s.scene.add(o); return o; }), h = person('player', 1.1); h.position.set(27.35, b.hgt(13.7, 10.2), 20.6); s.scene.add(h); s.focus(26, 0, 21); const fly = doodling('smudgeagle', 1); s.scene.add(fly); s.tick = dt => { const t = GU.uT.value, port = view.asp < .85; L.forEach((o, i) => { const q = (t * .5 + i * .37) % 4; o.userData.st.cheer = lerp(o.userData.st.cheer, q < .5 ? .7 : 0, .15); animate(o, t, dt); fx.twinkle(o.position, o.userData.h, dt, .45); }); h.userData.st.wave = Math.sin(t * .4) > .5 ? 1 : 0; animateP(h, t, dt); const a = t * .35; fly.position.set(26 + Math.cos(a) * 11, 5.2 + Math.sin(t) * .5, 15 + Math.sin(a) * 6); fly.rotation.set(0, -a, .25); fly.userData.st.fly = 1; animate(fly, t, dt); L.forEach((o, i) => { const c = i % 3 - 1; if (!port) o.position.x = 26 + (i - 2.5) * 1.72 + (i === 2 ? -.1 : i === 3 ? .1 : 0), o.position.z = 23.2 - Math.abs(i - 2.5) * -.35; else o.position.x = 26 + c * 1.75, o.position.z = i > 2 ? 24.8 : 22; }); h.position.x = port ? 26.9 : 26; const D = port ? 13 : 11.6; s.cam.fov = port ? 46 : 36; s.cam.position.set(26 + Math.sin(t * .13) * 1.6, 2.6 + (port ? 1.2 : 0), 22 + D); s.cam.lookAt(26, port ? 1.3 : 1.35, 21); GU.uP.value.w = 0; GU.uBl.value.z = 0; GU.uPush.value.set(0, 0, -99); fx.cq = s.cam.quaternion; fx.tick(dt, V3(26, 0, 22)); b.tick(s.cam.position); }; TS = s; } return TS; }
const LOGO = '<h1 class="logo" aria-label="Inkterra">' + [...'Inkterra'].map((c, i) => '<span style="--i:' + i + '">' + c + '</span>').join('') + '</h1>';
function showTitle() {
  mode = 'title'; showHud(false); hideDlg(); hideScreen(); $('menu').style.display = 'none'; menuOpen = false; document.body.className = 'm-title'; music('title'); curStage = titleStage(); fin.uniforms.uGray.value = 0; fin.uniforms.uVig.value = .28; const sv = loadGame();
  showScreen('<div class="tt">' + LOGO + '<p class="sub">' + tx(T('Dibuja. Despierta. Salva el libro.', 'Draw. Awaken. Save the book.')) + '</p></div><div class="tb"><div class="row" id="trow"></div><div class="row lg"><button class="btn sm' + (lang === 'es' ? ' on' : '') + '" id="lES">Español</button><button class="btn sm' + (lang === 'en' ? ' on' : '') + '" id="lEN">English</button></div><p class="tiny">' + tx(T('Demo · Capítulo 1 · mejor con sonido', 'Demo · Chapter 1 · best with sound')) + '</p></div>', 'title'); const row = $('trow'), mb = (t, c, f) => { const b = document.createElement('button'); b.className = 'btn lgb ' + c; b.textContent = tx(t); b.onclick = () => { ac(); sfx('ok'); f(); }; row.appendChild(b); }; if (sv) mb(T('Continuar', 'Continue'), 'gold', once(() => continueGame(sv))); mb(T('Nueva partida', 'New game'), sv ? '' : 'gold', askName); $('lES').onclick = () => { lang = 'es'; showTitle(); }; $('lEN').onclick = () => { lang = 'en'; showTitle(); };
}
function askName() { showScreen('<p class="big">' + tx(T('¿Cómo te llamas, dibujante?', 'What is your name, artist?')) + '</p><div class="row"><input id="pname" maxlength="12" placeholder="Ari" autocomplete="off" enterkeyhint="go"><button class="btn gold" id="pok">' + tx(T('Empezar', 'Start')) + '</button></div>', 'sheet'); const ok = once(async () => { const n = ($('pname').value || '').trim().slice(0, 12) || 'Ari'; document.activeElement && document.activeElement.blur(); sfx('ok'); await fadeTo(1, 400); hideScreen(); scrollTo(0, 0); newGameFlow(n); }); $('pok').onclick = ok; $('pname').onkeydown = e => { if (e.key === 'Enter') ok(); }; }
async function continueGame(sv) { await fadeTo(1, 400); G = sv.G; if (sv.lang) lang = sv.lang; assist = !!sv.assist; muted = !!sv.muted; mute(muted); hideScreen(); await gotoMap(G.map, G.px, G.py, true); await fadeTo(0, 400); }
async function endCard() { mode = 'title'; showHud(false); hideDlg(); document.body.className = 'm-end'; showScreen('<p class="big">' + tx(T('Fin de la demo', 'End of the demo')) + '</p><p class="sub2">' + tx(T('Capítulo 1 · Primavera (parte 1)', 'Chapter 1 · Spring (part 1)')) + '</p><p>' + tx(T('Liberaste al primer Doodling hipnotizado. Faltan el Verano, el Otoño y el Invierno... y 90 criaturas por dibujar.', 'You freed the first hypnotized Doodling. Summer, Autumn and Winter remain... and 90 creatures to draw.')) + '</p><div class="row"><button class="btn gold" id="e1">' + tx(T('Seguir explorando', 'Keep exploring')) + '</button><button class="btn" id="e2">' + tx(T('Título', 'Title')) + '</button></div>', 'sheet mid'); await fadeTo(0, 300); let used = 0; $('e1').onclick = async () => { if (used++) return; sfx('ok'); await fadeTo(1, 300); hideScreen(); bleachK = 1; bleachT = 0; backWorld(); await fadeTo(0, 400); }; $('e2').onclick = async () => { if (used++) return; await fadeTo(1, 300); hideScreen(); showTitle(); await fadeTo(0, 300); }; }
function retoText(c){const r=retoOf(c),n=cname(c);if(r.t==='wins')return tx(T('Gana {n} combates con {c} en el equipo activo.','Win {n} battles with {c} in the active team.'),{n:r.n,c:n});if(r.t==='adv')return tx(T('Golpea con ventaja de color {n} veces.','Hit with a colour advantage {n} times.'),{n:r.n});return tx(T('Usa su 2.º Trazo {n} veces.','Use its 2nd Stroke {n} times.'),{n:r.n});}
/* ===== RETOS / MASTERY ===== */
function retoProg(c){const r=retoOf(c);return r.t==='wins'?(c.rpw||0):r.t==='adv'?(c.rpa||0):(c.rpm||0);}
async function checkRetos(){for(const c of G.team){if(c.star===1&&retoProg(c)>=retoOf(c).n)await starUp(c);}}
async function starUp(c){const oh=maxhp(c),oi=maxink(c);c.star=2;c.hp+=maxhp(c)-oh;c.ink+=maxink(c)-oi;sfx('evo');const nm=cname(c);const sp=SP[c.sp];
await say([N2('★ ¡{n} alcanzó la Maestría ★2! Aprendió un nuevo Trazo.','★ {n} reached Mastery ★2! It learned a new Stroke.',{n:nm})]);
if(sp.evo&&!SP[sp.evo].locked){const to=sp.evo;await evolveScene(c.sp,to);
const hh=maxhp(c),ii=maxink(c);c.sp=to;c.hp+=maxhp(c)-hh;c.ink+=maxink(c)-ii;G.owned[to]=1;G.seen[to]=1;
await say([N2('¡{n} se redibujó y ahora es {s}!','{n} redrew itself and is now {s}!',{n:nm,s:SP[to].name})]);}
else if(sp.evo){await say([N('Su siguiente forma necesita un Pigmento raro, que suelta un Soberano. ¡Eso llegará en la versión completa!','Its next form needs a rare Pigment, dropped by a Sovereign. That arrives in the full game!')]);}}

/* ===== LIENZO (heal, revive, save) ===== */
function restoreAll(){const had=[];for(const c of G.team){if(c.boceto&&!c.newB){c.boceto=false;}c.newB=false;if(c.hp<=0){c.boceto=false;if(Math.random()<.78){}else{c.boceto=true;c.newB=true;had.push(c);}}c.hp=maxhp(c);c.ink=maxink(c);c.asleep=0;}return had;}
async function lienzoUse(){await say([N('(Un lienzo vivo. Dentro hay un prado que parece respirar.)','(A living canvas. Inside is a meadow that seems to breathe.)')]);
const o=await choose(N('¿Redibujar a tu equipo y guardar la partida?','Redraw your team and save the game?'),[T('Sí','Yes'),T('No','No')]);if(o!==0)return;
sfx('heal');const had=restoreAll();G.lienzo={map:curId,x:Math.floor(P.x/32),y:Math.floor(P.y/32)};saveGame(true);
await say([N('El lienzo brilla. Tu equipo recupera PS y tinta.','The canvas glows. Your team recovers HP and ink.')]);
if(had.length)await say([N2('El pincel tembló: {n} volvió como Boceto, más débil. Se retoca en el siguiente Lienzo (en la versión completa, en un picnic).','The brush trembled: {n} came back as a Sketch, weaker. It gets touched up at the next Canvas (in the full game, at a picnic).',{n:had.map(cname).join(', ')})]);
toast(T('Partida guardada','Game saved'));}
/* ===== HISTORIA (textos originales) ===== */
/* ===== STORY ===== */
const P_='{p}';

async function newGameFlow(name){
G=newState(name);busy++;
try{
music('gray');setFade(1);await openCine('gray');
await say([N('Hay un lugar donde casi no queda color. Le dicen el Mundo de Afuera.','There is a place where almost no colour is left. They call it the Outside World.'),
N('Ahí vive {p}. Hace tres años que no toca un lápiz.','{p} lives there. They have not touched a pencil in three years.'),
SAY(P_,'p','(Una vez dibujé un dragón. Todos se rieron. Era un dragón muy... sincero.)','(I once drew a dragon. Everyone laughed. It was a very... honest dragon.)')]);
await scene('kitchen',[N('En casa, Mamá se ve cada día más gris.','At home, Mom looks greyer every day.'),
SAY('Mamá','ana','Estoy bien, cielo. Solo cansada. Y un poquito... transparente.','I am fine, sweetheart. Just tired. And a little... see-through.'),
SAY(P_,'p','Mamá, tu mano se ve gris.','Mom, your hand looks grey.'),
SAY('Mamá','ana','Es la luz de la cocina. Siempre fue mala. Come tu sopa.','It is the kitchen light. It was always bad. Eat your soup.'),
N('Mentía. Y las dos lo sabían.','She was lying. And they both knew it.')],1);
music('sad');
await scene('dark',[N('Esa noche, en la cocina, algo cayó al suelo.','That night, in the kitchen, something fell to the floor.'),N('Era la taza de Mamá. Ella no la soltó. Simplemente... dejó de poder agarrarla.','It was Mom\'s cup. She did not drop it. She simply... could no longer hold it.'),SAY('???','imp','Ya casi, Ana. Ya casi estás en blanco.','Almost, Ana. Almost blank.'),SAY(P_,'p','¿Quién dijo eso?','Who said that?')]);
await scene('window',[N('Entonces, algo golpeó la ventana. Fue torpe. Fue ruidoso.','Then, something hit the window. It was clumsy. It was loud.'),
N('Era una paloma manchada de tinta, con una carta en el pico. Y un chichón en la cabeza.','It was an ink-stained pigeon with a letter in its beak. And a bump on its head.'),
SAY(P_,'p','¿Eres... una paloma mensajera? ¿Una muy mala?','Are you... a messenger pigeon? A really bad one?')]);
await scene('letter',[N('"Querido nieto o nieta. Soy Teodoro, tu abuelo. No nos conocimos. Fue mi culpa."','"Dear grandchild. I am Teodoro, your grandfather. We never met. That was my fault."'),
N('"Mi mejor amigo, Impoluto, quiere borrar todos los colores del mundo. Empezó por el mío."','"My best friend, Impoluto, wants to erase every colour in the world. He started with mine."'),
N('"En el armario de tu cuarto hay una puerta. Úsala. Tu mamá no se está apagando por casualidad."','"There is a door in your bedroom closet. Use it. Your mother is not fading by accident."'),
N('"P.D.: la pluma está torcida. No la enderecé. Así dibuja mejor."','"P.S.: the pen is crooked. I never straightened it. It draws better that way."')]);
music('path');
await scene('closet',[N('Al fondo del armario había una puerta hecha de papel. Brillaba, con timidez.','At the back of the closet was a door made of paper. It glowed, shyly.'),
SAY(P_,'p','Si me da miedo, es buena señal... ¿verdad?','If I am scared, that is a good sign... right?'),
N('{p} sostuvo la Pluma Torcida y cruzó.','{p} gripped the Crooked Pen and stepped through.')]);
G.items.frasco=0;G.items.tonico=0;
await gotoMap('camino',2,7);
}finally{busy--;hideDlg();}}

/* ---------- Camino ---------- */
async function camIntro(){
await say([N('Un camino de papel crema, con flores que parecen recién pintadas.','A cream paper road, with flowers that look freshly painted.'),
SAY('Doña Garabata','gar','¡AAAH! ¡Un humano! Digo... ¡Hola! Soy Doña Garabata. Te estaba esperando. Más o menos. Hace tres días.','AAAH! A human! I mean... Hello! I am Doña Garabata. I was waiting for you. Sort of. For three days.'),
SAY('Doña Garabata','gar','Estás en Inkterra, el Libro Madre. Aquí todo lo dibujado cobra vida. Los Doodlings, por ejemplo.','You are in Inkterra, the Mother Book. Everything drawn here comes alive. Doodlings, for example.'),
SAY('Doña Garabata','gar','Camina hasta el claro. Con el joystick te mueves, y con "Actuar" hablas o tocas cosas.','Walk to the clearing. The joystick moves you, and "Act" talks to or touches things.')]);}
async function claroIntro(){
await say([N('En el claro dormían seis criaturitas a medio dibujar, en círculo.','In the clearing, six half-drawn little creatures slept in a circle.'),
SAY('Doña Garabata','gar','Son Bocetos: Doodlings sin terminar. Uno por cada color. Elige al que te llame y acércate a él.','These are Sketches: unfinished Doodlings. One for each colour. Pick the one that calls to you and walk up to it.'),
SAY('Doña Garabata','gar','Ojo: cada color le gana a los dos siguientes del círculo. Pero ninguno es "malo". Todos son muy monos.','Careful: each colour beats the next two on the wheel. But none is "bad". They are all very cute.')]);}
async function pickBoceto(e){
const sp=SP[e.sp];
const o=await choose(N2('(Un Boceto {c} duerme plácidamente: {s}.) ¿Dibujarlo?','(A {c} Sketch sleeps peacefully: {s}.) Draw it?',{c:tx(T(CN[sp.col].es.toLowerCase(),CN[sp.col].en.toLowerCase())),s:sp.name}),[T('Sí, este','Yes, this one'),T('Mirar a otro','Look at another')]);
if(o!==0)return;
await say([SAY('Doña Garabata','gar','Fácil: sigue la línea punteada con el dedo. No tiene que ser perfecto. Las criaturas no juzgan. Mucho.','Easy: follow the dotted line with your finger. It does not have to be perfect. Creatures do not judge. Much.')]);
const r=await trace(e.sp,{guided:true});
const c=mk(e.sp,{q:r.q});G.team=[c];G.owned[e.sp]=1;G.seen[e.sp]=1;G.flags.gotStarter=1;ents=ents.filter(x=>x.k!=='boceto');
await nameCreature(c);
await say([N2('¡{n} despertó! Se estiró, bostezó y estornudó una gota de tinta.','{n} woke up! It stretched, yawned and sneezed a drop of ink.',{n:cname(c)}),
SAY('Doña Garabata','gar','¡Preciosa criatura! Y justo a tiempo: ¡hay Doodlings salvajes acercándose! No te preocupes, te presto a Smudgeagle.','Beautiful creature! And just in time: wild Doodlings are approaching! Do not worry, I will lend you Smudgeagle.')]);
const guest=mk('smudgeagle',{});
const res=await runBattle({enemies:[mk('ladyblot',{sc:.55}),mk('leafrog',{sc:.55})],guest,tutorial:true});
backWorld();
if(res.result==='lose'){G.team.forEach(t=>{t.hp=maxhp(t);t.ink=maxink(t);t.boceto=false;});await say([SAY('Doña Garabata','gar','¡Eso fue un ensayo! Cuenta como victoria. Yo lo decido, soy la mentora.','That was a rehearsal! It counts as a win. I decide, I am the mentor.')]);}
else{G.team.forEach(t=>{t.hp=Math.max(t.hp,Math.round(maxhp(t)*.6));});}
G.team.forEach(t=>{t.hp=Math.max(t.hp,Math.round(maxhp(t)*.6));t.ink=maxink(t);t.asleep=0;});
G.items.frasco+=2;G.items.tonico+=1;G.flags.tutDone=1;
await say([SAY('Doña Garabata','gar','¡Lo hiciste! Toma esto: 2 Frascos de tinta y 1 Tónico. Los Frascos despiertan a quien se quedó sin tinta.','You did it! Take this: 2 Ink Flasks and 1 Tonic. Flasks wake up anyone who ran out of ink.'),
SAY('Doña Garabata','gar','Sigue el camino al este: ahí está Pliego, la ciudad de los dibujantes. Yo voy adelante... si no me pierdo.','Follow the road east: Pliego is there, the city of artists. I will go ahead... if I do not get lost.')]);
toast(T('+2 Frascos, +1 Tónico','+2 Flasks, +1 Tonic'));}
async function camExit(){
if(!G.flags.tutDone){P.x=41*32;await say([N('(Antes de irte, elige a un Boceto del claro.)','(Before you leave, pick a Sketch from the clearing.)')]);return;}
await say([N('El camino se abrió en una ciudad hecha de páginas.','The road opened onto a city made of pages.')]);
await gotoMap('pliego',3,12);}

/* ---------- Pliego ---------- */
async function pliegoIntro(){
await say([N('Pliego: casas de cartón, tejados de acuarela, y un gato dormido sobre un tejado que a su vez es un gato.','Pliego: cardboard houses, watercolour roofs, and a cat asleep on a roof that is also a cat.'),
SAY('Doña Garabata','gar','¡Llegaste! Yo llegué primero. Por 12 minutos. Dos semanas, para mí.','You made it! I got here first. By 12 minutes. Two weeks, to me.'),
SAY('Doña Garabata','gar','Entra al Taller de la Pluma Torcida, la casa de arriba a la izquierda. Era de tu abuelo Teodoro. Es tuyo.','Go into the Crooked Pen Workshop, the house up on the left. It was your grandfather Teodoro\'s. It is yours.')]);}
async function westBlock(){P.x=2.7*32;await say([N('(No hace falta volver. Pliego te espera.)','(No need to go back. Pliego is waiting for you.)')]);}
async function eastExit(){
if(!G.flags.tallerDone){P.x=36.5*32;await say([SAY('Doña Garabata','gar','¡Alto! Primero el Taller. Es importante. Y tiene una sorpresa.','Stop! Workshop first. It matters. And it has a surprise.')]);return;}
if(!G.flags.gotSecond){P.x=36.5*32;await say([SAY('Doña Garabata','gar','Con un solo Doodling no pasas. Habla con Tizón, el chico de la chaqueta naranja. Se muere por presumir.','One Doodling will not cut it. Talk to Tizón, the boy in the orange jacket. He is dying to show off.')]);return;}
await say([N('Más allá de Pliego, el papel se vuelve verde. Es la Primavera, el primer Capítulo del Libro.','Beyond Pliego, the paper turns green. This is Spring, the first Chapter of the Book.')]);
await gotoMap('primavera',2,11);}
async function tallerScene(){
await scene('workshop',[N('El Taller olía a pintura vieja y a algo como "no lo toques, está vivo".','The Workshop smelled of old paint and something like "do not touch, it is alive".'),
SAY('Doña Garabata','gar','Tu abuelo y Maestro Impoluto fueron los mejores dibujantes de Inkterra. Amigos de verdad.','Your grandfather and Master Impoluto were the best artists in Inkterra. True friends.'),
SAY('Doña Garabata','gar','Un día una mancha arruinó la obra maestra de Impoluto. Desde entonces odia todo lo que no sea perfecto. Y como nada lo es...','One day a blot ruined Impoluto\'s masterpiece. Ever since, he hates anything imperfect. And since nothing is...'),
SAY('Doña Garabata','gar','Usa Tinta Blanca. Borra capítulos del Libro y hipnotiza a los Doodlings. Ya perdimos tres. Este es el cuarto: la Primavera.','He uses White Ink. It erases chapters of the Book and hypnotizes Doodlings. We already lost three. This is the fourth: Spring.'),
SAY('Doña Garabata','gar','Los Lienzos vivos del mapa te curan y guardan tu partida. Y recuerda: si una criatura cae, vuelve como Boceto, más débil. Se arregla, pero asusta.','The living Canvases on the map heal you and save your game. And remember: if a creature falls, it returns as a Sketch, weaker. It heals, but it is scary.'),
SAY(P_,'p','¿Mi mamá...?','My mom...?'),
SAY('Doña Garabata','gar','Cada capítulo recuperado le devuelve un poco de color. Es todo lo que sé. Y que tu abuelo rompió mi taza favorita.','Every recovered chapter gives her back a bit of colour. That is all I know. That and your grandfather broke my favourite mug.')]);
G.flags.tallerDone=1;G.items.tonico+=1;
await fadeTo(1,300);backWorld();await fadeTo(0,300);
toast(T('+1 Tónico','+1 Tonic'));
await say([N('Al salir del Taller notaste algo: el aire sonaba más a primavera hacia el este.','Leaving the Workshop you noticed the air sounded more like spring toward the east.')]);}

async function talkGar(){
if(!G.flags.tallerDone)return say([SAY('Doña Garabata','gar','El Taller, arriba a la izquierda. Es la casa con el tejado más torcido. Tranquilo: son todos torcidos.','The Workshop, up on the left. The house with the crookedest roof. Do not worry, they are all crooked.')]);
if(!G.flags.gotSecond)return say([SAY('Doña Garabata','gar','Habla con Tizón, junto al camino abajo. Es creído, pero tiene un Doodling para ti.','Talk to Tizón near the road below. He is conceited, but he has a Doodling for you.')]);
return say([SAY('Doña Garabata','gar','La Primavera está al este. Las manchas de tinta en el pasto esconden Doodlings. Y los que ves caminando, puedes retarlos con "Actuar".','Spring is to the east. Ink blots in the grass hide Doodlings. The ones you see walking, you can challenge with "Act".'),
SAY('Doña Garabata','gar','Y dibuja a los que venzas. Un Doodling dibujado por ti es amigo para siempre. Un Doodling mal dibujado también. Solo que chueco.','And draw the ones you defeat. A Doodling drawn by you is a friend for life. A badly drawn Doodling too. Just crooked.')]);}
async function talkTizon(){
if(!G.flags.gotSecond){
const col=SP[G.team[0].sp].col,give=['ladyblot','marmalizard','sunflowrite','leafrog','blueberrat','scribbat'][(col+3)%6];
await say([SAY('Tizón','tiz','¿Tú eres la nieta de Teodoro? Soy Tizón. El mejor dibujante de mi generación. Pregúntale a mi espejo.','You are Teodoro\'s grandchild? I am Tizón. The best artist of my generation. Ask my mirror.'),
SAY('Tizón','tiz','Apostamos con Garabata que no durabas ni un día aquí. Perdí. Toma, es un Doodling que dibujé yo. Nunca digo que lo hice con cariño.','We bet Garabata you would not last a day here. I lost. Here, a Doodling I drew myself. I never say I made it with love.')]);
const c=mk(give,{});G.owned[give]=1;G.seen[give]=1;addCreature(c);await nameCreature(c);sfx('win');
G.items.frasco+=3;G.items.tonico+=1;G.flags.gotSecond=1;toast(T('+3 Frascos, +1 Tónico','+3 Flasks, +1 Tonic'));
await say([N2('Recibiste a {n}. Ahora son dos para combatir.','You received {n}. Now you have two to fight.',{n:cname(c)}),SAY('Tizón','tiz','Ah, y el Capítulo 1 de la Primavera ya casi es mío. Casi. Si quieres ir tú primero, ni modo.','Oh, and Spring Chapter 1 is almost mine. Almost. If you want to go first, fine.')]);return;}
return say([SAY('Tizón','tiz','No estoy nervioso. Esto es mi cara normal. Suerte allá afuera. Digo, adentro. Ya me confundí.','I am not nervous. This is my normal face. Good luck out there. I mean in there. I am confused now.')]);}
let borr=0,pil=0;
async function talkBorron(){const l=[[SAY('Don Borrón','don','Hace cuarenta años que dibujo la misma nube. Ya casi me sale.','Forty years I have been drawing the same cloud. I am almost there.')],[SAY('Don Borrón','don','Me llamo Borrón porque una vez me senté en mi propio boceto. Largo, largo cuento.','They call me Blot because I once sat on my own sketch. Long, long story.')],[SAY('Don Borrón','don','Dicen que Impoluto fue buena persona. Yo digo que también las plumas se tuercen.','They say Impoluto used to be a good man. I say even pens get bent.')]];return say(l[borr++%l.length]);}
async function talkPili(){const l=[[SAY('Pili','kid','¡Mi Doodling dibuja mejor que yo! ¡Y no cobra!','My Doodling draws better than me! And it does not even charge!')],[SAY('Pili','kid','Los colores se ganan en círculo, como un juego de piedra papel tijera, pero con más sentimientos.','Colours beat each other in a circle, like rock-paper-scissors, but with more feelings.')],[SAY('Pili','kid','Si un Doodling se duerme sin tinta, ¡dale un Frasco! Es el café de las criaturas.','If a Doodling falls asleep with no ink, give it a Flask! It is creature coffee.')]];return say(l[pil++%l.length]);}

/* ---------- Primavera ---------- */
async function springIntro(){
await say([N('La Primavera: flores a la izquierda, blanco a la derecha. Como si alguien hubiera borrado el mundo con una goma muy lenta.','Spring: flowers on the left, white on the right. As if someone were erasing the world with a very slow eraser.'),
N('Los puntos de tinta en el pasto esconden Doodlings. Los que caminan a la vista se pueden retar con "Actuar".','Ink blots in the grass hide Doodlings. The ones walking in the open can be challenged with "Act".')]);}
async function bossIntro(){
await say([N('Al fondo, junto al cartel de Impoluto, algo blanco y enorme respiraba despacio.','At the far end, next to Impoluto\'s sign, something white and huge breathed slowly.'),
SAY(P_,'p','...Eso era un Marmalizard. Antes.','...That used to be a Marmalizard.')]);}
async function bossTalk(e){
await say([N('Sus ojos estaban vacíos, blancos y lisos como papel nuevo.','Its eyes were empty, white and smooth like fresh paper.'),SAY(P_,'p','Te liberaré. Aguanta un poquito.','I will free you. Hold on a little.')]);
const o=await choose(N('¿Estás listo para el combate? (Combate Capítulo 1)','Ready for the fight? (Chapter 1 battle)'),[T('¡Sí!','Yes!'),T('Aún no','Not yet')]);if(o!==0)return;
const res=await runBattle({boss:true,enemies:[mk('marmawhite',{sc:.82})]});
backWorld();
if(res.result!=='win'){await restoreAtLienzo(true);return;}
G.flags.bossDone=1;bleachT=0;ents=ents.filter(x=>x.k!=='boss');
await afterWinCommon();
await scene('free',[N('El blanco se desprendió como una cáscara. Debajo, un Marmalizard naranja, despeinado y furioso... con Impoluto.','The white peeled away like a shell. Underneath, an orange Marmalizard, ruffled and furious... at Impoluto.'),
SAY('Marmalizard','kid','¡Grrr! ¡Fiu! (Traducción: "¡Qué susto, gracias, vamos a morderlo!")','Grrr! Fwee! (Translation: "What a scare, thank you, let us bite him!")'),
N('Las flores regresaron con un soplido. Nunca se vio una primavera tan pálida y tan feliz.','The flowers came back with a puff. Never was spring so pale and so happy.')]);
await scene('imp',[N('Muy lejos, una voz suave, como una hoja que se pasa:','Far away, a soft voice, like a page turning:'),
SAY('Maestro Impoluto','imp','Así que Teodoro dejó un heredero. Un borroncito con una pluma chueca. Qué... sucio.','So Teodoro left an heir. A little smudge with a crooked pen. How... messy.'),
SAY('Maestro Impoluto','imp','Disfruta tu Primavera, niño. La borraré esta tarde. Después seguiré con el Verano, el Otoño y el Invierno. Y por último, con tu madre.','Enjoy your Spring, child. I will erase it this afternoon. Then Summer, Autumn and Winter. And last, your mother.'),
SAY('Maestro Impoluto','imp','Sé que me oyes. Oigo todo lo que se dibuja. Qué ruido hacen.','I know you can hear me. I hear everything that is drawn. What a noise it makes.')]);
saveGame(true);await endCard();}
async function afterWinCommon(){G.flags.bossWon=1;}
/* ---------- wild battles ---------- */
async function wildBattle(first){
const tab=WILD[curId]?curId:'primavera';const e1=first||wpick(tab),e2=wpick(tab);
const res=await runBattle({enemies:[mk(e1,{sc:escale(.8)}),mk(e2,{sc:escale(.8)})]});
await afterBattle(res);return res.result;}
async function afterBattle(res){
backWorld();
if(res.result!=='win'){await restoreAtLienzo(false);return;}
await checkRetos();
const tg=res.enemies.find(e=>!G.owned[e.sp])||res.enemies[0];const sp=SP[tg.sp];
const o=await choose(N2('¿Dibujar a {s}? Traza su silueta para hacerlo tu amigo.','Draw {s}? Trace its outline to befriend it.',{s:sp.name}),[T('Sí','Yes'),T('No, gracias','No, thanks')]);
if(o===0){const r=await trace(tg.sp,{});const c=mk(tg.sp,{q:r.q});await nameCreature(c);const inTeam=addCreature(c);toast(inTeam?T('¡Nuevo en tu equipo!','New on your team!'):T('Enviado a la caja','Sent to the box'));}
}
async function challengeWild(e){
const res=await runBattle({enemies:[mk(e.sp,{sc:escale(.8)}),mk(wpick('primavera'),{sc:escale(.8)})]});
if(res.result==='win')ents=ents.filter(x=>x!==e);
await afterBattle(res);
if(res.result==='win'&&ents.filter(x=>x.k==='wild').length<7)ents.push(newWild());}
async function restoreAtLienzo(boss){
await fadeTo(1,500);const had=restoreAll();let m,x,y;
if(G.lienzo){m=G.lienzo.map;x=G.lienzo.x;y=G.lienzo.y+1;}else if(G.flags.tutDone){m='pliego';x=22;y=11;}else{m='camino';x=2;y=7;}
await gotoMap(m,x,y,true);setFade(1);await fadeTo(0,500);
await say([N('Despiertas frente a un Lienzo vivo. Tu equipo está de vuelta, con tinta fresca.','You wake up in front of a living Canvas. Your team is back, with fresh ink.')]);
if(had.length)await say([N2('{n} volvió como Boceto: más débil, pero con carácter.','{n} came back as a Sketch: weaker, but with character.',{n:had.map(cname).join(', ')})]);}
Object.assign(MAPS.camino,{
make(){const E=[];const sps=['foxquill','brushog','chalkoala','palettle','penguill','inkoon'];
if(!G.flags.gotStarter)sps.forEach((s,i)=>{const a=(-72+i*29)*Math.PI/180;E.push({k:'boceto',sp:s,x:(38.5+Math.cos(a)*3.4)*32,y:(7.4+Math.sin(a)*3.5)*32,talk:pickBoceto});});return E;},
triggers:[{id:'intro',x:2,y:5,w:4,h:6,once:true,fn:()=>camIntro()},{id:'claro',x:31,y:4,w:3,h:8,once:true,fn:()=>claroIntro()},{id:'exitC',x:43,y:4,w:2,h:9,fn:()=>camExit()}],
doors:{},signs:{}});
Object.assign(MAPS.pliego,{
make(){const E=[];
E.push({k:'npc',nm:'Doña Garabata',x:17.5*32,y:12.4*32,coat:'#8e5fb0',hat:'#eab948',v:'gar',talk:talkGar});
E.push({k:'npc',nm:'Tizón',x:26*32,y:14.3*32,coat:'#d9694a',hat:'#2a2733',v:'tiz',talk:talkTizon});
E.push({k:'npc',nm:'Don Borrón',x:13.5*32,y:9.2*32,coat:'#5f7fb0',hat:'#ddd',v:'don',talk:talkBorron});
E.push({k:'npc',nm:'Pili',x:30*32,y:12.4*32,coat:'#e48ab0',hat:'#f0c53f',v:'kid',talk:talkPili});
return E;},
triggers:[{id:'pIntro',x:1,y:11,w:3,h:4,once:true,fn:()=>pliegoIntro()},{id:'exitW',x:0,y:11,w:1,h:4,fn:()=>westBlock()},{id:'exitE',x:38,y:11,w:2,h:4,fn:()=>eastExit()}],
doors:{'8,6':()=>tallerScene(),'27,6':()=>say([N('(Cerrado. Un cartel dice: "Vuelvo en 5 minutos". Está fechado hace 3 años.)','(Closed. A sign says: "Back in 5 minutes". It is dated 3 years ago.)')]),'8,18':()=>say([N('(Nadie abre. Pero alguien dentro estornuda en azul.)','(Nobody answers. But someone inside sneezes in blue.)')]),'32,18':()=>say([N('(La puerta está pintada. No se abre. Alguien se esforzó mucho en pintarla.)','(The door is painted on. It does not open. Someone worked very hard on it.)')]),'33,11':()=>say([N('(Una tiendita vacía. El tendero se fue a buscar colores.)','(A tiny empty shop. The shopkeeper went looking for colours.)')])},
signs:{'21,14':[N('Cartel: "PLIEGO. Población: 31 dibujantes, 12 gatos y 1 sofá (antes gato)."','Sign: "PLIEGO. Population: 31 artists, 12 cats and 1 couch (formerly a cat)."')],'36,11':[N('Cartel: "Camino a la Primavera. Se ruega no pisar las flores. Ni las manchas. Ni al cartel."','Sign: "Road to Spring. Please do not step on the flowers. Or the blots. Or this sign."')]}});
Object.assign(MAPS.primavera,{
make(){const E=[];for(let i=0;i<9;i++)E.push(newWild());if(!G.flags.bossDone)E.push({k:'boss',sp:'marmawhite',x:58*32,y:11.6*32,talk:bossTalk});return E;},
triggers:[{id:'sIntro',x:1,y:9,w:3,h:5,once:true,fn:()=>springIntro()},{id:'bossIn',x:51,y:6,w:3,h:12,once:true,fn:()=>bossIntro()}],
doors:{},signs:{'3,13':[N('Cartel: "Si ves a un Doodling con cara rara, no lo mires fijamente. Ellos lo notan."','Sign: "If you see a Doodling with a strange face, do not stare. They notice."')],'48,9':[N('Cartel clavado con tinta blanca: "NO PASAR. Atentamente, M. Impoluto."','Sign nailed with white ink: "DO NOT ENTER. Sincerely, M. Impoluto."')]}});
function newWild(){let x,y,tries=0;do{x=Math.floor(rnd(5,48));y=Math.floor(rnd(2,22));tries++;}while(tries<80&&(SOLID.includes(MAPS.primavera.m[y][x])||MAPS.primavera.m[y][x]==='B'));return{k:'wild',sp:wpick('primavera'),x:(x+.5)*32,y:(y+.5)*32,vx:0,vy:0,wt:rnd(0,2),talk:challengeWild};}
/* ===== ARRANQUE ===== */
let last = performance.now();
function loop(now) { const raw = Math.min(.25, (now - last) / 1000), dt = Math.min(.05, raw); last = now; if (!document.hidden) { T0 += dt; GU.uT.value = T0; try { if (mode === 'world') for (let i = 0; i < SPEED && mode === 'world'; i++) updWorld(dt, T0); else if (mode === 'battle' && B) updBattle(dt, T0); if (curStage && curStage.actors) for (const k in curStage.actors) { const st = curStage.actors[k].userData.st; st.talk = lerp(st.talk || 0, talker === k ? 1 : 0, .2); } fin.uniforms.uInk.value = fadeA; render(curStage, raw); } catch (e) { if (!loop.e) console.error(e); loop.e = 1; } } requestAnimationFrame(loop); }
let q0 = null; try { q0 = localStorage.getItem('inkterra3d_q'); } catch (e) { } if (q0 && !QP.get('q')) { Q.level = q0; Q.auto = false; }
resize(); renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); saveGame(true); setTimeout(() => location.reload(), 400); });
if (QP.has('dev')) window.IK = { get mode() { return mode; }, get G() { return G; }, set G(v) { G = v; }, get P() { return P; }, get B() { return B; }, get ents() { return ents; }, get busy() { return busy; }, get stage() { return curStage; }, orb, joy, keys, trace, gotoMap, runBattle, mk, newState, openCine, scene, setFade, endCard, evolveScene, nameCreature, look, wildBattle, toggleMenu, interact, info: () => renderer.info, renderMenu, set tab(v) { menuTab = v; }, S, movesOf, SP, objective, near, blocked, entBlock, get cur() { return cur; }, get dlg() { return !!dlgResolve; }, get map() { return curId; }, get fade() { return fadeA; }, get err() { return loop.e; } };
const pre = $('boot'); requestAnimationFrame(() => setTimeout(() => { try { showTitle(); const s = loadGame(); if (s && s.lang) { lang = s.lang; showTitle(); } fadeA = 1; requestAnimationFrame(loop); setTimeout(() => { pre.classList.add('off'); setTimeout(() => pre.remove(), 700); fadeTo(0, 700); }, 200); } catch (e) { console.error(e); pre.querySelector('p').textContent = 'No se pudo iniciar WebGL en este navegador. / WebGL could not start.'; } }, 30));
