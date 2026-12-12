// =====================================================================
//  ĐI DẠO PHỐ — kiểu visual novel
//  Dùng chung sân khấu với cốt truyện (vn.js): mỗi nơi là ảnh nền + lời dẫn + Mimi nói,
//  rồi hiện các lựa chọn bằng chữ. Nội dung các nơi nằm trong TOWN (data.js).
// =====================================================================

let inTown = false;
const townPlace = (id) => TOWN.places.find((p) => p.id === id);
function areaOpen(a) { return !!a && !!state.story.done[a.story]; }
function placeOpen(p) { return areaOpen(byId(AREAS, p.area)); }
function storyTitle(id) { const c = byId(STORY, id); return c ? `${c.no}: ${c.title}` : id; }
// Một câu theo cấp thân mật: chuỗi, mảng hoặc { 1: [...], 6: [...] }
const lvLine = (t) => (typeof t === 'string' ? t : pick([].concat(byLv(t))));

// Bong bóng lời nói của Mimi khi đang đi dạo (say() trong game.js dùng cái này)
const walkBubble = el('div', 'bubble-say');
walkBubble.id = 'walkBubble';
document.getElementById('vn').append(walkBubble);

// ---------------- Ra phố / về nhà ----------------
function openTown() {
  if (!areaOpen(AREAS[0])) return toast('🔒 Chưa thể ra phố', `Hoàn thành 📜 ${storyTitle(AREAS[0].story)} để mở khóa`);
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  if (bathMode || vn) return;
  if (state.stats.energy < 10) { setExpr('sleepy', 1500); return say(mimiLine('tiredOut')); }
  closeSheet();
  if (dlg) endDialogue();
  inTown = true;
  document.body.classList.add('walking');
  vn = { ch: { id: 'walk', script: [] }, walk: true, i: 0, first: false, typing: false, wait: false, auto: false, skip: false, outfit: null, timers: [] };
  vnLogLines = [];
  document.getElementById('vn').classList.add('open');
  vnEl('#vnChars').innerHTML = '';
  vnEl('#vnChoices').innerHTML = '';
  vnEl('#vnLog').classList.remove('open');
  setVnFx('none'); setVnCg(null); vnBox(false); updateVnBtns();
  walkTo(TOWN.start, true);
}
// silent: rời phố mà không nói gì (vd khi mở chương truyện)
function closeTown(silent) {
  if (!inTown) return;
  inTown = false;
  document.body.classList.remove('walking');
  walkBubble.classList.remove('show');
  if (vn && vn.walk) {
    vn.timers.forEach(clearTimeout);
    clearInterval(vnTypeTimer);
    vn = null;
    document.getElementById('vn').classList.remove('open');
    vnEl('#vnChars').innerHTML = '';
    vnEl('#vnChoices').innerHTML = '';
    clearExpr(); applyLook();
  }
  if (silent === true) return save();
  state.stats.energy = clamp(state.stats.energy - 5);
  state.stats.fun = clamp(state.stats.fun + 8);
  setExpr('happy', 1500);
  say(mimiLine('home'));
  updateUI(); save();
}

// ---------------- Tới một nơi ----------------
function walkTo(id, first) {
  const p = townPlace(id);
  if (!p) return console.error('[Đi dạo] Không có nơi:', id);
  vn.place = p;
  if (!first) state.stats.energy = clamp(state.stats.energy - 2);
  const k = 'visit_' + id;
  if (!state.counts[k]) { state.counts[k] = 1; setTimeout(() => gainAff(3), 900); }
  // tên nơi hiện ở giữa màn hình
  const title = vnEl('#vnTitle');
  title.innerHTML = `<small>📍 Phố Mèo</small>${p.icon} ${p.name}`;
  title.classList.remove('show'); void title.offsetWidth; title.classList.add('show');
  // chỉ giữ Mimi trên sân khấu
  vnEl('#vnChars').querySelectorAll('.vn-char:not([data-id="mimi"])').forEach((c) => c.remove());
  const desc = Array.isArray(p.desc) ? p.desc : (p.desc[timeSlot()] || p.desc.day || Object.values(p.desc)[0]);
  const sc = [{ bg: p.bg, show: 'mimi', at: 'left' }, { n: pick(desc) }];
  if (p.mimi) sc.push({ s: 'mimi', t: lvLine(p.mimi), e: affLevel() <= 2 ? 'normal' : 'happy' });
  save();
  runWalk(sc, first ? 900 : 350);
}
function runWalk(script, delay = 0) {
  vn.ch = { id: 'walk', script };
  vn.i = 0;
  vnEl('#vnChoices').innerHTML = '';
  vn.timers.push(setTimeout(vnStep, delay));
}

// ---------------- Lựa chọn ở mỗi nơi (vnStep gọi khi hết lời) ----------------
function walkMenu() {
  const p = vn.place, list = [];
  NPCS.filter((n) => n.place === p.id).forEach((n) => {
    const s = npcState(n.id), ch = n.chapters[s.ch];
    const fresh = !s.met || (ch && s.friend >= ch.need);
    list.push({ t: `💬 Nói chuyện với ${n.name}${fresh ? ' ✨' : ''}`, keep: true, run: () => { showChar(n.id, 'center'); talkNpc(n); } });
  });
  (p.shops || []).forEach((id) => {
    const s = byId(SHOPS, id);
    if (s) list.push({ t: `🛍️ Vào ${s.icon} ${s.name}`, keep: true, run: () => openShop(s) });
  });
  (p.acts || []).forEach((a) => {
    if (a.lvl && affLevel() < a.lvl) return;
    list.push({ t: a.t + (a.cost ? ` · 💰 ${a.cost}` : ''), run: () => doTownAct(a) });
  });
  (p.go || []).forEach((id) => {
    const g = townPlace(id);
    if (!g) return;
    if (placeOpen(g)) list.push({ t: `🚶 Đi tới ${g.icon} ${g.name}`, cls: 'go', run: () => walkTo(id) });
    else list.push({ t: `🔒 ??? — mở khi xong ${storyTitle(byId(AREAS, g.area).story)}`, cls: 'locked', keep: true, run: () => toast('🔒 Nơi này chưa mở', `Hoàn thành 📜 ${storyTitle(byId(AREAS, g.area).story)}`) });
  });
  list.push({ t: '🏠 Về nhà', cls: 'go', run: () => closeTown() });
  showChoices(list);
}
// Gọi lại sau khi nói chuyện / tặng quà để cập nhật dấu ✨
function townRefresh() { if (inTown && vn && vn.walk && !vn.typing) walkMenu(); }

// ---------------- Làm một việc ở nơi này ----------------
function doTownAct(a) {
  if (a.cost && state.coins < a.cost) { toast('💸 Không đủ xu', `Cần ${a.cost} xu`); return walkMenu(); }
  const key = 'town_' + vn.place.id + '_' + (vn.place.acts || []).indexOf(a);
  if (a.cost) { state.coins -= a.cost; fx(`-${a.cost} 💰`, innerWidth / 2, innerHeight * 0.4, 'gain'); }
  if (cdReady(key)) {
    if (a.cd !== 0) setCd(key, a.cd || 120);
    for (const [k, v] of Object.entries(a.stat || {})) state.stats[k] = clamp(state.stats[k] + v);
    if (a.aff) gainAff(a.aff);
  }
  updateUI(); save();
  runWalk(a.lines.map((l) => (l.n !== undefined ? { n: l.n } : { s: l.s || 'mimi', t: lvLine(l.t), e: l.e })));
}
