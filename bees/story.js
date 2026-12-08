'use strict';
// ============ EL GRAN ABUELO ZUMBÓN, TUTORIAL Y LA REINA ============
const ELDER_NAME = 'Gran Abuelo Zumbón';
const LV_DLG = {
  '0-2': ['¡Muy bien, Reina! Ahora hay ORUGAS: aguantan muchos golpes. ¡Pon varias arqueras!', 'Si juntas 3 GUERRERAS pegadas, ¡activan el COMBO ENJAMBRE (+30% de daño)!'],
  '0-3': ['Hoy puede aparecer un MINI JEFE SORPRESA con corona ⭐. Es muy resistente: ¡usa tus poderes Q, W y E!'],
  '0-5': ['¡Cuidado, Reina! Se acerca la ORUGA GIGANTE, un mini jefe. Cuando esté herida soltará a sus crías.'],
  '0-10': ['Este es el jefe del bosque: la ARAÑA TEJEDORA. Paraliza a tus abejas con sus telarañas y llama a sus hijitas.', '¡Confío en ti, mi Reina!'],
  '1-1': ['¡Una tormenta tiró nuestro roble y la colmena cayó al RÍO! 🌊', 'En el agua solo puedes poner abejas sobre NENÚFARES 🪷. Pon primero un nenúfar y encima tu abeja.'],
  '1-5': ['Del fondo del río sale el CANGREJO REY. Su caparazón es durísimo: ¡usa hechiceras y rayos!'],
  '1-10': ['La RANA GIGANTE salta de carril y se come a tus abejas con la lengua. ¡No te descuides!'],
  '2-1': ['¡El río se secó! Es la SEQUÍA 🏜️. Todo cuesta +50% y el néctar escasea.', 'Ahorra, usa trampas baratas como el Hongo y la Telaraña, y recoge cada gota.'],
  '2-5': ['El ESCORPIÓN REY trae tormentas de arena y veneno. ¡Las sanadoras te salvarán!'],
  '2-10': ['El ESCARABAJO FARAÓN se cubre con un escudo dorado a ratos: guarda tus poderes para cuando se apague.'],
  '3-1': ['Cae la NOCHE 🌙. No se ve casi nada: ¡alumbra con el dedo o el ratón y atrapa luciérnagas para ganar néctar!'],
  '3-5': ['El MURCIÉLAGO GIGANTE vuela y chilla: paraliza a tus abejas. Solo lo alcanzan arqueras, hechiceras y rayos.'],
  '3-10': ['Esta es la batalla final contra la REINA OSCURA, mi Reina. Tiene 3 fases y cada una es peor.', 'Eres la abeja más valiente que he conocido. ¡Por la colmena! 🐝👑']
};
const BOSS_DLG = { b_oruga: ['¡Ahí viene la Oruga Gigante! ¡Resiste!'], b_arana: ['¡La Araña Tejedora! ¡Rompe sus telarañas con daño rápido!'], b_cangrejo: ['¡El Cangrejo Rey! Su armadura recibe menos daño.'], b_sapo: ['¡La Rana Gigante! ¡Cuidado con su lengua!'], b_escorpion: ['¡El Escorpión Rey! ¡Su veneno es letal!'], b_faraon: ['¡El Escarabajo Faraón! ¡Espera a que baje su escudo!'], b_murcielago: ['¡El Murciélago Gigante! ¡Vienen del cielo!'], b_reina: ['¡LA REINA OSCURA! ¡Tú puedes, mi Reina!'] };
const EN_TIPS = {
  mosquito: 'Los mosquitos y todos los VOLADORES solo caen con arqueras, hechiceras, rayos o cactus.', escarabajo: 'El escarabajo tiene caparazón: recibe menos daño. ¡Aguanta!',
  arana: 'Las arañas paralizan a tus abejas con telarañas.', mariquita: 'La mariquita esquiva algunos disparos. ¡Sé paciente!', saltamontes: 'El saltamontes salta por encima de tu primera defensa.',
  avispa: 'Las avispas son rápidas y vuelan. ¡Arqueras!', zombi: 'Las abejas zombi resucitan una vez. ¡Remátalas!', escorpion: 'El escorpión envenena: las sanadoras ayudan.', momia: 'La momia es muy resistente. ¡Mucho daño!',
  pirana: 'Las pirañas nadan muy rápido por el agua.', renacuajo: 'Los renacuajos solo van por el agua.', libelula: 'Las libélulas vuelan sobre el río.', murcielago: 'Los murciélagos vuelan en zigzag.', polilla: 'Las polillas vuelan: ¡arqueras!', oruga: 'La oruga es lenta pero muy resistente.'
};
const WIN_LINES = ['¡Eso es, mi Reina! La colmena está a salvo. 🍯', '¡Qué orgullo! Eres la mejor reina que ha tenido nuestra colmena.', '¡Bzzz! Los insectos huyen despavoridos. ¡Bien hecho!'];
const LOSE_LINES = ['No pasa nada, mi Reina. Hasta la mejor reina cae alguna vez. ¡Inténtalo otra vez!', 'Piensa: ¿más obreras al inicio? ¿más arqueras? Mejora tus cartas en el Mazo.', 'Recuerda tus poderes Q, W y E. ¡Úsalos antes de que sea tarde!'];
const QUEEN_LINES = ['¡Adelante, mis abejas!', '¡Por la colmena!', '¡A defender!', '¡Bzzz!', '¡Con valentía!', '¡Fuera, insectos!'];
const TUT = [
  { say: ['¡Bienvenida, mi Reina! Soy el Gran Abuelo Zumbón, el abeja más viejo de la colmena. 🐝', 'Tú eres la ABEJA REINA: tú diriges a todas las abejas. ¡Yo te enseñaré todo!'] },
  { say: ['Mira abajo: esa es nuestra COLMENA 🍯. Los insectos bajarán por el camino para derribarla.', 'Si su vida llega a cero... ¡perdemos! Vigila siempre su barra.'], ptr: 'hive' },
  { say: ['Arriba a la izquierda está tu NÉCTAR 🍯. Con él llamas a tus abejas. Cada carta cuesta néctar.'], ptr: 'nectar' },
  { wait: 'select', card: 'obrera', hint: 'Toca la carta de la ABEJA OBRERA', ptr: 'card' },
  { wait: 'place', card: 'obrera', hint: 'Ahora toca un hueco del camino', ptr: 'slot' },
  { say: ['¡Muy bien! Las obreras fabrican néctar. Cuando salga una gota, ¡tócala (o pasa el dedo por encima)!'] },
  { wait: 'collect', hint: 'Toca la gota de néctar', ptr: 'drop', init: () => dropNectar(270, 420, 25) },
  { say: ['Ahora una defensa. La ARQUERA dispara a todos los bichos del camino, ¡incluso a los voladores!'], init: () => { P.nectar = Math.max(P.nectar, 150); } },
  { wait: 'select', card: 'arquera', hint: 'Toca la ABEJA ARQUERA', ptr: 'card' },
  { wait: 'place', card: 'arquera', hint: 'Colócala en el camino', ptr: 'slot' },
  { say: ['¡Perfecto! A los lados tienes tus PODERES DE REINA: MIEL, RAYO y ESCUDO. Úsalos cuando haya problemas.', '¡Cuidado, ahí vienen los insectos! ¡Defiende la colmena, mi Reina!'] }
];
function say(lines, onDone) { P.dlg = { lines: lines.slice(), i: 0, c: 0, onDone }; }
function elderSay(text, secs) { P.hint = { text, t: secs || 6 }; }
function dlgClick() {
  const d = P.dlg; if (!d) return; sfx('click');
  if (d.c < d.lines[d.i].length) { d.c = 9999; return; }
  d.i++; d.c = 0; if (d.i >= d.lines.length) { const f = d.onDone; P.dlg = null; if (f) f(); }
}
function skipTut() { P.dlg = null; P.hint = null; P.tut = null; P.hold = false; SAVE.seen.tut = 1; saveGame(); }
function tutNext() {
  const t = P.tut; if (!t) return; t.i++; const s = TUT[t.i];
  if (!s) { P.tut = null; P.hold = false; P.hint = null; SAVE.seen.tut = 1; saveGame(); return; }
  if (s.init) s.init();
  if (s.say) say(s.say, tutNext); else P.hint = { text: s.hint, t: 1e9 };
}
function tutEvent(type, id) {
  if (!P || !P.tut) return; const s = TUT[P.tut.i]; if (!s || !s.wait || s.wait !== type) return; if (s.card && s.card !== id) return;
  P.hint = null; tutNext();
}
function startStory() {
  const key = P.w + '-' + P.l;
  if (P.kind !== 'story') return;
  if (key === '0-1' && !SAVE.seen.tut) { P.tut = { i: -1 }; P.hold = true; tutNext(); return; }
  if (LV_DLG[key] && !SAVE.seen['d' + key]) { SAVE.seen['d' + key] = 1; saveGame(); say(LV_DLG[key]); }
}
function bossIntro(id) { if (BOSS_DLG[id] && !SAVE.seen['b_' + id]) { SAVE.seen['b_' + id] = 1; saveGame(); say(BOSS_DLG[id]); } }
function storyUpdate(dt) {
  if (P.dlg) P.dlg.c += dt * 48;
  if (P.hint && !P.hint.keep) { P.hint.t -= dt; if (P.hint.t <= 0) P.hint = null; }
  if (P.queenCast > 0) P.queenCast -= dt; if (P.queenSay) { P.queenSay.t -= dt; if (P.queenSay.t <= 0) P.queenSay = null; }
  if (P.hive.hit > 0) P.hive.hit -= dt;
  P.dying.forEach(d => d.t += dt); P.dying = P.dying.filter(d => d.t < .55);
  if (P.over || P.paused) return;
  if (!P.dlg && !P.lowWarn && P.hive.hp < P.hive.max * .35) { P.lowWarn = true; elderSay('¡La colmena está en peligro, mi Reina! ¡Usa tu ESCUDO!', 6); }
  if (!P.dlg && !P.hint && P.kind === 'story') for (const e of P.en) if (!e.boss && e.x < LX1 - 40 && EN_TIPS[e.id] && !SAVE.seen['en_' + e.id]) { SAVE.seen['en_' + e.id] = 1; saveGame(); elderSay(EN_TIPS[e.id], 7); break; }
}
function queenCastAt(r, c) { P.queenCast = .55; P.castTo = S(tcx(c), tcy(r)); if (Math.random() < .3) P.queenSay = { t: 1.6, text: pick(QUEEN_LINES) }; for (let i = 0; i < 6; i++) addFx({ ty: 'puff', x: tcx(c), y: tcy(r), vx: rnd(-50, 50), vy: rnd(-70, -10), col: '#ffe680', max: .55 }); }

// ---------- DIBUJO de personajes y diálogos ----------
function wrap(s, w, size) {
  ctx.font = `bold ${size}px "Courier New",monospace`; const out = []; let line = '';
  s.split(' ').forEach(wd => { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; });
  if (line) out.push(line); return out;
}
function bubble(x, y, w, lines, size, tail) {
  const h = lines.length * (size + 4) + 14; const bx = Math.max(6, Math.min(VW - w - 6, x - w / 2)), by = y - h;
  ctx.fillStyle = '#2a1608'; chamfer(bx - 3, by - 3, w + 6, h + 6, 7); ctx.fill(); ctx.fillStyle = '#fffbe8'; chamfer(bx, by, w, h, 5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tail - 8, by + h); ctx.lineTo(tail + 6, by + h); ctx.lineTo(tail, by + h + 12); ctx.closePath(); ctx.fillStyle = '#fffbe8'; ctx.fill();
  ctx.font = `bold ${size}px "Courier New",monospace`; ctx.fillStyle = '#3a2410'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, bx + 8, by + 13 + i * (size + 4)));
}
function drawHiveBase() {
  const sh = P.hive.hit > 0 ? (Math.random() - .5) * 6 : 0, c = SP.hive, sc = 2.7, w = c.width * sc / c.k, h = c.height * sc / c.k, x = 270 + sh, yb = 818;
  shadow(270, yb + 2, 74, 12, .35); glow(270, yb - 50, 130, 'rgba(255,190,60,A)', .25 + Math.sin(T * 2) * .06);
  ctx.save(); ctx.translate(x, yb - h * 1.0 + Math.sin(T * 1.5) * 1); ctx.drawImage(c, -w / 2, 0, w, h);
  if (P.hive.hit > 0) { ctx.globalAlpha = .5; ctx.drawImage(tintOf(c, '#ff4040'), -w / 2, 0, w, h); ctx.globalAlpha = 1; } ctx.restore();
  // barra de vida de la colmena
  const f = Math.max(0, P.hive.hp / P.hive.max); box(142, 822, 256, 16, '#2a1a0a'); const g = ctx.createLinearGradient(0, 822, 0, 838); g.addColorStop(0, f > .35 ? '#9aff7a' : '#ff9a7a'); g.addColorStop(1, f > .35 ? '#2fa02a' : '#c0301a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(142, 822, Math.max(8, 256 * f), 16, 8); ctx.fill();
  text('COLMENA ' + Math.ceil(P.hive.hp), 270, 831, 11, '#fff', 'center');
  if (f < .35 && ((T * 4) | 0) % 2) { ctx.strokeStyle = 'rgba(255,60,60,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(139, 819, 262, 22, 11); ctx.stroke(); }
}
function drawQueen() {
  const x = 96, y0 = 765 + Math.sin(T * 2.4) * 6, cast = P.queenCast > 0 ? P.queenCast / .55 : 0, c = SP.bee.real;
  glow(x, y0 - 20, 80, 'rgba(255,215,80,A)', .35 + Math.sin(T * 3) * .1);
  shadow(x, 826, 28, 7, .25 - Math.sin(T * 2.4) * .04);
  wings(x - 4, y0 - 46, 1, T * 30, 1.9); ctx.save(); ctx.translate(x, y0); ctx.rotate(-cast * .2); sprite(c, 0, 0, 6.6, false, 1 + cast * .1, 1 - cast * .05); ctx.restore();
  if (cast > 0 && P.castTo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = ctx.createLinearGradient(x + 30, y0 - 20, P.castTo[0], P.castTo[1]); a.addColorStop(0, `rgba(255,230,120,${cast})`); a.addColorStop(1, 'rgba(255,230,120,0)'); ctx.strokeStyle = a; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 30, y0 - 20); ctx.lineTo(P.castTo[0], P.castTo[1]); ctx.stroke(); glow(x + 34, y0 - 22, 30, 'rgba(255,240,150,A)', cast); ctx.restore(); }
  for (let i = 0; i < 5; i++) { const t = (T * 1.4 + i * .2) % 1; ctx.globalAlpha = 1 - t; ctx.fillStyle = '#ffe680'; ctx.fillRect(x - 30 - t * 24 + Math.sin(i * 9) * 6, y0 + 10 + t * 26, 3, 3); } ctx.globalAlpha = 1;
  text('REINA', x, 806, 11, '#ffd23a', 'center');
  if (P.queenSay) bubble(x + 40, y0 - 70, 170, wrap(P.queenSay.text, 150, 12), 12, x);
}
function drawElder() {
  const x = 448, speaking = !!(P.dlg || P.hint), y0 = 770, b = Math.sin(T * 2.2) * (speaking ? 3 : 1.6);
  shadow(x, 826, 30, 7, .3);
  ctx.save(); ctx.translate(x, y0 + 14 + b); sprite(SP.elder, 0, 0, 6.4, true, 1, 1 + Math.sin(T * 2.2) * .02); ctx.restore();
  glow(x + 38, y0 - 20, 30, 'rgba(120,255,220,A)', .45 + Math.sin(T * 3) * .15);
  if (P.hint) { const lines = wrap(P.hint.text, 196, 12); bubble(x - 30, y0 - 52, 214, lines, 12, x - 10); }
}
function drawTutPtr() {
  if (!P.tut) return; const s = TUT[P.tut.i]; if (!s || !s.ptr) return; let p = null;
  if (s.ptr === 'hive') p = [270, 760]; else if (s.ptr === 'nectar') p = [74, 30];
  else if (s.ptr === 'card') { const i = P.cards.findIndex(c => c.id === s.card); if (i >= 0) { const r = cardRect(i); p = [r[0] + r[2] / 2, r[1] + r[3] / 2]; } }
  else if (s.ptr === 'slot') p = S(tcx(1), tcy(1)); else if (s.ptr === 'drop' && P.drops[0]) p = [P.drops[0].x, P.drops[0].y];
  if (!p) return; const k = (T * 2) % 1;
  ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 4; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(p[0], p[1], 18 + k * 34, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(p[0], p[1], 20, 0, 6.3); ctx.stroke();
  const yo = Math.sin(T * 6) * 5; ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 28 + yo); ctx.lineTo(p[0] - 11, p[1] - 48 + yo); ctx.lineTo(p[0] + 11, p[1] - 48 + yo); ctx.closePath(); ctx.stroke(); ctx.fill();
}
function drawDlg() {
  const d = P.dlg; if (!d) return;
  ctx.fillStyle = 'rgba(10,5,25,.5)'; ctx.fillRect(0, 0, VW, 836);
  const x = 14, y = 96, w = 512, h = 150;
  box(x, y, w, h, '#fff3c8'); box(x + 10, y + 12, 102, 102, '#cfe9ff', '#2a1608');
  ctx.save(); ctx.translate(x + 61, y + 66 + Math.sin(T * 3) * 2); sprite(SP.elder, 0, 0, 7, true); ctx.restore();
  text(ELDER_NAME, x + 126, y + 22, 14, '#a03a10', 'left', '#fff3c8');
  const line = d.lines[d.i], shown = line.slice(0, Math.floor(d.c)), lines = wrap(shown, 372, 14);
  ctx.font = 'bold 14px "Courier New",monospace'; ctx.fillStyle = '#3a2410'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, x + 126, y + 46 + i * 20));
  if (d.c >= line.length && ((T * 3) | 0) % 2) text('▼ toca para seguir', x + w - 12, y + h - 12, 11, '#a03a10', 'right', '#fff3c8');
  if (P.tut) text('Saltar tutorial', x + 12, y + h + 20, 12, '#fff', 'left');
}
function dlgSkipHit(x, y) { return P.tut && x < 150 && y > 700 && y < 740; }
