// Các file js dùng chung phạm vi toàn cục theo thứ tự: assets → data → story → game → vn
'use strict';

// ================== TIỆN ÍCH ==================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const byId = (arr, id) => arr.find((x) => x.id === id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const girl = $('#girl');
const INTER = Object.fromEntries(INTERACTIONS.map((i) => [i.id, i]));
const CATALOG = [['hair', HAIRS], ['outfit', OUTFITS], ['acc', ACCS], ['decor', DECOR]];

// ================== LƯU / TẢI ==================
const SAVE_KEY = 'mimiNeko.v2';
function defaults() {
  const free = (arr) => arr.filter((x) => !x.price && !x.gift).map((x) => x.id);
  return {
    coins: 60, aff: 0,
    stats: { hunger: 40, fun: 50, energy: 45, clean: 30 }, // thấp vì bé mèo vừa được nhặt về; phần hướng dẫn ở Mở đầu sẽ làm các thanh tăng lên
    look: { hair: 'black', eye: 'gold', outfit: 'sailor', acc: 'bow' },
    owned: { hair: free(HAIRS), outfit: free(OUTFITS), acc: free(ACCS), decor: free(DECOR) },
    room: { wall: 'wall_dots', floor: 'floor_wood', rug: 'rug_pink', tv: 'tv_none', corner: 'corner_plant', left: 'left_none', right: 'right_none', poster: 'poster_none', shelf: 'shelf_basic', light: 'light_none' },
    inv: { fish: 2, milk: 1, strawberry: 1 },
    talked: {}, npc: {}, cd: {}, counts: {}, photos: 0,
    player: '', catName: '', story: { done: {}, flags: {}, bond: 0, endings: {}, cg: {} },
    sleeping: false, last: Date.now(),
  };
}
function load() {
  const d = defaults();
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!s) return d;
    const st = Object.assign(d, s);
    for (const k of ['stats', 'look', 'room', 'owned', 'story']) st[k] = Object.assign(defaults()[k], s[k]);
    // đồ miễn phí mới thêm vào game cũng có trong bản lưu cũ
    for (const [k, v] of Object.entries(defaults().owned)) st.owned[k] = [...new Set([...v, ...(st.owned[k] || [])])];
    // món đồ đổi ô (ti vi chuyển từ "Góc trái" sang "Kệ ti vi")
    for (const [slot, id] of Object.entries(st.room)) { const it = byId(DECOR, id); if (it && it.slot !== slot) { st.room[slot] = slot + '_none'; st.room[it.slot] = id; } }
    // Thời gian rời game: chỉ số giảm nhẹ (không dưới 10)
    const sec = Math.min((Date.now() - (s.last || Date.now())) / 1000, 12 * 3600);
    for (const [k, r] of Object.entries(RATES)) st.stats[k] = Math.max(Math.min(st.stats[k], 10), st.stats[k] - r * sec * 0.4);
    if (st.sleeping) st.stats.energy = clamp(st.stats.energy + sec * 0.6);
    return st;
  } catch (e) { return d; }
}
const RATES = { hunger: 0.025, fun: 0.03, energy: 0.015, clean: 0.012 };
const state = load();
let view = 'home';   // 'home' = căn phòng nhìn từ trên (home.js) · 'close' = cận cảnh nói chuyện
function save() { if (STORY_TEST) return; state.last = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
window.addEventListener('beforeunload', save);

// ================== THÂN MẬT ==================
function affLevel(a = state.aff) { let l = 1; AFF_LEVELS.forEach((v, i) => { if (a >= v) l = i + 1; }); return l; }
// Thoại theo cấp thân mật: { 1: [...], 6: [...] } → lấy mốc cao nhất ≤ cấp hiện tại (xem data.js)
function byLv(m, l = affLevel()) {
  if (!m || typeof m === 'string' || Array.isArray(m)) return m;
  const ks = Object.keys(m).map(Number).sort((a, b) => a - b);
  let k = ks[0];
  for (const x of ks) if (x <= l) k = x;
  return m[k];
}
function lineFmt(t, vars = {}) {
  return String(t).replace(/\{(\w+)\}/g, (all, k) => k === 'p' ? (state.player || 'cậu') : k === 'c' ? (state.catName || 'Mun') : k in vars ? vars[k] : all);
}
// Một câu ngẫu nhiên của Mimi theo tình huống (MIMI_LINES) và cấp thân mật
function mimiLine(key, vars) { const v = byLv(MIMI_LINES[key]); return lineFmt(Array.isArray(v) ? pick(v) : v, vars); }
function cdReady(key) { return !(state.cd[key] > Date.now()); }
function setCd(key, sec) { state.cd[key] = Date.now() + sec * 1000; }

function gainAff(n) {
  if (!n) return;
  const before = affLevel();
  state.aff = Math.max(0, state.aff + n);
  const r = $('#affChip').getBoundingClientRect();
  fx(n > 0 ? `+${n} 💗` : `${n} 💔`, r.left + r.width / 2, r.bottom + 6, 'gain');
  $('#affChip').classList.remove('pop'); void $('#affChip').offsetWidth; $('#affChip').classList.add('pop');
  const after = affLevel();
  updateUI();
  if (after > before) for (let l = before + 1; l <= after; l++) onLevelUp(l);
}

function unlocksAt(l) {
  const out = [];
  STORY.filter((c) => c.lvl === l && l > 1).forEach((c) => out.push(`📜 ${c.no}: ${c.title}`));
  if (l === 3) out.push('🏠 Trang trí nhà');
  INTERACTIONS.filter((i) => i.lvl === l).forEach((i) => out.push(`${i.icon} ${i.name}`));
  TOPICS.filter((t) => t.lvl === l).forEach((t) => out.push(`💬 ${t.title}`));
  const shopN = [...OUTFITS, ...HAIRS, ...ACCS, ...DECOR, ...FOODS].filter((x) => x.lvl === l && x.price > 0).length;
  if (shopN && l > 1) out.push(`🛍️ ${shopN} món mới ở cửa hàng`);
  if (l === 6) out.push('🐾 Được chạm vào đuôi');
  if (l === 3) out.push('👂 Được chạm vào tai');
  return out;
}
function onLevelUp(l) {
  const u = unlocksAt(l);
  toast(`💗 Thân mật Lv ${l} — ${AFF_TITLES[l - 1]}!`, u.length ? 'Mở khóa: ' + u.join(' · ') : '');
  setExpr('love', 3000);
  anim('bounce', 700);
  const p = headPoint();
  for (let i = 0; i < 10; i++) setTimeout(() => fx(pick(['💗', '💖', '✨', '🌸']), p.x + rand(-p.w * .5, p.w * .5), p.y + rand(0, 120)), i * 90);
  if (LEVEL_LINES[l]) setTimeout(() => say(LEVEL_LINES[l], 4200), 600);
  const mark = (act) => $(`#actions [data-act="${act}"]`)?.classList.add('new');
  if (INTERACTIONS.some((i) => i.lvl === l)) mark('interact');
  if (TOPICS.some((t) => t.lvl === l)) mark('talk');
  if (l === 3) mark('decor');
  updateStoryBtn(true);
}

// ================== HÌNH ẢNH (ASSETS) ==================
// Tải trước mọi ảnh khai báo trong assets.js; ảnh lỗi sẽ bị gỡ để dùng đồ họa tạm.
function preloadAssets() {
  const jobs = [];
  const walk = (obj) => {
    for (const [k, v] of Object.entries(obj || {})) {
      if (typeof v === 'string') {
        if (k === 'src' && /\.(webm|mp4)$/i.test(v)) continue;
        jobs.push(new Promise((res) => {
          const img = new Image();
          img.onload = () => res();
          img.onerror = () => { console.warn('[Ảnh lỗi] Không tải được:', v, '→ dùng đồ họa tạm'); obj[k] = null; res(); };
          img.src = v;
        }));
      } else if (v && typeof v === 'object' && k !== 'zones') walk(v);
    }
  };
  walk(ASSETS);
  return Promise.all(jobs).then(() => {
    // gỡ khung hình hỏng khỏi danh sách frames
    for (const a of Object.values(ASSETS.anims)) if (a && a.frames) a.frames = a.frames.filter(Boolean);
  });
}
const EXPR_FALLBACK = { love: 'happy', sing: 'happy', eat: 'happy', sleep: 'sleepy', sleepy: 'normal', angry: 'sad', sad: 'normal', surprised: 'normal', happy: 'normal' };
function currentOutfit() { return (typeof vn !== 'undefined' && vn && vn.outfit) || state.look.outfit; }
function mimiSprite(expr, outfit = currentOutfit()) {
  const by = ASSETS.mimi.byOutfit[outfit] || {}, sp = ASSETS.mimi.sprites;
  for (let e = expr; e; e = EXPR_FALLBACK[e]) { if (by[e]) return by[e]; if (sp[e]) return sp[e]; }
  return by.normal || sp.normal || null;
}
const mimiUsesArt = () => !!mimiSprite('normal');
// Tạo hình Mimi: ảnh của bạn nếu có, không thì dùng SVG tạm
function makeMimi(viewBox) {
  if (mimiUsesArt()) {
    const d = el('div', 'mimi-img');
    d.append(el('img'));
    d.firstChild.draggable = false;
    return d;
  }
  return cloneGirl(viewBox);
}
function npcArt(npc) {
  const src = ASSETS.npcs[npc.id];
  return src ? `<img class="npc-img" src="${src}" alt="${npc.name}" draggable="false">` : catSVG(npc.look);
}
function decorArt(id) {
  if (!id || id.endsWith('_none')) return '';
  const src = ASSETS.decor[id];
  return src ? `<img src="${src}" alt="" draggable="false">` : byId(DECOR, id)?.icon || '';
}
// Phát hoạt ảnh tương tác nếu có ảnh — trả về false nếu không có (dùng hiệu ứng CSS tạm)
function playArtAnim(key, wrap = $('#charWrap')) {
  const a = ASSETS.anims[key];
  if (!a || !(a.src || (a.frames && a.frames.length))) return false;
  wrap.querySelector('.art-anim')?.remove();
  const isVideo = a.src && /\.(webm|mp4)$/i.test(a.src);
  const node = el(isVideo ? 'video' : 'img', 'art-anim');
  if (isVideo) Object.assign(node, { src: a.src, autoplay: true, muted: true, playsInline: true });
  wrap.append(node);
  wrap.classList.add('anim-on');
  let dur, timer;
  if (a.frames) {
    const fps = a.fps || 12;
    let i = 0;
    node.src = a.frames[0];
    dur = a.duration || (a.frames.length / fps) * 1000 * (a.loops || 1);
    timer = setInterval(() => { i = (i + 1) % a.frames.length; node.src = a.frames[i]; }, 1000 / fps);
  } else {
    if (!isVideo) node.src = a.src + (a.src.includes('?') ? '&' : '?') + 't=' + Date.now(); // chạy lại GIF từ đầu
    dur = a.duration || 1200;
  }
  setTimeout(() => { clearInterval(timer); node.remove(); wrap.classList.remove('anim-on'); }, dur);
  return true;
}

// ================== NGOẠI HÌNH & PHÒNG ==================
function applyLook() {
  const h = byId(HAIRS, state.look.hair) || HAIRS[0];
  const e = byId(EYES, state.look.eye) || EYES[0];
  const dirt = state.stats.clean < 50 ? ((50 - state.stats.clean) / 50) * 0.85 : 0;
  const outfit = currentOutfit();
  $$('.girl').forEach((g) => {
    g.style.setProperty('--hair', h.hair); g.style.setProperty('--hair-dark', h.dark); g.style.setProperty('--hair-light', h.light);
    g.style.setProperty('--eye', e.eye); g.style.setProperty('--eye-dark', e.dark);
    g.style.setProperty('--dirt', dirt.toFixed(2));
    $$('[data-o]', g).forEach((x) => { x.style.display = x.dataset.o === outfit ? '' : 'none'; });
    $$('[data-a]', g).forEach((x) => { x.style.display = x.dataset.a === state.look.acc ? '' : 'none'; });
  });
  // Khi dùng ảnh: ẩn SVG tạm, hiện ảnh
  const art = mimiUsesArt();
  girl.style.display = art ? 'none' : '';
  if (art && !$('#charWrap > .mimi-img')) $('#charWrap').prepend(makeMimi());
  if (!art) $('#charWrap > .mimi-img')?.remove();
  refreshExpr(true);
}
function cloneGirl(viewBox) {
  const c = girl.cloneNode(true);
  c.removeAttribute('id');
  c.setAttribute('class', 'girl');
  $$('[data-zone]', c).forEach((z) => z.removeAttribute('data-zone'));
  c.style.pointerEvents = 'none';
  if (viewBox) c.setAttribute('viewBox', viewBox);
  return c;
}
function applyRoom() {
  const r = state.room;
  const room = $('#room');
  room.className = `room ${r.wall} ${r.floor} ${r.rug}`;
  // Ảnh tường / sàn / thảm (nếu có) đè lên đồ họa tạm
  const bgImg = (node, id, cls) => {
    const src = ASSETS.decor[id];
    node.style.backgroundImage = src ? `url("${src}")` : '';
    node.classList.toggle(cls, !!src);
  };
  bgImg(room, r.wall, 'has-wall');
  bgImg($('.floor', room), r.floor, 'has-img');
  bgImg($('.rug', room), r.rug, 'has-img');
  $('#decLeft').innerHTML = decorArt(r.left);
  $('#decRight').innerHTML = decorArt(r.right);
  $('#decPoster').innerHTML = decorArt(r.poster);
  $('#decShelf').innerHTML = decorArt(r.shelf);
  $('#decLight').className = 'dec ' + r.light;
  $('#decLight').innerHTML = ASSETS.decor[r.light] ? decorArt(r.light) : '';
  $('#decLight').classList.toggle('has-img', !!ASSETS.decor[r.light]);
  if (typeof homeRender === 'function') homeRender();
}

// ================== GIAO DIỆN ==================
function updateUI() {
  for (const [k, v] of Object.entries(state.stats)) {
    const s = $(`.stat[data-stat="${k}"]`);
    $('i', s).style.width = v + '%';
    s.classList.toggle('low', v < 25);
    s.classList.toggle('mid', v >= 25 && v < 50);
  }
  $$('.coinsVal').forEach((e) => { e.textContent = state.coins; });
  const l = affLevel();
  $('#affLv').textContent = l;
  $('#affTitle').textContent = AFF_TITLES[l - 1];
  const cur = AFF_LEVELS[l - 1], next = AFF_LEVELS[l];
  $('#affFill').style.width = (next ? ((state.aff - cur) / (next - cur)) * 100 : 100) + '%';
  $$('#actions [data-lvl]').forEach((b) => b.classList.toggle('locked', l < +b.dataset.lvl));
  $('#actions [data-act="town"]').classList.toggle('locked', !areaOpen(AREAS[0]));
  updateStoryBtn();
  $('#sleepBtn').innerHTML = state.sleeping ? '<span>☀️</span>Thức dậy' : '<span>💤</span>Ngủ';
  $('#sleepBtn').classList.toggle('on', state.sleeping);
  $('#actions [data-act="bath"]').classList.toggle('on', bathMode);
  if (typeof homeUpdate === 'function') homeUpdate();
}

let toastQ = [], toastBusy = false;
function toast(title, sub = '') {
  toastQ.push([title, sub]);
  if (!toastBusy) nextToast();
}
function nextToast() {
  const t = toastQ.shift();
  const box = $('#toast');
  if (!t) { toastBusy = false; return; }
  toastBusy = true;
  box.innerHTML = t[0] + (t[1] ? `<small>${t[1]}</small>` : '');
  box.classList.add('show');
  setTimeout(() => { box.classList.remove('show'); setTimeout(nextToast, 320); }, t[1] ? 3400 : 2200);
}

// ================== BIỂU CẢM ==================
let tempExpr = null, tempTimer = 0;
function baseExpr() {
  if (state.sleeping) return 'sleep';
  const s = state.stats;
  if (s.energy < 20) return 'sleepy';
  if (s.hunger < 20 || s.fun < 20 || s.clean < 15) return 'sad';
  return 'normal';
}
function setExpr(e, ms = 1800) {
  tempExpr = e;
  clearTimeout(tempTimer);
  if (ms) tempTimer = setTimeout(() => { tempExpr = null; refreshExpr(); }, ms);
  refreshExpr();
}
function clearExpr() { tempExpr = null; clearTimeout(tempTimer); refreshExpr(); }
let lastSprite = '';
function refreshExpr(force) {
  const e = tempExpr || baseExpr();
  $$('.girl').forEach((g) => { if (g.dataset.expr !== e) g.dataset.expr = e; });
  const src = mimiSprite(e);
  if (src && (force || src !== lastSprite)) {
    lastSprite = src;
    $$('.mimi-img img').forEach((i) => { if (i.getAttribute('src') !== src) i.src = src; });
  }
}
const animTimers = {};
const ANIM_TARGETS = '.girl, .mimi-img';
function anim(cls, ms = 1000) {
  $$(ANIM_TARGETS).forEach((g) => { g.classList.remove(cls); void g.getBoundingClientRect(); g.classList.add(cls); });
  clearTimeout(animTimers[cls]);
  animTimers[cls] = setTimeout(() => $$(ANIM_TARGETS).forEach((g) => g.classList.remove(cls)), ms);
}

(function blinkLoop() {
  setTimeout(() => {
    const blink = () => {
      $$('.girl .eyesOpen').forEach((e) => e.classList.add('blink'));
      setTimeout(() => $$('.girl .eyesOpen').forEach((e) => e.classList.remove('blink')), 130);
    };
    blink();
    if (Math.random() < 0.2) setTimeout(blink, 260);
    blinkLoop();
  }, rand(2200, 5200));
})();

function lookAt(dx, dy) {
  $$('.look', girl).forEach((l) => { l.style.transform = `translate(${dx * 6}px, ${dy * 5}px)`; });
}

// ================== LỜI NÓI & HIỆU ỨNG ==================
let sayTimer = 0;
function say(text, ms) {
  const b = inTown ? $('#townBubble') : $('#bubble');
  text = lineFmt(text);
  if (!inTown && view === 'home') return homeSay(text, ms);
  if (!inTown && view === 'close') talkSay(text);
  b.textContent = text;
  b.classList.add('show');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => b.classList.remove('show'), ms || Math.max(2200, text.length * 65));
}
const fxLayer = el('div');
fxLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:65;overflow:hidden';
document.body.append(fxLayer);
function fx(text, x, y, cls = '', life = 1500) {
  const f = el('div', 'fx ' + cls);
  f.textContent = text;
  f.style.left = x + 'px';
  f.style.top = y + 'px';
  f.style.setProperty('--dx', rand(-40, 40) + 'px');
  fxLayer.append(f);
  setTimeout(() => f.remove(), life);
  return f;
}
function svgPt(x, y) {
  const r = $('#charWrap').getBoundingClientRect();
  return { x: r.left + (x / 400) * r.width, y: r.top + (y / 610) * r.height };
}
function headPoint() {
  const home = view === 'home' && !inTown;
  const r = $(home ? '#hMimi .h-sprite' : '#charWrap').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * (home ? 0.3 : 0.22), w: r.width, h: r.height };
}
function burst(emoji, n = 3) {
  const p = headPoint();
  for (let i = 0; i < n; i++) setTimeout(() => fx(emoji, p.x + rand(-p.w * .35, p.w * .35), p.y + rand(-10, 60)), i * 130);
}

// ================== TƯƠNG TÁC ==================
let lastAct = Date.now(), touchLog = [], tailLog = [], calmUntil = 0;

function moodMult() { return Object.values(state.stats).some((v) => v < 20) ? 0.5 : 1; }

function interact(id, opt = {}) {
  if (state.sleeping) return sleepTouch();
  if (bathMode || dlgOpen()) return;
  const it = INTER[id];
  lastAct = Date.now();
  if (affLevel() < it.lvl) { setExpr('surprised', 1400); anim('blushing', 1500); say(mimiLine('shy')); return; }
  if (state.stats.energy < it.energy + 2) { setExpr('sleepy', 1500); say(mimiLine('tired')); return; }
  const ready = cdReady(id);
  if (!(opt.quiet && !ready)) react(it, ready || !opt.quiet);
  else { setExpr(it.expr, 1200); burst(it.fx || '💕', 1); }
  if (ready) {
    gainAff(Math.max(1, Math.round(it.aff * moodMult())));
    setCd(id, it.cd);
    state.stats.fun = clamp(state.stats.fun + it.fun);
    state.stats.energy = clamp(state.stats.energy - it.energy);
    state.counts[id] = (state.counts[id] || 0) + 1;
    state.coins += 1;
    if (moodMult() < 1) setTimeout(() => say(mimiLine('unwell')), 2400);
  }
  updateUI(); save();
}

function react(it, talk = true) {
  const lines = byLv(it.lines);
  const art = playArtAnim(it.id);   // hoạt ảnh của bạn (nếu có) — không thì dùng hiệu ứng tạm
  if (it.special) return SPECIALS[it.special](it, lines);
  setExpr(it.expr, 2200);
  if (it.then) setTimeout(() => setExpr(it.then, 1600), 700);
  if (it.anim && !art) anim(it.anim, { dance: 2500, sway: 3100 }[it.anim] || 1500);
  if (it.id === 'poke' && !art) { const c = svgPt(255, 254); fx('👌', c.x, c.y, 'pinch-hand', 900); }
  if (it.blush) anim('blushing', 2600);
  if (it.id === 'pat') anim('ears-down', 1600);
  if (it.fx) burst(it.fx, it.fxN || 2);
  if (talk) say(pick(lines));
}

const SPECIALS = {
  sing(it, lines) {
    setExpr('sing', 3300); anim('sway', 3100);
    const p = headPoint();
    for (let i = 0; i < 7; i++) setTimeout(() => fx(pick(['🎵', '🎶', '♪']), p.x + rand(-p.w * .4, p.w * .4), p.y + rand(30, 90)), i * 420);
    say(pick(lines), 3300);
  },
  photo(it, lines) {
    setExpr('happy', 2600); anim('cheer', 1000); say(pick(lines), 1500);
    setTimeout(() => {
      const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
      state.photos++;
      toast(`📸 Đã chụp ${state.photos} tấm ảnh!`, 'Xem trong 📖 Nhật ký');
      burst('✨', 4);
    }, 1100);
  },
  story() {
    const s = pick(STORIES);
    const nodes = {};
    s.forEach((t, i) => { nodes['n' + i] = { t, who: i < s.length - 1 ? 'me' : 'mimi', expr: i < s.length - 1 ? 'happy' : 'love', next: i < s.length - 1 ? 'n' + (i + 1) : null, end: i === s.length - 1 }; });
    runDialogue({ start: 'n0', nodes });
  },
  stargaze(it, lines) {
    document.body.classList.add('stargaze');
    setExpr('love', 6000);
    const r = $('#stage').getBoundingClientRect();
    for (let i = 0; i < 5; i++) setTimeout(() => fx('🌠', r.left + r.width * rand(.5, .95), r.top + r.height * rand(.02, .2), 'star', 1500), 500 + i * 900);
    say(lines[0], 3000);
    setTimeout(() => say(pick(lines.slice(1).concat(lines)), 3000), 3200);
    setTimeout(() => document.body.classList.remove('stargaze'), 6200);
  },
};

function touchZone(zone) {
  const now = Date.now();
  if (now < calmUntil) return;
  touchLog = touchLog.filter((t) => now - t < 3000);
  touchLog.push(now);
  if (touchLog.length > 8 && !state.sleeping) {
    touchLog = []; calmUntil = now + 2500;
    setExpr('angry', 2500); anim('shake', 900);
    return say(mimiLine('tooMuch'));
  }
  if (state.sleeping) return sleepTouch();
  switch (zone) {
    case 'head': return interact('pat', { touch: true });
    case 'face': return interact('poke', { touch: true });
    case 'body': return interact('tickle', { touch: true });
    case 'ear': return earTouch();
    case 'tail': return tailTouch();
  }
}
function earTouch() {
  lastAct = Date.now();
  if (!playArtAnim('ear')) anim('twitch', 800);
  if (affLevel() < 3) { setExpr('surprised', 1300); return say(mimiLine('earNo')); }
  setExpr('love', 1800); anim('blushing', 1800);
  say(mimiLine('ear'));
  if (cdReady('ear')) { setCd('ear', 12); gainAff(1); }
}
function tailTouch() {
  const now = lastAct = Date.now();
  if (!playArtAnim('tail')) anim('tail-flick', 1000);
  if (affLevel() >= 6) {
    setExpr('love', 2000); anim('blushing', 2000);
    say(mimiLine('tail'));
    if (cdReady('tail')) { setCd('tail', 15); gainAff(2); }
    return;
  }
  tailLog = tailLog.filter((t) => now - t < 4000);
  tailLog.push(now);
  if (tailLog.length >= 3) {
    tailLog = [];
    setExpr('angry', 2600);
    if (!playArtAnim('angry')) anim('shake', 900);
    say(mimiLine('tailPull'));
    state.stats.fun = clamp(state.stats.fun - 5);
    gainAff(-2);
  } else {
    setExpr('surprised', 1300);
    say(mimiLine('tailNo'));
  }
}

// Xoa đầu bằng cách kéo, kỳ cọ khi tắm, mắt nhìn theo con trỏ
let drag = null;
// Xác định vùng chạm: SVG tạm dùng hình vẽ; ảnh của bạn dùng ASSETS.mimi.zones
function zoneAt(e) {
  if (!mimiUsesArt()) return e.target.closest('[data-zone]')?.dataset.zone || null;
  const r = $('#charWrap').getBoundingClientRect();
  const px = ((e.clientX - r.left) / r.width) * 100, py = ((e.clientY - r.top) / r.height) * 100;
  for (const name of ['ear', 'face', 'head', 'tail', 'body']) {
    if ((ASSETS.mimi.zones[name] || []).some(([x, y, w, h]) => px >= x && px <= x + w && py >= y && py <= y + h)) return name;
  }
  return null;
}
$('#charWrap').addEventListener('pointerdown', (e) => {
  if (bathMode) { scrubbing = true; scrub(e); return; }
  const z = zoneAt(e);
  if (!z) return;
  drag = { zone: z, x: e.clientX, y: e.clientY, d: 0 };
  touchZone(z);
});
window.addEventListener('pointermove', (e) => {
  const r = $('.face', girl).getBoundingClientRect();
  if (r.width) lookAt(clamp((e.clientX - (r.left + r.width / 2)) / r.width, -1, 1), clamp((e.clientY - (r.top + r.height / 2)) / r.height, -1, 1));
  if (bathMode && scrubbing) scrub(e);
  if (drag && drag.zone === 'head') {
    drag.d += Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.d > 110) { drag.d = 0; interact('pat', { quiet: true }); }
  }
});
window.addEventListener('pointerup', () => { drag = null; scrubbing = false; });

// ================== CHĂM SÓC ==================
function openFeed() {
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  openSheet('🍽️ Tủ lạnh của Mimi', (body) => {
    const g = el('div', 'grid');
    FOODS.filter((f) => f.free || state.inv[f.id] > 0).forEach((f) => {
      const c = el('button', 'card', `<span class="em">${f.icon}</span>${f.name}<small>${f.free ? '∞ miễn phí' : '×' + state.inv[f.id]}</small>`);
      if (f.fav) c.insertAdjacentHTML('beforeend', '<span class="badge">💖 thích</span>');
      c.onclick = () => feed(f);
      g.append(c);
    });
    body.append(g, el('p', 'note', '🛍️ Mua thêm đồ ăn ở <b>Tiệm Bánh Bà Mướp</b> ngoài phố.'));
  });
}
function feed(f) {
  closeSheet();
  lastAct = Date.now();
  if (state.stats.hunger >= 95) { setExpr('sad', 1500); anim('headshake', 1100); return say(mimiLine('full')); }
  if (!f.free) { state.inv[f.id]--; if (state.inv[f.id] <= 0) delete state.inv[f.id]; }
  const to = svgPt(200, 272);
  const fly = el('div', 'food-fly', f.icon);
  fxLayer.append(fly);
  const from = { x: innerWidth / 2, y: innerHeight - 40 };
  fly.animate([
    { transform: `translate(${from.x - 22}px, ${from.y - 22}px) scale(1)` },
    { transform: `translate(${(from.x + to.x) / 2 - 22}px, ${to.y - 140}px) scale(1.2)`, offset: 0.5 },
    { transform: `translate(${to.x - 22}px, ${to.y - 22}px) scale(.3)` },
  ], { duration: 700, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => fly.remove();
  setExpr('eat', 1700);
  setTimeout(() => {
    const s = state.stats;
    s.hunger = clamp(s.hunger + f.hunger);
    s.fun = clamp(s.fun + (f.fun || 0));
    s.energy = clamp(s.energy + (f.energy || 0));
    if (f.dislike) { setExpr('sad', 2200); anim('headshake', 1100); say(mimiLine('dislike')); }
    else if (f.fav) { setExpr('love', 2600); burst('💖', 5); say(mimiLine('fav')); gainAff(cdReady('fav') ? 5 : 1); setCd('fav', 90); }
    else {
      setExpr('happy', 1800); burst('💕', 2);
      say(mimiLine('eat'));
      if (cdReady('feed')) { setCd('feed', 20); gainAff(1); }
    }
    updateUI(); save();
  }, 1700);
}

let bathMode = false, scrubbing = false, scrubN = 0, lastScrub = 0;
function toggleBath() {
  if (bathMode) return rinse();
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  bathMode = true; scrubN = 0;
  document.body.classList.add('bathing');
  setExpr(affLevel() < 3 ? 'angry' : 'happy', 1500);
  say(mimiLine('bathStart'));
  updateUI();
}
function scrub(e) {
  const now = Date.now();
  if (now - lastScrub < 45) return;
  lastScrub = now;
  const wrap = $('#charWrap').getBoundingClientRect();
  const x = e.clientX - wrap.left, y = e.clientY - wrap.top;
  if (x < 0 || y < 0 || x > wrap.width || y > wrap.height) return;
  const foam = $('#foam');
  const b = el('div', 'bubble');
  const size = rand(14, 36);
  Object.assign(b.style, { left: x + rand(-10, 10) + 'px', top: y + rand(-10, 10) + 'px', width: size + 'px', height: size + 'px' });
  foam.append(b);
  if (foam.children.length > 90) foam.firstChild.remove();
  state.stats.clean = clamp(state.stats.clean + 0.45);
  scrubN++;
  if (scrubN % 30 === 0) { setExpr('happy', 1300); say(mimiLine('scrub')); }
  if (scrubN % 8 === 0) { applyLook(); updateUI(); }
}
function rinse() {
  const r = $('#charWrap').getBoundingClientRect();
  for (let i = 0; i < 28; i++) setTimeout(() => { const d = fx('💧', r.left + rand(.1, .9) * r.width, r.top + rand(0, .2) * r.height, 'fall', 1100); d.style.setProperty('--dy', r.height * .7 + 'px'); }, i * 35);
  setTimeout(() => {
    $$('#foam .bubble').forEach((b) => b.classList.add('gone'));
    setTimeout(() => { $('#foam').innerHTML = ''; }, 650);
    if (scrubN > 10) state.stats.clean = clamp(state.stats.clean + 15);
    bathMode = false;
    document.body.classList.remove('bathing');
    setExpr('happy', 2000); burst('✨', 4);
    say(mimiLine(scrubN > 10 ? 'bathDone' : 'bathSkip'));
    if (scrubN > 10 && cdReady('bath')) { setCd('bath', 60); gainAff(3); }
    applyLook(); updateUI(); save();
  }, 1000);
}

function toggleSleep() {
  if (bathMode) return;
  if (!state.sleeping) {
    if (state.stats.energy > 85) { anim('headshake', 1100); return say(mimiLine('notSleepy')); }
    state.sleeping = true;
    say(mimiLine('goodnight'), 2400);
  } else return wake();
  applySleep();
}
function wake(msg) {
  state.sleeping = false;
  applySleep();
  setExpr('happy', 1800); anim('bounce', 700);
  say(msg || mimiLine('wake'));
}
function applySleep() {
  document.body.classList.toggle('night', state.sleeping);
  refreshExpr(); updateUI(); save();
  if (typeof homePlace === 'function') homePlace(view !== 'home');
}
function sleepTouch() { say(mimiLine('sleepTalk')); }

// ================== HỘI THOẠI ==================
let dlg = null, typeTimer = 0;
const dlgOpen = () => !!dlg;

function runDialogue(script, opt = {}) {
  dlg = { script, opt, done: false, typing: false, node: null };
  $('#dlg').classList.add('open');
  showNode(script.start);
}
function setPortrait(who, npc) {
  const p = $('#dlgPortrait');
  p.className = ''; p.innerHTML = '';
  if (who === 'mimi') { p.append(makeMimi('100 30 200 260')); applyLook(); refreshExpr(true); $('#dlgName').textContent = 'Mimi'; }
  else if (who === 'npc' && npc) {
    p.innerHTML = npcArt(npc);
    const s = npcState(npc.id);
    $('#dlgName').innerHTML = `${npc.name}<small>${npc.title} · 💛 ${s.friend}/${FRIEND_MAX}</small>`;
  } else { p.className = 'me'; p.textContent = '🙂'; $('#dlgName').textContent = state.player || 'Bạn'; }
}
function showNode(key) {
  const n = dlg.script.nodes[key];
  if (!n) return endDialogue();
  dlg.node = n;
  const who = n.who || (dlg.opt.npc ? 'npc' : 'mimi');
  setPortrait(who, dlg.opt.npc);
  if (who === 'mimi' && n.expr) setExpr(n.expr, 0);
  if (n.reward && dlg.opt.first !== false) applyReward(n.reward);
  if (n.done) dlg.done = true;
  $('#dlgChoices').innerHTML = '';
  $('#dlg').classList.remove('can-next');
  const text = lineFmt(n.t), box = $('#dlgText');
  let i = 0;
  dlg.typing = true;
  clearInterval(typeTimer);
  box.textContent = '';
  typeTimer = setInterval(() => {
    i += 2;
    box.textContent = text.slice(0, i);
    if (i >= text.length) finishTyping();
  }, 28);
}
function finishTyping() {
  clearInterval(typeTimer);
  if (!dlg) return;
  dlg.typing = false;
  $('#dlgText').textContent = lineFmt(dlg.node.t);
  const n = dlg.node;
  if (n.c) {
    n.c.forEach((c) => {
      const has = !c.need || state.inv[c.need] > 0;
      const food = c.need && byId(FOODS, c.need);
      const b = el('button', '', c.t + (c.need && !has ? ` <small>(cần ${food.icon})</small>` : ''));
      b.disabled = !has;
      b.onclick = (e) => { e.stopPropagation(); choose(c); };
      $('#dlgChoices').append(b);
    });
  } else $('#dlg').classList.add('can-next');
}
function choose(c) {
  const o = dlg.opt;
  if (c.need) { state.inv[c.need]--; if (state.inv[c.need] <= 0) delete state.inv[c.need]; }
  if (o.first !== false) {
    if (c.aff) gainAff(c.aff);
    if (c.friend && o.npc) addFriend(o.npc, c.friend);
    if (c.reward) applyReward(c.reward);
  }
  if (c.act) { const act = c.act; endDialogue(); return act(); }
  c.go ? showNode(c.go) : endDialogue();
}
$('#dlg').addEventListener('click', () => {
  if (!dlg) return;
  if (dlg.typing) return finishTyping();
  if (dlg.node.c) return;
  dlg.node.next ? showNode(dlg.node.next) : endDialogue();
});
function endDialogue() {
  clearInterval(typeTimer);
  const d = dlg;
  dlg = null;
  $('#dlg').classList.remove('open', 'can-next');
  $('#dlgPortrait').innerHTML = '';
  clearExpr();
  if (d && d.opt.onEnd) d.opt.onEnd(d.done);
  updateUI(); save();
}

function findItem(id) {
  for (const [kind, arr] of CATALOG) { const it = byId(arr, id); if (it) return { kind, it }; }
  return null;
}
function applyReward(r) {
  if (r.coins) { state.coins += r.coins; toast(`💰 +${r.coins} xu`); }
  if (r.food) { const f = byId(FOODS, r.food.id); state.inv[f.id] = (state.inv[f.id] || 0) + r.food.n; toast(`🎁 Nhận ${f.icon} ${f.name} ×${r.food.n}`); }
  if (r.item) grantItem(r.item);
  if (r.aff) gainAff(r.aff);
  updateUI();
}
function grantItem(id) {
  const f = findItem(id);
  if (!f) return;
  if (state.owned[f.kind].includes(id)) { state.coins += 30; toast(`🎁 ${f.it.icon} ${f.it.name}`, 'Bạn đã có món này — nhận 30 xu thay thế'); return; }
  state.owned[f.kind].push(id);
  toast(`🎁 Nhận được: ${f.it.icon} ${f.it.name}`, f.kind === 'decor' ? 'Vào 🏠 Trang trí để đặt vào phòng' : 'Vào 👗 Tủ đồ để mặc thử');
}

function openTalk() {
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  const l = affLevel();
  openSheet('💬 Trò chuyện với Mimi', (body) => {
    const chat = el('button', 'list-row', `<span class="em">☕</span><div class="grow"><b>Tán gẫu</b><div class="note" style="margin:0">Nói chuyện vu vơ — lúc nào cũng được</div></div>`);
    chat.onclick = () => { closeSheet(); chatter(); };
    body.append(chat);
    TOPICS.forEach((t) => {
      const locked = l < t.lvl;
      const done = state.talked[t.id];
      const row = el('button', 'list-row' + (locked ? ' locked' : ''),
        `<span class="em">${locked ? '🔒' : t.icon}</span><div class="grow"><b>${locked ? '???' : t.title}</b><div class="note" style="margin:0">${locked ? `Cần thân mật Lv ${t.lvl}` : done ? '✓ Đã nghe — kể lại lần nữa' : '✨ Chuyện mới!'}</div></div>`);
      row.onclick = () => {
        if (locked) return toast(`🔒 Cần thân mật Lv ${t.lvl}`, 'Tương tác nhiều hơn với Mimi nhé');
        closeSheet(); startTopic(t);
      };
      body.append(row);
    });
  });
}
function startTopic(t) {
  const first = !state.talked[t.id];
  runDialogue(t, { first, onEnd: () => { if (first) { state.talked[t.id] = true; gainAff(2); } } });
}
function chatter() {
  const ready = cdReady('chat');
  runDialogue({ start: 'a', nodes: { a: { t: pick(byLv(CHATTER)), expr: 'happy', end: true } } }, {
    onEnd: () => { if (ready) { setCd('chat', 25); gainAff(1); state.stats.fun = clamp(state.stats.fun + 3); } },
  });
}

// ================== BẢNG CHUNG ==================
let sheetRender = null;
function openSheet(title, render) {
  sheetRender = render;
  $('#sheetTitle').textContent = title;
  renderSheet();
  $('#sheet').classList.add('open');
}
function renderSheet() {
  const body = $('#sheetBody');
  const st = $('.sheet-card').scrollTop;
  body.innerHTML = '';
  sheetRender && sheetRender(body);
  $('.sheet-card').scrollTop = st;
}
function closeSheet() { $('#sheet').classList.remove('open'); sheetRender = null; }
$('#sheet .close').onclick = closeSheet;
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });

function openInteract() {
  const l = affLevel();
  openSheet('✋ Tương tác với Mimi', (body) => {
    body.append(el('p', 'note', 'Mẹo: bạn cũng có thể chạm trực tiếp vào đầu (kéo để xoa), má, tai, đuôi và người của Mimi.'));
    const g = el('div', 'grid');
    INTERACTIONS.forEach((it) => {
      const locked = l < it.lvl;
      const left = Math.ceil(((state.cd[it.id] || 0) - Date.now()) / 1000);
      const c = el('button', 'card' + (locked ? ' locked' : ''), `<span class="em">${locked ? '🔒' : it.icon}</span>${it.name}<small>${locked ? 'Lv ' + it.lvl : '+' + it.aff + ' 💗'}</small>`);
      if (!locked && left > 0) c.append(el('div', 'cd', `⏳ ${left}s`));
      if (!locked && !state.counts[it.id]) c.insertAdjacentHTML('beforeend', '<span class="badge">mới</span>');
      c.onclick = () => {
        if (locked) return toast(`🔒 Cần thân mật Lv ${it.lvl}`);
        closeSheet(); interact(it.id);
      };
      g.append(c);
    });
    body.append(g);
  });
}

let wardTab = 'outfit';
function openWardrobe() {
  openSheet('👗 Tủ đồ của Mimi', (body) => {
    const tabs = el('div', 'tabs');
    [['outfit', '👗 Trang phục'], ['hair', '💇 Màu tóc'], ['eye', '👁️ Màu mắt'], ['acc', '🎀 Phụ kiện']].forEach(([k, n]) => {
      const t = el('button', 'tab' + (wardTab === k ? ' sel' : ''), n);
      t.onclick = () => { wardTab = k; renderSheet(); };
      tabs.append(t);
    });
    body.append(tabs);
    if (wardTab === 'eye') {
      const sw = el('div', 'swatches');
      EYES.forEach((e) => {
        const b = el('button', 'sw' + (state.look.eye === e.id ? ' sel' : ''));
        b.style.background = `radial-gradient(circle at 50% 60%, ${e.eye} 45%, ${e.dark} 70%)`;
        b.onclick = () => wear('eye', e.id);
        sw.append(b);
      });
      body.append(el('p', 'note', 'Đổi màu mắt miễn phí.'), sw);
      return;
    }
    const arr = { outfit: OUTFITS, hair: HAIRS, acc: ACCS }[wardTab];
    const g = el('div', 'grid');
    arr.forEach((it) => {
      const owned = state.owned[wardTab].includes(it.id);
      if (!owned && it.gift) {
        g.append(el('div', 'card locked', `<span class="em">🎁</span>???<small>${it.gift}</small>`));
        return;
      }
      const icon = wardTab === 'hair' ? `<span class="em" style="color:${it.hair};text-shadow:0 0 1px ${it.dark}">●</span>` : `<span class="em">${it.icon}</span>`;
      const where = it.shop === 'rare' ? 'Sạp Đồ Hiếm' : 'Tiệm Váy Nhung';
      const c = el('button', 'card' + (state.look[wardTab] === it.id ? ' sel' : '') + (owned ? '' : ' locked'),
        `${icon}${it.name}<small>${owned ? (state.look[wardTab] === it.id ? 'Đang mặc' : 'Chạm để mặc') : '🛍️ ' + where}</small>`);
      c.onclick = () => owned ? wear(wardTab, it.id) : toast(`🛍️ Mua ở ${where}`, `Thân mật Lv ${it.lvl} · ${it.price} xu`);
      g.append(c);
    });
    body.append(g);
  });
}
function wear(kind, id) {
  if (state.look[kind] === id) return;
  state.look[kind] = id;
  applyLook();
  setExpr('happy', 1800); anim('bounce', 700); burst('✨', 3);
  say(mimiLine('dress'));
  const k = 'wear_' + kind + id;
  if (!state.counts[k]) { state.counts[k] = 1; gainAff(2); }
  renderSheet(); save();
}

let decorTab = 'wall';
function openDecor() {
  if (affLevel() < 3) return toast('🔒 Cần thân mật Lv 3', 'Tương tác nhiều hơn với Mimi nhé');
  openSheet('🏠 Trang trí phòng', (body) => {
    const tabs = el('div', 'tabs');
    DECOR_SLOTS.forEach((s) => {
      const t = el('button', 'tab' + (decorTab === s.id ? ' sel' : ''), `${s.icon} ${s.name}`);
      t.onclick = () => { decorTab = s.id; renderSheet(); };
      tabs.append(t);
    });
    body.append(tabs);
    const g = el('div', 'grid');
    DECOR.filter((d) => d.slot === decorTab).forEach((d) => {
      const owned = state.owned.decor.includes(d.id);
      if (!owned && d.gift) { g.append(el('div', 'card locked', `<span class="em">🎁</span>???<small>${d.gift}</small>`)); return; }
      const where = d.shop === 'rare' ? 'Sạp Đồ Hiếm' : 'Nhà Nệm Mèo';
      const on = state.room[d.slot] === d.id;
      const c = el('button', 'card' + (on ? ' sel' : '') + (owned ? '' : ' locked'), `<span class="em">${d.icon}</span>${d.name}<small>${owned ? (on ? 'Đang dùng' : 'Chạm để đặt') : '🛍️ ' + where}</small>`);
      c.onclick = () => {
        if (!owned) return toast(`🛍️ Mua ở ${where}`, `Thân mật Lv ${d.lvl} · ${d.price} xu`);
        state.room[d.slot] = d.id;
        applyRoom();
        if (!d.id.endsWith('_none') && !state.counts['place_' + d.id]) {
          state.counts['place_' + d.id] = 1;
          setExpr('happy', 1800); burst('🌟', 3);
          say(mimiLine('decor'));
          gainAff(2);
        }
        renderSheet(); save();
      };
      g.append(c);
    });
    body.append(g);
  });
}

// ================== PHỐ MÈO ==================
let inTown = false, area = 'street';
function npcState(id) { return state.npc[id] || (state.npc[id] = { friend: 0, ch: 0, met: false }); }
function addFriend(npc, n) {
  const s = npcState(npc.id);
  s.friend = Math.min(FRIEND_MAX, s.friend + n);
  fx(`+${n} 💛`, innerWidth / 2, innerHeight * 0.55, 'gain');
}

function areaOpen(a) { return !!state.story.done[a.story]; }
function storyTitle(id) { const c = byId(STORY, id); return c ? `${c.no}: ${c.title}` : id; }
function openTown() {
  if (!areaOpen(AREAS[0])) return toast('🔒 Chưa thể ra phố', `Hoàn thành 📜 ${storyTitle(AREAS[0].story)} để mở khóa`);
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  if (bathMode) return;
  if (state.stats.energy < 10) { setExpr('sleepy', 1500); return say(mimiLine('tiredOut')); }
  inTown = true;
  $('#town').classList.add('open');
  $('#mimiTown > :not(.bubble-say)')?.remove();
  $('#mimiTown').prepend(makeMimi());
  applyLook(); refreshExpr(true);
  const ok = AREAS.filter(areaOpen);
  renderArea(ok.some((a) => a.id === area) ? area : ok[0].id);
}
function closeTown(silent) {
  inTown = false;
  $('#town').classList.remove('open');
  $('#mimiTown > :not(.bubble-say)')?.remove();
  if (silent === true) return;
  state.stats.energy = clamp(state.stats.energy - 5);
  state.stats.fun = clamp(state.stats.fun + 8);
  setExpr('happy', 1500);
  say(mimiLine('home'));
  updateUI(); save();
}
const AREA_DECO = {
  street: [['☁️', 8, 6, 40], ['☁️', 70, 10, 32], ['🚲', 4, 78, 42], ['🌼', 52, 82, 26], ['🌼', 94, 84, 24], ['🚏', 92, 60, 46]],
  park: [['🌳', 0, 28, 120], ['🌳', 70, 22, 130], ['🌸', 10, 30, 40], ['🌸', 78, 26, 44], ['🌸', 88, 40, 36], ['⛲', 44, 40, 90], ['🦋', 30, 20, 26], ['🌷', 60, 84, 28], ['🌷', 8, 86, 28]],
  night: [['🌙', 82, 4, 46], ['⭐', 12, 8, 22], ['⭐', 40, 4, 18], ['⭐', 64, 14, 20], ['🏮', 6, 26, 40], ['🏮', 24, 22, 40], ['🏮', 44, 26, 40], ['🏮', 88, 26, 40], ['🍢', 8, 50, 46], ['🎐', 40, 44, 36]],
};
function renderArea(id) {
  area = id;
  const a = byId(AREAS, id);
  const tabs = $('#areaTabs');
  tabs.innerHTML = '';
  AREAS.forEach((x) => {
    const locked = !areaOpen(x);
    const t = el('button', 'tab' + (x.id === id ? ' sel' : ''), locked ? '🔒 ???' : `${x.icon} ${x.name}`);
    t.onclick = () => locked ? toast('🔒 Khu phố bí ẩn', `Hoàn thành 📜 ${storyTitle(x.story)} để mở khóa`) : renderArea(x.id);
    tabs.append(t);
  });
  const bgSrc = ASSETS.backgrounds[a.bg];
  $('#scene').className = 'area-' + id + (bgSrc ? ' has-img' : '');
  $('#scene').style.backgroundImage = bgSrc ? `url("${bgSrc}")` : '';
  const deco = $('#sceneDeco');
  deco.innerHTML = '';
  if (!bgSrc) AREA_DECO[id].forEach(([e, x, y, s]) => { const d = el('div', 'deco', e); Object.assign(d.style, { left: x + '%', top: y + '%', fontSize: s + 'px' }); deco.append(d); });
  const bl = $('#buildings');
  bl.innerHTML = '';
  SHOPS.filter((s) => s.area === id).forEach((s) => {
    const b = el('button', 'shop', `<div class="awning"></div><div class="sign">${s.name}</div><div class="door">${s.icon}</div>`);
    b.style.left = s.x + '%';
    b.style.setProperty('--roof', s.roof); b.style.setProperty('--wall', s.wall);
    b.onclick = () => openShop(s);
    bl.append(b);
  });
  const np = $('#npcs');
  np.innerHTML = '';
  NPCS.filter((n) => n.area === id).forEach((n) => {
    const s = npcState(n.id);
    const ch = n.chapters[s.ch];
    const fresh = ch && s.friend >= ch.need;
    const d = el('button', 'npc', `<div class="nm${fresh ? ' new' : ''}">${n.name}</div>${npcArt(n)}`);
    d.style.left = n.x + '%';
    d.onclick = () => talkNpc(n);
    np.append(d);
  });
  // Mimi đi bộ tới vị trí mới
  const m = $('#mimiTown');
  m.style.left = rand(38, 50) + '%';
  anim('walk', 1200);
  setTimeout(() => say(pick([].concat(byLv(a.mimi))), 3200), 300);
  const k = 'visit_' + id;
  if (!state.counts[k]) { state.counts[k] = 1; setTimeout(() => gainAff(3), 900); }
  save();
}

function talkNpc(npc) {
  const s = npcState(npc.id);
  if (!s.met) { s.met = true; return playChapter(npc); }
  const ch = npc.chapters[s.ch];
  const fresh = ch && s.friend >= ch.need;
  const greet = pick(npc.idle);
  runDialogue({ start: 'a', nodes: { a: { t: greet, c: [
    fresh ? { t: '💬 Trò chuyện ✨ (chuyện mới)', act: () => playChapter(npc) } : { t: '💬 Tán gẫu', act: () => npcChat(npc) },
    { t: '🎁 Tặng quà', act: () => openGift(npc) },
    { t: '👋 Tạm biệt', act: () => {} },
  ] } } }, { npc });
}
function playChapter(npc) {
  const s = npcState(npc.id);
  const ch = npc.chapters[s.ch];
  if (!ch) return npcChat(npc);
  runDialogue(ch, { npc, first: true, onEnd: (done) => {
    if (!done) return;
    s.ch++;
    addFriend(npc, 3);
    gainAff(2);
    renderArea(area);
    setTimeout(() => say(mimiLine('npcFriend', { npc: npc.name }), 2600), 600);
  } });
}
function npcChat(npc) {
  const s = npcState(npc.id);
  const ready = cdReady('npc_' + npc.id);
  const ch = npc.chapters[s.ch];
  runDialogue({ start: 'a', nodes: { a: { t: pick(npc.idle), end: true } } }, { npc, onEnd: () => {
    if (ready) { setCd('npc_' + npc.id, 30); addFriend(npc, 1); }
    if (ch && s.friend < ch.need) toast(`💛 ${npc.name}: ${s.friend}/${ch.need}`, 'Tán gẫu và tặng quà để mở khóa câu chuyện tiếp theo');
    renderArea(area);
  } });
}
function openGift(npc) {
  openSheet(`🎁 Tặng quà cho ${npc.name}`, (body) => {
    const foods = FOODS.filter((f) => !f.free && state.inv[f.id] > 0);
    if (!foods.length) { body.append(el('p', 'note', 'Bạn chưa có món quà nào. Ghé 🥐 Tiệm Bánh Bà Mướp mua đồ ăn nhé!')); return; }
    body.append(el('p', 'note', 'Mỗi bé mèo có một món khoái khẩu riêng. Thử đoán xem!'));
    const g = el('div', 'grid');
    foods.forEach((f) => {
      const c = el('button', 'card', `<span class="em">${f.icon}</span>${f.name}<small>×${state.inv[f.id]}</small>`);
      c.onclick = () => giveGift(npc, f);
      g.append(c);
    });
    body.append(g);
  });
}
function giveGift(npc, f) {
  closeSheet();
  if (!cdReady('gift_' + npc.id)) {
    return runDialogue({ start: 'a', nodes: { a: { t: 'Cậu vừa tặng quà rồi mà! Để lần sau nhé, cảm ơn cậu nhiều.', end: true } } }, { npc });
  }
  state.inv[f.id]--; if (state.inv[f.id] <= 0) delete state.inv[f.id];
  setCd('gift_' + npc.id, 45);
  const fav = npc.fav === f.id;
  runDialogue({ start: 'a', nodes: { a: { t: fav ? `Ôi!!! ${f.icon} là món ta thích nhất đấy! Cảm ơn cậu nhiều lắm!` : `${f.icon} à? Cảm ơn cậu nhé, ta sẽ thưởng thức nó.`, end: true } } }, { npc, onEnd: () => {
    addFriend(npc, fav ? 8 : 3);
    renderArea(area);
  } });
}

function shopItems(id) {
  const wrap = (kind) => (it) => ({ kind, it });
  if (id === 'clothes') return [...OUTFITS.filter((x) => x.price > 0 && !x.shop).map(wrap('outfit')), ...HAIRS.filter((x) => x.price > 0).map(wrap('hair')), ...ACCS.filter((x) => x.price > 0 && !x.shop).map(wrap('acc'))];
  if (id === 'furniture') return DECOR.filter((x) => x.price > 0 && !x.shop).map(wrap('decor'));
  if (id === 'bakery') return FOODS.filter((x) => !x.free).map(wrap('food'));
  if (id === 'rare') return [...ACCS.filter((x) => x.shop === 'rare').map(wrap('acc')), ...DECOR.filter((x) => x.shop === 'rare').map(wrap('decor'))];
  return [];
}
function openShop(shop) {
  openSheet(`${shop.icon} ${shop.name}`, (body) => {
    body.append(el('p', 'note', `💰 Bạn có <b>${state.coins}</b> xu. Món mới sẽ xuất hiện khi bạn thân với Mimi hơn.`));
    const g = el('div', 'grid');
    const l = affLevel();
    shopItems(shop.id).forEach(({ kind, it }) => {
      const owned = kind !== 'food' && state.owned[kind].includes(it.id);
      const locked = l < it.lvl;
      const icon = kind === 'hair' ? `<span class="em" style="color:${it.hair};text-shadow:0 0 1px ${it.dark}">●</span>` : `<span class="em">${locked ? '🔒' : it.icon}</span>`;
      const sub = kind === 'food' ? `Đang có ×${state.inv[it.id] || 0}` : { outfit: 'Trang phục', hair: 'Màu tóc', acc: 'Phụ kiện', decor: byId(DECOR_SLOTS, it.slot)?.name }[kind];
      const c = el('button', 'card' + (locked ? ' locked' : ''), `${icon}${locked ? '???' : it.name}<small>${locked ? 'Thân mật Lv ' + it.lvl : sub}</small><span class="price">${owned ? '✓ Đã có' : '💰 ' + it.price}</span>`);
      c.onclick = () => buy(kind, it, owned, locked);
      g.append(c);
    });
    body.append(g);
  });
}
function buy(kind, it, owned, locked) {
  if (locked) return toast(`🔒 Cần thân mật Lv ${it.lvl}`);
  if (owned) return toast('Bạn đã có món này rồi');
  if (state.coins < it.price) return toast('💸 Không đủ xu', 'Chơi 🎮 mini-game hoặc giúp đỡ các bé mèo để kiếm thêm');
  state.coins -= it.price;
  if (kind === 'food') state.inv[it.id] = (state.inv[it.id] || 0) + 1;
  else state.owned[kind].push(it.id);
  fx(`-${it.price} 💰`, innerWidth / 2, innerHeight * 0.4, 'gain');
  if (kind !== 'food') toast(`🛍️ Đã mua ${it.icon || ''} ${it.name}`, kind === 'decor' ? 'Về nhà vào 🏠 Trang trí để đặt' : 'Vào 👗 Tủ đồ để mặc');
  setExpr('happy', 1500);
  say(mimiLine('shopBuy'));
  updateUI(); renderSheet(); save();
}

// Vẽ các bé mèo hàng xóm
function catSVG(L) {
  const ln = 'stroke="#3d2b3f" stroke-width="2.5" stroke-linejoin="round"';
  const bodyR = L.chubby ? 'rx="38" ry="30"' : 'rx="30" ry="27"';
  const props = {
    apron: `<path d="M44,98 L76,98 L82,134 L38,134 Z" fill="#fff" ${ln}/>`,
    scarf: `<path d="M28,84 Q60,98 92,84 L92,93 Q60,106 28,93 Z" fill="#e2516a" ${ln}/><path d="M78,92 L88,118 L74,115 Z" fill="#e2516a" ${ln}/>`,
    beret: `<path d="M26,32 Q36,4 74,8 Q102,12 94,30 Q60,20 26,32 Z" fill="#5a8fd6" ${ln}/><circle cx="62" cy="7" r="3.5" fill="#5a8fd6"/>`,
    witch: `<path d="M22,30 Q60,16 98,30 L98,35 Q60,25 22,35 Z" fill="#4a3a7a" ${ln}/><path d="M38,28 Q56,-6 82,-14 Q70,8 82,26 Z" fill="#4a3a7a" ${ln}/><text x="54" y="22" font-size="11">⭐</text>`,
    leaf: `<path d="M60,24 Q50,4 66,-4 Q74,12 60,24 Z" fill="#6fd68a" ${ln}/>`,
  };
  const head = `
    <path d="M26,46 L28,10 L54,32 Z" fill="${L.fur}" ${ln}/><path d="M31,40 L32,20 L46,32 Z" fill="#ffb6cc"/>
    <path d="M94,46 L92,10 L66,32 Z" fill="${L.fur}" ${ln}/><path d="M89,40 L88,20 L74,32 Z" fill="#ffb6cc"/>
    <ellipse cx="60" cy="56" rx="40" ry="33" fill="${L.fur}" ${ln}/>
    ${L.stripes ? `<path d="M50,27 L52,37 M60,25 L60,37 M70,27 L68,37 M22,56 L32,58 M98,56 L88,58" stroke="${L.stripes}" stroke-width="4" stroke-linecap="round"/>` : ''}
    ${L.patches ? `<ellipse cx="40" cy="38" rx="14" ry="11" fill="#f2a65a"/><ellipse cx="82" cy="70" rx="11" ry="8" fill="#3a3346"/>` : ''}
    <ellipse cx="45" cy="56" rx="6" ry="8" fill="${L.eye}" stroke="#2b1d2e" stroke-width="2"/><ellipse cx="45" cy="57" rx="2.5" ry="5" fill="#1d1430"/><circle cx="43" cy="53" r="2" fill="#fff"/>
    <ellipse cx="75" cy="56" rx="6" ry="8" fill="${L.eye}" stroke="#2b1d2e" stroke-width="2"/><ellipse cx="75" cy="57" rx="2.5" ry="5" fill="#1d1430"/><circle cx="73" cy="53" r="2" fill="#fff"/>
    ${L.prop === 'apron' ? `<g fill="none" stroke="#5a3b4f" stroke-width="2.5"><circle cx="45" cy="56" r="11"/><circle cx="75" cy="56" r="11"/><path d="M56,55 L64,55"/></g>` : ''}
    <path d="M57,66 L63,66 L60,70 Z" fill="#ff8fab"/>
    <path d="M54,72 Q57,76 60,72 Q63,76 66,72" fill="none" stroke="#3d2b3f" stroke-width="2" stroke-linecap="round"/>
    <path d="M30,66 L14,63 M30,71 L14,74 M90,66 L106,63 M90,71 L106,74" stroke="#3d2b3f" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="34" cy="70" rx="6" ry="3" fill="#ff8fab" opacity=".5"/><ellipse cx="86" cy="70" rx="6" ry="3" fill="#ff8fab" opacity=".5"/>`;
  return `<svg viewBox="0 -18 120 168">
    <path d="M86,122 Q118,112 108,82 Q104,68 112,58" fill="none" stroke="#3d2b3f" stroke-width="14" stroke-linecap="round"/>
    <path d="M86,122 Q118,112 108,82 Q104,68 112,58" fill="none" stroke="${L.fur}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="60" cy="114" ${bodyR} fill="${L.fur}" ${ln}/>
    <ellipse cx="60" cy="120" rx="17" ry="15" fill="${L.belly}"/>
    ${L.prop === 'apron' ? props.apron : ''}
    <ellipse cx="44" cy="141" rx="10" ry="6" fill="${L.fur}" ${ln}/><ellipse cx="76" cy="141" rx="10" ry="6" fill="${L.fur}" ${ln}/>
    ${head}
    ${L.prop !== 'apron' && props[L.prop] ? props[L.prop] : ''}
  </svg>`;
}

// ================== MINI-GAME ==================
let game = null;
function startGame() {
  if (state.sleeping) return say('Zzz… (Mimi đang ngủ)');
  if (bathMode) return;
  if (state.stats.energy < 15) { setExpr('sleepy', 1500); return say(mimiLine('tiredOut')); }
  game = { score: 0, time: 25 };
  $('#game').classList.add('open');
  $('#gResult').classList.remove('show');
  $('#gField').innerHTML = '';
  hud();
  game.spawn = setInterval(spawnItem, 470);
  game.timer = setInterval(() => { game.time--; hud(); if (game.time <= 0) endGame(); }, 1000);
}
function hud() { $('#gTime').textContent = game.time; $('#gScore').textContent = game.score; }
function spawnItem() {
  const r = Math.random();
  const t = r < 0.42 ? { e: '🐟', p: 1 } : r < 0.6 ? { e: '⭐', p: 2 } : r < 0.78 ? { e: '🍰', p: 1 } : { e: '💣', p: -3 };
  const it = el('div', 'item', t.e);
  it.style.left = rand(4, 86) + '%';
  it.style.animationDuration = rand(2.2, 3.6) + 's';
  it.style.setProperty('--rot', rand(-60, 60) + 'deg');
  it.onpointerdown = (e) => {
    e.stopPropagation();
    if (!game) return;
    game.score = Math.max(0, game.score + t.p);
    fx(t.p > 0 ? '+' + t.p : '−3', e.clientX, e.clientY, 'gain');
    it.remove(); hud();
  };
  it.addEventListener('animationend', () => it.remove());
  $('#gField').append(it);
}
function endGame(quit) {
  if (!game) return;
  clearInterval(game.spawn); clearInterval(game.timer);
  $('#gField').innerHTML = '';
  const s = game.score;
  game = null;
  if (quit && s === 0) return $('#game').classList.remove('open');
  state.coins += s;
  state.stats.fun = clamp(state.stats.fun + Math.min(30, s * 2));
  state.stats.energy = clamp(state.stats.energy - 8);
  state.stats.hunger = clamp(state.stats.hunger - 5);
  const res = $('#gResult');
  res.innerHTML = `<div class="big">${s >= 20 ? '🏆' : s >= 10 ? '🌟' : '🐾'}</div><div>Bạn kiếm được <b>${s}</b> 💰</div>`;
  const b = el('button', 'pill big', 'Về nhà');
  b.onclick = () => {
    $('#game').classList.remove('open');
    setExpr('happy', 1800); anim('cheer', 1000);
    say(mimiLine(s >= 15 ? 'gameGood' : 'gameOk'));
    if (cdReady('play')) { setCd('play', 60); gainAff(2); }
  };
  res.append(b);
  res.classList.add('show');
  updateUI(); save();
}
$('#gQuit').onclick = () => endGame(true);

// ================== NHẬT KÝ ==================
function openJournal() {
  openSheet('📖 Nhật ký kỷ niệm', (body) => {
    const l = affLevel();
    const cur = AFF_LEVELS[l - 1], next = AFF_LEVELS[l];
    body.append(el('div', 'list-row', `<span class="em">💗</span><div class="grow"><b>Thân mật Lv ${l} — ${AFF_TITLES[l - 1]}</b>
      <div class="note" style="margin:0">${next ? `${state.aff - cur}/${next - cur} điểm tới cấp tiếp theo` : 'Đã đạt cấp tối đa!'}</div>
      <div class="prog"><i style="width:${next ? ((state.aff - cur) / (next - cur)) * 100 : 100}%"></i></div></div>`));
    const total = Object.entries(state.counts).filter(([k]) => INTER[k]).reduce((a, [, v]) => a + v, 0);
    const talked = TOPICS.filter((t) => state.talked[t.id]).length;
    body.append(el('p', 'note', `✋ ${total} lần tương tác · 💬 ${talked}/${TOPICS.length} câu chuyện · 📸 ${state.photos} tấm ảnh · 💰 ${state.coins} xu`));

    body.append(el('h4', '', '📜 Cốt truyện & kết thúc'));
    const doneN = STORY.filter((c) => state.story.done[c.id]).length;
    body.append(el('p', 'note', `${doneN}/${STORY.length} chương · 💞 Gắn kết ${state.story.bond}/${BOND_TRUE}`));
    Object.entries(ENDINGS).forEach(([k, e]) => {
      const got = state.story.endings[k];
      body.append(el('div', 'list-row' + (got ? '' : ' locked'), `<span class="em">${got ? e.icon : '🔒'}</span><div class="grow"><b>${got ? e.title : '???'}</b><div class="note" style="margin:0">${got ? e.desc : 'Kết thúc chưa mở'}</div></div>`));
    });
    const cgs = Object.keys(ASSETS.cg).filter((k) => state.story.cg[k]);
    if (cgs.length) {
      const g = el('div', 'grid');
      cgs.forEach((k) => { const c = el('button', 'card', `<span class="em">🖼️</span>${CG_INFO[k]?.title || k}`); c.onclick = () => viewCg(k); g.append(c); });
      body.append(el('p', 'note', '🖼️ Tranh kỷ niệm đã mở:'), g);
    }

    body.append(el('h4', '', '🐾 Bạn bè Phố Mèo'));
    NPCS.forEach((n) => {
      const s = npcState(n.id);
      const areaLocked = !areaOpen(byId(AREAS, n.area));
      const row = el('div', 'list-row' + (s.met ? '' : ' locked'));
      if (s.met) {
        row.innerHTML = `<div style="width:46px">${npcArt(n)}</div><div class="grow"><b>${n.name}</b> <small>${n.title}</small>
          <div class="prog"><i style="width:${(s.friend / FRIEND_MAX) * 100}%"></i></div>
          <div class="note" style="margin:0">💛 ${s.friend}/${FRIEND_MAX} · Chương ${Math.min(s.ch, n.chapters.length)}/${n.chapters.length}</div></div>`;
      } else row.innerHTML = `<span class="em">❔</span><div class="grow"><b>???</b><div class="note" style="margin:0">${areaLocked ? 'Ở khu phố chưa mở khóa' : `Đang chờ bạn ở ${byId(AREAS, n.area).name}`}</div></div>`;
      body.append(row);
    });

    body.append(el('h4', '', '🔓 Lộ trình mở khóa'));
    for (let i = 1; i <= AFF_LEVELS.length; i++) {
      const u = unlocksAt(i);
      if (!u.length && i > 1) continue;
      const ok = l >= i;
      body.append(el('div', 'list-row' + (ok ? '' : ' locked'), `<span class="em">${ok ? '✅' : '🔒'}</span><div class="grow"><b>Lv ${i} · ${AFF_TITLES[i - 1]}</b><div class="note" style="margin:0">${i === 1 ? 'Xoa đầu, nhéo má, vẫy tay, cho ăn, tắm, ngủ, mini-game' : ok ? u.join(' · ') : u.map(() => '???').slice(0, 1).join('') + ` (${u.length} điều bí mật)`}</div></div>`));
    }
    const reset = el('button', 'pill ghost', '🗑️ Chơi lại từ đầu');
    reset.style.marginTop = '14px';
    reset.onclick = () => { if (confirm('Xóa toàn bộ tiến trình và chơi lại từ đầu?')) { localStorage.removeItem(SAVE_KEY); window.removeEventListener('beforeunload', save); location.reload(); } };
    body.append(reset);
  });
}

// ================== NÚT HÀNH ĐỘNG ==================
const ACTIONS = { interact: openInteract, talk: openTalk, feed: openFeed, bath: toggleBath, sleep: toggleSleep, play: startGame, wardrobe: openWardrobe, decor: openDecor, town: openTown, journal: openJournal };
$('#actions').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || dlgOpen()) return;
  b.classList.remove('new');
  if (bathMode && b.dataset.act !== 'bath') return toast('🛁 Đang tắm', 'Bấm 🚿 Xả nước để tắm xong');
  ACTIONS[b.dataset.act]();
});
$('#rinseBtn').onclick = rinse;
$('#homeBtn').onclick = closeTown;
$('#affChip').onclick = openJournal;

// ================== VÒNG LẶP ==================
let tick = 0, started = false;
function idle() {
  if (view === 'home') return homeIdle();
  const s = state.stats;
  const low = Object.entries(s).sort((a, b) => a[1] - b[1])[0];
  if (low[1] < 30) {
    setExpr(low[0] === 'energy' ? 'sleepy' : 'sad', 2500);
    return say(pick(byLv(IDLE_LINES[low[0]])));
  }
  const r = Math.random();
  if (r < 0.4) { setExpr('happy', 1800); say(pick(byLv(IDLE_LINES.happy))); }
  else if (r < 0.55) anim('twitch', 800);
  else if (r < 0.7) anim('tail-flick', 1000);
  else if (r < 0.8) { anim('wave', 1400); setExpr('happy', 1400); }
  else lookAt(rand(-1, 1), rand(-0.6, 0.6));
}
setInterval(() => {
  if (!started) return;
  tick++;
  const s = state.stats;
  if (state.sleeping) {
    s.energy = clamp(s.energy + 0.6);
    s.hunger = clamp(s.hunger - RATES.hunger * 0.4);
    s.clean = clamp(s.clean - RATES.clean * 0.4);
    if (tick % 3 === 0 && !inTown) { const p = headPoint(); fx('Z', p.x + p.w * 0.18, p.y + 10, 'zzz', 2600); }
    if (s.energy >= 100) wake('Ngủ ngon quá~ Chào buổi sáng! ☀️');
  } else {
    for (const [k, r] of Object.entries(RATES)) s[k] = clamp(s[k] - r * (inTown ? 0.5 : 1));
  }
  if (tick % 4 === 0) { applyLook(); refreshExpr(); }
  updateUI();
  if (!inTown && !dlg && !vn && !bathMode && !state.sleeping && !game && Date.now() - lastAct > 9000 && Math.random() < 0.08) { lastAct = Date.now(); idle(); }
  if (tick % 5 === 0) save();
}, 1000);

// ================== BẮT ĐẦU ==================
// Chạy sau khi mọi file js đã tải xong (vn.js nằm sau game.js)
window.addEventListener('DOMContentLoaded', () => {
  document.body.classList.toggle('night', state.sleeping);
  const btn = $('#startBtn');
  btn.disabled = true;
  btn.textContent = 'Đang tải hình ảnh…';
  preloadAssets().then(() => {
    applyLook(); applyRoom(); refreshExpr(true); updateUI();
    btn.disabled = false;
    btn.textContent = state.story.done.p0 ? 'Tiếp tục ✨' : 'Bắt đầu câu chuyện ✨';
  });
  btn.onclick = () => {
    $('#start').classList.add('hide');
    started = true;
    lastAct = Date.now();
    if (!state.story.done.p0) return startChapter(STORY[0]);
    if (state.sleeping) return say('Zzz…');
    anim('wave', 1400); setExpr('happy', 1600);
    say(mimiLine('welcome'));
    save();
  };
});
