'use strict';
// ================= MOTOR DEL JUEGO =================
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
cv.width = VW * 2; cv.height = VH * 2; ctx.imageSmoothingEnabled = false;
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
    powers: { miel: 10, rayo: 20, escudo: 20 }, hpMult: 1, wave: 0, nextWave: 20, tipI: 0, emote: null, rival: 100, bossDown: false, score: 0, q: [],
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
  SAVE.st.played++;
}
function spawnE(id, row, o) {
  o = o || {}; const d = ED[id], hp = d.hp * P.hpMult * (o.elite ? 6 : 1);
  const e = { id, row, x: o.x != null ? o.x : VW + 40, y: tcy(row), hp, max: hp, spd: d.spd, dps: d.dps * (o.elite ? 1.4 : 1), t: Math.random() * 6, flash: 0, slowT: 0, webT: 0, inv: 0, elite: !!o.elite,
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
  e.hp -= dmg; e.flash = .09;
  if (o.slow) e.slowT = Math.max(e.slowT, o.slow);
  if (e.hp <= 0) killE(e);
}
function killE(e) {
  if (e.revive && !e.revived) { e.revived = true; e.hp = e.max * .5; e.reviveT = 1.6; txtFx(e.x, e.y - 30, '¡Revive!', '#9f9'); return; }
  e.dead = true; P.kills++; SAVE.st.kills++; mis('kill', 1);
  for (let i = 0; i < 7; i++) addFx({ ty: 'puff', x: e.x + rnd(-14, 14), y: e.y + rnd(-14, 14), vx: rnd(-40, 40), vy: rnd(-60, 0), col: e.boss ? '#ffd23a' : '#eee', max: .5 });
  sfx(e.boss ? 'boom' : 'die');
  if (e.boss) { P.shake = .6; if (e.id === WORLDS[P.w].boss || e.id === WORLDS[P.w].mini) P.bossDown = true; for (let i = 0; i < 5; i++) dropNectar(e.x + rnd(-40, 40), e.y + rnd(-20, 20), 50); }
  if (P.kind === 'duel') { P.rival = Math.max(0, P.rival - (1.6 + ED[e.id].pts * .8 + (e.boss ? 15 : 0))); }
  if (Math.random() < .06 && !e.boss) dropNectar(e.x, e.y, 10);
}
function boom(x, y, rad, dmg) {
  addFx({ ty: 'boom', x, y, rad, max: .45 }); sfx('boom'); P.shake = Math.max(P.shake, .25);
  P.en.forEach(e => { if (e.dead) return; const dx = e.x - x, dy = (e.y - y) * 1.4; if (Math.hypot(dx, dy) < rad) hurt(e, dmg, { aoe: true }); });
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
  if (id === 'real') { for (let i = 0; i < 4; i++) dropNectar(u.x + rnd(-30, 30), u.y + rnd(-20, 20), 25); txtFx(u.x, u.y - 40, '¡Larga vida a la Reina!', '#ffd23a'); }
}
function removeUnit(u) { P.grid[u.r][u.c].unit = null; u.dead = true; P.units = P.units.filter(x => x !== u); }

// ---------------- ACTUALIZACIÓN ----------------
function update(dt) {
  if (scene === 'polen') return updPolen(dt);
  if (scene !== 'play' || !P || P.paused || P.over) return;
  dt *= P.speed; P.t += dt;
  if (P.banner) { P.banner.t -= dt; if (P.banner.t <= 0) P.banner = null; }
  if (P.shake > 0) P.shake -= dt;
  for (const k in P.powers) if (P.powers[k] > 0) P.powers[k] -= dt;
  P.honey -= dt; P.shield -= dt; P.storm -= dt;
  P.cards.forEach(c => { if (c.cd > 0) c.cd -= dt; });
  // spawns
  if (P.kind === 'story') {
    const L = P.L;
    while (P.spawnIdx < L.spawns.length && L.spawns[P.spawnIdx].t <= P.t) {
      const s = L.spawns[P.spawnIdx++]; const e = spawnE(s.id, s.row, { elite: s.elite });
      if (s.boss) { P.banner = { t: 3.5, text: (ED[s.id].mini ? '👹 MINI JEFE: ' : '👑 JEFE: ') + ED[s.id].n.toUpperCase() }; sfx('boss'); e.row = s.row; }
      else if (s.elite) { P.banner = { t: 2.5, text: '⭐ ¡MINI JEFE SORPRESA!' }; sfx('boss'); }
    }
    L.flags.forEach((ft, i) => { if (!L['f' + i] && P.t >= ft - 1) { L['f' + i] = 1; P.banner = { t: 2.5, text: '🚩 ¡OLEADA ENORME!' }; sfx('flag'); } });
  } else if (P.t >= P.nextWave) { addWave(); P.nextWave = P.t + Math.max(11, 22 - P.wave * .7); }
  P.q.forEach(s => { if (!s.done && s.t <= P.t) { s.done = 1; spawnE(s.id, s.row); } }); P.q = P.q.filter(s => !s.done);
  // néctar del cielo / luciérnagas / huevos
  const W = WORLDS[P.w];
  P.skyT -= dt; if (P.skyT <= 0 && W.sky > 0) { P.skyT = W.sky * rnd(.8, 1.2); const x = rnd(FX + 30, VW - 40), y = rnd(FY + 30, FY + ROWS * CH - 20); P.drops.push({ x, y: 70, ty: y, vy: 60, val: W.skyVal + (SAVE.larva ? 5 : 0), kind: 'nectar', age: 0, life: 10, ph: 0 }); }
  P.flyT -= dt; if (W.dark && P.flyT <= 0) { P.flyT = rnd(9, 14); P.drops.push({ x: rnd(FX + 40, VW - 40), y: rnd(FY + 40, FY + ROWS * CH - 30), ty: 0, vy: 0, val: W.skyVal + (SAVE.larva ? 5 : 0), kind: 'firefly', age: 0, life: 14, ph: rnd(0, 6) }); }
  P.eggT -= dt; if (P.eggT <= 0) { P.eggT = 1e9; P.drops.push({ x: rnd(FX + 60, VW - 60), y: rnd(FY + 50, FY + ROWS * CH - 40), ty: 0, vy: 0, val: 50, kind: 'egg', age: 0, life: 12, ph: 0 }); }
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
    if (u.poison > 0) { u.poison -= dt; u.hp -= 7 * dt; }
    if (u.hp <= 0) { removeUnit(u); addFx({ ty: 'puff', x: u.x, y: u.y, vx: 0, vy: -30, col: '#ffd23a', max: .5 }); return; }
    if (u.frozen > 0) { u.frozen -= dt; return; }
    const row = P.en.filter(e => !e.dead && e.row === u.r && e.x > u.x - 14 && e.x < VW + 20), all = P.en.filter(e => !e.dead && e.x > u.x - 14 && e.x < VW + 20), near = all.filter(e => Math.abs(e.row - u.r) <= 1), dmg = (CARDS[u.id].dmg || 0) * u.m * u.buff;
    u.cdT -= dt;
    switch (u.id) {
      case 'obrera': { u.t += dt; const iv = 9 * W_().prodMult / (P.weather === 'lluvia' ? 1.3 : 1); if (u.t >= iv) { u.t = 0; dropNectar(u.x + rnd(-10, 10), u.y - 10, 25); } break; }
      case 'guerrera': { const t = near.filter(e => !e.air && e.x - u.x < 100).sort((a, b) => a.x - b.x)[0]; if (t && u.cdT <= 0) { u.cdT = .8; hurt(t, dmg); sfx('hit'); addFx({ ty: 'slash', x: t.x - 10, y: t.y, max: .2 }); } break; }
      case 'arquera': if (all.length && u.cdT <= 0) { u.cdT = 1.4; shoot(u, all, 460, dmg, '#ffe14a', 'arrow'); } break;
      case 'cactus': { const c2 = near.filter(e => e.x - u.x < 345); if (c2.length && u.cdT <= 0) { u.cdT = 1.2; shoot(u, c2, 420, dmg, '#fff', 'thorn'); } break; }
      case 'hechicera': if (all.length && u.cdT <= 0) { u.cdT = 1.6; shoot(u, all, 300, dmg, '#c79bff', 'magic', 3); } break;
      case 'sanadora': u.t += dt; if (u.t >= 3) { u.t = 0; let any = false; U.forEach(o => { if (o !== u && Math.abs(o.r - u.r) <= 1 && Math.abs(o.c - u.c) <= 1 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + 25 * u.m); any = true; addFx({ ty: 'heal', x: o.x, y: o.y - 20, max: .7 }); } }); if (any) sfx('heal'); } break;
      case 'rayo': u.t += dt; if (u.t >= 3 && P.en.length) { u.t = 0; const tg = P.en.filter(e => !e.dead && e.x < VW).sort(() => Math.random() - .5).slice(0, 3); tg.forEach(e => { hurt(e, dmg, { aoe: true }); addFx({ ty: 'bolt', x: e.x, y: e.y, fx: u.x, fy: u.y, max: .3 }); }); if (tg.length) sfx('zap'); } break;
      case 'real': u.t += dt; if (u.t >= 4 && P.en.length) { u.t = 0; [-1, 0, 1].forEach(dr => { const r = u.r + dr; if (r >= 0 && r < ROWS) P.pr.push({ x: u.x + 30, y: tcy(r) - 8, vx: 380, vy: 0, dmg, col: '#ffd23a', ty: 'arrow', pierce: true, hit: [] }); }); sfx('shoot'); } break;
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
        else if (!m || m.used) { if (e.x < FX - 36) finish('lose'); }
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
  const x0 = u.x + 26, y0 = u.y - 8, tm = Math.max(.15, (t.x - x0) / vx), vy = Math.max(-260, Math.min(260, (t.y - 6 - y0) / tm));
  P.pr.push({ x: x0, y: y0, vx, vy, dmg, col, ty, slow, hit: [], maxx: ty === 'thorn' ? u.x + 380 : 0 }); sfx('shoot');
  addFx({ ty: 'spark', x: x0, y: y0, col, max: .25 });
}
function updProj(dt) {
  P.pr.forEach(p => {
    p.x += p.vx * dt; p.y += (p.vy || 0) * dt; p.trail = p.trail || []; p.trail.push([p.x, p.y]); if (p.trail.length > 7) p.trail.shift();
    P.en.forEach(e => {
      if (e.dead || p.hit.includes(e) || p.dead) return;
      if (Math.abs(e.x - p.x) < 26 && Math.abs(e.y - 8 - p.y) < 30) { hurt(e, p.dmg, { slow: p.slow }); p.hit.push(e); if (!p.pierce) p.dead = true; if (e.id !== 'x') sfx('hit'); }
    });
    if (p.x > VW + 30 || (p.maxx && p.x > p.maxx)) p.dead = true;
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
    if (m.x > VW + 40) { m.on = false; m.used = true; }
  });
}
function collect(d) {
  d.dead = true;
  if (d.kind === 'egg') { SAVE.miel += d.val; SAVE.st.eggs++; txtFx(d.x, d.y - 20, '🥚 +50 miel', '#ffd23a'); sfx('chest'); checkAch(); saveGame(); }
  else { P.nectar += d.val; txtFx(d.x, d.y - 20, '+' + d.val, '#ffe14a'); sfx('nectar'); }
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
    if (res === 'win') { info.tr = 22 + Math.floor(Math.random() * 8); info.miel = 80; info.gems = 1; SAVE.st.duelW++; mis('win', 1); }
    else { info.tr = -Math.min(SAVE.trophies, 14); info.miel = 20; SAVE.st.duelL++; }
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
const BTN = { speed: [510, 8, 48, 44], pause: [562, 8, 48, 44], shovel: [614, 8, 56, 44], miel: [680, 8, 52, 44], rayo: [736, 8, 52, 44], escudo: [792, 8, 52, 44], menu: [852, 8, 100, 44] };
const inR = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
const cardRect = i => [12 + i * 117, 468, 110, 68];
function usePower(k) {
  if (P.powers[k] > 0 || P.over) { sfx('error'); return; }
  sfx('power');
  if (k === 'miel') { P.honey = 6; P.powers.miel = 40; P.banner = { t: 1.6, text: '🍯 ¡Lluvia de miel!' }; }
  if (k === 'rayo') { P.powers.rayo = 55; P.shake = .5; P.en.forEach(e => { if (!e.dead) { hurt(e, 90, { aoe: true }); addFx({ ty: 'bolt', x: e.x, y: e.y, fx: e.x + rnd(-30, 30), fy: 0, max: .35 }); } }); P.banner = { t: 1.6, text: '⚡ ¡Tormenta de aguijones!' }; }
  if (k === 'escudo') { P.shield = 6; P.powers.escudo = 65; P.banner = { t: 1.6, text: '🛡️ ¡Escudo real!' }; }
}
function clickPlay(x, y) {
  if (inR(x, y, BTN.speed)) { P.speed = P.speed === 1 ? 2 : 1; sfx('click'); return; }
  if (inR(x, y, BTN.pause)) { P.paused = true; sfx('click'); UI.pause(); return; }
  if (inR(x, y, BTN.shovel)) { P.shovel = !P.shovel; P.sel = -1; sfx('click'); return; }
  if (inR(x, y, BTN.menu)) { P.paused = true; UI.pause(); return; }
  for (const k of ['miel', 'rayo', 'escudo']) if (inR(x, y, BTN[k])) { usePower(k); return; }
  if (P.kind === 'duel') for (let i = 0; i < 4; i++) { const r = [8 + (i % 2) * 42, 372 + ((i / 2) | 0) * 42, 38, 38]; if (inR(x, y, r)) { sendEmote(i); return; } }
  for (let i = 0; i < P.cards.length; i++) if (inR(x, y, cardRect(i))) { selectCard(i); return; }
  const d = P.drops.filter(d => Math.hypot(d.x - x, d.y - y) < 30).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (d) { collect(d); return; }
  const c = Math.floor((x - FX) / CW), r = Math.floor((y - FY) / CH);
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) { P.sel = -1; return; }
  const t = P.grid[r][c];
  if (P.shovel) { if (t.unit) { P.nectar += Math.floor(costOf(t.unit.id) / 2); removeUnit(t.unit); sfx('click'); } else if (t.pad) { t.pad = false; } return; }
  if (P.sel < 0) return;
  const card = P.cards[P.sel], id = card.id;
  if (card.cd > 0) { sfx('error'); txtFx(tcx(c), tcy(r), 'recargando', '#fff'); return; }
  if (P.nectar < costOf(id)) { sfx('error'); txtFx(tcx(c), tcy(r), 'poco néctar', '#f88'); return; }
  if (!canPlace(id, r, c)) { sfx('error'); return; }
  P.nectar -= costOf(id); card.cd = CARDS[id].cd; placeUnit(id, r, c); P.planted++; SAVE.st.planted++; mis('plant', 1); sfx('place'); P.sel = -1;
}
function selectCard(i) { P.sel = P.sel === i ? -1 : i; P.shovel = false; sfx('click'); }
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
  if (PL.sp <= 0) { PL.sp = Math.max(.25, .7 - (25 - PL.t) * .015); PL.fl.push({ x: rnd(60, VW - 60), y: rnd(90, VH - 60), age: 0, life: rnd(1.6, 2.6), gold: Math.random() < .12 }); }
  PL.fl.forEach(f => f.age += dt); PL.fl = PL.fl.filter(f => f.age < f.life);
  PL.fx.forEach(f => f.t += dt); PL.fx = PL.fx.filter(f => f.t < .7);
  if (PL.t <= 0) { const s = PL.score; scene = 'menu'; SAVE.st.polen += s; const m = s * 2; SAVE.miel += m; checkAch(); saveGame(); UI.polenEnd(s, m); PL = null; }
}
function clickPolen(x, y) {
  for (let i = PL.fl.length - 1; i >= 0; i--) { const f = PL.fl[i]; if (Math.hypot(f.x - x, f.y - y) < 36) { PL.score += f.gold ? 5 : 1; PL.fx.push({ x: f.x, y: f.y, t: 0, s: f.gold ? '+5' : '+1' }); PL.fl.splice(i, 1); sfx('nectar'); return; } }
}

// ---------------- DIBUJO ----------------
function text(s, x, y, size, col, al, st) {
  ctx.font = `bold ${size}px "Courier New",monospace`; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size / 4.5); ctx.strokeStyle = st || '#2a1608'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function chamfer(x, y, w, h, c) { ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h - c); ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath(); }
function shadeHex(hex, a) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => a > 0 ? v + (255 - v) * a : v * (1 + a)); return `rgb(${c.map(v => Math.max(0, Math.min(255, v | 0))).join(',')})`; }
function box(x, y, w, h, fill, bord) {
  chamfer(x - 3, y - 3, w + 6, h + 6, 6); ctx.fillStyle = bord || '#1e0f06'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shadeHex(fill, .28)); g.addColorStop(.5, fill); g.addColorStop(1, shadeHex(fill, -.32));
  chamfer(x, y, w, h, 4); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x + 4, y + 1, w - 8, 2);
}
function sprite(c, x, y, sc, flip, sx, sy) {
  const k = c.k || 1, w = c.width * sc / k, h = c.height * sc / k; sx = sx || 1; sy = sy || 1;
  ctx.save(); ctx.translate(x, y + h / 2); ctx.scale((flip ? -1 : 1) * sx, sy); ctx.drawImage(c, -w / 2, -h, w, h); ctx.restore();
}
function sprC(c, x, y, sc) { const k = c.k || 1, h = c.height * sc / k, w = c.width * sc / k; ctx.drawImage(c, x - w / 2, y - h / 2, w, h); }
function outlineCB(c, x, y, sc, col) { if (!SAVE.opt.cb) return; const t = tintOf(c, col), k = c.k || 1, w = c.width * sc / k, h = c.height * sc / k; [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(o => ctx.drawImage(t, x - w / 2 + o[0], y - h / 2 + o[1], w, h)); }
function hpBar(x, y, w, f, col) { ctx.fillStyle = '#1b1020'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 8); ctx.fillStyle = '#3a0a10'; ctx.fillRect(x - w / 2, y, w, 4); const g = ctx.createLinearGradient(0, y, 0, y + 4); g.addColorStop(0, shadeHex(col, .4)); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y, Math.max(0, w * f), 4); }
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
const DEPTH = [.95, 1, 1.07];
let hexPat = null;
function hexPattern() {
  if (hexPat) return hexPat; const c = document.createElement('canvas'); c.width = 28; c.height = 24; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,200,60,.16)'; g.lineWidth = 1.5;
  [[7, 6], [21, 18]].forEach(p => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.lineTo(p[0] + Math.cos(a) * 6.5, p[1] + Math.sin(a) * 6.5); } g.closePath(); g.stroke(); });
  return hexPat = ctx.createPattern(c, 'repeat');
}
function slotCenter(r, c) { return [tcx(c), tcy(r)]; }
function drawSlots() {
  const hc = Math.floor((mouse.x - FX) / CW), hr = Math.floor((mouse.y - FY) / CH), sel = P.sel >= 0 ? P.cards[P.sel].id : null;
  if (!sel && !P.shovel) return;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ok = sel ? canPlace(sel, r, c) : !!P.grid[r][c].unit, [x, y] = slotCenter(r, c), hov = hc === c && hr === r;
    ctx.save(); ctx.translate(x, y + 14); ctx.scale(1, .42);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); } ctx.closePath();
    if (ok) { ctx.fillStyle = hov ? 'rgba(255,240,150,.5)' : 'rgba(255,240,150,.12)'; ctx.fill(); ctx.strokeStyle = `rgba(255,235,140,${hov ? .95 : .45 + Math.sin(T * 4 + c) * .15})`; } else ctx.strokeStyle = 'rgba(255,90,90,.22)';
    ctx.lineWidth = hov ? 3 : 2; ctx.stroke(); ctx.restore();
    if (hov && sel && ok) { ctx.globalAlpha = .6; const id = sel; if (SP.bee[id]) wings(x, y - 6, 1, T * 30, 1); sprite(id === 'nenufar' ? SP.plant.nenufar : (SP.bee[id] || SP.plant[id]), x, y + 6 - 16, 4); ctx.globalAlpha = 1; }
  }
}
function drawUnit(u) {
  const ds = DEPTH[u.r], bob = Math.sin(T * 4 + u.c * 1.7 + u.r) * 1.6, x = u.x, isBee = !!SP.bee[u.id];
  const spr_ = u.id === 'hongo' && u.arm < 7 ? SP.plant.hongoSeed : (SP.bee[u.id] || SP.plant[u.id]);
  let sc = 4 * ds; if (u.id === 'obrera' && u.t > 7) sc *= 1 + Math.sin(T * 14) * .05;
  const born = Math.min(1, (T - u.born) * 5); const pop = born < 1 ? (.5 + .5 * born + Math.sin(born * 3.1) * .18) : 1;
  const fy = u.y + 24 * ds;
  shadow(x, fy + 2, 20 * ds, 5.5 * ds, .32);
  if (u.id === 'real') glow(x, fy - 26, 54, 'rgba(255,210,60,A)', .35 + Math.sin(T * 3) * .1);
  if (isBee) wings(x - 1, fy - 34 * ds + bob, 1, T * (u.frozen > 0 ? 0 : 34) + u.c, ds * .95);
  outlineCB(spr_, x, fy - 32 * ds, sc, '#3df');
  const sy = (1 + Math.sin(T * 4 + u.c) * .018) * pop, sx = (1 - Math.sin(T * 4 + u.c) * .012) * pop;
  sprite(spr_, x, fy - 64 * ds + bob, sc, false, sx, sy);
  if (u.frozen > 0) { ctx.globalAlpha = .5; sprite(tintOf(spr_, '#9fe8ff'), x, fy - 64 * ds + bob, sc, false, sx, sy); ctx.globalAlpha = 1; }
  if (u.poison > 0) { ctx.globalAlpha = .35; sprite(tintOf(spr_, '#6f3'), x, fy - 64 * ds + bob, sc, false, sx, sy); ctx.globalAlpha = 1; }
  if (u.buff > 1) sprC(SP.icon.star, x + 24, fy - 62, 2);
  if (u.combo) text('COMBO', x, fy - 74, 11, '#ffd23a');
  if (u.hp < u.max) hpBar(x, fy - 70 * ds, 38, u.hp / u.max, '#5fe85f');
}
function drawEnemy(e) {
  const d = ED[e.id], c = e.boss ? SP.boss[e.id] : SP.en[e.id], ds = DEPTH[e.row] || 1;
  const sc = (e.boss ? 4.4 : e.elite ? 5.4 : 4) * ds, wob = Math.sin(e.t * (d.wob ? 5 : 8)) * (d.wob ? 8 : 1.8), hover = e.air ? 22 : 0;
  const fy = e.y + 24 * ds + (P.w === 1 && W_().water.includes(e.row) && !e.air ? 8 : 0), h = c.height * sc / (c.k || 1);
  shadow(e.x, fy + 2, (e.boss ? 40 : 20) * ds * (e.air ? .7 : 1), (e.boss ? 9 : 5.5) * ds, e.air ? .2 : .34);
  if (e.boss) glow(e.x, fy - 40, 90, 'rgba(255,60,60,A)', .22 + Math.sin(T * 4) * .06);
  const lean = Math.sin(e.t * 8) * .035;
  ctx.save(); ctx.translate(e.x, fy - hover - wob); ctx.rotate(e.air ? Math.sin(e.t * 5) * .06 : lean);
  if (e.id === 'avispa' || e.id === 'zombi') wings(0, -h * .72, -1, T * 38 + e.t, ds * .95);
  const x0 = e.x; ctx.translate(-e.x, -(fy - hover - wob));
  outlineCB(c, e.x, fy - hover - wob - h / 2, sc, '#f80');
  sprite(c, e.x, fy - hover - wob - h, sc, false, 1 + Math.sin(e.t * 8) * .02, 1 - Math.sin(e.t * 8) * .02);
  const ty = fy - hover - wob - h;
  if (e.flash > 0) { ctx.globalAlpha = .75; sprite(tintOf(c, '#fff'), e.x, ty, sc); ctx.globalAlpha = 1; }
  else if (e.slowT > 0 || e.webT > 0 || P.honey > 0) { ctx.globalAlpha = .4; sprite(tintOf(c, P.honey > 0 ? '#ffb81f' : '#6cf'), e.x, ty, sc); ctx.globalAlpha = 1; }
  if (e.inv > 0) { ctx.globalAlpha = .5 + Math.sin(T * 20) * .2; sprite(tintOf(c, '#ffe14a'), e.x, ty, sc); ctx.globalAlpha = 1; }
  if (e.reviveT > 0) { ctx.globalAlpha = .5; sprite(tintOf(c, '#000'), e.x, ty, sc); ctx.globalAlpha = 1; }
  ctx.restore();
  const top = fy - hover - wob - h;
  if (e.elite) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(e.x - 10, top - 4, 20, 5); ctx.fillRect(e.x - 10, top - 10, 4, 6); ctx.fillRect(e.x - 2, top - 13, 4, 9); ctx.fillRect(e.x + 6, top - 10, 4, 6); }
  if (e.boss || e.hp < e.max) hpBar(e.x, top - (e.elite ? 16 : 6), e.boss ? 90 : 38, e.hp / e.max, e.boss ? '#ff5050' : '#ff6a5a');
  if (e.boss) text(d.n, e.x, top - 18, 12, '#ffd23a');
}
function drawFxList() {
  P.fx.forEach(f => {
    const k = f.t / f.max;
    if (f.ty === 'text') { ctx.globalAlpha = Math.min(1, 2 - 2 * k); text(f.s, f.x, f.y - k * 34, 15, f.col); ctx.globalAlpha = 1; }
    else if (f.ty === 'puff') { ctx.globalAlpha = 1 - k; const g = ctx.createRadialGradient(f.x + f.vx * f.t, f.y + f.vy * f.t, 0, f.x + f.vx * f.t, f.y + f.vy * f.t, 6 + k * 10); g.addColorStop(0, f.col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(f.x + f.vx * f.t - 18, f.y + f.vy * f.t - 18, 36, 36); ctx.globalAlpha = 1; }
    else if (f.ty === 'boom') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.rad * (.3 + k * .8)); g.addColorStop(0, '#fff6c0'); g.addColorStop(.4, '#ffa030'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - f.rad * 1.2, f.y - f.rad * 1.2, f.rad * 2.4, f.rad * 2.4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 * (1 - k); ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rad * k * 1.1, f.rad * k * .5, 0, 0, 6.3); ctx.stroke(); ctx.restore(); }
    else if (f.ty === 'slash') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 14 + k * 8, -1.2, 1.2); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.ty === 'spark') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; glow(f.x, f.y, 16, 'rgba(255,230,120,A)', 1); ctx.restore(); }
    else if (f.ty === 'heal') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7fff8f'; const y = f.y - k * 24; ctx.fillRect(f.x - 2, y - 7, 4, 14); ctx.fillRect(f.x - 7, y - 2, 14, 4); ctx.globalAlpha = 1; }
    else if (f.ty === 'bolt') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; for (const [w, col] of [[8, 'rgba(120,180,255,.5)'], [3, '#fff7a0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let x = f.fx, y = f.fy; ctx.moveTo(x, y); for (let i = 1; i <= 6; i++) ctx.lineTo(x + (f.x - x) * i / 6 + rnd(-9, 9), y + (f.y - y) * i / 6); ctx.stroke(); } ctx.restore(); }
    else if (f.ty === 'web') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col || '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.tx, f.ty2); ctx.stroke(); ctx.globalAlpha = 1; }
  });
}
function drawProj() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  P.pr.forEach(p => {
    (p.trail || []).forEach((t, i, a) => { ctx.globalAlpha = i / a.length * .5; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(t[0], t[1], 2 + i * .3, 0, 6.3); ctx.fill(); });
    ctx.globalAlpha = 1; glow(p.x, p.y, 16, p.ty === 'magic' ? 'rgba(190,120,255,A)' : 'rgba(255,220,90,A)', .8);
  });
  ctx.restore();
  P.pr.forEach(p => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy || 0, p.vx)); ctx.fillStyle = '#1b1020'; ctx.fillRect(-9, -3, 18, 6); ctx.fillStyle = p.ty === 'magic' ? '#e0c0ff' : '#fff7b0'; if (p.ty === 'magic') { ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.3); ctx.fill(); } else ctx.fillRect(-8, -2, 16, 4); ctx.restore(); });
}
function drawDrops() {
  P.drops.forEach(d => {
    const bob = Math.sin(T * 4 + d.ph) * 3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(d.x, d.y + bob, 30, d.kind === 'firefly' ? 'rgba(216,255,74,A)' : 'rgba(255,200,60,A)', .5 + Math.sin(T * 6 + d.ph) * .15); ctx.restore();
    if (d.kind === 'nectar') { sprC(SP.icon.drop, d.x, d.y + bob, 3.4); const k = d.life - d.age; if (k < 3 && ((T * 8) | 0) % 2) { ctx.globalAlpha = .4; sprC(SP.icon.drop, d.x, d.y + bob, 3.8); ctx.globalAlpha = 1; } }
    else if (d.kind === 'firefly') sprC(SP.icon.firefly, d.x, d.y, 3);
    else if (d.kind === 'egg') sprC(SP.icon.egg, d.x, d.y + bob, 3.4);
  });
}
function drawWeather() {
  const wt = P.weather;
  if (wt === 'lluvia') { ctx.fillStyle = 'rgba(20,40,90,.14)'; ctx.fillRect(0, 0, VW, VH); ctx.strokeStyle = 'rgba(200,225,255,.65)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 97 + T * 140) % VW, y = (i * 53 + T * 560) % VH; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); } ctx.stroke(); }
  if (wt === 'viento') { ctx.fillStyle = 'rgba(130,210,90,.85)'; for (let i = 0; i < 22; i++) { const x = VW - ((i * 131 + T * 280) % (VW + 60)), y = 80 + (i * 71 + Math.sin(T * 2 + i) * 30) % 360; ctx.save(); ctx.translate(x, y); ctx.rotate(T * 3 + i); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); } }
  if (P.w === 2 && (wt === 'arena' || P.storm > 0)) { ctx.fillStyle = 'rgba(220,160,80,.24)'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = 'rgba(245,215,150,.7)'; for (let i = 0; i < 120; i++) { const x = VW - ((i * 113 + T * 460) % (VW + 40)), y = (i * 61) % VH; ctx.fillRect(x, y, 14, 2); } }
  if (P.honey > 0) { ctx.fillStyle = 'rgba(255,184,31,.12)'; ctx.fillRect(0, 0, VW, VH); }
  if (P.shield > 0) { ctx.strokeStyle = 'rgba(120,220,255,.8)'; ctx.lineWidth = 5; ctx.strokeRect(FX - 6, FY - 4, COLS * CW + 12, ROWS * CH + 8); ctx.fillStyle = 'rgba(120,220,255,.08)'; ctx.fillRect(FX - 6, FY - 4, COLS * CW + 12, ROWS * CH + 8); }
}
function drawDark() {
  mctx.globalCompositeOperation = 'source-over'; mctx.clearRect(0, 0, VW, VH); mctx.fillStyle = 'rgba(3,6,24,.8)'; mctx.fillRect(0, 0, VW, VH);
  mctx.globalCompositeOperation = 'destination-out';
  const L = (x, y, r) => { const g = mctx.createRadialGradient(x, y, r * .12, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); mctx.fillStyle = g; mctx.fillRect(x - r, y - r, r * 2, r * 2); };
  P.units.forEach(u => L(u.x, u.y, ['obrera', 'sanadora', 'florista', 'real', 'rayo'].includes(u.id) ? 105 : 70));
  P.drops.forEach(d => { if (d.kind !== 'egg') L(d.x, d.y, 70); });
  P.fx.forEach(f => { if (f.ty === 'boom') L(f.x, f.y, f.rad * 1.3); });
  P.pr.forEach(p => L(p.x, p.y, 45));
  L(70, 300, 170); L(mouse.x, mouse.y, 120);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(mask, 0, 0, VW, VH); ctx.imageSmoothingEnabled = false;
}
function drawSky() {
  const B = BG[P.w]; ctx.drawImage(B.sky, 0, 0, VW, VH);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (P.w === 0 || P.w === 2) glow(262, 36 * 3 / 3 + 0, 150, P.w === 2 ? 'rgba(255,170,60,A)' : 'rgba(255,240,150,A)', .55 + Math.sin(T) * .05);
  if (P.w === 3) glow(258 * 3 / 3, 36, 120, 'rgba(180,200,255,A)', .35 + Math.sin(T * .8) * .05);
  ctx.restore();
  if (P.w === 0 || P.w === 1) CLOUDS.forEach((c, i) => { const x = ((T * (4 + i * 1.5) + i * 330) % (VW + 260)) - 130; ctx.globalAlpha = .92; sprC(c, x, 78 + (i * 41 % 64), 3.4 + i * .5); ctx.globalAlpha = 1; });
  if (P.w === 3) { ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { ctx.globalAlpha = .4 + Math.sin(T * 2 + i * 7) * .4; ctx.fillRect((i * 97) % VW, 60 + (i * 53) % 150, 2, 2); } ctx.globalAlpha = 1; }
}
function drawAmbient() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (P.w === 0) { ctx.fillStyle = 'rgba(255,245,170,.07)'; for (let i = 0; i < 4; i++) { const x = 760 - i * 150 + Math.sin(T * .5 + i) * 20; ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x + 50, 56); ctx.lineTo(x - 260, 262); ctx.lineTo(x - 360, 262); ctx.fill(); } }
  if (P.w === 1) { ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let r = 0; r < ROWS; r++) if (W_().water.includes(r)) for (let k = 0; k < 26; k++) { const x = FX + ((k * 71 + T * 30) % (COLS * CW)), y = FY + r * CH + 6 + (k * 19) % 52; ctx.fillRect(x, y, 14 + (k % 3) * 6, 2); } for (let k = 0; k < 30; k++) ctx.fillRect(((k * 83 + T * 40) % VW), 190 + (k * 17) % 70, 16, 2); }
  if (P.w === 2) { ctx.fillStyle = 'rgba(255,170,60,.05)'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = 'rgba(255,220,150,.5)'; for (let i = 0; i < 24; i++) ctx.fillRect(VW - ((i * 137 + T * 60) % VW), 120 + (i * 43) % 330, 2, 2); }
  if (P.w === 3) { for (let i = 0; i < 14; i++) { const x = (i * 211 + Math.sin(T * .6 + i) * 40) % VW, y = 90 + (i * 67 + Math.cos(T * .5 + i) * 30) % 360; glow(x, y, 16, 'rgba(180,255,120,A)', .5 + Math.sin(T * 3 + i) * .3); } }
  glow(84, 290, 70, 'rgba(255,190,60,A)', .3 + Math.sin(T * 2) * .08);
  ctx.restore();
}
function drawHiveBees() { for (let i = 0; i < 4; i++) { const a = T * (.9 + i * .2) + i * 1.7, x = 80 + Math.cos(a) * (46 + i * 8), y = 245 + Math.sin(a * 1.3) * 28 + i * 8; wings(x, y - 6, Math.cos(a) > 0 ? -1 : 1, T * 38 + i, .8); sprite(SP.bee.obrera, x, y - 26, 2.4, Math.sin(a) < 0 || true ? Math.cos(a - .1) < 0 : false); } }
function drawFore() {
  const cols = [['#2f8f3f', '#58c564'], ['#4a7a3a', '#7aaa5a'], ['#b8944a', '#e0bc78'], ['#10343a', '#2a6a70']][P.w];
  for (let i = 0; i < 110; i++) { const x = i * 9 + (i * 7 % 5), h = 12 + (i * 13 % 11), sw = Math.sin(T * 1.7 + i * .7) * 3.5; ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.moveTo(x - 3, 463); ctx.lineTo(x + sw, 463 - h); ctx.lineTo(x + 3, 463); ctx.fill(); }
  const g = ctx.createRadialGradient(VW / 2, VH / 2, 220, VW / 2, VH / 2, 640); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,25,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
}
function drawHUD() {
  const tg = ctx.createLinearGradient(0, 0, 0, 56); tg.addColorStop(0, '#7a5028'); tg.addColorStop(1, '#3a2410'); ctx.fillStyle = tg; ctx.fillRect(0, 0, VW, 56); ctx.fillStyle = hexPattern(); ctx.fillRect(0, 0, VW, 56);
  const gg = ctx.createLinearGradient(0, 54, 0, 57); gg.addColorStop(0, '#ffe27a'); gg.addColorStop(1, '#b8780a'); ctx.fillStyle = gg; ctx.fillRect(0, 53, VW, 4);
  const sh = ctx.createLinearGradient(0, 57, 0, 80); sh.addColorStop(0, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 57, VW, 24);
  box(8, 8, 132, 38, '#fff0c0'); glow(34, 27, 26, 'rgba(255,200,60,A)', .5); sprC(SP.icon.drop, 34, 28, 3.2); text(String(Math.floor(P.nectar)), 130, 28, 24, '#c46a00', 'right', '#fff');
  box(152, 12, 250, 28, '#2a1a0a');
  if (P.kind === 'story') {
    const f = Math.min(1, P.t / P.L.dur), g = ctx.createLinearGradient(0, 12, 0, 40); g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#e09a10'); ctx.fillStyle = g; ctx.fillRect(152, 12, 250 * f, 28);
    P.L.flags.forEach(ft => { const fx = 152 + 250 * ft / P.L.dur; ctx.fillStyle = '#e03030'; ctx.fillRect(fx, 4, 3, 14); ctx.fillRect(fx - 8, 4, 8, 6); });
    text(`Nivel ${P.w + 1}-${P.l}`, 277, 27, 14, '#fff'); wings(152 + 250 * f, 17, 1, T * 30, .6); sprite(SP.bee.obrera, 152 + 250 * f, 8, 1.6);
  } else if (P.kind === 'duel') { ctx.fillStyle = '#e03030'; ctx.fillRect(152, 12, 250 * P.rival / 100, 28); text(`${P.rivalName} 🏆${P.rivalTr}`, 277, 27, 13, '#fff'); }
  else text(`OLEADA ${P.wave}  ·  ${P.kills} kills`, 277, 27, 14, '#ffd23a', 'center');
  text({ sol: 'SOL', lluvia: 'LLUVIA', viento: 'VIENTO', arena: 'ARENA' }[P.weather], 454, 28, 13, { sol: '#ffe14a', lluvia: '#9cf', viento: '#cfc', arena: '#fc8' }[P.weather], 'center');
  const B = (k, label, on, cdv, cdmax, col) => { const r = BTN[k]; box(r[0], r[1], r[2], r[3], on ? '#ffcf2e' : col || '#e8d8a8'); text(label, r[0] + r[2] / 2, r[1] + (cdmax ? 14 : 22), cdmax ? 11 : 14, on ? '#3a2410' : '#fff'); if (cdmax) { if (cdv <= 0) text(k === 'miel' ? 'Q' : k === 'rayo' ? 'W' : 'E', r[0] + r[2] / 2, r[1] + 32, 13, '#ffe680'); if (cdv > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(r[0], r[1] + r[3] * (1 - cdv / cdmax), r[2], r[3] * cdv / cdmax); text(Math.ceil(cdv) + '', r[0] + r[2] / 2, r[1] + 24, 14, '#fff'); } } };
  B('speed', P.speed + 'x', P.speed === 2, 0, 0, '#6a8a3a'); B('pause', 'II', false, 0, 0, '#6a8a3a'); B('shovel', 'PALA', P.shovel, 0, 0, '#8a5a2a');
  B('miel', 'MIEL', false, P.powers.miel, 40, '#c98a10'); B('rayo', 'RAYO', false, P.powers.rayo, 55, '#4a6ad0'); B('escudo', 'ESCUDO', false, P.powers.escudo, 65, '#3a9ad0'); B('menu', 'MENÚ', false, 0, 0, '#a04a3a');
  // barra de cartas
  const cg = ctx.createLinearGradient(0, 462, 0, 540); cg.addColorStop(0, '#6a4420'); cg.addColorStop(1, '#2e1c0c'); ctx.fillStyle = cg; ctx.fillRect(0, 462, VW, 78); ctx.fillStyle = hexPattern(); ctx.fillRect(0, 462, VW, 78);
  const g2 = ctx.createLinearGradient(0, 461, 0, 464); g2.addColorStop(0, '#ffe27a'); g2.addColorStop(1, '#b8780a'); ctx.fillStyle = g2; ctx.fillRect(0, 461, VW, 4);
  P.cards.forEach((c, i) => {
    const r = cardRect(i), cost = costOf(c.id), ok = P.nectar >= cost && c.cd <= 0, sel = P.sel === i, rc = RARC[CARDS[c.id].r];
    if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r[0] + r[2] / 2, r[1] + r[3] / 2, 80, 'rgba(255,225,80,A)', .5); ctx.restore(); }
    box(r[0], r[1] + (sel ? -4 : 0), r[2], r[3], ok ? '#fff6d8' : '#b0a488', sel ? '#ffe14a' : rc);
    const y0 = r[1] + (sel ? -4 : 0), s = SP.bee[c.id] || SP.plant[c.id];
    shadow(r[0] + 32, y0 + 54, 18, 4.5, .3); sprite(s, r[0] + 32, y0 + 6, 3.6);
    text(CARDS[c.id].n.replace('Abeja ', ''), r[0] + r[2] - 5, y0 + 11, 10, '#3a2410', 'right', '#fff6d8');
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(r[0] + r[2] - 18, y0 + 46, 15, 0, 6.3); ctx.fill(); ctx.fillStyle = P.nectar >= cost ? '#ffb81f' : '#a03030'; ctx.beginPath(); ctx.arc(r[0] + r[2] - 18, y0 + 46, 13, 0, 6.3); ctx.fill();
    text(String(cost), r[0] + r[2] - 18, y0 + 47, cost >= 100 ? 12 : 14, '#fff', 'center');
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(r[0] + 10, y0 + 12, 8, 0, 6.3); ctx.fill(); text(String(i + 1), r[0] + 10, y0 + 13, 11, '#ffe680', 'center');
    if (c.cd > 0) { ctx.save(); chamfer(r[0], y0, r[2], r[3], 4); ctx.clip(); ctx.fillStyle = 'rgba(10,5,25,.62)'; ctx.beginPath(); ctx.moveTo(r[0] + r[2] / 2, y0 + r[3] / 2); ctx.arc(r[0] + r[2] / 2, y0 + r[3] / 2, 90, -Math.PI / 2, -Math.PI / 2 + 6.283 * (c.cd / CARDS[c.id].cd)); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (W_().costMult > 1) text('+50%', r[0] + r[2] - 5, y0 + r[3] - 6, 9, '#c00', 'right', '#fff');
  });
  if (P.kind === 'duel') {
    for (let i = 0; i < 4; i++) { const r = [8 + (i % 2) * 42, 372 + ((i / 2) | 0) * 42, 38, 38]; box(r[0], r[1], r[2], r[3], '#fff3c4'); text(EMOTES[i], r[0] + 19, r[1] + 20, 20, '#000'); }
    if (P.emote) { P.emote.t -= .016; text(P.emote.me, 70, 340, 26, '#fff'); if (P.emote.bot) text(P.emote.bot, 880, 90, 30, '#fff'); if (P.emote.t <= 0) P.emote = null; }
  }
  if (P.banner) { const b = P.banner, a = Math.min(1, b.t * 2); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 130, 0, 190); g.addColorStop(0, 'rgba(20,8,30,0)'); g.addColorStop(.5, 'rgba(20,8,30,.75)'); g.addColorStop(1, 'rgba(20,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 120, VW, 80); ctx.fillStyle = '#ffd23a'; ctx.fillRect(VW / 2 - 260, 128, 520, 2); ctx.fillRect(VW / 2 - 260, 190, 520, 2); text(b.text, VW / 2, 160, 30, '#ffd23a', 'center'); ctx.globalAlpha = 1; }
  if (SAVE.opt.tut && P.kind === 'story' && P.w === 0 && P.l <= 3 && P.t < 55) {
    const tips = ['Elige una carta abajo y haz clic en el camino. ¡Empieza con ABEJAS OBRERAS para producir néctar!', 'Recoge las gotas de néctar pasando el ratón. Pon ARQUERAS: disparan a todo el camino.', 'Las ABEJAS ESCUDO bloquean el paso. ¡Y usa los poderes Q W E de la Reina!'];
    ctx.fillStyle = 'rgba(20,8,30,.72)'; ctx.fillRect(110, 72, 740, 26); text(tips[P.l - 1], VW / 2 + 40, 86, 13, '#fff', 'center');
  }
  if (P.paused) text('PAUSA', VW / 2, 250, 50, '#fff', 'center');
}
function drawPlay() {
  ctx.save();
  if (P.shake > 0) ctx.translate(rnd(-4, 4), rnd(-4, 4));
  drawSky(); ctx.drawImage(BG[P.w].front, 0, 0, VW, VH);
  drawAmbient(); drawHiveBees();
  P.mow.forEach(m => { if (m.used && !m.on) return; shadow(m.x, tcy(m.r) + 26, 18, 5, .3); wings(m.x, tcy(m.r) - 8, 1, T * 40, .9); sprite(SP.bee.kamikaze, m.x, tcy(m.r) - 32, m.on ? 3.6 : 3.2); });
  P.units.forEach(u => { if (u.id === 'nenufar') return; }); 
  drawSlots();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (P.grid[r][c].pad) { shadow(tcx(c), tcy(r) + 26, 28, 7, .25); sprC(SP.plant.nenufar, tcx(c), tcy(r) + 16, 5.2); }
  const ents = P.units.map(o => ({ y: o.y, f: () => drawUnit(o) })).concat(P.en.map(o => ({ y: o.y + .1, f: () => drawEnemy(o) })));
  ents.sort((a, b) => a.y - b.y).forEach(o => o.f());
  drawProj(); drawFxList();
  drawFore(); drawWeather();
  if (W_().dark) drawDark();
  drawDrops();
  ctx.restore();
  drawHUD();
  if (W_().dark) { ctx.strokeStyle = 'rgba(255,240,150,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 12, 0, 6.3); ctx.stroke(); }
}
// ---- menú animado ----
const menuBees = []; for (let i = 0; i < 9; i++) menuBees.push({ x: rnd(0, VW), y: rnd(80, 480), vx: rnd(30, 70), vy: 0, t: rnd(0, 6), k: pick(Object.keys(BEE_DEF)) });
let MENU_W = 0; setInterval(() => { if (scene === 'menu') MENU_W = (MENU_W + 1) % 4; }, 15000);
function drawMenuBG() {
  const w = MENU_W, B = BG[w]; ctx.drawImage(B.sky, 0, 0, VW, VH);
  if (w < 2) CLOUDS.forEach((c, i) => { const x = ((T * (6 + i * 2) + i * 330) % (VW + 260)) - 130; sprC(c, x, 90 + i * 40, 3.6 + i * .5); });
  ctx.drawImage(B.front, 0, 0, VW, VH); ctx.fillStyle = w === 3 ? 'rgba(0,0,20,.2)' : 'rgba(255,255,255,.06)'; ctx.fillRect(0, 0, VW, VH);
  menuBees.forEach(b => { b.t += .016; b.x += (b.pop ? 0 : b.vx) * .016; b.y += (b.pop ? b.vy : Math.sin(b.t * 2) * .5) * (b.pop ? .016 : 1); if (b.pop && b.t > 1.2) b.dead = true; if (b.x > VW + 40) b.x = -40; shadow(b.x, b.y + 4, 16, 4, .15); wings(b.x, b.y - 22, 1, T * 36 + b.t, 1); sprite(SP.bee[b.k || 'obrera'], b.x, b.y - 30, 4); });
  for (let i = menuBees.length - 1; i >= 0; i--) if (menuBees[i].dead) menuBees.splice(i, 1);
}
function drawPolen() {
  ctx.drawImage(BG[0].sky, 0, 0, VW, VH); ctx.drawImage(BG[0].front, 0, 0, VW, VH); ctx.fillStyle = 'rgba(100,200,80,.45)'; ctx.fillRect(0, 56, VW, VH - 56);
  ctx.fillStyle = '#3a2410'; ctx.fillRect(0, 0, VW, 56); text('POLEN: ' + PL.score, 20, 28, 28, '#ffe14a'); text('TIEMPO ' + Math.ceil(PL.t), VW - 20, 28, 28, '#fff', 'right');
  PL.fl.forEach(f => { const s = 4 + Math.sin(f.age * 6) * .3; glow(f.x, f.y, 40, f.gold ? 'rgba(255,220,60,A)' : 'rgba(255,150,200,A)', .5); sprC(f.gold ? tintOf(SP.icon.flower, '#ffd23a') : SP.icon.flower, f.x, f.y, s); });
  PL.fx.forEach(f => text(f.s, f.x, f.y - f.t * 40, 20, '#fff'));
  wings(mouse.x, mouse.y - 6, 1, T * 36, 1); sprite(SP.bee.obrera, mouse.x, mouse.y - 32, 4);
}
function frame(ts) {
  const dt = Math.min(.05, (ts - lastT) / 1000 || 0); lastT = ts; T += dt;
  try {
    update(dt);
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, VW, VH);
    if (scene === 'play' && P) drawPlay();
    else if (scene === 'polen' && PL) drawPolen();
    else drawMenuBG();
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
