'use strict';
// ================= GUARDADO =================
const KEY = 'bees_save_v1';
const ONLINE_START = () => ({ own: { obrera: 1, guerrera: 1, hechicera: 1, escudo: 1, sanadora: 1 }, deck: ['obrera', 'guerrera', 'hechicera', 'escudo', 'sanadora'], miel: 120 });
// Colección ONLINE: se compra con miel (ganada en duelos) y copas. [copas necesarias, precio]
const ONLINE_SHOP = { arquera: [0, 150], kamikaze: [0, 200], florista: [20, 250], hongo: [40, 150], telarana: [40, 150], cactus: [80, 400], nenufar: [60, 100], rayo: [200, 900], real: [400, 2000] };
const DEF = () => ({
  v: 1, name: 'Abejita', skin: 'default', hat: 0, miel: 150, gems: 5, trophies: 0,
  own: { obrera: 1, guerrera: 1, arquera: 1, escudo: 1, nenufar: 1 }, deck: ['obrera', 'guerrera', 'arquera', 'escudo', 'nenufar'],
  prog: {}, skins: ['default'], larva: false,
  st: { kills: 0, wins: 0, losses: 0, planted: 0, bosses: 0, eggs: 0, duelW: 0, duelL: 0, polen: 0, endlessBest: 0, played: 0 },
  ach: {}, daily: { last: '', streak: 0 }, missions: { day: '', prog: {}, claimed: {}, goals: {} },
  opt: { music: .5, sfx: .7, cb: false, tut: true, speed: 1 }, seen: {}, clan: { name: 'Los Zumbadores', donated: 0 },
  mode: 'story', pf: { online: ONLINE_START() }
});
let SAVE = DEF();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const d = DEF(); SAVE = Object.assign(d, s); SAVE.st = Object.assign(d.st, s.st); SAVE.opt = Object.assign(d.opt, s.opt); if (!SAVE.pf) SAVE.pf = { online: ONLINE_START() }; if (!SAVE.mode) SAVE.mode = 'story'; } } catch (e) { }
function useMode(m) {
  if (SAVE.mode === m) return; SAVE.pf[SAVE.mode] = { own: SAVE.own, deck: SAVE.deck, miel: SAVE.miel };
  const t = SAVE.pf[m] || ONLINE_START(); SAVE.own = t.own; SAVE.deck = t.deck; SAVE.miel = t.miel; SAVE.mode = m; delete SAVE.pf[m]; selCard = null; saveGame();
}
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
const LEAGUE = () => leagueOf(SAVE.trophies);
function topbar() { const lg = LEAGUE(); return `<div class="top"><button class="av" data-a="profile"><img class="px" src="${sUrl('bee', 'real')}"><i>${HATS[SAVE.hat]}</i></button><div class="who"><b>${SAVE.name}</b><small>${SAVE.mode === 'online' ? lg[2] + ' ' + lg[1] + ' · 🏆' + SAVE.trophies : '📖 Modo Historia'}</small></div><div class="res"><span class="pill">🍯 ${SAVE.miel}</span><span class="pill">💎 ${SAVE.gems}</span><button class="gear" data-a="opts">⚙️</button></div></div>`; }
const TABS = [['main', '🏡', 'Colmena'], ['play', '⚔️', 'Batalla'], ['missions', '📜', 'Misiones'], ['profile', '👤', 'Perfil']];
function nav(tab) { return `<div class="nav">${TABS.map(t => `<button class="${t[0] === tab ? 'on' : ''}" data-a="${t[0]}"><span>${t[1]}</span><small>${t[2]}</small></button>`).join('')}</div>`; }
function setScreen(html, back, tab) { mod.innerHTML = ''; mod.className = ''; scr.className = 'on'; scr.innerHTML = topbar() + (back ? `<button class="back" data-a="${back}">⬅</button>` : '') + `<div class="body${back ? ' hb' : ''}">${html}</div>` + nav(tab || (back === 'main' ? 'main' : 'play')); }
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
  polenEnd(s, m) { scr.className = ''; scr.innerHTML = ''; showModal(`<h2>🌼 ¡Tiempo!</h2><p>Recogiste <b>${s}</b> de polen</p><p>🍯 +${m}</p><button class="btn big" data-a="polen">🔄 Otra vez</button><button class="btn" data-a="main">🏠 Menú</button>`); }
};
// ================= PANTALLAS =================
const MODES = { story: ['📖', 'Historia', 'Tu colmena de la aventura. Las abejas se consiguen superando niveles.'], online: ['🌐', 'Online', 'Colmena independiente: empiezas de cero y compras abejas con miel y copas de los duelos.'] };
const ELDER_TIPS = ['¡Bienvenida, mi Reina! Tu colmena te espera. 🍯', 'Mejora a tus abejas aquí, en el jardín de la colmena. 🌼', 'Las obreras son la base de todo.', 'Cada modo tiene su propia colección de abejas. ¡Elige bien!', 'Los insectos no descansan... ¡ni tú!'];
const reqOf = id => Object.keys(UNLOCKS).find(k => UNLOCKS[k] === id);
function med(id) {
  const own = SAVE.own[id], inD = SAVE.deck.includes(id), c = CARDS[id], online = SAVE.mode === 'online', sh = ONLINE_SHOP[id];
  const sub = own ? '★'.repeat(SAVE.own[id]) : online ? (sh ? `🏆${sh[0]} · 🍯${sh[1]}` : '') : (reqOf(id) ? 'Nivel ' + reqOf(id).replace('-', '-') .replace(/^(\d)-/, (m, d) => (+d + 1) + '-') : '');
  return `<button class="med r${c.r} ${own ? '' : 'lk'} ${inD ? 'in' : ''}" data-a="cardSheet" data-v="${id}"><div class="ring">${cardImg(id)}${own ? '' : '<u>🔒</u>'}${inD ? '<i>✓</i>' : ''}</div><b>${c.n.replace('Abeja ', '')}</b><small>${sub}</small></button>`;
}
function home() {
  musicPlay(4); ensureMissions();
  const m = SAVE.mode, deck = SAVE.deck.slice(0, 8), slots = Array.from({ length: 8 }, (_, i) => deck[i] ? `<button class="slot" data-a="cardSheet" data-v="${deck[i]}">${cardImg(deck[i])}</button>` : '<span class="slot empty">+</span>').join('');
  const own = CARD_ORDER.filter(id => SAVE.own[id]), lock = CARD_ORDER.filter(id => !SAVE.own[id]);
  setScreen(`<div class="seg">${Object.keys(MODES).map(k => `<button class="${m === k ? 'on' : ''}" data-a="mode" data-v="${k}"><span>${MODES[k][0]}</span> ${MODES[k][1]}</button>`).join('')}</div>
    <p class="hint">${MODES[m][2]}</p>
    <div class="scene"><div class="glow"></div><img class="px hv" src="${sUrl('hive')}"><img class="px qn" src="${sUrl('bee', 'real')}"><img class="px el" src="${sUrl('elder')}"><div class="bub">${pick(ELDER_TIPS)}</div></div>
    <h3>⚔️ Tu equipo <small>(${deck.length}/8)</small></h3><div class="deck">${slots}</div>
    <h3>🌼 Jardín de abejas <small>toca una para mejorarla</small></h3>
    <div class="garden">${own.map(med).join('')}${lock.map(med).join('')}</div>
    <p class="small center">${m === 'online' ? 'Gana duelos para conseguir 🍯 y 🏆 y así comprar nuevas abejas.' : 'Supera niveles de la historia para desbloquear abejas nuevas.'}</p>`, null, 'main');
}
const main = home;
function cardSheet(id) {
  const c = CARDS[id], lv = SAVE.own[id], inD = SAVE.deck.includes(id), on = SAVE.mode === 'online', sh = ONLINE_SHOP[id];
  let act = '';
  if (lv) act = `<button class="btn ${inD ? 'red' : ''}" data-a="toggleDeck" data-v="${id}">${inD ? '➖ Quitar del equipo' : '➕ Añadir al equipo'}</button><button class="btn" data-a="upgrade" data-v="${id}" ${lv >= 5 ? 'disabled' : ''}>${lv >= 5 ? '✨ Nivel máximo' : `⬆️ Mejorar · 🍯 ${upCost(id)}`}</button>`;
  else if (on) act = sh ? (SAVE.trophies >= sh[0] ? `<button class="btn big" data-a="buy" data-v="${id}">🛒 Conseguir · 🍯 ${sh[1]}</button>` : `<p class="gold">🔒 Necesitas 🏆 ${sh[0]} copas (tienes ${SAVE.trophies})</p>`) : '';
  else { const r = reqOf(id); act = `<p class="gold">🔒 Se consigue al superar el nivel ${r ? r.replace(/^(\d)-/, (m, d) => (+d + 1) + '-') : '?'} de la Historia</p>`; }
  showModal(`<div class="bigimg">${cardImg(id)}</div><h2>${c.e} ${c.n}</h2><p style="color:${RARC[c.r]}">${RAR[c.r]}${lv ? ' · Nivel ' + lv + '/5 ' + '★'.repeat(lv) : ''}</p><p>${c.d}</p>
    <p class="small">❤️ ${Math.round(c.hp * cardMult2(lv || 1))} ${c.dmg ? '· ⚔️ ' + Math.round(c.dmg * cardMult2(lv || 1)) : ''} · 🍯 ${c.cost} · ⏱ ${c.cd}s</p>${act}<button class="btn sm" data-a="hide">Cerrar</button>`);
}
const cardMult2 = lv => 1 + 0.12 * (lv - 1);
function playMenu() {
  const lg = LEAGUE(), done = Object.keys(SAVE.prog).length;
  setScreen(`<div class="big4">
    <button class="bm st" data-a="story"><span>📖</span><div><b>HISTORIA</b><small>4 mundos · 40 niveles · jefes</small><em>${done}/40 niveles · ⭐ ${totalStars(SAVE)}/120</em></div></button>
    <button class="bm on" data-a="duel"><span>🌐</span><div><b>ONLINE · DUELO</b><small>Colección propia · empieza de cero</small><em>${lg[2]} ${lg[1]} · 🏆 ${SAVE.trophies}</em></div></button>
    <button class="bm en" data-a="endlessPick"><span>♾️</span><div><b>INFINITO</b><small>Oleadas sin fin</small><em>Récord: ${SAVE.st.endlessBest}</em></div></button>
    <button class="bm pl" data-a="polen"><span>🌼</span><div><b>MINIJUEGO POLEN</b><small>25 s · gana miel</small><em>Total: ${SAVE.st.polen}</em></div></button></div>
    <div class="eldrow">${elderImg()}<p>👴 <b>Anciano:</b> Historia e Infinito usan tu colección de <b>Historia</b>. El Duelo usa tu colección <b>Online</b>.</p></div>`, null, 'play');
}
function worlds() {
  setScreen(`<h2>🗺️ Elige un mundo</h2><div class="grid4">${WORLDS.map((w, i) => {
    const ok = unlockedWorld(i), done = Object.keys(SAVE.prog).filter(k => k.startsWith(i + '-')).length, st = Object.keys(SAVE.prog).filter(k => k.startsWith(i + '-')).reduce((a, k) => a + SAVE.prog[k], 0);
    return `<button class="mode w${i} ${ok ? '' : 'lock'}" data-a="${ok ? 'levels' : 'locked'}" data-v="${i}"><span>${ok ? w.e : '🔒'}</span><b>${i + 1}. ${w.n}</b><small>${w.desc}</small><small>⭐ ${st}/30 · ${done}/10</small></button>`;
  }).join('')}</div>`, 'play', 'play');
}
function levels(w) {
  const W = WORLDS[w];
  setScreen(`<h2>${W.e} ${W.n}</h2><div class="lvgrid">${Array.from({ length: 10 }, (_, k) => {
    const l = k + 1, ok = unlockedLevel(w, l), s = SAVE.prog[w + '-' + l] || 0, boss = l === 5 ? '👹' : l === 10 ? '👑' : (l === 3 || l === 8) ? '⭐' : '';
    return `<button class="lv ${ok ? '' : 'lock'} ${l % 5 === 0 ? 'boss' : ''}" data-a="${ok ? 'lvinfo' : 'locked'}" data-v="${w}-${l}"><b>${ok ? l : '🔒'}</b><i>${boss}</i><span>${[1, 2, 3].map(x => x <= s ? '⭐' : '·').join('')}</span></button>`;
  }).join('')}</div><p class="small center">👹 Mini jefe (nivel 5) · 👑 Jefe final (nivel 10) · ⭐ Mini jefe sorpresa (niveles 3 y 8)</p>`, 'worlds', 'play');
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
const BOTS = ['Zumbón', 'ReyaMiel', 'AvisPro', 'Pica99', 'Colmenita', 'DronX', 'Panal', 'Néctar'];
function clan() {
  const members = BOTS.map((n, i) => ({ n, t: 120 + ((i * 337) % 900) })).concat([{ n: SAVE.name + ' (tú)', t: SAVE.trophies, me: 1 }]).sort((a, b) => b.t - a.t);
  const chat = ['¡Quién baja al nivel 10 conmigo! 🐝', 'La Reina Oscura es dura... usen arqueras 🏹', '¿Alguien tiene cartas de sobra?', '¡Gané un duelo! 😎', 'Cuidado con el Faraón 🪲'];
  setScreen(`<h2>🐝 Colmena: ${SAVE.clan.name}</h2><p class="small center">Clan simulado (todavía sin servidor online).</p>
    <div class="panel"><h3>👥 Miembros</h3>${members.map((m, i) => `<p class="${m.me ? 'gold' : ''}">${i + 1}. ${m.n} · 🏆 ${m.t}</p>`).join('')}</div>
    <div class="panel"><h3>💬 Chat</h3>${chat.map((c, i) => `<p class="small">${BOTS[i]}: ${c}</p>`).join('')}<button class="btn" data-a="donate">Donar 🍯50 (💎1 cada 3)</button></div>`, 'profile', 'profile');
}
function profile() {
  const lg = LEAGUE(), s = SAVE.st, hatH = HATS[SAVE.hat];
  setScreen(`<div class="panel center"><div class="avatar"><div class="hat">${hatH}</div><img class="px" src="${sUrl('bee', 'real')}"></div>
    <input id="nm" maxlength="12" value="${SAVE.name}"><button class="btn sm" data-a="rename">💾 Guardar</button>
    <div class="hats">${HATS.map((h, i) => `<button class="hatb ${SAVE.hat === i ? 'on' : ''}" data-a="hat" data-v="${i}">${h || '∅'}</button>`).join('')}</div>
    <p>${lg[2]} Liga <b>${lg[1]}</b> · 🏆 ${SAVE.trophies}</p>${SAVE.larva ? '<p>🐛 Mascota: Larva (+5 néctar por gota)</p>' : '<p class="small">🐛 Gana tu 1ª victoria para conseguir una Larva mascota</p>'}</div>
    <h3>🎨 Estilos de abeja</h3><div class="skins">${Object.keys(SKINS).map(k => { const sk = SKINS[k], has = SAVE.skins.includes(k); return `<button class="mode sk ${SAVE.skin === k ? 'on' : ''}" data-a="skin" data-v="${k}"><span>${sk.e}</span><b>${sk.n}</b><small>${SAVE.skin === k ? '✅' : has ? 'Equipar' : '💎 ' + sk.cost}</small></button>`; }).join('')}</div>
    <div class="panel"><h3>📊 Estadísticas</h3><p>🏆 Victorias ${s.wins} · 💀 Derrotas ${s.losses}</p><p>💥 Enemigos ${s.kills} · 🐝 Plantadas ${s.planted}</p><p>👹 Jefes ${s.bosses} · ⭐ ${totalStars(SAVE)}/120</p><p>⚔️ Duelos ${s.duelW}G ${s.duelL}P · ♾️ ${s.endlessBest}</p></div>
    <div class="row2"><button class="btn" data-a="clan">🐝 Mi clan</button><button class="btn" data-a="gems2miel">💎10 → 🍯400</button></div>`, null, 'profile');
}
function opts() {
  const o = SAVE.opt;
  setScreen(`<h2>⚙️ Opciones</h2><div class="panel opt"><label>🎵 Música <input type="range" min="0" max="1" step=".05" value="${o.music}" data-r="music"></label>
    <label>🔊 Efectos <input type="range" min="0" max="1" step=".05" value="${o.sfx}" data-r="sfx"></label>
    <label>♿ Modo daltónico <input type="checkbox" data-c="cb" ${o.cb ? 'checked' : ''}></label>
    <label>📖 Consejos del Anciano <input type="checkbox" data-c="tut" ${o.tut ? 'checked' : ''}></label>
    <label>⏩ Velocidad inicial <select data-s="speed"><option value="1" ${o.speed === 1 ? 'selected' : ''}>1x</option><option value="2" ${o.speed === 2 ? 'selected' : ''}>2x</option></select></label>
    <button class="btn" data-a="tutAgain">📖 Repetir tutorial</button><button class="btn" data-a="intro">📜 Ver la historia otra vez</button>
    <hr><p class="small">Controles: toca una carta y luego una casilla · 1-8 cartas · Q W E poderes · X pala · F velocidad · P pausa</p>
    <button class="btn red" data-a="reset">🗑️ Borrar partida</button></div>`, 'main', 'main');
}
function missions() {
  ensureMissions(); const ready = SAVE.daily.last !== today(), st = SAVE.daily.streak;
  setScreen(`<div class="panel center"><h3>🎁 Recompensa diaria · racha ${st} 🔥</h3><div class="days">${Array.from({ length: 7 }, (_, i) => `<span class="${i < st % 7 || (st && st % 7 === 0) ? 'ok' : ''}">${i === 6 ? '🎁' : '🍯'}<small>${i + 1}</small></span>`).join('')}</div>
    ${ready ? `<button class="btn big" data-a="claimDaily">🎁 ¡Reclamar!</button>` : '<p>✅ Ya reclamaste hoy</p>'}</div>
    <div class="panel"><h3>📜 Misiones del día</h3>${missionList().map(([id, g]) => { const p = Math.min(g, SAVE.missions.prog[id] || 0), m = MIS[id], done = p >= g, cl = SAVE.missions.claimed[id];
    return `<div class="mis"><span>${m.e} ${m.n} (${g})</span><div class="bar"><i style="width:${p / g * 100}%"></i></div><b>${p}/${g}</b><button class="btn sm" data-a="claimMis" data-v="${id}" ${done && !cl ? '' : 'disabled'}>${cl ? '✅' : done ? `Reclamar ${m.rew.miel ? '🍯' + m.rew.miel : '💎' + m.rew.gems}` : '...'}</button></div>`; }).join('')}</div>
    <div class="panel"><h3>🎖️ Logros</h3><div class="ach">${ACH.map(a => `<span class="${SAVE.ach[a.id] ? 'ok' : ''}">${a.e} ${a.n} ${SAVE.ach[a.id] ? '✅' : '(+' + a.gem + '💎)'}</span>`).join('')}</div></div>`, null, 'missions');
}
const INTRO = ['Hace mucho tiempo, nuestra colmena vivía en paz, en lo alto del gran árbol... 🌳', 'Pero los insectos del bosque, del río, del desierto y de la noche quieren nuestra miel. 🍯', 'Y entonces llegaste tú: la nueva Abeja Reina. 👑 ¡Solo tú puedes dirigir a las abejas!', 'Yo, el Gran Abuelo Zumbón, te enseñaré todo. Defiende la colmena... ¡o será derribada! ¿Estás lista, Majestad?'];
function intro(i) { i = i || 0; showModal(`${elderSays(INTRO[i])}<button class="btn big" data-a="${i < INTRO.length - 1 ? 'introNext' : 'hide'}" data-v="${i + 1}">${i < INTRO.length - 1 ? 'Siguiente ➡' : '¡Lista! 🐝'}</button>`); }
// ================= ACCIONES =================
function begin(kind, w, l) { useMode(kind === 'duel' ? 'online' : 'story'); scr.className = ''; hideModal(); startLevel({ kind, w, l }); }
document.addEventListener('click', ev => {
  auInit(); const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, v = b.dataset.v; sfx('click');
  switch (a) {
    case 'tutAgain': delete SAVE.seen.tut; saveGame(); begin('story', 0, 1); break;
    case 'story': worlds(); break;
    case 'mode': useMode(v); home(); break;
    case 'cardSheet': cardSheet(v); break;
    case 'buy': { const sh = ONLINE_SHOP[v]; if (sh && SAVE.trophies >= sh[0] && SAVE.miel >= sh[1]) { SAVE.miel -= sh[1]; SAVE.own[v] = 1; if (SAVE.deck.length < 8) SAVE.deck.push(v); sfx('chest'); saveGame(); hideModal(); home(); toast('✨ ¡Nueva abeja: ' + CARDS[v].n + '!'); } else toast('🍯 Te falta miel'); break; }
    case 'intro': hideModal(); intro(0); break;
    case 'introNext': intro(+v); break;
    case 'main': hideModal(); if (scene === 'play') exitPlay(); main(); break;
    case 'play': playMenu(); break;
    case 'worlds': hideModal(); worlds(); break;
    case 'locked': sfx('error'); toast('🔒 ¡Completa el nivel anterior!'); break;
    case 'levels': hideModal(); levels(+v); break;
    case 'lvinfo': { const [w, l] = v.split('-').map(Number); lvinfo(w, l); break; }
    case 'start': case 'next': { const [w, l] = v.split('-').map(Number); begin('story', w, l); break; }
    case 'hide': hideModal(); break;
    case 'toggleDeck': { const i = SAVE.deck.indexOf(v); if (i >= 0) { if (SAVE.deck.length > 1) SAVE.deck.splice(i, 1); else toast('⚠️ Necesitas al menos 1 abeja'); } else if (SAVE.deck.length < 8) SAVE.deck.push(v); else toast('⚠️ El equipo ya tiene 8 abejas'); saveGame(); hideModal(); home(); break; }
    case 'upgrade': { const c = upCost(v); if (SAVE.miel >= c && SAVE.own[v] < 5) { SAVE.miel -= c; SAVE.own[v]++; sfx('chest'); saveGame(); } else toast('🍯 No tienes suficiente miel'); hideModal(); home(); cardSheet(v); break; }
    case 'gems2miel': if (SAVE.gems >= 10) { SAVE.gems -= 10; SAVE.miel += 400; saveGame(); profile(); } else toast('💎 Faltan gemas'); break;
    case 'skin': { const s = SKINS[v]; if (!SAVE.skins.includes(v)) { if (SAVE.gems >= s.cost) { SAVE.gems -= s.cost; SAVE.skins.push(v); } else { toast('💎 Faltan gemas'); break; } } SAVE.skin = v; buildSprites(v); saveGame(); profile(); break; }
    case 'profile': profile(); break;
    case 'rename': SAVE.name = ($('#nm').value || 'Abejita').slice(0, 12); saveGame(); profile(); break;
    case 'hat': SAVE.hat = +v; saveGame(); profile(); break;
    case 'clan': clan(); break;
    case 'donate': if (SAVE.miel >= 50) { SAVE.miel -= 50; SAVE.clan.donated++; if (SAVE.clan.donated % 3 === 0) SAVE.gems++; saveGame(); clan(); } else toast('🍯 Faltan 50'); break;
    case 'opts': opts(); break;
    case 'reset': if (confirm('¿Borrar toda la partida?')) { localStorage.removeItem(KEY); location.reload(); } break;
    case 'claimDaily': { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); SAVE.daily.streak = SAVE.daily.last === y ? SAVE.daily.streak + 1 : 1; SAVE.daily.last = today(); const m = 100 + SAVE.daily.streak * 20; SAVE.miel += m; SAVE.gems++; saveGame(); sfx('chest'); if (SAVE.daily.streak % 7 === 0) openChest('oro'); else { toast(`🎁 +${m} 🍯 +1 💎`); missions(); } break; }
    case 'missions': missions(); break;
    case 'claimMis': { const m = MIS[v]; SAVE.missions.claimed[v] = 1; SAVE.miel += m.rew.miel || 0; SAVE.gems += m.rew.gems || 0; sfx('chest'); saveGame(); missions(); break; }
    case 'endlessPick': setScreen(`<h2>♾️ Infinito: elige escenario</h2><div class="grid4">${WORLDS.map((w, i) => `<button class="mode w${i} ${unlockedWorld(i) ? '' : 'lock'}" data-a="${unlockedWorld(i) ? 'endless' : 'locked'}" data-v="${i}"><span>${w.e}</span><b>${w.n}</b><small>${w.tip}</small></button>`).join('')}</div>`, 'play', 'play'); break;
    case 'endless': begin('endless', +v, 1); break;
    case 'duel': { hideModal(); showModal('<h2>⚔️ Buscando rival...</h2><p class="center">🐝 ⚡ 🐝</p>'); const ws = [0, 1, 2, 3].filter(i => SAVE.trophies >= i * 60); setTimeout(() => { if (mod.className === 'on' && /Buscando/.test(mod.innerHTML)) begin('duel', pick(ws), 1); }, 1400); break; }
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
if (!SAVE.seen.intro) { SAVE.seen.intro = 1; saveGame(); setTimeout(() => intro(0), 400); }
window.__bees = { get P() { return P; }, get SAVE() { return SAVE; }, startLevel, finish, spawnE, placeUnit, usePower };
