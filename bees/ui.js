'use strict';
// ================= GUARDADO =================
const KEY = 'bees_save_v1';
const DEF = () => ({
  v: 1, name: 'Abejita', skin: 'default', hat: 0, miel: 150, gems: 5, trophies: 0,
  own: { obrera: 1, guerrera: 1, arquera: 1, escudo: 1, nenufar: 1 }, deck: ['obrera', 'guerrera', 'arquera', 'escudo', 'nenufar'],
  prog: {}, skins: ['default'], larva: false,
  st: { kills: 0, wins: 0, losses: 0, planted: 0, bosses: 0, eggs: 0, duelW: 0, duelL: 0, polen: 0, endlessBest: 0, played: 0 },
  ach: {}, daily: { last: '', streak: 0 }, missions: { day: '', prog: {}, claimed: {}, goals: {} },
  opt: { music: .5, sfx: .7, cb: false, tut: true, speed: 1 }, seen: {}, clan: { name: 'Los Zumbadores', donated: 0 }
});
let SAVE = DEF();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const d = DEF(); SAVE = Object.assign(d, s); SAVE.st = Object.assign(d.st, s.st); SAVE.opt = Object.assign(d.opt, s.opt); } } catch (e) { }
function saveGame() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } }
const today = () => new Date().toISOString().slice(0, 10);
function ensureMissions() {
  if (SAVE.missions.day !== today()) { const s = +today().replace(/-/g, '') % 7; SAVE.missions = { day: today(), prog: {}, claimed: {}, goals: { kill: 30 + s * 5, win: 2, plant: 20 + s * 2 } }; saveGame(); }
}
const MIS = { kill: { n: 'Derrota enemigos', e: '💥', rew: { miel: 80 } }, win: { n: 'Gana niveles o duelos', e: '🏆', rew: { gems: 2 } }, plant: { n: 'Planta abejas', e: '🐝', rew: { miel: 60 } }, boss: { n: 'Derrota un jefe', e: '👹', rew: { gems: 3 }, goal: 1 } };
function mis(id, n) { ensureMissions(); SAVE.missions.prog[id] = (SAVE.missions.prog[id] || 0) + n; }
function missionList() { ensureMissions(); const g = SAVE.missions.goals; return [['kill', g.kill], ['win', g.win], ['plant', g.plant], ['boss', 1]]; }
function checkAch() {
  ACH.forEach(a => { if (!SAVE.ach[a.id] && a.ok(SAVE)) { SAVE.ach[a.id] = 1; SAVE.gems += a.gem; if (a.id === 'first') SAVE.larva = true; toast(`${a.e} ¡Logro: ${a.n}! +${a.gem}💎`); } });
}
function toast(s) { const t = document.getElementById('toast'); const d = document.createElement('div'); d.className = 'tst'; d.textContent = s; t.appendChild(d); setTimeout(() => d.remove(), 3500); }
// ================= UTILIDADES UI =================
const urlCache = {};
function sUrl(kind, id) { const k = kind + id + SP.built; if (!urlCache[k]) urlCache[k] = (id === undefined ? SP[kind] : SP[kind][id]).toDataURL(); return urlCache[k]; }
const elderImg = () => `<img class="px" src="${sUrl('elder')}">`;
const elderSays = t => `<div class="eldrow">${elderImg()}<p>👴 <b>Anciano:</b> ${t}</p></div>`;
const cardImg = id => `<img class="px" src="${SP.bee[id] ? sUrl('bee', id) : sUrl('plant', id)}">`;
const enImg = id => `<img class="px" src="${ED[id].boss ? sUrl('boss', id) : sUrl('en', id)}">`;
const $ = s => document.querySelector(s);
const scr = $('#screen'), mod = $('#modal');
const unlockedWorld = w => w === 0 || !!SAVE.prog[(w - 1) + '-10'] || SAVE.cheat;
const unlockedLevel = (w, l) => (l === 1 ? unlockedWorld(w) : !!SAVE.prog[w + '-' + (l - 1)]) || SAVE.cheat;
function chip() { const lg = leagueOf(SAVE.trophies); return `<div class="chip"><b>${HATS[SAVE.hat]}🐝 ${SAVE.name}</b><span>${lg[2]} ${lg[1]} · 🏆${SAVE.trophies}</span><span>🍯 ${SAVE.miel}</span><span>💎 ${SAVE.gems}</span></div>`; }
function setScreen(html, back) { mod.innerHTML = ''; mod.className = ''; scr.className = 'on'; scr.innerHTML = (back ? `<button class="back" data-a="${back}">⬅ Volver</button>` : '') + chip() + html; }
function showModal(html) { mod.className = 'on'; mod.innerHTML = `<div class="panel mdl">${html}</div>`; }
function hideModal() { mod.className = ''; mod.innerHTML = ''; }
const UI = {
  pause() { showModal(`<h2>⏸️ PAUSA</h2><button class="btn big" data-a="resume">▶ Continuar</button><button class="btn" data-a="restart">🔄 Reiniciar nivel</button><button class="btn red" data-a="quit">🚪 Salir al menú</button>`); },
  end(i) {
    let h = '';
    if (i.kind === 'story' && i.res === 'win') {
      h = `<h2>🏆 ¡NIVEL SUPERADO!</h2>${elderSays(pick(WIN_LINES))}<div class="stars">${[1, 2, 3].map(s => s <= i.stars ? '⭐' : '☆').join('')}</div>
        <p>${i.stars === 3 ? '¡Perfecto! Sin perder zánganos.' : 'Zánganos guardianes usados: ' + i.lost}</p>
        <p>Enemigos derrotados: <b>${i.kills}</b></p><p>🍯 +${i.miel} ${i.gems ? ' · 💎 +' + i.gems : ''}</p>
        ${i.unlock ? `<div class="newcard">🎁 ¡Nueva carta! ${CARDS[i.unlock].e} <b>${CARDS[i.unlock].n}</b></div>` : ''}
        ${i.final ? '<p class="gold">👑 ¡Derrotaste a la Reina Oscura y salvaste la colmena! ¡ERES LA REINA DE LA COLMENA! 🎉</p>' : ''}
        ${i.l < 10 ? `<button class="btn big" data-a="next" data-v="${i.w}-${i.l + 1}">➡ Siguiente nivel</button>` : (i.w < 3 ? `<button class="btn big" data-a="worlds">🗺️ ¡Siguiente mundo!</button>` : '')}
        <button class="btn" data-a="next" data-v="${i.w}-${i.l}">🔄 Repetir</button><button class="btn" data-a="levels" data-v="${i.w}">🗺️ Mapa</button>`;
    } else if (i.kind === 'story') {
      h = `<h2>💀 ¡LA COLMENA CAYÓ!</h2>${elderSays(pick(LOSE_LINES))}<p>Los insectos derribaron tu colmena...</p><p>🍯 +${i.miel}</p>
        <button class="btn big" data-a="next" data-v="${i.w}-${i.l}">🔄 Reintentar</button><button class="btn" data-a="levels" data-v="${i.w}">🗺️ Mapa</button><p class="small">Consejo: mejora tus cartas en 🃏 Mazo o prueba otra combinación.</p>`;
    } else if (i.kind === 'endless') {
      h = `<h2>♾️ FIN DEL INFINITO</h2><p>Llegaste a la oleada <b>${i.score}</b></p><p>Récord: <b>${SAVE.st.endlessBest}</b></p><p>🍯 +${i.miel}</p><button class="btn big" data-a="endless" data-v="${i.w}">🔄 Otra vez</button><button class="btn" data-a="main">🏠 Menú</button>`;
    } else {
      h = i.res === 'win' ? `<h2>⚔️ ¡VICTORIA!</h2><p>🏆 +${i.tr} copas · 🍯 +${i.miel} · 💎 +${i.gems}</p>` : `<h2>😭 DERROTA</h2><p>🏆 ${i.tr} copas · 🍯 +${i.miel}</p>`;
      h += `<button class="btn big" data-a="duel">⚔️ Otro duelo</button><button class="btn" data-a="main">🏠 Menú</button>`;
    }
    showModal(h);
  },
  polenEnd(s, m) { setScreen(''); showModal(`<h2>🌼 ¡Tiempo!</h2><p>Recogiste <b>${s}</b> de polen</p><p>🍯 +${m}</p><button class="btn big" data-a="polen">🔄 Otra vez</button><button class="btn" data-a="main">🏠 Menú</button>`); }
};
// ================= PANTALLAS =================
function main() {
  musicPlay(4); ensureMissions();
  const dailyReady = SAVE.daily.last !== today(), mReady = missionList().some(([id, g]) => (SAVE.missions.prog[id] || 0) >= g && !SAVE.missions.claimed[id]);
  setScreen(`<div class="logo"><div class="l1">BEE'S</div><div class="l2">🐝 Defiende la Colmena 🍯</div></div>
    <div class="eld">${elderImg()}<br><div class="sp">${pick(['¡Bienvenida, mi Reina! Tu colmena te espera. 🍯','Los insectos no descansan... ¡ni tú!','Recuerda: ¡las obreras son la base de todo!','¿Lista para defender el panal, Majestad?'])}</div></div>
    <div class="menu">
      <button class="btn huge" data-a="play">▶ JUGAR</button>
      <div class="row"><button class="btn" data-a="deck">🃏 Mazo</button><button class="btn" data-a="shop">🛒 Tienda</button></div>
      <div class="row"><button class="btn" data-a="profile">👤 Perfil</button><button class="btn" data-a="clan">🐝 Colmena</button></div>
      <button class="btn" data-a="opts">⚙️ Opciones</button>
    </div>
    <div class="side"><button class="btn sm" data-a="tutAgain">📖 Tutorial</button><button class="btn sm" data-a="daily">🎁 Diario${dailyReady ? ' <i class="dot">!</i>' : ''}</button><button class="btn sm" data-a="missions">📜 Misiones${mReady ? ' <i class="dot">!</i>' : ''}</button></div>
    <div class="foot">${SAVE.larva ? '🐛 Mascota Larva: +5 néctar por gota · ' : ''}Reina, ¡defiende tu colmena! 👑</div>`);
}
function playMenu() {
  setScreen(`<h1>▶ ¿Cómo quieres jugar?</h1><div class="grid4">
    <button class="mode" data-a="worlds"><span>📖</span><b>HISTORIA</b><small>4 mundos · 40 niveles · jefes</small></button>
    <button class="mode" data-a="endlessPick"><span>♾️</span><b>INFINITO</b><small>Oleadas sin fin · récord ${SAVE.st.endlessBest}</small></button>
    <button class="mode" data-a="duel"><span>⚔️</span><b>ONLINE · DUELO</b><small>Ranked con copas 🏆${SAVE.trophies}<br>(rival simulado)</small></button>
    <button class="mode" data-a="polen"><span>🌼</span><b>MINIJUEGO POLEN</b><small>25 s · gana miel</small></button></div>`, 'main');
}
function worlds() {
  setScreen(`<h1>🗺️ Elige un mundo</h1><div class="grid4">${WORLDS.map((w, i) => {
    const ok = unlockedWorld(i), done = Object.keys(SAVE.prog).filter(k => k.startsWith(i + '-')).length, st = Object.keys(SAVE.prog).filter(k => k.startsWith(i + '-')).reduce((a, k) => a + SAVE.prog[k], 0);
    return `<button class="mode w${i} ${ok ? '' : 'lock'}" data-a="${ok ? 'levels' : 'locked'}" data-v="${i}"><span>${ok ? w.e : '🔒'}</span><b>${i + 1}. ${w.n}</b><small>${w.desc}</small><small>${w.tip}</small><small>⭐ ${st}/30 · ${done}/10</small></button>`;
  }).join('')}</div>`, 'play');
}
function levels(w) {
  const W = WORLDS[w];
  setScreen(`<h1>${W.e} ${W.n}</h1><div class="lvgrid">${Array.from({ length: 10 }, (_, k) => {
    const l = k + 1, ok = unlockedLevel(w, l), s = SAVE.prog[w + '-' + l] || 0, boss = l === 5 ? '👹' : l === 10 ? '👑' : (l === 3 || l === 8) ? '⭐' : '';
    return `<button class="lv ${ok ? '' : 'lock'} ${l % 5 === 0 ? 'boss' : ''}" data-a="${ok ? 'lvinfo' : 'locked'}" data-v="${w}-${l}"><b>${ok ? l : '🔒'}</b><i>${boss}</i><span>${[1, 2, 3].map(x => x <= s ? '⭐' : '·').join('')}</span></button>`;
  }).join('')}</div><p class="small center">👹 Mini jefe (nivel 5) · 👑 Jefe final (nivel 10) · ⭐ Mini jefe sorpresa (niveles 3 y 8)</p>`, 'worlds');
  if (!SAVE.seen['w' + w]) { SAVE.seen['w' + w] = 1; saveGame(); showModal(`<h2>${W.e} ${W.n}</h2>${elderSays(W.story)}<button class="btn big" data-a="hide">¡Vamos! 🐝</button>`); }
}
function lvinfo(w, l) {
  const W = WORLDS[w], pool = [...new Set(poolFor(w, l))];
  const bossId = l === 5 ? W.mini : l === 10 ? W.boss : null;
  const deck = SAVE.deck.slice(0, 8);
  showModal(`<h2>${W.e} Nivel ${w + 1}-${l}</h2>
    ${bossId ? `<div class="boss">${enImg(bossId)}<b>${l === 5 ? '👹 MINI JEFE' : '👑 JEFE'}: ${ED[bossId].n}</b></div>` : ''}
    ${(l === 3 || l === 8) ? '<p class="gold">⭐ ¡Cuidado! Aparece un mini jefe sorpresa</p>' : ''}
    <p>${W.tip}</p>
    <div class="enrow">${pool.map(id => `<span title="${ED[id].n}">${enImg(id)}</span>`).join('')}</div>
    <p class="small">Tu mazo (${deck.length}/8):</p><div class="enrow">${deck.map(id => `<span title="${CARDS[id].n}">${cardImg(id)}</span>`).join('')}</div>
    ${W.water.length && !deck.includes('nenufar') ? '<p class="small">🪷 Se añadirá un Nenúfar automáticamente.</p>' : ''}
    <button class="btn big" data-a="start" data-v="${w}-${l}">⚔️ ¡A DEFENDER!</button><button class="btn" data-a="deck">🃏 Editar mazo</button><button class="btn" data-a="hide">Cerrar</button>`);
}
const upCost = id => Math.round(60 * (SAVE.own[id] || 1) * (1 + CARDS[id].r * .6));
let selCard = null;
function deckScreen() {
  const own = CARD_ORDER.filter(id => SAVE.own[id]), lock = CARD_ORDER.filter(id => !SAVE.own[id]);
  if (!selCard || !SAVE.own[selCard]) selCard = own[0];
  const c = CARDS[selCard], lv = SAVE.own[selCard], inD = SAVE.deck.includes(selCard);
  const card = id => `<button class="card r${CARDS[id].r} ${SAVE.deck.includes(id) ? 'in' : ''} ${selCard === id ? 'sel' : ''}" data-a="pickCard" data-v="${id}">${cardImg(id)}<b>${CARDS[id].n.replace('Abeja ', '')}</b><small>🍯${CARDS[id].cost} · Nv ${SAVE.own[id]}</small></button>`;
  setScreen(`<h1>🃏 Mazo (${SAVE.deck.length}/8)</h1><div class="deckrow">${SAVE.deck.map(id => `<span class="mini">${cardImg(id)}</span>`).join('') || '<small>Vacío</small>'}</div>
    <div class="split"><div class="collection">${own.map(card).join('')}${lock.map(id => `<div class="card lockc"><span>🔒</span><b>???</b><small>${RAR[CARDS[id].r]}</small></div>`).join('')}</div>
    <div class="detail panel"><div class="bigimg">${cardImg(selCard)}</div><h3>${c.e} ${c.n}</h3><p style="color:${RARC[c.r]}">${RAR[c.r]} · Nivel ${lv}/5 ${'★'.repeat(lv)}</p><p>${c.d}</p>
    <p class="small">❤️ ${Math.round(c.hp * cardMult(selCard))} ${c.dmg ? '· ⚔️ ' + Math.round(c.dmg * cardMult(selCard)) : ''} · 🍯 ${c.cost} · ⏱ ${c.cd}s</p>
    <button class="btn ${inD ? 'red' : ''}" data-a="toggleDeck" data-v="${selCard}">${inD ? '➖ Quitar del mazo' : '➕ Añadir al mazo'}</button>
    <button class="btn" data-a="upgrade" data-v="${selCard}" ${lv >= 5 ? 'disabled' : ''}>${lv >= 5 ? '✨ Nivel máximo' : `⬆️ Mejorar (🍯 ${upCost(selCard)})`}</button></div></div>`, 'main');
}
function rollChest(type) {
  const odds = { madera: [78, 20, 2, 0], miel: [50, 36, 12, 2], oro: [20, 40, 30, 10] }[type]; let x = Math.random() * 100, r = 0;
  for (let i = 0; i < 4; i++) { if (x < odds[i]) { r = i; break; } x -= odds[i]; r = i; }
  const ids = CARD_ORDER.filter(id => CARDS[id].r === r); const id = pick(ids.length ? ids : CARD_ORDER);
  if (!SAVE.own[id]) { SAVE.own[id] = 1; if (SAVE.deck.length < 8) SAVE.deck.push(id); return { id, nw: true }; }
  const m = 40 * (r + 1); SAVE.miel += m; return { id, nw: false, miel: m };
}
function openChest(type) { const R = rollChest(type); sfx('chest'); checkAch(); saveGame(); showModal(`<h2>🎁 ¡Cofre!</h2><div class="bigimg">${cardImg(R.id)}</div><h3 style="color:${RARC[CARDS[R.id].r]}">${CARDS[R.id].n}</h3><p>${R.nw ? '✨ ¡NUEVA CARTA!' : `Repetida: +${R.miel} 🍯`}</p><button class="btn big" data-a="shop">OK</button>`); }
function shop() {
  setScreen(`<h1>🛒 Tienda</h1><h3>🎁 Cofres</h3><div class="grid4">
    <button class="mode" data-a="chest" data-v="madera"><span>🪵</span><b>Cofre de madera</b><small>🍯 150</small></button>
    <button class="mode" data-a="chest" data-v="miel"><span>🍯</span><b>Cofre de miel</b><small>🍯 450</small></button>
    <button class="mode" data-a="chest" data-v="oro"><span>👑</span><b>Cofre de oro</b><small>💎 40</small></button>
    <button class="mode" data-a="gems2miel"><span>💱</span><b>Cambiar gemas</b><small>💎 10 → 🍯 400</small></button></div>
    <h3>🎨 Skins de abejas (cosmético)</h3><div class="grid5">${Object.keys(SKINS).map(k => { const s = SKINS[k], has = SAVE.skins.includes(k); return `<button class="mode ${SAVE.skin === k ? 'on' : ''}" data-a="skin" data-v="${k}"><span>${s.e}</span><b>${s.n}</b><small>${SAVE.skin === k ? '✅ Equipada' : has ? 'Equipar' : '💎 ' + s.cost}</small></button>`; }).join('')}</div>`, 'main');
}
function profile() {
  const lg = leagueOf(SAVE.trophies), s = SAVE.st, hatH = HATS[SAVE.hat];
  setScreen(`<h1>👤 Perfil</h1><div class="split"><div class="panel center"><div class="avatar"><div class="hat">${hatH}</div><img class="px" src="${sUrl('bee', 'real')}"></div>
    <input id="nm" maxlength="12" value="${SAVE.name}"><button class="btn sm" data-a="rename">💾 Guardar nombre</button>
    <div class="hats">${HATS.map((h, i) => `<button class="hatb ${SAVE.hat === i ? 'on' : ''}" data-a="hat" data-v="${i}">${h || '∅'}</button>`).join('')}</div>
    <p>${lg[2]} Liga <b>${lg[1]}</b> · 🏆 ${SAVE.trophies}</p>${SAVE.larva ? '<p>🐛 Mascota: Larva (+5 néctar por gota)</p>' : '<p class="small">🐛 Gana tu 1ª victoria para conseguir una Larva mascota</p>'}</div>
    <div class="panel"><h3>📊 Estadísticas</h3><p>🏆 Victorias: ${s.wins} · 💀 Derrotas: ${s.losses}</p><p>💥 Enemigos: ${s.kills} · 🐝 Abejas plantadas: ${s.planted}</p><p>👹 Jefes: ${s.bosses} · ⭐ Estrellas: ${totalStars(SAVE)}/120</p><p>⚔️ Duelos: ${s.duelW}G ${s.duelL}P · ♾️ Récord: ${s.endlessBest}</p><p>🥚 Huevos: ${s.eggs} · 🌼 Polen: ${s.polen}</p>
    <h3>🎖️ Logros</h3><div class="ach">${ACH.map(a => `<span class="${SAVE.ach[a.id] ? 'ok' : ''}" title="${a.n}">${a.e} ${a.n} ${SAVE.ach[a.id] ? '✅' : '(+' + a.gem + '💎)'}</span>`).join('')}</div></div></div>`, 'main');
}
const BOTS = ['Zumbón', 'ReyaMiel', 'AvisPro', 'Pica99', 'Colmenita', 'DronX', 'Panal', 'Néctar'];
function clan() {
  const members = BOTS.map((n, i) => ({ n, t: 120 + ((i * 337) % 900) })).concat([{ n: SAVE.name + ' (tú)', t: SAVE.trophies, me: 1 }]).sort((a, b) => b.t - a.t);
  const chat = ['¡Quién baja al nivel 10 conmigo! 🐝', 'La Reina Oscura es dura... usen arqueras 🏹', '¿Alguien tiene cartas de sobra?', '¡Gané un duelo! 😎', 'Cuidado con el Faraón 🪲'];
  setScreen(`<h1>🐝 Colmena: ${SAVE.clan.name}</h1><p class="small center">Clan simulado (todavía sin servidor online): los miembros son compañeros de práctica.</p>
    <div class="split"><div class="panel"><h3>👥 Miembros</h3>${members.map((m, i) => `<p class="${m.me ? 'gold' : ''}">${i + 1}. ${m.n} · 🏆 ${m.t}</p>`).join('')}</div>
    <div class="panel"><h3>💬 Chat</h3>${chat.map((c, i) => `<p class="small">${BOTS[i]}: ${c}</p>`).join('')}<h3>🎁 Donaciones</h3><p>Has donado ${SAVE.clan.donated} veces.</p><button class="btn" data-a="donate">Donar 🍯50 (ganas 💎1 cada 3)</button><p class="small">⚔️ Guerras de colmenas: próximamente.</p></div></div>`, 'main');
}
function opts() {
  const o = SAVE.opt;
  setScreen(`<h1>⚙️ Opciones</h1><div class="panel opt"><label>🎵 Música <input type="range" min="0" max="1" step=".05" value="${o.music}" data-r="music"></label>
    <label>🔊 Efectos <input type="range" min="0" max="1" step=".05" value="${o.sfx}" data-r="sfx"></label>
    <label>♿ Modo daltónico (contornos de color) <input type="checkbox" data-c="cb" ${o.cb ? 'checked' : ''}></label>
    <label>📖 Consejos del tutorial <input type="checkbox" data-c="tut" ${o.tut ? 'checked' : ''}></label>
    <label>⏩ Velocidad inicial <select data-s="speed"><option value="1" ${o.speed === 1 ? 'selected' : ''}>1x</option><option value="2" ${o.speed === 2 ? 'selected' : ''}>2x</option></select></label>
    <hr><p class="small">Controles: clic en carta y luego en la casilla · 1-8 cartas · Q W E poderes · X pala · F velocidad · P pausa · clic derecho cancela</p>
    <button class="btn red" data-a="reset">🗑️ Borrar partida</button></div>`, 'main');
}
function daily() {
  const ready = SAVE.daily.last !== today(), st = SAVE.daily.streak;
  setScreen(`<h1>🎁 Recompensa diaria</h1><div class="panel center"><p>Racha: <b>${st}</b> días 🔥</p><div class="days">${Array.from({ length: 7 }, (_, i) => `<span class="${i < st % 7 || (st && st % 7 === 0) ? 'ok' : ''}">${i === 6 ? '🎁' : '🍯'}<small>Día ${i + 1}</small></span>`).join('')}</div>
    ${ready ? `<button class="btn big" data-a="claimDaily">🎁 ¡Reclamar!</button>` : '<p>✅ Ya reclamaste hoy. ¡Vuelve mañana!</p>'}</div>`, 'main');
}
function missions() {
  ensureMissions();
  setScreen(`<h1>📜 Misiones diarias</h1><div class="panel">${missionList().map(([id, g]) => { const p = Math.min(g, SAVE.missions.prog[id] || 0), m = MIS[id], done = p >= g, cl = SAVE.missions.claimed[id];
    return `<div class="mis"><span>${m.e} ${m.n} (${g})</span><div class="bar"><i style="width:${p / g * 100}%"></i></div><b>${p}/${g}</b><button class="btn sm" data-a="claimMis" data-v="${id}" ${done && !cl ? '' : 'disabled'}>${cl ? '✅' : done ? `Reclamar ${m.rew.miel ? '🍯' + m.rew.miel : '💎' + m.rew.gems}` : '...'}</button></div>`; }).join('')}</div>`, 'main');
}
// ================= ACCIONES =================
function begin(kind, w, l) { scr.className = ''; hideModal(); startLevel({ kind, w, l }); }
document.addEventListener('click', ev => {
  auInit(); const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, v = b.dataset.v; sfx('click');
  switch (a) {
    case 'tutAgain': delete SAVE.seen.tut; saveGame(); begin('story', 0, 1); break;
    case 'main': hideModal(); if (scene === 'play') exitPlay(); main(); break;
    case 'play': playMenu(); break;
    case 'worlds': hideModal(); worlds(); break;
    case 'locked': sfx('error'); toast('🔒 ¡Completa el nivel anterior!'); break;
    case 'levels': hideModal(); levels(+v); break;
    case 'lvinfo': { const [w, l] = v.split('-').map(Number); lvinfo(w, l); break; }
    case 'start': case 'next': { const [w, l] = v.split('-').map(Number); begin('story', w, l); break; }
    case 'hide': hideModal(); break;
    case 'deck': hideModal(); deckScreen(); break;
    case 'pickCard': selCard = v; deckScreen(); break;
    case 'toggleDeck': { const i = SAVE.deck.indexOf(v); if (i >= 0) { if (SAVE.deck.length > 1) SAVE.deck.splice(i, 1); } else if (SAVE.deck.length < 8) SAVE.deck.push(v); else toast('⚠️ El mazo ya tiene 8 cartas'); saveGame(); deckScreen(); break; }
    case 'upgrade': { const c = upCost(v); if (SAVE.miel >= c && SAVE.own[v] < 5) { SAVE.miel -= c; SAVE.own[v]++; sfx('chest'); saveGame(); } else toast('🍯 No tienes suficiente miel'); deckScreen(); break; }
    case 'shop': hideModal(); shop(); break;
    case 'chest': { const cost = { madera: [150, 'miel'], miel: [450, 'miel'], oro: [40, 'gems'] }[v]; if (SAVE[cost[1]] >= cost[0]) { SAVE[cost[1]] -= cost[0]; openChest(v); } else toast('No tienes suficiente ' + (cost[1] === 'gems' ? '💎' : '🍯')); break; }
    case 'gems2miel': if (SAVE.gems >= 10) { SAVE.gems -= 10; SAVE.miel += 400; saveGame(); shop(); } else toast('💎 Faltan gemas'); break;
    case 'skin': { const s = SKINS[v]; if (!SAVE.skins.includes(v)) { if (SAVE.gems >= s.cost) { SAVE.gems -= s.cost; SAVE.skins.push(v); } else { toast('💎 Faltan gemas'); break; } } SAVE.skin = v; buildSprites(v); saveGame(); shop(); break; }
    case 'profile': profile(); break;
    case 'rename': SAVE.name = ($('#nm').value || 'Abejita').slice(0, 12); saveGame(); profile(); break;
    case 'hat': SAVE.hat = +v; saveGame(); profile(); break;
    case 'clan': clan(); break;
    case 'donate': if (SAVE.miel >= 50) { SAVE.miel -= 50; SAVE.clan.donated++; if (SAVE.clan.donated % 3 === 0) SAVE.gems++; saveGame(); clan(); } else toast('🍯 Faltan 50'); break;
    case 'opts': opts(); break;
    case 'reset': if (confirm('¿Borrar toda la partida?')) { localStorage.removeItem(KEY); location.reload(); } break;
    case 'daily': daily(); break;
    case 'claimDaily': { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); SAVE.daily.streak = SAVE.daily.last === y ? SAVE.daily.streak + 1 : 1; SAVE.daily.last = today(); const m = 100 + SAVE.daily.streak * 20; SAVE.miel += m; SAVE.gems++; saveGame(); sfx('chest'); if (SAVE.daily.streak % 7 === 0) openChest('oro'); else { toast(`🎁 +${m} 🍯 +1 💎`); daily(); } break; }
    case 'missions': missions(); break;
    case 'claimMis': { const m = MIS[v]; SAVE.missions.claimed[v] = 1; SAVE.miel += m.rew.miel || 0; SAVE.gems += m.rew.gems || 0; sfx('chest'); saveGame(); missions(); break; }
    case 'endlessPick': setScreen(`<h1>♾️ Infinito: elige escenario</h1><div class="grid4">${WORLDS.map((w, i) => `<button class="mode w${i} ${unlockedWorld(i) ? '' : 'lock'}" data-a="${unlockedWorld(i) ? 'endless' : 'locked'}" data-v="${i}"><span>${w.e}</span><b>${w.n}</b><small>${w.tip}</small></button>`).join('')}</div>`, 'play'); break;
    case 'endless': begin('endless', +v, 1); break;
    case 'duel': { hideModal(); showModal('<h2>⚔️ Buscando rival...</h2><p class="center">🐝 ⚡ 🐝</p>'); const ws = [0, 1, 2, 3].filter(unlockedWorld); setTimeout(() => { if (mod.className === 'on' && /Buscando/.test(mod.innerHTML)) begin('duel', pick(ws), 1); }, 1400); break; }
    case 'polen': hideModal(); scr.className = ''; startPolen(); break;
    case 'resume': hideModal(); if (P) P.paused = false; break;
    case 'restart': { const c = P.cfg; hideModal(); startLevel(c); break; }
    case 'quit': hideModal(); exitPlay(); main(); break;
  }
});
document.addEventListener('input', ev => {
  const t = ev.target; if (t.dataset.r) { SAVE.opt[t.dataset.r] = +t.value; AU.vol[t.dataset.r] = +t.value; auVol(); saveGame(); }
  if (t.dataset.c) { SAVE.opt[t.dataset.c] = t.checked; saveGame(); }
  if (t.dataset.s) { SAVE.opt[t.dataset.s] = +t.value; saveGame(); }
});
// ================= ARRANQUE =================
function fit() { const s = Math.min(innerWidth / VW, innerHeight / VH); const st = $('#stage'); st.style.transform = `scale(${s})`; st.style.left = (innerWidth - VW * s) / 2 + 'px'; st.style.top = (innerHeight - VH * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();
AU.vol.music = SAVE.opt.music; AU.vol.sfx = SAVE.opt.sfx;
initArt(); main(); requestAnimationFrame(frame);
window.__bees = { get P() { return P; }, get SAVE() { return SAVE; }, startLevel, finish, spawnE, placeUnit, usePower };
