'use strict';
// ============ CONSTANTES ============
// Pantalla VERTICAL (como Clash Royale): 540x960. La lógica usa un "carril" horizontal (x = avance hacia la colmena,
// y = lateral) que se proyecta en pantalla con S(): sx = LANE_X0 + y, sy = LANE_Y0 - x.
const VW = 540, VH = 960, CW = 72, CH = 112, FX = 0, FY = 0, COLS = 8, ROWS = 4, LX1 = COLS * CW, LANE_X0 = 46, LANE_Y0 = 690;
const S = (x, y) => [LANE_X0 + y, LANE_Y0 - x];
const RAR = ['Común', 'Rara', 'Épica', 'Legendaria'];
const RARC = ['#cfd6e0', '#4aa3ff', '#b35cff', '#ffc83d'];

// ============ CARTAS (abejas y plantas) ============
const CARDS = {
  obrera:   { n: 'Abeja Obrera',    e: '🐝', r: 0, cost: 50,  cd: 5,  hp: 60,  d: 'Produce néctar 🍯. ¡La base de tu economía!' },
  guerrera: { n: 'Abeja Guerrera',  e: '🗡️', r: 0, cost: 100, cd: 6,  hp: 140, dmg: 20, d: 'Pica a los enemigos cercanos. 3 juntas = ¡Combo Enjambre! (+30%). No alcanza a los voladores.' },
  arquera:  { n: 'Abeja Arquera',   e: '🏹', r: 0, cost: 100, cd: 5,  hp: 60,  dmg: 14, d: 'Dispara aguijones a todo el carril, incluso a voladores.' },
  escudo:   { n: 'Abeja Escudo',    e: '🛡️', r: 0, cost: 50,  cd: 12, hp: 700, d: 'Muro resistente que bloquea el carril.' },
  kamikaze: { n: 'Abeja Kamikaze',  e: '💣', r: 1, cost: 125, cd: 20, hp: 40,  d: 'Explota en área al contacto. ¡BOOM!' },
  hechicera:{ n: 'Abeja Hechicera', e: '🧙', r: 1, cost: 150, cd: 7,  hp: 60,  dmg: 8,  d: 'Hechiza y ralentiza a los enemigos del carril.' },
  sanadora: { n: 'Abeja Sanadora',  e: '❤️', r: 1, cost: 75,  cd: 8,  hp: 70,  d: 'Cura a las abejas vecinas.' },
  rayo:     { n: 'Abeja Rayo',      e: '⚡', r: 2, cost: 175, cd: 12, hp: 60,  dmg: 35, d: 'Lanza rayos a 3 enemigos al azar, en cualquier carril.' },
  florista: { n: 'Abeja Florista',  e: '🌸', r: 1, cost: 75,  cd: 8,  hp: 60,  d: 'Poliniza: las abejas vecinas hacen +25% de daño.' },
  real:     { n: 'Abeja Real',      e: '👑', r: 3, cost: 250, cd: 30, hp: 200, dmg: 45, d: 'Legendaria: lanza oleadas de aguijones en 3 carriles y da +100 néctar.' },
  cactus:   { n: 'Cactus Espinoso', e: '🌵', r: 0, cost: 100, cd: 8,  hp: 250, dmg: 9,  d: 'Planta: dispara espinas y hiere a quien lo muerde.' },
  hongo:    { n: 'Hongo Sorpresa',  e: '🍄', r: 1, cost: 25,  cd: 15, hp: 50,  d: 'Trampa: se arma en 7 s y explota al pisarlo.' },
  telarana: { n: 'Telaraña Trampa', e: '🕸️', r: 0, cost: 25,  cd: 8,  hp: 40,  d: 'Trampa: frena a los enemigos que la pisan.' },
  nenufar:  { n: 'Nenúfar',         e: '🪷', r: 0, cost: 25,  cd: 4,  hp: 120, d: 'Plataforma para poner abejas sobre el agua 🌊.' }
};
const CARD_ORDER = Object.keys(CARDS);
const ANTIAIR = { arquera: 1, hechicera: 1, rayo: 1, real: 1, cactus: 1, kamikaze: 1 };
const NOBLOCK = { hongo: 1, telarana: 1 };

// ============ MUNDOS ============
const WORLDS = [
  { n: 'La Colmena del Árbol', e: '🌳', water: [], costMult: 1, start: 150, dark: false, prodMult: 1, sky: 9, skyVal: 25,
    desc: 'Tu hogar en el viejo roble. ¡Aprende lo básico!',
    story: 'Tu colmena vive en lo alto de un viejo roble 🌳. Un día, los insectos del bosque deciden robar toda la miel... ¡Defiende tu hogar, pequeña abeja!',
    weather: ['sol', 'sol', 'lluvia', 'viento'], mini: 'b_oruga', boss: 'b_arana', tip: '☀️ Mundo normal' },
  { n: 'El Río', e: '🌊', water: [1, 2], costMult: 1, start: 150, dark: false, prodMult: 1, sky: 9, skyVal: 25,
    desc: 'La colmena cayó al río. ¡Necesitas nenúfares 🪷 para el agua!',
    story: 'Una gran tormenta ⛈️ arranca el roble y tu colmena cae al río 🌊. Flota sobre un tronco... ¡y los bichos acuáticos nadan hacia ti! Usa Nenúfares 🪷 para defender el agua.',
    weather: ['sol', 'lluvia', 'lluvia', 'viento'], mini: 'b_cangrejo', boss: 'b_sapo', tip: '🌊 Río en el centro del camino: ¡usa Nenúfares!' },
  { n: 'La Sequía', e: '🏜️', water: [], costMult: 1.5, start: 250, dark: false, prodMult: 1.15, sky: 10, skyVal: 25,
    desc: 'El río se secó. Arena, calor y TODO cuesta +50% 💸',
    story: 'El río se secó ☀️ y tu colmena quedó varada en un desierto 🏜️. Con tanto calor, las flores casi no dan néctar y todo cuesta más. ¡Gasta con inteligencia!',
    weather: ['sol', 'arena', 'arena', 'viento'], mini: 'b_escorpion', boss: 'b_faraon', tip: '🌵 Todo cuesta +50% y el néctar escasea' },
  { n: 'La Noche', e: '🌙', water: [], costMult: 1, start: 125, dark: true, prodMult: 1, sky: 0, skyVal: 25,
    desc: 'Oscuridad total. Usa tu linterna 🔦 (ratón) y atrapa luciérnagas.',
    story: 'Cae la noche 🌙 y los peores monstruos salen a cazar. No se ve nada... ¡alumbra con tu linterna 🔦 y atrapa luciérnagas ✨ para conseguir néctar! La Reina Oscura te espera.',
    weather: ['sol'], mini: 'b_murcielago', boss: 'b_reina', tip: '🌙 Oscuridad: alumbra con el ratón' }
];
const BOSS_FINAL_NAMES = ['Araña Tejedora', 'Rana Gigante', 'Escarabajo Faraón', 'Reina Oscura'];

// ============ ENEMIGOS ============
const ED = {
  hormiga:    { n: 'Hormiga',      e: '🐜', hp: 70,  spd: .20, dps: 18, pts: 1 },
  oruga:      { n: 'Oruga',        e: '🐛', hp: 300, spd: .10, dps: 20, pts: 3 },
  mosquito:   { n: 'Mosquito',     e: '🦟', hp: 40,  spd: .34, dps: 12, pts: 2, air: 1, jumpLane: 1 },
  escarabajo: { n: 'Escarabajo',   e: '🪲', hp: 200, spd: .14, dps: 24, pts: 3, armor: .6 },
  arana:      { n: 'Araña',        e: '🕷️', hp: 90,  spd: .20, dps: 18, pts: 3, web: 1 },
  mariquita:  { n: 'Mariquita',    e: '🐞', hp: 110, spd: .25, dps: 16, pts: 2, dodge: 1 },
  saltamontes:{ n: 'Saltamontes',  e: '🦗', hp: 120, spd: .17, dps: 18, pts: 3, jump: 1 },
  avispa:     { n: 'Avispa',       e: '🐝', hp: 80,  spd: .38, dps: 22, pts: 3, air: 1 },
  zombi:      { n: 'Abeja Zombi',  e: '🧟', hp: 170, spd: .15, dps: 22, pts: 4, revive: 1 },
  escorpion:  { n: 'Escorpión',    e: '🦂', hp: 170, spd: .17, dps: 18, pts: 4, poison: 1 },
  momia:      { n: 'Hormiga Momia',e: '🤕', hp: 380, spd: .12, dps: 22, pts: 4 },
  escarabajoA:{ n: 'Escarabajo de Arena', e: '🪲', hp: 90, spd: .30, dps: 14, pts: 2 },
  renacuajo:  { n: 'Renacuajo',    e: '🐸', hp: 80,  spd: .22, dps: 16, pts: 1, water: 1 },
  pirana:     { n: 'Piraña',       e: '🐟', hp: 120, spd: .32, dps: 30, pts: 3, water: 1 },
  libelula:   { n: 'Libélula',     e: '🪰', hp: 60,  spd: .30, dps: 14, pts: 3, air: 1 },
  murcielago: { n: 'Murciélago',   e: '🦇', hp: 70,  spd: .34, dps: 16, pts: 3, air: 1, wob: 1 },
  polilla:    { n: 'Polilla',      e: '🦋', hp: 60,  spd: .28, dps: 12, pts: 2, air: 1, wob: 1 },
  // ---- Jefes ----
  b_oruga:    { n: 'Oruga Gigante',   e: '🐛', hp: 1600, spd: .055, dps: 38, pts: 0, boss: 1, mini: 1 },
  b_arana:    { n: 'Araña Tejedora',  e: '🕷️', hp: 3800, spd: .060, dps: 45, pts: 0, boss: 1 },
  b_cangrejo: { n: 'Cangrejo Rey',    e: '🦀', hp: 2200, spd: .055, dps: 42, pts: 0, boss: 1, mini: 1, armor: .55 },
  b_sapo:     { n: 'Rana Gigante',    e: '🐸', hp: 4800, spd: .060, dps: 48, pts: 0, boss: 1 },
  b_escorpion:{ n: 'Escorpión Rey',   e: '🦂', hp: 2500, spd: .065, dps: 42, pts: 0, boss: 1, mini: 1, poison: 1 },
  b_faraon:   { n: 'Escarabajo Faraón',e: '🪲', hp: 5600, spd: .060, dps: 50, pts: 0, boss: 1 },
  b_murcielago:{ n: 'Murciélago Gigante', e: '🦇', hp: 2200, spd: .08, dps: 38, pts: 0, boss: 1, mini: 1, air: 1 },
  b_reina:    { n: 'Reina Oscura',    e: '👑', hp: 8000, spd: .060, dps: 55, pts: 0, boss: 1 }
};
// pools por mundo: [id, nivelMinimo]
const POOLS = [
  [['hormiga', 1], ['oruga', 2], ['mosquito', 3], ['escarabajo', 4], ['arana', 6], ['mariquita', 7], ['saltamontes', 8], ['avispa', 9]],
  [['hormiga', 1], ['renacuajo', 1], ['renacuajo', 2], ['mosquito', 2], ['pirana', 3], ['escarabajo', 3], ['libelula', 4], ['pirana', 5], ['saltamontes', 5], ['mariquita', 6], ['avispa', 8]],
  [['escarabajoA', 1], ['hormiga', 1], ['escorpion', 2], ['mosquito', 3], ['momia', 4], ['saltamontes', 5], ['escorpion', 6], ['avispa', 7], ['momia', 8], ['arana', 9]],
  [['polilla', 1], ['zombi', 1], ['murcielago', 2], ['arana', 3], ['avispa', 4], ['zombi', 5], ['escorpion', 6], ['murcielago', 7], ['momia', 8], ['avispa', 9]]
];
// recompensas de cartas por nivel superado
const UNLOCKS = { '0-2': 'kamikaze', '0-3': 'hongo', '0-4': 'sanadora', '0-6': 'hechicera', '0-7': 'florista', '0-8': 'cactus', '0-10': 'telarana',
  '1-5': 'rayo', '3-10': 'real' };

// ============ SKINS ============
const SKINS = {
  default: { n: 'Clásica', e: '🐝', cost: 0 },
  pirata:  { n: 'Pirata', e: '🏴‍☠️', cost: 30 },
  ninja:   { n: 'Ninja', e: '🥷', cost: 30 },
  astro:   { n: 'Astronauta', e: '🚀', cost: 50 },
  navidad: { n: 'Navidad', e: '🎄', cost: 40 }
};
const HATS = ['', '🎩', '👑', '😎', '🧢', '🎀'];

// ============ LOGROS ============
const ACH = [
  { id: 'first', n: 'Primera victoria', e: '🏆', gem: 1, ok: s => s.st.wins >= 1 },
  { id: 'k100', n: '100 enemigos derrotados', e: '💥', gem: 2, ok: s => s.st.kills >= 100 },
  { id: 'k1000', n: '1000 enemigos derrotados', e: '☠️', gem: 5, ok: s => s.st.kills >= 1000 },
  { id: 'boss', n: 'Derrota a un jefe', e: '👹', gem: 2, ok: s => s.st.bosses >= 1 },
  { id: 'boss4', n: 'Derrota a 4 jefes', e: '👑', gem: 4, ok: s => s.st.bosses >= 4 },
  { id: 'w1', n: 'Completa La Colmena del Árbol', e: '🌳', gem: 3, ok: s => worldDone(s, 0) },
  { id: 'w2', n: 'Completa El Río', e: '🌊', gem: 3, ok: s => worldDone(s, 1) },
  { id: 'w3', n: 'Completa La Sequía', e: '🏜️', gem: 3, ok: s => worldDone(s, 2) },
  { id: 'w4', n: 'Completa La Noche', e: '🌙', gem: 5, ok: s => worldDone(s, 3) },
  { id: 'stars', n: 'Consigue 40 estrellas', e: '⭐', gem: 4, ok: s => totalStars(s) >= 40 },
  { id: 'egg', n: 'Encuentra un huevo dorado', e: '🥚', gem: 2, ok: s => s.st.eggs >= 1 },
  { id: 'duel', n: 'Gana 3 duelos', e: '⚔️', gem: 3, ok: s => s.st.duelW >= 3 },
  { id: 'endless', n: 'Llega a la oleada 10 (Infinito)', e: '♾️', gem: 3, ok: s => s.st.endlessBest >= 10 },
  { id: 'coll', n: 'Colecciona 8 cartas', e: '🃏', gem: 2, ok: s => Object.keys(s.own).length >= 8 },
  { id: 'polen', n: 'Recolecta 100 polen', e: '🌼', gem: 1, ok: s => s.st.polen >= 100 }
];
function worldDone(s, w) { return !!s.prog[w + '-10']; }
function totalStars(s) { let t = 0; for (const k in s.prog) t += s.prog[k]; return t; }

const LEAGUES = [[0, 'Larva', '🥚'], [100, 'Obrera', '🐝'], [300, 'Guerrera', '⚔️'], [600, 'Centinela', '🛡️'], [1000, 'Reina', '💎']];
function leagueOf(t) { let l = LEAGUES[0]; for (const x of LEAGUES) if (t >= x[0]) l = x; return l; }

// ============ GENERADOR DE NIVELES ============
function levelDiff(w, l) { return w * 8 + l; }
function levelDur(w, l) { return 70 + l * 8 + w * 10; }
function poolFor(w, l) { return POOLS[w].filter(p => p[1] <= l).map(p => p[0]); }
function rowsFor(w, id) {
  const ed = ED[id], water = WORLDS[w].water, all = [0, 1, 2, 3];
  if (ed.air) return all;
  if (ed.water) return water;
  return all.filter(r => !water.includes(r));
}
function genLevel(w, l) {
  const d = levelDiff(w, l), dur = levelDur(w, l), pool = poolFor(w, l), spawns = [];
  const n = Math.round(6 + d * 0.72);
  const first = 22;
  const add = (t, id, elite) => {
    const rows = rowsFor(w, id); if (!rows.length) return;
    spawns.push({ t, id, row: rows[Math.floor(Math.random() * rows.length)], elite: !!elite });
  };
  for (let i = 0; i < n; i++) {
    const u = Math.pow(Math.random(), 0.85);
    add(first + (dur - first) * u, pool[Math.floor(Math.random() * pool.length)]);
  }
  // oleadas enormes (banderas)
  const flags = [dur * 0.5, dur * 0.92], bursts = 2 + Math.floor(d / 10);
  flags.forEach(ft => { for (let i = 0; i < bursts; i++) add(ft + Math.random() * 3, pool[Math.floor(Math.random() * pool.length)]); });
  // mini jefe sorpresa (elite) en niveles 3 y 8
  if (l === 3 || l === 8) add(dur * 0.65, pool[pool.length - 1], true);
  // jefes
  if (l === 5) spawns.push({ t: dur * 0.6, id: WORLDS[w].mini, row: 0, boss: true });
  if (l === 10) spawns.push({ t: dur * 0.6, id: WORLDS[w].boss, row: 0, boss: true });
  spawns.sort((a, b) => a.t - b.t);
  return { dur, spawns, flags, hpMult: 1 + (d - 1) * 0.018 };
}
