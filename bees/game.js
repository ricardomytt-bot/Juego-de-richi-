'use strict';
// ================= MOTOR DEL JUEGO =================
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
cv.width = VW * 2; cv.height = VH * 2; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
let scene = 'menu', P = null, PL = null, T = 0, lastT = 0;
const mouse = { x: 480, y: 270 };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const tcx = c => FX + c * CW + CW / 2, tcy = r => FY + r * CH + CH / 2;
const mask = document.createElement('canvas'); mask.width = VW; mask.height = VH; const mctx = mask.getContext('2d');
function initArt() {
  buildSprites(SAVE.skin);
  for (let w = 0; w < 4; w++) BG[w] = makeBG(w);
  if (!CLOUDS.length) for (let i = 0; i < 4; i++) CLOUDS.push(makeCloud(i + 3));
}
const cardMult = id => 1 + 0.12 * ((SAVE.own[id] || 1) - 1);
const costOf = id => Math.max(25, Math.round(CARDS[id].cost * WORLDS[P.w].costMult / 5) * 5);

// ---------------- INICIO DE NIVEL ----------------
function startLevel(cfg) {
  const w = cfg.w || 0, W = WORLDS[w];
  P = { cfg, w, l: cfg.l || 1, kind: cfg.kind, t: 0, nectar: W.start, en: [], pr: [], fx: [], drops: [], units: [], mow: [], cards: [],
    sel: -1, speed: SAVE.opt.speed || 1, paused: false, over: null, shovel: false, kills: 0, planted: 0, lost: 0, spawnIdx: 0,
    weather: 'sol', wT: rnd(35, 60), honey: 0, shield: 0, storm: 0, shake: 0, banner: null, skyT: 5, flyT: 6, eggT: Math.random() < .2 ? rnd(30, 70) : 1e9,
    powers: { miel: 10, rayo: 20, escudo: 20 }, hpMult: 1, wave: 0, nextWave: 20, tipI: 0, emote: null, rival: 100, bossDown: false, score: 0, q: [], hive: { hp: 600, max: 600, hit: 0 }, hold: false, dlg: null, tut: null, hint: null, queenCast: 0, queenSay: null, lowWarn: false, dying: [],
    grid: Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ pad: false, unit: null }))) };
  for (let r = 0; r < ROWS; r++) P.mow.push({ r, x: FX - 40, on: false, used: false });
  let deck = SAVE.deck.slice(0, 8);
  if (W.water.length && !deck.includes('nenufar')) { if (deck.length >= 8) deck[7] = 'nenufar'; else deck.push('nenufar'); }
  deck.forEach(id => P.cards.push({ id, cd: ['kamikaze', 'hongo', 'real', 'rayo'].includes(id) ? 8 : 0 }));
  if (cfg.kind === 'story') { P.L = genLevel(w, P.l); P.hpMult = P.L.hpMult; if (w === 3 && P.l === 5) P.nectar += 25; }
  else if (cfg.kind === 'duel') { P.nextWave = 12; P.hpMult = 1; P.rivalName = pick(['Zumbón', 'ReyaMiel', 'AvisPro', 'Pica99', 'Colmenita', 'DronX']); P.rivalTr = Math.max(0, SAVE.trophies + Math.round(rnd(-40, 40))); }
  else { P.hpMult = 1; P.nextWave = 14; }
  scene = 'play'; sfx('flag'); musicPlay(w);
  P.banner = { t: 2.5, text: P.kind === 'story' ? `${W.n} · Nivel ${P.l}` : P.kind === 'duel' ? `⚔ DUELO vs ${P.rivalName}` : '♾ MODO INFINITO' };
  SAVE.st.played++; startStory();
}
function spawnE(id, row, o) {
  o = o || {}; const d = ED[id], hp = d.hp * P.hpMult * (o.elite ? 6 : 1);
  const e = { id, row, x: o.x != null ? o.x : LX1 + 40, y: tcy(row), hp, max: hp, spd: d.spd, dps: d.dps * (o.elite ? 1.4 : 1), t: Math.random() * 6, flash: 0, slowT: 0, webT: 0, inv: 0, elite: !!o.elite,
    air: !!d.air, armor: d.armor, dodge: d.dodge, revive: d.revive, boss: !!d.boss, mini: !!d.mini, bt: 0 };
  if (e.boss) { e.dps *= 1; }
  P.en.push(e); return e;
}
function rowsOf(id) { return rowsFor(P.w, id); }

// ---------------- OLEADAS (infinito / duelo) ----------------
function addWave() {
  P.wave++; const w = P.wave, pool = poolFor(P.w, Math.min(10, 3 + Math.floor(w / 1.5))), n = 3 + Math.floor(w * 1.3);
  if (P.kind === 'endless') P.hpMult = 1 + w * 0.06; else P.hpMult = 1 + w * 0.05;
  for (let i = 0; i < n; i++) { const id = pick(pool), rows = rowsOf(id); if (rows.length) P.q.push({ t: P.t + i * .9, id, row: pick(rows) }); }
  if (P.kind === 'endless') {
    if (w % 10 === 0) { spawnE(WORLDS[P.w].boss, 1); P.banner = { t: 3, text: '👑 ¡JEFE!' }; sfx('boss'); }
    else if (w % 5 === 0) { spawnE(WORLDS[P.w].mini, 1); P.banner = { t: 3, text: '👹 ¡MINI JEFE!' }; sfx('boss'); }
  }
  if (w % 3 === 0) { P.banner = P.banner || { t: 2.5, text: '🚩 ¡OLEADA ENORME!' }; sfx('flag'); }
}

// ---------------- UTILIDADES ----------------
function addFx(o) { o.t = 0; o.max = o.max || .6; P.fx.push(o); }
function txtFx(x, y, s, col) { addFx({ ty: 'text', x, y, s, col: col || '#fff', max: .9 }); }
function dropNectar(x, y, val, kind) { P.drops.push({ x, y, ty: y, vy: -90, val, kind: kind || 'nectar', age: 0, life: kind === 'egg' ? 12 : kind === 'firefly' ? 15 : 9, ph: Math.random() * 6 }); }
function hurt(e, dmg, o) {
  o = o || {}; if (e.dead || e.inv > 0 || e.reviveT > 0) return;
  if (e.dodge && !o.aoe && Math.random() < .25) { txtFx(e.x, e.y - 30, 'miss', '#bde'); return; }
  if (e.armor && !o.aoe) dmg *= e.armor;
  e.hp -= dmg; e.flash = .09; e.hitT = .14;
  if (o.slow) e.slowT = Math.max(e.slowT, o.slow);
  if (e.hp <= 0) killE(e);
}
function killE(e) {
  if (e.revive && !e.revived) { e.revived = true; e.hp = e.max * .5; e.reviveT = 1.6; txtFx(e.x, e.y - 30, '¡Revive!', '#9f9'); return; }
  e.dead = true; P.kills++; SAVE.st.kills++; mis('kill', 1); { const q = S(e.x, e.y); P.dying.push({ c: e.boss ? SP.boss[e.id] : SP.en[e.id], x: q[0], y: q[1], t: 0, boss: e.boss, air: e.air, sc: e.boss ? 4.4 : e.elite ? 5.4 : 4 }); }
  for (let i = 0; i < 7; i++) addFx({ ty: 'puff', x: e.x + rnd(-14, 14), y: e.y + rnd(-14, 14), vx: rnd(-40, 40), vy: rnd(-60, 0), col: e.boss ? '#ffd23a' : '#eee', max: .5 });
  sfx(e.boss ? 'boom' : 'die');
  if (e.boss) { P.shake = .6; if (e.id === WORLDS[P.w].boss || e.id === WORLDS[P.w].mini) P.bossDown = true; for (let i = 0; i < 5; i++) { const q = S(e.x, e.y); dropNectar(q[0] + rnd(-40, 40), q[1] + rnd(-20, 20), 50); } }
  if (P.kind === 'duel') { P.rival = Math.max(0, P.rival - (1.6 + ED[e.id].pts * .8 + (e.boss ? 15 : 0))); }
  if (Math.random() < .06 && !e.boss) { const q = S(e.x, e.y); dropNectar(q[0], q[1], 10); }
}
function boom(x, y, rad, dmg) {
  addFx({ ty: 'boom', x, y, rad, max: .45 }); sfx('boom'); P.shake = Math.max(P.shake, .25);
  P.en.forEach(e => { if (e.dead) return; const dx = e.x - x, dy = e.y - y; if (Math.hypot(dx, dy) < rad) hurt(e, dmg, { aoe: true }); });
}
function canPlace(id, r, c) {
  const t = P.grid[r][c], water = WORLDS[P.w].water.includes(r);
  if (id === 'nenufar') return water && !t.pad;
  if (t.unit) return false; if (water && !t.pad) return false; return true;
}
function placeUnit(id, r, c) {
  const d = CARDS[id], m = cardMult(id), hp = d.hp * m;
  const u = { id, r, c, x: tcx(c), y: tcy(r), hp, max: hp, t: 0, cdT: rnd(0, .5), m, buff: 1, frozen: 0, poison: 0, arm: 0, life: 0, blocks: !NOBLOCK[id], born: T };
  if (id === 'nenufar') { P.grid[r][c].pad = true; addFx({ ty: 'puff', x: u.x, y: u.y, vx: 0, vy: -20, col: '#7fe0a0', max: .4 }); return; }
  if (id === 'obrera') u.t = rnd(2, 5);
  P.grid[r][c].unit = u; P.units.push(u);
  if (id === 'real') { for (let i = 0; i < 4; i++) { const q = S(u.x, u.y); dropNectar(q[0] + rnd(-30, 30), q[1] + rnd(-20, 20), 25); } txtFx(u.x, u.y, '¡Larga vida a la Reina!', '#ffd23a'); }
}
function removeUnit(u) { P.grid[u.r][u.c].unit = null; u.dead = true; P.units = P.units.filter(x => x !== u); }

// ---------------- ACTUALIZACIÓN ----------------
function update(dt) {
  if (scene === 'polen') return updPolen(dt);
  if (scene !== 'play' || !P || P.paused || P.over) return;
  storyUpdate(dt); if (P.dlg) return;
  dt *= P.speed; if (!P.hold) P.t += dt;
  if (P.banner) { P.banner.t -= dt; if (P.banner.t <= 0) P.banner = null; }
  if (P.shake > 0) P.shake -= dt;
  for (const k in P.powers) if (P.powers[k] > 0) P.powers[k] -= dt;
  P.honey -= dt; P.shield -= dt; P.storm -= dt;
  P.cards.forEach(c => { if (c.cd > 0) c.cd -= dt; });
  // spawns
  if (P.kind === 'story' && !P.hold) {
    const L = P.L;
    while (P.spawnIdx < L.spawns.length && L.spawns[P.spawnIdx].t <= P.t) {
      const s = L.spawns[P.spawnIdx++]; const e = spawnE(s.id, s.row, { elite: s.elite });
      if (s.boss) { P.banner = { t: 3.5, text: (ED[s.id].mini ? '👹 MINI JEFE: ' : '👑 JEFE: ') + ED[s.id].n.toUpperCase() }; sfx('boss'); e.row = s.row; bossIntro(s.id); }
      else if (s.elite) { P.banner = { t: 2.5, text: '⭐ ¡MINI JEFE SORPRESA!' }; sfx('boss'); }
    }
    L.flags.forEach((ft, i) => { if (!L['f' + i] && P.t >= ft - 1) { L['f' + i] = 1; P.banner = { t: 2.5, text: '🚩 ¡OLEADA ENORME!' }; sfx('flag'); } });
  } else if (P.kind !== 'story' && P.t >= P.nextWave) { addWave(); P.nextWave = P.t + Math.max(11, 22 - P.wave * .7); }
  P.q.forEach(s => { if (!s.done && s.t <= P.t) { s.done = 1; spawnE(s.id, s.row); } }); P.q = P.q.filter(s => !s.done);
  // néctar del cielo / luciérnagas / huevos
  const W = WORLDS[P.w];
  P.skyT -= dt; if (P.skyT <= 0 && W.sky > 0) { P.skyT = W.sky * rnd(.8, 1.2); const x = rnd(70, 470), y = rnd(150, 660); P.drops.push({ x, y: 70, ty: y, vy: 60, val: W.skyVal + (SAVE.larva ? 5 : 0), kind: 'nectar', age: 0, life: 10, ph: 0 }); }
  P.flyT -= dt; if (W.dark && P.flyT <= 0) { P.flyT = rnd(9, 14); P.drops.push({ x: rnd(70, 470), y: rnd(150, 660), ty: 0, vy: 0, val: W.skyVal + (SAVE.larva ? 5 : 0), kind: 'firefly', age: 0, life: 14, ph: rnd(0, 6) }); }
  P.eggT -= dt; if (P.eggT <= 0) { P.eggT = 1e9; P.drops.push({ x: rnd(70, 470), y: rnd(150, 660), ty: 0, vy: 0, val: 50, kind: 'egg', age: 0, life: 12, ph: 0 }); }
  // clima
  P.wT -= dt; if (P.wT <= 0) { P.wT = rnd(40, 70); const nw = pick(W.weather); if (nw !== P.weather) { P.weather = nw; P.banner = P.banner || { t: 2, text: { sol: '☀️ Sol radiante', lluvia: '🌧️ Llueve: ¡más néctar!', viento: '💨 Viento: voladores veloces', arena: '🏜️ Tormenta de arena' }[nw] }; if (nw === 'arena') P.storm = 8; } }
  if (P.w === 2 && P.weather === 'arena') P.storm = Math.max(P.storm, .1);
  updUnits(dt); updEnemies(dt); updProj(dt); updMowers(dt); updDrops(dt);
  P.fx.forEach(f => f.t += dt); P.fx = P.fx.filter(f => f.t < f.max);
  P.en = P.en.filter(e => !e.dead);
  // victoria / derrota
  if (P.kind === 'story' && P.spawnIdx >= P.L.spawns.length && P.en.length === 0) finish('win');
  if (P.kind === 'duel' && P.rival <= 0) finish('win');
}
function updUnits(dt) {
  const U = P.units; U.forEach(u => { u.buff = 1; u.combo = false; });
  U.forEach(u => {
    if (u.id === 'florista') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const t = P.grid[u.r + dr] && P.grid[u.r + dr][u.c + dc]; if (t && t.unit) t.unit.buff += .25; }
    if (u.id === 'guerrera') { let n = 0;[[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(d => { const t = P.grid[u.r + d[0]] && P.grid[u.r + d[0]][u.c + d[1]]; if (t && t.unit && t.unit.id === 'guerrera') n++; }); if (n >= 2) { u.buff += .3; u.combo = true; } }
  });
  U.slice().forEach(u => {
    if (u.dead) return;
    if (u.atk > 0) u.atk -= dt;
    if (u.poison > 0) { u.poison -= dt; u.hp -= 7 * dt; }
    if (u.hp <= 0) { removeUnit(u); addFx({ ty: 'puff', x: u.x, y: u.y, vx: 0, vy: -30, col: '#ffd23a', max: .5 }); return; }
    if (u.frozen > 0) { u.frozen -= dt; return; }
    const row = P.en.filter(e => !e.dead && e.row === u.r && e.x > u.x - 14 && e.x < LX1 + 20), all = P.en.filter(e => !e.dead && e.x > u.x - 14 && e.x < LX1 + 20), near = all.filter(e => Math.abs(e.row - u.r) <= 1), dmg = (CARDS[u.id].dmg || 0) * u.m * u.buff;
    u.cdT -= dt;
    switch (u.id) {
      case 'obrera': { u.t += dt; const iv = 9 * W_().prodMult / (P.weather === 'lluvia' ? 1.3 : 1); if (u.t >= iv) { u.t = 0; { const q = S(u.x, u.y); dropNectar(q[0] + rnd(-10, 10), q[1] - 34, 25); } } break; }
      case 'guerrera': { const t = near.filter(e => !e.air && e.x - u.x < 100).sort((a, b) => a.x - b.x)[0]; if (t && u.cdT <= 0) { u.cdT = .8; u.atk = .22; hurt(t, dmg); sfx('hit'); addFx({ ty: 'slash', x: t.x - 10, y: t.y, max: .2 }); } break; }
      case 'arquera': if (all.length && u.cdT <= 0) { u.cdT = 1.4; shoot(u, all, 460, dmg, '#ffe14a', 'arrow'); } break;
      case 'cactus': { const c2 = near.filter(e => e.x - u.x < 345); if (c2.length && u.cdT <= 0) { u.cdT = 1.2; shoot(u, c2, 420, dmg, '#fff', 'thorn'); } break; }
      case 'hechicera': if (all.length && u.cdT <= 0) { u.cdT = 1.6; shoot(u, all, 300, dmg, '#c79bff', 'magic', 3); } break;
      case 'sanadora': u.t += dt; if (u.t >= 3) { u.t = 0; let any = false; U.forEach(o => { if (o !== u && Math.abs(o.r - u.r) <= 1 && Math.abs(o.c - u.c) <= 1 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + 25 * u.m); any = true; addFx({ ty: 'heal', x: o.x, y: o.y - 20, max: .7 }); } }); if (any) sfx('heal'); } break;
      case 'rayo': u.t += dt; if (u.t >= 3 && P.en.length) { u.t = 0; const tg = P.en.filter(e => !e.dead && e.x < LX1 + 30).sort(() => Math.random() - .5).slice(0, 3); tg.forEach(e => { hurt(e, dmg, { aoe: true }); addFx({ ty: 'bolt', x: e.x, y: e.y, fx: u.x, fy: u.y, max: .3 }); }); if (tg.length) sfx('zap'); } break;
      case 'real': u.t += dt; if (u.t >= 4 && P.en.length) { u.t = 0; [-1, 0, 1].forEach(dr => { const r = u.r + dr; if (r >= 0 && r < ROWS) P.pr.push({ x: u.x + 30, y: tcy(r), vx: 380, vy: 0, dmg, col: '#ffd23a', ty: 'arrow', pierce: true, hit: [] }); }); sfx('shoot'); } break;
      case 'kamikaze': if (near.some(e => Math.abs(e.x - u.x) < 70)) { boom(u.x, u.y, 150, 380); removeUnit(u); } break;
      case 'hongo': u.arm += dt; if (u.arm > 7 && row.some(e => !e.air && Math.abs(e.x - u.x) < 50)) { boom(u.x, u.y, 120, 460); removeUnit(u); } break;
      case 'telarana': u.life += dt; row.forEach(e => { if (!e.air && Math.abs(e.x - u.x) < 46) e.webT = .3; }); if (u.life > 22) removeUnit(u); break;
    }
  });
}
function W_() { return WORLDS[P.w]; }
function findTarget(e) {
  if (e.x < FX - 4) return null;
  const cc = Math.floor((e.x - FX) / CW);
  for (let c = Math.min(COLS - 1, cc + 0); c >= Math.max(0, cc - 1); c--) {
    const u = P.grid[e.row] && P.grid[e.row][c].unit;
    if (u && u.blocks && !u.dead && e.x - u.x < 36 && e.x - u.x > -26) return u;
  }
  return null;
}
function updEnemies(dt) {
  P.en.forEach(e => {
    if (e.dead) return;
    e.t += dt; e.flash -= dt; e.inv -= dt; e.slowT -= dt; e.webT -= dt; e.bt -= dt;
    if (e.reviveT > 0) { e.reviveT -= dt; return; }
    if (e.boss) bossAI(e, dt);
    if (e.stun > 0) { e.stun -= dt; return; }
    let f = 1; if (e.slowT > 0) f *= .5; if (e.webT > 0) f *= .35; if (P.honey > 0) f *= .55;
    if (P.weather === 'arena' && P.w === 2) f *= 1.2; if (P.weather === 'viento' && e.air) f *= 1.4;
    e.y += (tcy(e.row) - e.y) * Math.min(1, dt * 6);
    const d = ED[e.id];
    if (d.jumpLane && !e.jumped && e.x < FX + 380) { e.jumped = true; const rs = rowsOf(e.id).filter(r => Math.abs(r - e.row) === 1); if (rs.length) { e.row = pick(rs); txtFx(e.x, e.y - 30, '¡zzz!', '#ccc'); } }
    if (d.web) { e.wc = (e.wc == null ? rnd(3, 6) : e.wc) - dt; if (e.wc <= 0) { e.wc = 8; const u = P.units.filter(u => u.r === e.row && u.x < e.x && e.x - u.x < 330).sort((a, b) => b.x - a.x)[0]; if (u) { u.frozen = 2.5; addFx({ ty: 'web', x: e.x, y: e.y, tx: u.x, ty2: u.y, max: .5 }); } } }
    const tg = findTarget(e);
    if (tg) {
      if (d.jump && !e.jumped) { e.jumped = true; e.x -= 100; txtFx(e.x, e.y - 30, '¡salto!', '#9f9'); return; }
      if (P.shield <= 0) tg.hp -= e.dps * dt;
      if (d.poison && P.shield <= 0) tg.poison = 4;
      if (tg.id === 'cactus') hurt(e, 12 * dt, { aoe: true });
      if (e.bt <= 0) { e.bt = .5; sfx('hit'); }
    } else {
      e.x -= e.spd * 96 * f * dt;
      if (e.x < FX - 6) {
        const m = P.mow[e.row];
        if (m && !m.used && !m.on) { m.on = true; P.lost++; P.shake = .5; sfx('boom'); P.banner = { t: 2, text: '🐝 ¡El zángano guardián entra en acción!' }; }
        else if (!m || m.used) { e.x = FX - 14; if (P.shield <= 0) { P.hive.hp -= e.dps * dt * (e.boss ? 1.4 : 1); P.hive.hit = .15; } if (e.bt <= 0) { e.bt = .5; sfx('hit'); } if (P.hive.hp <= 0) { P.hive.hp = 0; finish('lose'); } }
      }
    }
  });
}
function bossAI(e, dt) {
  e.c1 = (e.c1 == null ? 4 : e.c1) - dt; e.c2 = (e.c2 == null ? 7 : e.c2) - dt;
  const hpf = e.hp / e.max, allRows = [0, 1, 2], land = allRows.filter(r => !W_().water.includes(r));
  const sp = (id, r, x) => { const rs = rowsOf(id); if (rs.length) spawnE(id, rs.includes(r) ? r : pick(rs), { x }); };
  const say = s => { P.banner = { t: 2.5, text: s }; };
  switch (e.id) {
    case 'b_oruga': if (hpf < .5 && !e.s1) { e.s1 = 1; say('🐛 ¡La oruga suelta a sus crías!'); for (let i = 0; i < 3; i++) sp('hormiga', e.row + i - 1, e.x + 20 + i * 15); } break;
    case 'b_arana':
      if (e.c1 <= 0) { e.c1 = 5; const us = P.units.filter(u => u.frozen <= 0); if (us.length) { const u = pick(us); u.frozen = 4; addFx({ ty: 'web', x: e.x, y: e.y, tx: u.x, ty2: u.y, max: .6 }); } }
      if (hpf < .66 && !e.s1) { e.s1 = 1; say('🕷️ ¡Arañitas!'); for (let i = 0; i < 2; i++) sp('arana', pick(land), e.x + 30); }
      if (hpf < .33 && !e.s2) { e.s2 = 1; say('🕷️ ¡Más arañitas!'); for (let i = 0; i < 3; i++) sp('arana', pick(land), e.x + 30); } break;
    case 'b_cangrejo': if (hpf < .5 && !e.s1) { e.s1 = 1; e.dps *= 1.4; e.spd *= 1.5; say('🦀 ¡Cangrejo furioso!'); } break;
    case 'b_sapo':
      if (e.c1 <= 0) { e.c1 = 5.5; e.row = pick(land); addFx({ ty: 'puff', x: e.x, y: e.y, vx: 0, vy: -50, col: '#9ef', max: .5 }); }
      if (e.c2 <= 0) { e.c2 = 8; const us = P.units.filter(u => u.r === e.row && u.x < e.x); if (us.length) { const u = pick(us); addFx({ ty: 'web', x: e.x - 20, y: e.y, tx: u.x, ty2: u.y, col: '#ff7aa0', max: .4 }); u.hp = 0; say('👅 ¡La lengua atrapa una abeja!'); } } break;
    case 'b_escorpion':
      if (e.c1 <= 0) { e.c1 = 13; P.storm = 6; say('🏜️ ¡Tormenta de arena!'); sp('escarabajoA', pick(land), e.x + 30); sp('escarabajoA', pick(land), e.x + 30); } break;
    case 'b_faraon':
      if (e.c2 <= 0) { e.c2 = 9; say('🪲 ¡Escarabajos sagrados!'); sp('escarabajoA', Math.max(0, e.row - 1), e.x + 20); sp('escarabajoA', Math.min(2, e.row + 1), e.x + 20); }
      if (hpf < .66 && !e.s1) { e.s1 = 1; e.inv = 4; say('🛡️ ¡Escudo del Faraón!'); }
      if (hpf < .33 && !e.s2) { e.s2 = 1; e.inv = 4; say('🛡️ ¡Escudo del Faraón!'); } break;
    case 'b_murcielago':
      if (e.c1 <= 0) { e.c1 = 6; e.row = pick(allRows); sp('murcielago', pick(allRows), e.x + 30); }
      if (e.c2 <= 0) { e.c2 = 12; say('🦇 ¡CHILLIDO! Las abejas se paralizan'); P.units.forEach(u => u.frozen = Math.max(u.frozen, 1.5)); } break;
    case 'b_reina': {
      const ph = hpf > .66 ? 1 : hpf > .33 ? 2 : 3;
      if (ph !== e.ph) { e.ph = ph; say(`👑 REINA OSCURA · FASE ${ph}`); sfx('boss'); if (ph === 3) { e.spd *= 1.6; e.dps *= 1.3; } }
      if (ph === 1 && e.c1 <= 0) { e.c1 = 7; sp('avispa', pick(allRows), e.x + 20); sp('avispa', pick(allRows), e.x + 20); }
      if (ph === 2) {
        if (e.c1 <= 0) { e.c1 = 5; const us = P.units; if (us.length) { const u = pick(us); u.hp -= 150; addFx({ ty: 'bolt', x: u.x, y: u.y, fx: e.x, fy: e.y, max: .3 }); sfx('zap'); } }
        if (e.c2 <= 0) { e.c2 = 6; e.row = pick(land); }
      }
      if (ph === 3) { if (e.c1 <= 0) { e.c1 = 4; sp('zombi', pick(land), e.x + 20); sp('avispa', pick(allRows), e.x + 20); } if (e.c2 <= 0) { e.c2 = 5; const us = P.units; if (us.length) { const u = pick(us); u.hp -= 200; addFx({ ty: 'bolt', x: u.x, y: u.y, fx: e.x, fy: e.y, max: .3 }); sfx('zap'); } } }
      break;
    }
  }
}
function shoot(u, list, vx, dmg, col, ty, slow) {
  const t = list.slice().sort((a, b) => (a.x - u.x) + 50 * Math.abs(a.row - u.r) - ((b.x - u.x) + 50 * Math.abs(b.row - u.r)))[0];
  const x0 = u.x + 26, y0 = u.y, tm = Math.max(.15, (t.x - x0) / vx), vy = Math.max(-300, Math.min(300, (t.y - y0) / tm));
  u.atk = .16; P.pr.push({ x: x0, y: y0, vx, vy, dmg, col, ty, slow, hit: [], maxx: ty === 'thorn' ? u.x + 380 : 0 }); sfx('shoot');
  addFx({ ty: 'spark', x: x0, y: y0, col, max: .25 });
}
function updProj(dt) {
  P.pr.forEach(p => {
    p.x += p.vx * dt; p.y += (p.vy || 0) * dt; p.trail = p.trail || []; p.trail.push([p.x, p.y]); if (p.trail.length > 7) p.trail.shift();
    P.en.forEach(e => {
      if (e.dead || p.hit.includes(e) || p.dead) return;
      if (Math.abs(e.x - p.x) < 26 && Math.abs(e.y - p.y) < 36) { hurt(e, p.dmg, { slow: p.slow }); p.hit.push(e); if (!p.pierce) p.dead = true; if (e.id !== 'x') sfx('hit'); }
    });
    if (p.x > LX1 + 60 || (p.maxx && p.x > p.maxx)) p.dead = true;
  });
  P.pr = P.pr.filter(p => !p.dead);
}
function updMowers(dt) {
  P.mow.forEach(m => {
    if (!m.on) return; m.x += 520 * dt;
    P.en.forEach(e => {
      if (e.dead || e.row !== m.r || Math.abs(e.x - m.x) > 44) return;
      if (e.boss) { hurt(e, 600, { aoe: true }); e.x += 260; m.on = false; m.used = true; }
      else { e.hp = 0; killE(e); }
    });
    if (m.x > LX1 + 60) { m.on = false; m.used = true; }
  });
}
function collect(d) {
  d.dead = true;
  if (d.kind === 'egg') { SAVE.miel += d.val; SAVE.st.eggs++; addFx({ ty: 'text', x: d.x, y: d.y - 20, s: '+50 miel', col: '#ffd23a', max: .9, scr: 1 }); sfx('chest'); checkAch(); saveGame(); }
  else { P.nectar += d.val; addFx({ ty: 'text', x: d.x, y: d.y - 20, s: '+' + d.val, col: '#ffe14a', max: .9, scr: 1 }); sfx('nectar'); tutEvent('collect'); }
}
function updDrops(dt) {
  P.drops.forEach(d => {
    d.age += dt;
    if (d.kind === 'nectar') { if (d.vy < 0) { d.vy += 400 * dt; d.y += d.vy * dt; if (d.vy >= 0 && d.y > d.ty) { d.y = d.ty; d.vy = 0; } } else if (d.y < d.ty) { d.y = Math.min(d.ty, d.y + d.vy * dt); } if (d.age > d.life - .5 && d.life < 12) collect(d); else if (Math.hypot(mouse.x - d.x, mouse.y - d.y) < 22 && d.age > .5) collect(d); }
    if (d.kind === 'firefly') { d.x += Math.cos(d.age * 1.3 + d.ph) * 22 * dt; d.y += Math.sin(d.age * 1.7 + d.ph) * 18 * dt; if (Math.hypot(mouse.x - d.x, mouse.y - d.y) < 24) collect(d); }
    if (d.age > d.life && !d.dead) d.dead = true;
  });
  P.drops = P.drops.filter(d => !d.dead);
}

// ---------------- FIN DE NIVEL ----------------
function finish(res) {
  if (P.over) return; P.over = res; sfx(res === 'win' ? 'win' : 'lose');
  const k = P.cfg.kind, info = { res, kind: k, w: P.w, l: P.l, kills: P.kills, lost: P.lost, miel: 0, gems: 0, stars: 0, unlock: null, newStar: false };
  if (k === 'story') {
    if (res === 'win') {
      const stars = P.lost === 0 ? 3 : P.lost <= 1 ? 2 : 1; info.stars = stars;
      const key = P.w + '-' + P.l, first = !SAVE.prog[key];
      info.miel = 40 + P.kills + P.l * 12 + (P.l % 5 === 0 ? 80 : 0) + (first ? 40 : 0);
      if (P.l === 5) info.gems += 2; if (P.l === 10) info.gems += 5; if (first) info.gems += 1;
      if (stars > (SAVE.prog[key] || 0)) { SAVE.prog[key] = stars; info.newStar = true; }
      const u = UNLOCKS[key]; if (u && !SAVE.own[u]) { SAVE.own[u] = 1; info.unlock = u; if (SAVE.deck.length < 8) SAVE.deck.push(u); }
      SAVE.st.wins++; if (P.l % 5 === 0) { SAVE.st.bosses++; mis('boss', 1); } mis('win', 1);
      if (P.w === 3 && P.l === 10) info.final = true;
    } else { info.miel = 10 + P.kills; SAVE.st.losses++; }
  } else if (k === 'endless') {
    info.score = P.wave; info.miel = P.wave * 20 + P.kills; if (P.wave > SAVE.st.endlessBest) SAVE.st.endlessBest = P.wave; info.res = 'end';
  } else if (k === 'duel') {
    if (res === 'win') { info.tr = 22 + Math.floor(Math.random() * 8); info.miel = 140; info.gems = 1; SAVE.st.duelW++; mis('win', 1); }
    else { info.tr = -Math.min(SAVE.trophies, 14); info.miel = 35; SAVE.st.duelL++; }
    SAVE.trophies = Math.max(0, SAVE.trophies + info.tr);
  }
  SAVE.miel += info.miel; SAVE.gems += info.gems; checkAch(); saveGame();
  setTimeout(() => UI.end(info), res === 'win' ? 900 : 500);
}
function exitPlay() { scene = 'menu'; P = null; musicPlay(4); }

// ---------------- ENTRADA ----------------
function toGame(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * VW / r.width, y: (ev.clientY - r.top) * VH / r.height }; }
cv.addEventListener('pointermove', ev => { const p = toGame(ev); mouse.x = p.x; mouse.y = p.y; });
cv.addEventListener('contextmenu', ev => { ev.preventDefault(); if (P) { P.sel = -1; P.shovel = false; } });
cv.addEventListener('pointerdown', ev => {
  auInit(); const p = toGame(ev); mouse.x = p.x; mouse.y = p.y;
  if (scene === 'play' && P && !P.over) clickPlay(p.x, p.y);
  else if (scene === 'polen') clickPolen(p.x, p.y);
  else if (scene === 'menu') { menuBees.push({ x: p.x, y: p.y, vx: 0, vy: -30, t: 0, pop: true }); }
});
const BTN = { speed: [3, 330, 40, 40], pause: [3, 376, 40, 40], shovel: [3, 422, 40, 40], miel: [497, 330, 40, 40], rayo: [497, 376, 40, 40], escudo: [497, 422, 40, 40], menu: [440, 12, 92, 36] };
const inR = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
const cardRect = i => [8 + (i % 4) * 131, 842 + ((i / 4) | 0) * 60, 125, 54];
const emoteRect = i => [70 + i * 44, 66, 38, 38];
function usePower(k) {
  if (P.powers[k] > 0 || P.over) { sfx('error'); return; }
  sfx('power');
  if (k === 'miel') { P.honey = 6; P.powers.miel = 40; P.banner = { t: 1.6, text: '🍯 ¡Lluvia de miel!' }; }
  if (k === 'rayo') { P.powers.rayo = 55; P.shake = .5; P.en.forEach(e => { if (!e.dead) { hurt(e, 90, { aoe: true }); addFx({ ty: 'bolt', x: e.x, y: e.y, top: 1, max: .35 }); } }); P.banner = { t: 1.6, text: '⚡ ¡Tormenta de aguijones!' }; }
  if (k === 'escudo') { P.shield = 6; P.powers.escudo = 65; P.banner = { t: 1.6, text: '🛡️ ¡Escudo real!' }; }
}
function clickPlay(x, y) {
  if (P.dlg) { if (dlgSkipHit(x, y)) skipTut(); else dlgClick(); return; }
  if (inR(x, y, BTN.speed)) { P.speed = P.speed === 1 ? 2 : 1; sfx('click'); return; }
  if (inR(x, y, BTN.pause)) { P.paused = true; sfx('click'); UI.pause(); return; }
  if (inR(x, y, BTN.shovel)) { P.shovel = !P.shovel; P.sel = -1; sfx('click'); return; }
  if (inR(x, y, BTN.menu)) { P.paused = true; UI.pause(); return; }
  for (const k of ['miel', 'rayo', 'escudo']) if (inR(x, y, BTN[k])) { usePower(k); return; }
  if (P.kind === 'duel') for (let i = 0; i < 4; i++) { if (inR(x, y, emoteRect(i))) { sendEmote(i); return; } }
  for (let i = 0; i < P.cards.length; i++) if (inR(x, y, cardRect(i))) { selectCard(i); return; }
  const d = P.drops.filter(d => Math.hypot(d.x - x, d.y - y) < 30).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (d) { collect(d); return; }
  const lx = FX + (LANE_Y0 - y), ly = FY + (x - LANE_X0), c = Math.floor((lx - FX) / CW), r = Math.floor((ly - FY) / CH);
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) { P.sel = -1; return; }
  const t = P.grid[r][c];
  if (P.shovel) { if (t.unit) { P.nectar += Math.floor(costOf(t.unit.id) / 2); removeUnit(t.unit); sfx('click'); } else if (t.pad) { t.pad = false; } return; }
  if (P.sel < 0) return;
  const card = P.cards[P.sel], id = card.id;
  if (card.cd > 0) { sfx('error'); txtFx(tcx(c), tcy(r), 'recargando', '#fff'); return; }
  if (P.nectar < costOf(id)) { sfx('error'); txtFx(tcx(c), tcy(r), 'poco néctar', '#f88'); return; }
  if (!canPlace(id, r, c)) { sfx('error'); return; }
  P.nectar -= costOf(id); card.cd = CARDS[id].cd; placeUnit(id, r, c); queenCastAt(r, c); tutEvent('place', id); P.planted++; SAVE.st.planted++; mis('plant', 1); sfx('place'); P.sel = -1;
}
function selectCard(i) { P.sel = P.sel === i ? -1 : i; P.shovel = false; sfx('click'); if (P.sel >= 0) tutEvent('select', P.cards[P.sel].id); }
const EMOTES = ['👍', '😂', '😡', '😭'];
function sendEmote(i) { P.emote = { me: EMOTES[i], bot: null, t: 2.5 }; setTimeout(() => { if (P && P.emote) P.emote.bot = pick(EMOTES); }, 700); sfx('click'); }
window.addEventListener('keydown', ev => {
  if (scene !== 'play' || !P || P.over) { if (ev.key === 'Escape') UI.hideModal && 0; return; }
  const k = ev.key.toLowerCase();
  if (k >= '1' && k <= '8') { const i = +k - 1; if (P.cards[i]) selectCard(i); }
  else if (k === 'q') usePower('miel'); else if (k === 'w') usePower('rayo'); else if (k === 'e') usePower('escudo');
  else if (k === 'x') { P.shovel = !P.shovel; P.sel = -1; }
  else if (k === 'f') P.speed = P.speed === 1 ? 2 : 1;
  else if (k === 'p' || k === ' ' || k === 'escape') { if (P.sel >= 0 || P.shovel) { P.sel = -1; P.shovel = false; } else { P.paused = true; UI.pause(); } ev.preventDefault(); }
});

// ---------------- MINIJUEGO DE POLEN ----------------
function startPolen() { PL = { t: 25, score: 0, fl: [], sp: 0, fx: [] }; scene = 'polen'; musicPlay(4); }
function updPolen(dt) {
  PL.t -= dt; PL.sp -= dt;
  if (PL.sp <= 0) { PL.sp = Math.max(.25, .7 - (25 - PL.t) * .015); PL.fl.push({ x: rnd(50, VW - 50), y: rnd(100, VH - 60), age: 0, life: rnd(1.6, 2.6), gold: Math.random() < .12 }); }
  PL.fl.forEach(f => f.age += dt); PL.fl = PL.fl.filter(f => f.age < f.life);
  PL.fx.forEach(f => f.t += dt); PL.fx = PL.fx.filter(f => f.t < .7);
  if (PL.t <= 0) { const s = PL.score; scene = 'menu'; SAVE.st.polen += s; const m = s * 2; SAVE.miel += m; checkAch(); saveGame(); UI.polenEnd(s, m); PL = null; }
}
function clickPolen(x, y) {
  for (let i = PL.fl.length - 1; i >= 0; i--) { const f = PL.fl[i]; if (Math.hypot(f.x - x, f.y - y) < 36) { PL.score += f.gold ? 5 : 1; PL.fx.push({ x: f.x, y: f.y, t: 0, s: f.gold ? '+5' : '+1' }); PL.fl.splice(i, 1); sfx('nectar'); return; } }
}

// ---------------- DIBUJO ----------------
function text(s, x, y, size, col, al, st) {
  ctx.font = `700 ${size}px "Fredoka","Baloo 2","Trebuchet MS",Verdana,sans-serif`; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size / 4.5); ctx.strokeStyle = st || '#2a1608'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function chamfer(x, y, w, h, c) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(c * 2.4, h / 2, w / 2)); }
function shadeHex(hex, a) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => a > 0 ? v + (255 - v) * a : v * (1 + a)); return `rgb(${c.map(v => Math.max(0, Math.min(255, v | 0))).join(',')})`; }
function box(x, y, w, h, fill, bord) {
  chamfer(x - 3, y - 3, w + 6, h + 6, 6); ctx.fillStyle = bord || '#4a2a12'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shadeHex(fill, .3)); g.addColorStop(.55, fill); g.addColorStop(1, shadeHex(fill, -.22));
  chamfer(x, y, w, h, 5); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.roundRect(x + 5, y + 2, w - 10, Math.max(3, h * .16), 4); ctx.fill();
}
function sprite(c, x, y, sc, flip, sx, sy) {
  const k = c.k || 1, w = c.width * sc / k, h = c.height * sc / k; sx = sx || 1; sy = sy || 1;
  ctx.save(); ctx.translate(x, y + h / 2); ctx.scale((flip ? -1 : 1) * sx, sy); ctx.drawImage(c, -w / 2, -h, w, h); ctx.restore();
}
function sprC(c, x, y, sc) { const k = c.k || 1, h = c.height * sc / k, w = c.width * sc / k; ctx.drawImage(c, x - w / 2, y - h / 2, w, h); }
function outlineCB(c, x, y, sc, col) { if (!SAVE.opt.cb) return; const t = tintOf(c, col), k = c.k || 1, w = c.width * sc / k, h = c.height * sc / k; [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(o => ctx.drawImage(t, x - w / 2 + o[0], y - h / 2 + o[1], w, h)); }
function hpBar(x, y, w, f, col) {
  ctx.fillStyle = '#2b1630'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2, y - 2, w + 4, 9, 4.5); ctx.fill(); ctx.fillStyle = '#5a2030'; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 5, 2.5); ctx.fill();
  if (f > 0) { const g = ctx.createLinearGradient(0, y, 0, y + 5); g.addColorStop(0, shadeHex(col, .45)); g.addColorStop(1, col); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - w / 2, y, Math.max(5, w * Math.max(0, Math.min(1, f))), 5, 2.5); ctx.fill(); }
}
function shadow(x, y, rx, ry, a) { ctx.fillStyle = `rgba(15,8,30,${a || .3})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill(); }
function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function wings(x, y, dir, ph, s) {
  const a = Math.sin(ph) * .55; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  [[-7, -9, -.6, 1], [5, -11, .25, -1]].forEach((w, i) => {
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(w[2] + a * w[3]); const g = ctx.createLinearGradient(0, -20, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(170,215,255,.55)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -9, 5.2, 11, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(110,140,200,.9)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -16); ctx.stroke(); ctx.restore();
  }); ctx.restore();
}
const dsY = sy => .8 + .34 * Math.max(0, Math.min(1, (sy - 90) / 620));
let hexPat = null;
function hexPattern() {
  if (hexPat) return hexPat; const c = document.createElement('canvas'); c.width = 28; c.height = 24; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,200,60,.16)'; g.lineWidth = 1.5;
  [[7, 6], [21, 18]].forEach(p => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.lineTo(p[0] + Math.cos(a) * 6.5, p[1] + Math.sin(a) * 6.5); } g.closePath(); g.stroke(); });
  return hexPat = ctx.createPattern(c, 'repeat');
}
function drawSlots() {
  const sel = P.sel >= 0 ? P.cards[P.sel].id : null; if (!sel && !P.shovel) return;
  const lx = FX + (LANE_Y0 - mouse.y), ly = FY + (mouse.x - LANE_X0), hc = Math.floor((lx - FX) / CW), hr = Math.floor((ly - FY) / CH);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ok = sel ? canPlace(sel, r, c) : !!P.grid[r][c].unit, [x, y] = S(tcx(c), tcy(r)), hov = hc === c && hr === r, ds = dsY(y);
    ctx.save(); ctx.translate(x, y + 6); ctx.scale(1, .5); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(Math.cos(a) * 36 * ds, Math.sin(a) * 36 * ds); } ctx.closePath();
    if (ok) { ctx.fillStyle = hov ? 'rgba(255,240,150,.5)' : 'rgba(255,240,150,.12)'; ctx.fill(); ctx.strokeStyle = `rgba(255,235,140,${hov ? .95 : .4 + Math.sin(T * 4 + c) * .15})`; } else ctx.strokeStyle = 'rgba(255,90,90,.22)';
    ctx.lineWidth = hov ? 3 : 2; ctx.stroke(); ctx.restore();
    if (hov && sel && ok) { ctx.globalAlpha = .6; if (SP.bee[sel]) wings(x, y - 40 * ds, 1, T * 30, ds * 1.2); sprite(sel === 'nenufar' ? SP.plant.nenufar : (SP.bee[sel] || SP.plant[sel]), x, y - 28 * ds, 5 * ds); ctx.globalAlpha = 1; }
  }
}
function drawUnit(u) {
  const [X, Y0] = S(u.x, u.y), ds = dsY(Y0), isBee = !!SP.bee[u.id], bob = Math.sin(T * 4 + u.c * 1.7 + u.r) * 1.8;
  const lunge = u.atk > 0 ? Math.sin(u.atk / .22 * Math.PI) * 10 : 0, Y = Y0 - lunge;
  const spr_ = u.id === 'hongo' && u.arm < 7 ? SP.plant.hongoSeed : (SP.bee[u.id] || SP.plant[u.id]);
  let sc = 5 * ds; if (u.id === 'obrera' && u.t > 7) sc *= 1 + Math.sin(T * 14) * .05;
  const born = Math.min(1, (T - u.born) * 4), pop = born < 1 ? (.4 + .6 * born + Math.sin(born * 3.1) * .2) : 1, h = spr_.height * sc / spr_.k, foot = Y + 22 * ds;
  shadow(X, foot + 2, 24 * ds, 6.5 * ds, .32);
  if (u.id === 'real') glow(X, foot - h / 2, 62, 'rgba(255,210,60,A)', .35 + Math.sin(T * 3) * .1);
  if (u.buff > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(X, foot - h / 2, 46, 'rgba(255,230,120,A)', .3); ctx.restore(); }
  if (isBee) wings(X - 1, foot - h * .40 + bob, 1, T * (u.frozen > 0 ? 0 : 34) + u.c, ds * 1.15);
  const sy = (1 + Math.sin(T * 4 + u.c) * .02) * pop, sx = (1 - Math.sin(T * 4 + u.c) * .012) * pop;
  outlineCB(spr_, X, foot - h / 2, sc, '#3df');
  sprite(spr_, X, foot - h / 2 + bob, sc, false, sx * (1 + lunge * .006), sy * (1 - lunge * .006));
  const cy = foot - h / 2 + bob;
  if (u.frozen > 0) { ctx.globalAlpha = .5; sprite(tintOf(spr_, '#9fe8ff'), X, cy, sc, false, sx, sy); ctx.globalAlpha = 1; }
  if (u.poison > 0) { ctx.globalAlpha = .35; sprite(tintOf(spr_, '#6f3'), X, cy, sc, false, sx, sy); ctx.globalAlpha = 1; }
  if (u.buff > 1) sprC(SP.icon.star, X + 26, foot - h - 4, 2);
  if (u.combo) text('COMBO', X, foot - h - 12, 11, '#ffd23a');
  if (u.hp < u.max) hpBar(X, foot - h - 6, 40, u.hp / u.max, '#5fe85f');
}
function drawEnemy(e) {
  const d = ED[e.id], c = e.boss ? SP.boss[e.id] : SP.en[e.id], [X, Y0] = S(e.x, e.y), ds = dsY(Y0);
  const sc = (e.boss ? 5.2 : e.elite ? 6.4 : 4.8) * ds, wob = Math.sin(e.t * (d.wob ? 5 : 8)) * (d.wob ? 8 : 1.8), hover = e.air ? 26 : 0, h = c.height * sc / c.k;
  const foot = Y0 + 22 * ds + (P.w === 1 && W_().water.includes(e.row) && !e.air ? 8 : 0), cyc = foot - hover - wob - h / 2;
  shadow(X, foot + 2, (e.boss ? 46 : 22) * ds * (e.air ? .7 : 1), (e.boss ? 10 : 6) * ds, e.air ? .2 : .34);
  if (e.boss) glow(X, cyc, 100, 'rgba(255,60,60,A)', .22 + Math.sin(T * 4) * .06);
  const hs = e.hitT > 0 ? e.hitT / .14 : 0; e.hitT = Math.max(0, (e.hitT || 0) - .016);
  ctx.save(); ctx.translate(X, foot - hover - wob); ctx.rotate(e.air ? Math.sin(e.t * 5) * .07 : Math.sin(e.t * 8) * .04); ctx.translate(-X, -(foot - hover - wob));
  if (e.id === 'avispa' || e.id === 'zombi') wings(X, cyc - h * .22, -1, T * 38 + e.t, ds * 1.15);
  outlineCB(c, X, cyc, sc, '#f80');
  const sx = 1 + Math.sin(e.t * 8) * .02 + hs * .12, sy = 1 - Math.sin(e.t * 8) * .02 - hs * .14;
  sprite(c, X, cyc, sc, false, sx, sy);
  if (e.flash > 0) { ctx.globalAlpha = .75; sprite(tintOf(c, '#fff'), X, cyc, sc, false, sx, sy); ctx.globalAlpha = 1; }
  else if (e.slowT > 0 || e.webT > 0 || P.honey > 0) { ctx.globalAlpha = .4; sprite(tintOf(c, P.honey > 0 ? '#ffb81f' : '#6cf'), X, cyc, sc); ctx.globalAlpha = 1; }
  if (e.inv > 0) { ctx.globalAlpha = .5 + Math.sin(T * 20) * .2; sprite(tintOf(c, '#ffe14a'), X, cyc, sc); ctx.globalAlpha = 1; }
  if (e.reviveT > 0) { ctx.globalAlpha = .5; sprite(tintOf(c, '#000'), X, cyc, sc); ctx.globalAlpha = 1; }
  ctx.restore();
  const top = cyc - h / 2;
  if (e.elite) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(X - 10, top - 4, 20, 5); ctx.fillRect(X - 10, top - 10, 4, 6); ctx.fillRect(X - 2, top - 13, 4, 9); ctx.fillRect(X + 6, top - 10, 4, 6); }
  if (e.boss || e.hp < e.max) hpBar(X, top - (e.elite ? 16 : 6), e.boss ? 100 : 40, e.hp / e.max, e.boss ? '#ff5050' : '#ff6a5a');
  if (e.boss) text(d.n, X, top - 20, 13, '#ffd23a', 'center');
}
function drawDying() {
  P.dying.forEach(d => { const k = d.t / .55, ds = dsY(d.y), sc = d.sc * ds * (1 - k * .3); ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(d.x, d.y - k * 34 - (d.air ? 26 : 0)); ctx.rotate(k * 3.2); ctx.drawImage(d.c, -d.c.width * sc / d.c.k / 2, -d.c.height * sc / d.c.k / 2 , d.c.width * sc / d.c.k, d.c.height * sc / d.c.k); ctx.restore(); });
}
function drawFxList() {
  P.fx.forEach(f => {
    const k = f.t / f.max, [fx, fy] = f.scr ? [f.x, f.y] : S(f.x, f.y);
    if (f.ty === 'text') { ctx.globalAlpha = Math.min(1, 2 - 2 * k); text(f.s, fx, fy - 30 - k * 34, 15, f.col); ctx.globalAlpha = 1; }
    else if (f.ty === 'puff') { const px = fx + f.vy * f.t * 0 + f.vx * f.t, py = fy - 20 + f.vy * f.t; ctx.globalAlpha = 1 - k; const g = ctx.createRadialGradient(px, py, 0, px, py, 6 + k * 10); g.addColorStop(0, f.col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - 18, py - 18, 36, 36); ctx.globalAlpha = 1; }
    else if (f.ty === 'boom') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.rad * (.3 + k * .8)); g.addColorStop(0, '#fff6c0'); g.addColorStop(.4, '#ffa030'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(fx - f.rad * 1.2, fy - f.rad * 1.2, f.rad * 2.4, f.rad * 2.4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 * (1 - k); ctx.beginPath(); ctx.ellipse(fx, fy, f.rad * k * 1.1, f.rad * k * .6, 0, 0, 6.3); ctx.stroke(); ctx.restore(); }
    else if (f.ty === 'slash') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy - 20, 14 + k * 8, 3.3, 6.1); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.ty === 'spark') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; glow(fx, fy - 20, 18, 'rgba(255,230,120,A)', 1); ctx.restore(); }
    else if (f.ty === 'heal') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7fff8f'; const y = fy - 50 - k * 24; ctx.fillRect(fx - 2, y - 7, 4, 14); ctx.fillRect(fx - 7, y - 2, 14, 4); ctx.globalAlpha = 1; }
    else if (f.ty === 'bolt') { const [tx, ty] = f.top ? [fx + rnd(-20, 20), 70] : S(f.fx, f.fy); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; for (const [w, col] of [[8, 'rgba(120,180,255,.5)'], [3, '#fff7a0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx, ty); for (let i = 1; i <= 6; i++) ctx.lineTo(tx + (fx - tx) * i / 6 + rnd(-9, 9), ty + (fy - ty) * i / 6); ctx.stroke(); } ctx.restore(); }
    else if (f.ty === 'web') { const [tx, ty] = S(f.tx, f.ty2); ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col || '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy - 20); ctx.lineTo(tx, ty - 20); ctx.stroke(); ctx.globalAlpha = 1; }
  });
}
function drawProj() {
  P.pr.forEach(p => { const [X, Y] = S(p.x, p.y), yy = Y - 40 * dsY(Y); p.tr = p.tr || []; p.tr.push([X, yy]); if (p.tr.length > 7) p.tr.shift(); });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  P.pr.forEach(p => { (p.tr || []).forEach((t, i, a) => { ctx.globalAlpha = i / a.length * .5; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(t[0], t[1], 2 + i * .3, 0, 6.3); ctx.fill(); }); ctx.globalAlpha = 1; const t = p.tr[p.tr.length - 1]; if (t) glow(t[0], t[1], 16, p.ty === 'magic' ? 'rgba(190,120,255,A)' : 'rgba(255,220,90,A)', .8); });
  ctx.restore();
  P.pr.forEach(p => { const t = p.tr && p.tr[p.tr.length - 1]; if (!t) return; ctx.save(); ctx.translate(t[0], t[1]); ctx.rotate(Math.atan2(-p.vx, -(p.vy || 0)) * 0 + Math.atan2(-p.vx, p.vy || 0) * 0 + (p.ty === 'magic' ? 0 : -Math.PI / 2 + Math.atan2(p.vy || 0, p.vx) * .4)); ctx.fillStyle = '#1b1020'; ctx.fillRect(-3, -9, 6, 18); ctx.fillStyle = p.ty === 'magic' ? '#e0c0ff' : '#fff7b0'; if (p.ty === 'magic') { ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.3); ctx.fill(); } else ctx.fillRect(-2, -8, 4, 16); ctx.restore(); });
}
function drawDrops() {
  P.drops.forEach(d => {
    const bob = Math.sin(T * 4 + d.ph) * 3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(d.x, d.y + bob, 30, d.kind === 'firefly' ? 'rgba(216,255,74,A)' : 'rgba(255,200,60,A)', .5 + Math.sin(T * 6 + d.ph) * .15); ctx.restore();
    if (d.kind === 'nectar') { sprC(SP.icon.drop, d.x, d.y + bob, 3.6); const k = d.life - d.age; if (k < 3 && ((T * 8) | 0) % 2) { ctx.globalAlpha = .4; sprC(SP.icon.drop, d.x, d.y + bob, 4); ctx.globalAlpha = 1; } }
    else if (d.kind === 'firefly') sprC(SP.icon.firefly, d.x, d.y, 3);
    else if (d.kind === 'egg') sprC(SP.icon.egg, d.x, d.y + bob, 3.6);
  });
}
function drawWeather() {
  const wt = P.weather;
  if (wt === 'lluvia') { ctx.fillStyle = 'rgba(20,40,90,.14)'; ctx.fillRect(0, 0, VW, 836); ctx.strokeStyle = 'rgba(200,225,255,.65)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 97 + T * 90) % VW, y = (i * 53 + T * 560) % 836; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); } ctx.stroke(); }
  if (wt === 'viento') { ctx.fillStyle = 'rgba(130,210,90,.85)'; for (let i = 0; i < 22; i++) { const x = VW - ((i * 131 + T * 260) % (VW + 60)), y = 90 + (i * 71 + Math.sin(T * 2 + i) * 30) % 700; ctx.save(); ctx.translate(x, y); ctx.rotate(T * 3 + i); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); } }
  if (P.w === 2 && (wt === 'arena' || P.storm > 0)) { ctx.fillStyle = 'rgba(220,160,80,.24)'; ctx.fillRect(0, 0, VW, 836); ctx.fillStyle = 'rgba(245,215,150,.7)'; for (let i = 0; i < 120; i++) { const x = VW - ((i * 113 + T * 420) % (VW + 40)), y = (i * 61) % 836; ctx.fillRect(x, y, 14, 2); } }
  if (P.honey > 0) { ctx.fillStyle = 'rgba(255,184,31,.12)'; ctx.fillRect(0, 0, VW, 836); }
  if (P.shield > 0) { ctx.strokeStyle = 'rgba(120,220,255,.8)'; ctx.lineWidth = 5; ctx.strokeRect(LANE_X0 - 6, 70, ROWS * CH + 12, 770); ctx.fillStyle = 'rgba(120,220,255,.08)'; ctx.fillRect(LANE_X0 - 6, 70, ROWS * CH + 12, 770); }
}
function drawDark() {
  mctx.globalCompositeOperation = 'source-over'; mctx.clearRect(0, 0, VW, VH); mctx.fillStyle = 'rgba(3,6,24,.8)'; mctx.fillRect(0, 0, VW, VH);
  mctx.globalCompositeOperation = 'destination-out';
  const L = (x, y, r) => { const g = mctx.createRadialGradient(x, y, r * .12, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); mctx.fillStyle = g; mctx.fillRect(x - r, y - r, r * 2, r * 2); };
  P.units.forEach(u => { const q = S(u.x, u.y); L(q[0], q[1] - 20, ['obrera', 'sanadora', 'florista', 'real', 'rayo'].includes(u.id) ? 115 : 80); });
  P.drops.forEach(d => { if (d.kind !== 'egg') L(d.x, d.y, 75); });
  P.fx.forEach(f => { if (f.ty === 'boom') { const q = S(f.x, f.y); L(q[0], q[1], f.rad * 1.4); } });
  P.pr.forEach(p => { const q = S(p.x, p.y); L(q[0], q[1] - 30, 50); });
  L(270, 760, 200); L(96, 765, 90); L(448, 770, 80); L(mouse.x, mouse.y, 130);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(mask, 0, 0, VW, VH);
}
function drawSky() {
  const B = BG[P.w]; ctx.drawImage(B.sky, 0, 0, VW, VH);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (P.w === 0 || P.w === 2) glow(P.w === 2 ? 414 : 420, 84, 150, P.w === 2 ? 'rgba(255,170,60,A)' : 'rgba(255,240,150,A)', .55 + Math.sin(T) * .05);
  if (P.w === 3) glow(426, 90, 130, 'rgba(180,200,255,A)', .35 + Math.sin(T * .8) * .05);
  ctx.restore();
  if (P.w === 0 || P.w === 1) CLOUDS.forEach((c, i) => { const x = ((T * (4 + i * 1.5) + i * 230) % (VW + 220)) - 110; ctx.globalAlpha = .9; sprC(c, x, 62 + (i * 29 % 40), 3 + i * .4); ctx.globalAlpha = 1; });
  if (P.w === 3) { ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { ctx.globalAlpha = .4 + Math.sin(T * 2 + i * 7) * .4; ctx.fillRect((i * 97) % VW, 20 + (i * 53) % 90, 2, 2); } ctx.globalAlpha = 1; }
}
function drawAmbient() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (P.w === 0) { ctx.fillStyle = 'rgba(255,245,170,.07)'; for (let i = 0; i < 4; i++) { const x = 420 - i * 110 + Math.sin(T * .5 + i) * 16; ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x + 40, 60); ctx.lineTo(x - 140, 700); ctx.lineTo(x - 220, 700); ctx.fill(); } }
  if (P.w === 1) { ctx.fillStyle = 'rgba(255,255,255,.28)'; for (let k = 0; k < 40; k++) { const x = LANE_X0 + CH + (k * 53) % (2 * CH), y = 90 + ((k * 71 + T * 40) % 600); ctx.fillRect(x, y, 16 + (k % 3) * 6, 2); } }
  if (P.w === 2) { ctx.fillStyle = 'rgba(255,170,60,.05)'; ctx.fillRect(0, 0, VW, 836); ctx.fillStyle = 'rgba(255,220,150,.5)'; for (let i = 0; i < 26; i++) ctx.fillRect(VW - ((i * 137 + T * 60) % VW), 120 + (i * 43) % 680, 2, 2); }
  if (P.w === 3) { for (let i = 0; i < 16; i++) { const x = (i * 131 + Math.sin(T * .6 + i) * 40) % VW, y = 90 + (i * 67 + Math.cos(T * .5 + i) * 30) % 700; glow(x, y, 16, 'rgba(180,255,120,A)', .5 + Math.sin(T * 3 + i) * .3); } }
  ctx.restore();
}
function drawHiveBees() { for (let i = 0; i < 4; i++) { const a = T * (.9 + i * .2) + i * 1.7, x = 270 + Math.cos(a) * (70 + i * 9), y = 740 + Math.sin(a * 1.3) * 22 + i * 6; wings(x, y - 14, 1, T * 38 + i, 1.1); sprite(SP.bee.obrera, x, y, 2.8, Math.cos(a - .1) < 0); } }
function drawFore() {
  const cols = [['#2f8f3f', '#58c564'], ['#4a7a3a', '#7aaa5a'], ['#b8944a', '#e0bc78'], ['#10343a', '#2a6a70']][P.w];
  for (let i = 0; i < 90; i++) { const left = i % 2, x = left ? 3 + (i * 7 % 36) : VW - 3 - (i * 11 % 36), y = 90 + (i * 29) % 720, h = 12 + (i * 13 % 11), sw = Math.sin(T * 1.7 + i * .7) * 3.5; ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + sw, y - h); ctx.lineTo(x + 3, y); ctx.fill(); }
  const g = ctx.createRadialGradient(VW / 2, 480, 260, VW / 2, 480, 620); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,25,.4)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
}
function drawHUD() {
  const tg = ctx.createLinearGradient(0, 0, 0, 60); tg.addColorStop(0, '#7a5028'); tg.addColorStop(1, '#3a2410'); ctx.fillStyle = tg; ctx.fillRect(0, 0, VW, 60); ctx.fillStyle = hexPattern(); ctx.fillRect(0, 0, VW, 60);
  const gg = ctx.createLinearGradient(0, 57, 0, 61); gg.addColorStop(0, '#ffe27a'); gg.addColorStop(1, '#b8780a'); ctx.fillStyle = gg; ctx.fillRect(0, 57, VW, 4);
  const sh = ctx.createLinearGradient(0, 61, 0, 84); sh.addColorStop(0, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 61, VW, 24);
  box(8, 10, 118, 38, '#fff0c0'); glow(30, 29, 24, 'rgba(255,200,60,A)', .5); sprC(SP.icon.drop, 30, 30, 3); text(String(Math.floor(P.nectar)), 118, 30, 22, '#c46a00', 'right', '#fff');
  box(140, 14, 284, 28, '#2a1a0a');
  if (P.kind === 'story') {
    const f = Math.min(1, P.t / P.L.dur), g = ctx.createLinearGradient(0, 14, 0, 42); g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#e09a10'); ctx.fillStyle = g; ctx.fillRect(140, 14, 284 * f, 28);
    P.L.flags.forEach(ft => { const fx = 140 + 284 * ft / P.L.dur; ctx.fillStyle = '#e03030'; ctx.fillRect(fx, 4, 3, 14); ctx.fillRect(fx - 8, 4, 8, 6); });
    text(`Nivel ${P.w + 1}-${P.l}`, 282, 29, 14, '#fff', 'center'); wings(140 + 284 * f, 22, 1, T * 30, .7); sprite(SP.bee.obrera, 140 + 284 * f, 12, 1.7);
  } else if (P.kind === 'duel') { ctx.fillStyle = '#e03030'; ctx.fillRect(140, 14, 284 * P.rival / 100, 28); text(`${P.rivalName} · ${P.rivalTr}`, 282, 29, 13, '#fff', 'center'); }
  else text(`OLEADA ${P.wave} · ${P.kills}`, 282, 29, 14, '#ffd23a', 'center');
  text({ sol: 'SOL', lluvia: 'LLUVIA', viento: 'VIENTO', arena: 'ARENA' }[P.weather], 282, 52, 10, '#fff', 'center');
  const B = (k, label, on, cdv, cdmax, col) => { const r = BTN[k]; box(r[0], r[1], r[2], r[3], on ? '#ffcf2e' : col || '#e8d8a8'); text(label, r[0] + r[2] / 2, r[1] + (cdmax ? 13 : 20), cdmax ? 10 : 12, on ? '#3a2410' : '#fff', 'center'); if (cdmax) { if (cdv <= 0) text(k === 'miel' ? 'Q' : k === 'rayo' ? 'W' : 'E', r[0] + r[2] / 2, r[1] + 29, 12, '#ffe680', 'center'); if (cdv > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(r[0], r[1] + r[3] * (1 - cdv / cdmax), r[2], r[3] * cdv / cdmax); text(Math.ceil(cdv) + '', r[0] + r[2] / 2, r[1] + 22, 14, '#fff', 'center'); } } };
  B('speed', P.speed + 'x', P.speed === 2, 0, 0, '#6a8a3a'); B('pause', 'II', false, 0, 0, '#6a8a3a'); B('shovel', 'PALA', P.shovel, 0, 0, '#8a5a2a');
  B('miel', 'MIEL', false, P.powers.miel, 40, '#c98a10'); B('rayo', 'RAYO', false, P.powers.rayo, 55, '#4a6ad0'); B('escudo', 'ESCUDO', false, P.powers.escudo, 65, '#3a9ad0'); B('menu', 'MENÚ', false, 0, 0, '#a04a3a');
  // cartas (2 filas x 4)
  const cg = ctx.createLinearGradient(0, 836, 0, 960); cg.addColorStop(0, '#6a4420'); cg.addColorStop(1, '#2e1c0c'); ctx.fillStyle = cg; ctx.fillRect(0, 836, VW, 124); ctx.fillStyle = hexPattern(); ctx.fillRect(0, 836, VW, 124);
  const g2 = ctx.createLinearGradient(0, 835, 0, 839); g2.addColorStop(0, '#ffe27a'); g2.addColorStop(1, '#b8780a'); ctx.fillStyle = g2; ctx.fillRect(0, 835, VW, 4);
  P.cards.forEach((c, i) => {
    const r = cardRect(i), cost = costOf(c.id), ok = P.nectar >= cost && c.cd <= 0, sel = P.sel === i, rc = RARC[CARDS[c.id].r], y0 = r[1] + (sel ? -4 : 0);
    if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r[0] + r[2] / 2, y0 + r[3] / 2, 80, 'rgba(255,225,80,A)', .5); ctx.restore(); }
    box(r[0], y0, r[2], r[3], ok ? '#fff6d8' : '#b0a488', sel ? '#ffe14a' : rc);
    const s = SP.bee[c.id] || SP.plant[c.id]; shadow(r[0] + 30, y0 + 46, 16, 4, .3); sprite(s, r[0] + 30, y0 + 24, 3.2);
    text(CARDS[c.id].n.replace('Abeja ', ''), r[0] + r[2] - 4, y0 + 10, 10, '#3a2410', 'right', '#fff6d8');
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(r[0] + r[2] - 20, y0 + 36, 14, 0, 6.3); ctx.fill(); ctx.fillStyle = P.nectar >= cost ? '#ffb81f' : '#a03030'; ctx.beginPath(); ctx.arc(r[0] + r[2] - 20, y0 + 36, 12, 0, 6.3); ctx.fill();
    text(String(cost), r[0] + r[2] - 20, y0 + 37, cost >= 100 ? 11 : 13, '#fff', 'center');
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(r[0] + 9, y0 + 10, 7, 0, 6.3); ctx.fill(); text(String(i + 1), r[0] + 9, y0 + 11, 10, '#ffe680', 'center');
    if (c.cd > 0) { ctx.save(); chamfer(r[0], y0, r[2], r[3], 4); ctx.clip(); ctx.fillStyle = 'rgba(10,5,25,.62)'; ctx.beginPath(); ctx.moveTo(r[0] + r[2] / 2, y0 + r[3] / 2); ctx.arc(r[0] + r[2] / 2, y0 + r[3] / 2, 90, -Math.PI / 2, -Math.PI / 2 + 6.283 * (c.cd / CARDS[c.id].cd)); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (W_().costMult > 1) text('+50%', r[0] + r[2] - 4, y0 + r[3] - 7, 8, '#c00', 'right', '#fff');
  });
  if (P.kind === 'duel') {
    for (let i = 0; i < 4; i++) { const r = emoteRect(i); box(r[0], r[1], r[2], r[3], '#fff3c4'); text(EMOTES[i], r[0] + 19, r[1] + 20, 20, '#000', 'center'); }
    if (P.emote) { P.emote.t -= .016; text(P.emote.me, 270, 130, 30, '#fff', 'center'); if (P.emote.bot) text(P.emote.bot, 480, 90, 30, '#fff', 'center'); if (P.emote.t <= 0) P.emote = null; }
  }
  if (P.banner) { const b = P.banner; ctx.globalAlpha = Math.min(1, b.t * 2); const g = ctx.createLinearGradient(0, 150, 0, 230); g.addColorStop(0, 'rgba(20,8,30,0)'); g.addColorStop(.5, 'rgba(20,8,30,.78)'); g.addColorStop(1, 'rgba(20,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 150, VW, 80); ctx.fillStyle = '#ffd23a'; ctx.fillRect(20, 158, VW - 40, 2); ctx.fillRect(20, 220, VW - 40, 2); const ls = wrap(b.text, 480, 24); ls.slice(0, 2).forEach((l, i) => text(l, VW / 2, 190 + (i - (ls.length > 1 ? .5 : 0)) * 28, 24, '#ffd23a', 'center')); ctx.globalAlpha = 1; }
  if (P.paused) text('PAUSA', VW / 2, 400, 50, '#fff', 'center');
}
function drawPlay() {
  ctx.save();
  if (P.shake > 0) ctx.translate(rnd(-4, 4), rnd(-4, 4));
  drawSky(); ctx.drawImage(BG[P.w].front, 0, 0, VW, VH);
  drawAmbient(); drawHiveBase(); drawHiveBees();
  P.mow.forEach(m => { if (m.used && !m.on) return; const [X, Y] = S(m.x, tcy(m.r)); shadow(X, Y + 26, 18, 5, .3); wings(X, Y - 10, 1, T * 40, 1.1); sprite(SP.bee.kamikaze, X, Y - 4, m.on ? 4.4 : 3.6); });
  drawSlots();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (P.grid[r][c].pad) { const [X, Y] = S(tcx(c), tcy(r)), ds = dsY(Y); shadow(X, Y + 26 * ds, 32 * ds, 8 * ds, .25); sprC(SP.plant.nenufar, X, Y + 16 * ds, 6 * ds); }
  const ents = P.units.map(o => ({ y: S(o.x, o.y)[1], f: () => drawUnit(o) })).concat(P.en.map(o => ({ y: S(o.x, o.y)[1] + .1, f: () => drawEnemy(o) })));
  ents.sort((a, b) => a.y - b.y).forEach(o => o.f());
  drawDying(); drawProj(); drawFxList();
  drawFore(); drawWeather();
  drawQueen(); drawElder();
  if (W_().dark) drawDark();
  drawDrops();
  ctx.restore();
  drawHUD(); drawTutPtr(); drawDlg();
  if (W_().dark) { ctx.strokeStyle = 'rgba(255,240,150,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 12, 0, 6.3); ctx.stroke(); }
}
// ---- menú animado ----
const menuBees = []; for (let i = 0; i < 9; i++) menuBees.push({ x: rnd(0, VW), y: rnd(180, 860), vx: rnd(20, 50), vy: 0, t: rnd(0, 6), k: pick(Object.keys(BEE_DEF)) });
let MENU_W = 0; setInterval(() => { if (scene === 'menu') MENU_W = (MENU_W + 1) % 4; }, 15000);
function drawMenuBG() {
  const w = MENU_W, B = BG[w]; ctx.drawImage(B.sky, 0, 0, VW, VH);
  if (w < 2) CLOUDS.forEach((c, i) => { const x = ((T * (6 + i * 2) + i * 230) % (VW + 220)) - 110; sprC(c, x, 120 + i * 70, 3.6 + i * .5); });
  ctx.drawImage(B.front, 0, 0, VW, VH); ctx.fillStyle = 'rgba(50,25,80,.62)'; ctx.fillRect(0, 0, VW, VH);
  menuBees.forEach(b => { b.t += .016; b.x += (b.pop ? 0 : b.vx) * .016; b.y += (b.pop ? b.vy : Math.sin(b.t * 2) * .5) * (b.pop ? .016 : 1); if (b.pop && b.t > 1.2) b.dead = true; if (b.x > VW + 40) b.x = -40; shadow(b.x, b.y + 4, 16, 4, .15); wings(b.x, b.y - 22, 1, T * 36 + b.t, 1); sprite(SP.bee[b.k || 'obrera'], b.x, b.y - 30, 4); });
  for (let i = menuBees.length - 1; i >= 0; i--) if (menuBees[i].dead) menuBees.splice(i, 1);
}
function drawPolen() {
  ctx.drawImage(BG[0].sky, 0, 0, VW, VH); ctx.drawImage(BG[0].front, 0, 0, VW, VH); ctx.fillStyle = 'rgba(100,200,80,.4)'; ctx.fillRect(0, 60, VW, VH - 60);
  ctx.fillStyle = '#3a2410'; ctx.fillRect(0, 0, VW, 60); text('POLEN: ' + PL.score, 16, 30, 24, '#ffe14a'); text('TIEMPO ' + Math.ceil(PL.t), VW - 16, 30, 24, '#fff', 'right');
  PL.fl.forEach(f => { const s = 4 + Math.sin(f.age * 6) * .3; glow(f.x, f.y, 40, f.gold ? 'rgba(255,220,60,A)' : 'rgba(255,150,200,A)', .5); sprC(f.gold ? tintOf(SP.icon.flower, '#ffd23a') : SP.icon.flower, f.x, f.y, s); });
  PL.fx.forEach(f => text(f.s, f.x, f.y - f.t * 40, 20, '#fff'));
  wings(mouse.x, mouse.y - 6, 1, T * 36, 1); sprite(SP.bee.obrera, mouse.x, mouse.y - 32, 4);
}
function frame(ts) {
  const dt = Math.min(.05, (ts - lastT) / 1000 || 0); lastT = ts; T += dt;
  try {
    update(dt);
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = true; ctx.clearRect(0, 0, VW, VH);
    if (scene === 'play' && P) drawPlay();
    else if (scene === 'polen' && PL) drawPolen();
    else drawMenuBG();
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
