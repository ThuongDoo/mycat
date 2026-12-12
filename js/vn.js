// =====================================================================
//  BỘ MÁY VISUAL NOVEL — chạy các chương trong story.js
// =====================================================================

// PH_BG, CG_INFO, STORY_FX… nằm trong story-meta.js (dùng chung với trình soạn kịch bản)
const VN_POS = { left: 24, center: 50, right: 76 };

let vn = null, vnLogLines = [];
const vnEl = (s) => document.querySelector('#vn ' + s);

function nextChapter() { return STORY.find((c) => !state.story.done[c.id]) || null; }
function chapterReady(c) { return c && affLevel() >= c.lvl && STORY.slice(0, STORY.indexOf(c)).every((x) => state.story.done[x.id]); }
function fmt(t) { return String(t).replace(/\{p\}/g, state.player || 'Bạn').replace(/\{c\}/g, state.catName || 'Mun'); }
function charName(id) {
  if (id === 'mimi') return 'Mimi';
  if (id === 'me') return state.player || 'Bạn';
  if (STORY_EXTRA_CHARS[id]) return fmt(STORY_EXTRA_CHARS[id].name);
  return byId(NPCS, id)?.name || id;
}

// ---------------- Nút cốt truyện trên màn hình chính ----------------
function updateStoryBtn(pulse) {
  const b = document.getElementById('storyBtn');
  if (!b) return;
  const c = nextChapter();
  if (!c) { b.innerHTML = '📜 Cốt truyện'; b.className = ''; return; }
  const ready = chapterReady(c);
  b.innerHTML = ready ? `📜 ${c.no}: <b>${c.title}</b> ▶` : `📜 ${c.no} · 🔒 Thân mật Lv ${c.lvl}`;
  b.className = ready ? 'ready' : 'wait';
  if (pulse && ready) toast(`📜 ${c.no} đã mở!`, `“${c.title}” — chạm nút Cốt truyện để xem`);
}
function openStoryList() {
  openSheet('📜 Cốt truyện — Mimi và vì sao lạc', (body) => {
    body.append(el('p', 'note', `Làm thân với Mimi để mở chương mới. Lựa chọn của bạn sẽ quyết định kết thúc. 💞 Gắn kết: ${state.story.bond}`));
    STORY.forEach((c) => {
      const done = state.story.done[c.id];
      const ready = !done && chapterReady(c);
      const row = el('button', 'list-row' + (done || ready ? '' : ' locked'),
        `<span class="em">${done ? '✅' : ready ? '▶️' : '🔒'}</span><div class="grow"><b>${c.no}: ${done || ready ? c.title : '???'}</b>
        <div class="note" style="margin:0">${done ? 'Đã xem — chạm để xem lại' : ready ? '✨ Sẵn sàng!' : `Cần thân mật Lv ${c.lvl}${c.lvl <= affLevel() ? ' và hoàn thành chương trước' : ''}`}${c.unlock ? ' · Mở khóa: ' + c.unlock : ''}</div></div>`);
      row.onclick = () => {
        if (!done && !ready) return toast('🔒 Chương chưa mở', `Cần thân mật Lv ${c.lvl}`);
        closeSheet(); startChapter(c);
      };
      body.append(row);
    });
  });
}

// ---------------- Chạy chương ----------------
function startChapter(ch) {
  if (bathMode) return toast('🛁 Đang tắm', 'Tắm xong rồi xem truyện nhé');
  closeSheet();
  if (inTown) closeTown(true);
  if (dlg) endDialogue();
  vn = { ch, i: 0, first: !state.story.done[ch.id], typing: false, wait: false, auto: false, skip: false, outfit: null, timers: [] };
  vnLogLines = [];
  const root = document.getElementById('vn');
  root.classList.add('open');
  vnEl('#vnChars').innerHTML = '';
  vnEl('#vnChoices').innerHTML = '';
  vnEl('#vnLog').classList.remove('open');
  vnEl('#vnTitle').innerHTML = `<small>${ch.no}</small>${ch.title}`;
  vnEl('#vnTitle').classList.remove('show'); void root.offsetWidth; vnEl('#vnTitle').classList.add('show');
  setVnBg('black'); setVnFx('none'); setVnCg(null);
  vnBox(false);
  updateVnBtns();
  vn.timers.push(setTimeout(vnStep, 1600));
}
function jumpTo(label) {
  const i = vn.ch.script.findIndex((c) => c.label === label);
  if (i < 0) { console.error('[Truyện] Không tìm thấy nhãn:', label); return; }
  vn.i = i + 1;
}
function vnStep() {
  if (!vn) return;
  const sc = vn.ch.script;
  while (vn.i < sc.length) {
    const c = sc[vn.i++];
    if (c.label) continue;
    if (c.note !== undefined) continue; // ghi chú của người viết, không hiện trong game
    if (c.if) { if (storyCondTest(c.if, state)) jumpTo(c.go); continue; }
    if (c.go && !c.choice) { jumpTo(c.go); continue; }
    if (c.bg !== undefined) setVnBg(c.bg);
    if (c.fx !== undefined) setVnFx(c.fx);
    if (c.outfit !== undefined) { vn.outfit = c.outfit; applyLook(); }
    if (c.hide) hideChar(c.hide);
    if (c.show) showChar(c.show, c.at || 'center');
    if (c.cg !== undefined) setVnCg(c.cg);
    if (c.e && (c.s === 'mimi' || c.show === 'mimi')) setExpr(c.e, 0);
    if (c.set) state.story.flags[c.set] = true;
    if (c.ending) recordEnding(c.ending);
    if (c.sfx) showSfx(c.sfx);
    if (c.ask) return askName(c.ask);
    if (c.act) return startAct(c);
    if (c.choice) return showChoices(c.choice);
    if (c.t !== undefined || c.n !== undefined) return sayLine(c);
  }
  if (vn.walk) return walkMenu();   // đang đi dạo phố (town.js): hết lời thì hiện các lựa chọn
  endChapter(true);
}

// ---------------- Lời thoại ----------------
function vnBox(show) { vnEl('.vn-box').classList.toggle('hidden', !show); }
function sayLine(c) {
  const narr = c.n !== undefined;
  const who = narr ? null : (c.s || 'mimi');
  const text = fmt(narr ? c.n : c.t);
  vnBox(true);
  const name = vnEl('#vnName');
  const shown = who ? (c.as ? fmt(c.as) : charName(who)) : ''; // as: tên hiển thị tạm, vd '???'
  name.textContent = shown;
  name.classList.toggle('hidden', !who);
  vnEl('.vn-box').classList.toggle('narr', narr);
  // làm tối nhân vật không nói
  vnEl('#vnChars').querySelectorAll('.vn-char').forEach((ch) => ch.classList.toggle('dim', !!who && who !== 'me' && ch.dataset.id !== who));
  if (who) vnEl(`.vn-char[data-id="${who}"]`)?.classList.add('talking');
  vnLogLines.push({ name: shown, text });
  typeVn(text);
}
let vnTypeTimer = 0;
function typeVn(text) {
  const box = vnEl('#vnText');
  clearInterval(vnTypeTimer);
  vn.typing = true; vn.wait = false; vn.text = text;
  vnEl('.vn-box').classList.remove('can-next');
  if (vn.skip) { box.textContent = text; return vnDoneTyping(); }
  let i = 0;
  box.textContent = '';
  vnTypeTimer = setInterval(() => {
    i += 1;
    box.textContent = text.slice(0, i);
    if (i >= text.length) vnDoneTyping();
  }, 26);
}
function vnDoneTyping() {
  clearInterval(vnTypeTimer);
  if (!vn) return;
  vn.typing = false; vn.wait = true;
  vnEl('#vnText').textContent = vn.text;
  vnEl('.vn-box').classList.add('can-next');
  vnEl('.vn-char.talking')?.classList.remove('talking');
  if (vn.skip) vn.timers.push(setTimeout(vnAdvance, 90));
  else if (vn.auto) vn.timers.push(setTimeout(vnAdvance, 1200 + vn.text.length * 35));
}
function vnAdvance() {
  if (!vn || vn.act || vnEl('#vnLog').classList.contains('open')) return;
  if (vn.typing) return vnDoneTyping();
  if (!vn.wait) return;
  vn.wait = false;
  vnStep();
}

// ---------------- Lựa chọn & nhập tên ----------------
function showChoices(list) {
  vn.skip = false; updateVnBtns();
  const box = vnEl('#vnChoices');
  box.innerHTML = '';
  list.forEach((c) => {
    const b = el('button', 'vn-choice' + (c.cls ? ' ' + c.cls : ''), fmt(c.t));
    b.onclick = (e) => {
      e.stopPropagation();
      // run: lựa chọn gọi một hàm (dùng khi đi dạo phố) · keep: giữ nguyên các lựa chọn (mở cửa tiệm, nói chuyện…)
      if (c.run) { if (!c.keep) box.innerHTML = ''; return c.run(); }
      box.innerHTML = '';
      vnLogLines.push({ name: '▸', text: fmt(c.t) });
      if (vn.first) {
        if (c.bond) { state.story.bond += c.bond; vn.bondGain = (vn.bondGain || 0) + c.bond; }
        if (c.aff) gainAff(c.aff);
      }
      if (c.set) state.story.flags[c.set] = true;
      if (c.go) jumpTo(c.go);
      vnStep();
    };
    box.append(b);
  });
}
// ask: 'player' → tên người chơi ({p}) · ask: 'cat' → tên người chơi đặt cho bé mèo ({c}, mặc định Mun)
function askName(kind = 'player') {
  const cat = kind === 'cat';
  vnBox(false);
  const box = vnEl('#vnChoices');
  box.innerHTML = '';
  const wrap = el('form', 'vn-ask', `<label>${cat ? '🐈‍⬛ Đặt tên cho bé mèo' : 'Tên của bạn'}</label><input maxlength="16" placeholder="${cat ? 'Mun' : 'Nhập tên…'}"><button class="pill">Xác nhận</button>`);
  const input = wrap.querySelector('input');
  input.value = cat ? state.catName || 'Mun' : state.player || '';
  wrap.onclick = (e) => e.stopPropagation();
  wrap.onsubmit = (e) => {
    e.preventDefault();
    const v = input.value.trim().slice(0, 16);
    if (cat) state.catName = v || 'Mun';
    else state.player = v || 'Bạn';
    box.innerHTML = '';
    save();
    vnStep();
  };
  box.append(wrap);
  setTimeout(() => { input.focus(); input.select(); }, 50);
}

// ---------------- Chữ âm thanh (kiểu truyện tranh) ----------------
function showSfx(text) {
  const s = el('div', 'vn-sfx');
  s.textContent = fmt(text);
  s.style.left = rand(14, 58) + '%';
  s.style.top = rand(12, 32) + '%';
  s.style.setProperty('--rot', rand(-10, 6) + 'deg');
  document.getElementById('vn').append(s);
  setTimeout(() => s.remove(), 2000);
}

// ---------------- Hành động (hướng dẫn chơi) ----------------
// { act: 'tap' | 'rub' | 'drag', obj: nhân vật trên sân khấu hoặc đồ vật (STORY_PROPS),
//   tool: đồ vật cầm trên tay (rub/drag), hint: lời hướng dẫn, stat: chỉ số tăng, amt: tăng bao nhiêu }
function startAct(c) {
  vn.skip = false; updateVnBtns();
  vnBox(false);
  const layer = el('div', 'vn-act');
  layer.id = 'vnAct';
  const hint = el('div', 'act-hint', `<span>${{ tap: '👆', rub: '🧽', drag: '✋' }[c.act] || '👆'}</span><span>${fmt(c.hint || 'Làm theo hướng dẫn')}</span>`);
  layer.append(hint);
  document.getElementById('vn').append(layer);

  const charNode = vnEl(`.vn-char[data-id="${c.obj}"]`);
  let target = charNode;
  if (!target) {
    target = el('div', 'act-prop', (STORY_PROPS[c.obj] || { icon: '❓' }).icon);
    layer.append(target);
  }
  target.classList.add('act-target');
  vn.act = { c, layer, target };

  const inside = (node, e, pad = 0) => {
    const r = node.getBoundingClientRect();
    return e.clientX >= r.left - pad && e.clientX <= r.right + pad && e.clientY >= r.top - pad && e.clientY <= r.bottom + pad;
  };
  const toolIcon = (STORY_PROPS[c.tool] || { icon: c.act === 'rub' ? '🧺' : '🎁' }).icon;
  const place = (node, x, y) => { node.style.left = x + 'px'; node.style.top = y + 'px'; };

  if (c.act === 'rub') {
    const bar = el('div', 'act-bar', '<i></i>');
    hint.append(bar);
    const tool = el('div', 'act-tool', toolIcon);
    tool.hidden = true;
    layer.append(tool);
    let down = false, last = null, prog = 0;
    layer.onpointerdown = (e) => { down = true; last = e; tool.hidden = false; place(tool, e.clientX, e.clientY); };
    layer.onpointermove = (e) => {
      if (!down) return;
      place(tool, e.clientX, e.clientY);
      if (inside(target, e, 10) && last) {
        prog += Math.hypot(e.clientX - last.clientX, e.clientY - last.clientY) / 1400;
        bar.firstChild.style.width = Math.min(100, prog * 100) + '%';
        if (Math.random() < 0.12) fx(pick(['💧', '✨', '🫧']), e.clientX, e.clientY, '', 900);
        if (prog >= 1) { down = false; tool.hidden = true; finishAct(); }
      }
      last = e;
    };
    layer.onpointerup = layer.onpointercancel = () => { down = false; tool.hidden = true; };
  } else if (c.act === 'drag') {
    const tool = el('div', 'act-tool show', toolIcon);
    layer.append(tool);
    const home = () => { const r = layer.getBoundingClientRect(); return [r.width * 0.8, r.height * 0.62]; };
    place(tool, ...home());
    let drag = false;
    layer.onpointerdown = (e) => { if (inside(tool, e, 24)) { drag = true; tool.classList.add('held'); place(tool, e.clientX, e.clientY); } };
    layer.onpointermove = (e) => { if (drag) place(tool, e.clientX, e.clientY); };
    layer.onpointerup = layer.onpointercancel = (e) => {
      if (!drag) return;
      drag = false; tool.classList.remove('held');
      if (inside(target, e, 20)) { tool.remove(); finishAct(); }
      else { tool.classList.add('back'); place(tool, ...home()); setTimeout(() => tool.classList.remove('back'), 320); }
    };
  } else {
    layer.onpointerdown = (e) => {
      if (inside(target, e, 16)) return finishAct();
      hint.classList.remove('nudge'); void hint.offsetWidth; hint.classList.add('nudge');
    };
  }
}
function finishAct() {
  if (!vn || !vn.act) return;
  const { c, layer, target } = vn.act;
  vn.act = null;
  layer.onpointerdown = layer.onpointermove = layer.onpointerup = null;
  target.classList.remove('act-target');
  const r = target.getBoundingClientRect();
  if (c.stat && state.stats[c.stat] !== undefined) {
    const amt = c.amt || 20;
    state.stats[c.stat] = clamp(state.stats[c.stat] + amt);
    fx(`+${amt} ${(STORY_STATS[c.stat] || '').split(' ')[0]}`, r.left + r.width / 2, r.top + r.height * 0.3, 'gain');
  } else fx('✨', r.left + r.width / 2, r.top + r.height * 0.3, 'gain');
  if (target.classList.contains('act-prop')) target.classList.add('used');
  layer.classList.add('done');
  vn.timers.push(setTimeout(() => { layer.remove(); vnStep(); }, 600));
}

// ---------------- Sân khấu ----------------
function setVnBg(key) {
  const bg = vnEl('#vnBg');
  const src = ASSETS.backgrounds[key];
  bg.classList.remove('fade'); void bg.offsetWidth; bg.classList.add('fade');
  if (src) { bg.style.background = `#000 url("${src}") center / cover no-repeat`; bg.innerHTML = ''; return; }
  const ph = PH_BG[key] || { label: key, g: '#333', deco: [] };
  bg.style.background = ph.g;
  bg.innerHTML = ph.deco.map(([e, x, y, s]) => `<span class="ph-deco" style="left:${x}%;top:${y}%;font-size:${s}px">${e}</span>`).join('')
    + (key === 'black' ? '' : `<div class="ph-label">🖼️ Ảnh tạm: ${ph.label} — thay bằng <code>ASSETS.backgrounds.${key}</code></div>`);
}
function showChar(id, at) {
  const box = vnEl('#vnChars');
  let node = box.querySelector(`.vn-char[data-id="${id}"]`);
  if (!node) {
    node = el('div', 'vn-char ' + (id === 'mimi' ? 'is-mimi' : 'is-npc'));
    node.dataset.id = id;
    if (id === 'mimi') node.append(makeMimi());
    else node.innerHTML = npcArt(byId(NPCS, id) || STORY_EXTRA_CHARS[id] || { id, look: {} });
    box.append(node);
    applyLook(); refreshExpr(true);
  }
  node.style.left = VN_POS[at] + '%';
}
function hideChar(id) {
  const node = vnEl(`.vn-char[data-id="${id}"]`);
  if (!node) return;
  node.classList.add('leaving');
  setTimeout(() => node.remove(), 350);
}
function setVnCg(key) {
  const cg = vnEl('#vnCg');
  if (!key) { cg.classList.remove('show'); return; }
  state.story.cg[key] = true;
  fillCg(cg, key);
  cg.classList.add('show');
}
function fillCg(node, key) {
  const src = ASSETS.cg[key];
  const info = CG_INFO[key] || { title: key, desc: '' };
  node.innerHTML = src ? `<img src="${src}" alt="${info.title}">`
    : `<div class="ph-cg"><div class="ph-cg-icon">🖼️</div><b>CG: ${info.title}</b><p>${info.desc}</p><code>ASSETS.cg.${key}</code></div>`;
}
function viewCg(key) {
  const v = el('div', 'cg-viewer');
  fillCg(v, key);
  v.onclick = () => v.remove();
  document.body.append(v);
}

let fxTimer = 0;
function setVnFx(name) {
  const f = vnEl('#vnFx');
  clearInterval(fxTimer);
  if (name === 'flash' || name === 'thunder') {
    const fl = vnEl('#vnFlash');
    fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    if (name === 'thunder') { const s = document.getElementById('vn'); s.classList.remove('quake'); void s.offsetWidth; s.classList.add('quake'); }
    return; // giữ nguyên hiệu ứng nền đang có
  }
  f.className = name && name !== 'none' ? 'fx-' + name : '';
  f.innerHTML = '';
  const drop = (emoji, cls, dur) => {
    const p = el('span', cls, emoji);
    p.style.left = rand(0, 100) + '%';
    p.style.animationDuration = dur + 's';
    p.style.fontSize = rand(14, 28) + 'px';
    f.append(p);
    setTimeout(() => p.remove(), dur * 1000);
  };
  if (name === 'sakura') fxTimer = setInterval(() => drop('🌸', 'petal', rand(5, 9)), 380);
  if (name === 'stars') fxTimer = setInterval(() => { if (Math.random() < 0.35) drop('🌠', 'shoot', 1.6); }, 900);
}

// ---------------- Kết thúc chương ----------------
function recordEnding(k) {
  const isNew = !state.story.endings[k];
  state.story.endings[k] = true;
  vn.endingNew = isNew ? k : null;
}
function endChapter(completed) {
  if (!vn) return;
  const { ch, first, endingNew } = vn;
  vn.timers.forEach(clearTimeout);
  document.getElementById('vnAct')?.remove();
  clearInterval(vnTypeTimer); clearInterval(fxTimer);
  vn = null;
  document.getElementById('vn').classList.remove('open');
  vnEl('#vnChars').innerHTML = '';
  clearExpr(); applyLook();
  if (completed) {
    if (first) {
      state.story.done[ch.id] = true;
      toast(`📜 Hoàn thành ${ch.no}: ${ch.title}`, ch.unlock ? 'Mở khóa: ' + ch.unlock : '');
      gainAff(ch.reward || 0);
    }
    if (endingNew) toast(`${ENDINGS[endingNew].icon} Mở khóa kết thúc: ${ENDINGS[endingNew].title}`, 'Xem trong 📖 Nhật ký');
    setTimeout(() => { setExpr('happy', 1800); say(pick(['Hihi~ Hôm nay nhiều chuyện ghê.', 'Ở bên {p} vui quá!', 'Mimi sẽ nhớ mãi ngày hôm nay.']).replace('{p}', state.player || 'bạn')); }, 600);
  }
  updateUI(); save();
  if (STORY_TEST) toast('🧪 Chạy thử xong', 'Đóng tab này để quay lại trình soạn');
}

// ---------------- Điều khiển ----------------
function updateVnBtns() {
  if (!vn) return;
  vnEl('#vnAuto').classList.toggle('on', vn.auto);
  vnEl('#vnSkip').classList.toggle('on', vn.skip);
}
function openVnLog() {
  const log = vnEl('#vnLog');
  log.querySelector('.log-list').innerHTML = vnLogLines.map((l) => `<p>${l.name ? `<b>${l.name}</b>` : ''}${l.text}</p>`).join('') || '<p>(Chưa có lời thoại)</p>';
  log.classList.add('open');
  log.querySelector('.log-list').scrollTop = 1e9;
}
document.getElementById('vn').addEventListener('click', (e) => {
  if (e.target.closest('.vn-ctrl, .vn-choice, .vn-ask, #vnLog')) return;
  vnAdvance();
});
document.addEventListener('keydown', (e) => {
  if (!vn) return;
  if (e.key === ' ' || e.key === 'Enter') { if (!e.target.closest('input')) { e.preventDefault(); vnAdvance(); } }
  if (e.key === 'Control') { vn.skip = true; updateVnBtns(); if (vn.wait) vnAdvance(); }
});
document.addEventListener('keyup', (e) => { if (vn && e.key === 'Control') { vn.skip = false; updateVnBtns(); } });
vnEl('#vnAuto').onclick = () => { vn.auto = !vn.auto; vn.skip = false; updateVnBtns(); if (vn.auto && vn.wait) vnAdvance(); };
vnEl('#vnSkip').onclick = () => { vn.skip = !vn.skip; vn.auto = false; updateVnBtns(); if (vn.skip && (vn.wait || vn.typing)) vnAdvance(); };
vnEl('#vnLogBtn').onclick = openVnLog;
vnEl('#vnLog .close').onclick = () => vnEl('#vnLog').classList.remove('open');
vnEl('#vnHide').onclick = () => { const b = vnEl('.vn-box'); b.classList.add('peek'); setTimeout(() => document.addEventListener('click', () => b.classList.remove('peek'), { once: true }), 50); };
vnEl('#vnExit').onclick = () => {
  if (vn && vn.walk) return closeTown();
  if (confirm('Thoát chương này? Tiến trình của chương sẽ không được lưu.')) {
    if (vn) state.story.bond = Math.max(0, state.story.bond - (vn.bondGain || 0));
    endChapter(false);
  }
};
document.getElementById('storyBtn').onclick = () => {
  const c = nextChapter();
  if (c && chapterReady(c)) startChapter(c); else openStoryList();
};

// ---------------- Chạy thử từ trình soạn kịch bản ----------------
// Dựng lại sân khấu (nền, hiệu ứng, nhân vật, CG) theo các dòng phía trên rồi chạy từ dòng đã chọn.
function vnReplayTo(idx) {
  const sc = vn.ch.script;
  for (let i = 0; i < idx && i < sc.length; i++) {
    const c = sc[i];
    if (c.bg !== undefined) setVnBg(c.bg);
    if (c.fx !== undefined && c.fx !== 'flash' && c.fx !== 'thunder') setVnFx(c.fx);
    if (c.outfit !== undefined) vn.outfit = c.outfit;
    if (c.hide) vnEl(`.vn-char[data-id="${c.hide}"]`)?.remove();
    if (c.show) showChar(c.show, c.at || 'center');
    if (c.cg !== undefined) setVnCg(c.cg);
    if (c.e && (c.s === 'mimi' || c.show === 'mimi')) setExpr(c.e, 0);
  }
  applyLook();
  vn.i = idx;
}
if (STORY_TEST) window.addEventListener('load', () => {
  const ch = STORY.find((c) => c.id === STORY_TEST.ch);
  if (!ch) return alert('Không tìm thấy chương để chạy thử: ' + STORY_TEST.ch);
  document.title = '🧪 Chạy thử: ' + ch.title;
  const badge = el('div', '', '🧪 Chạy thử — không lưu tiến trình');
  badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;background:#4a2f45;color:#fff;padding:4px 10px;border-radius:99px;font-size:12px;opacity:.85;pointer-events:none';
  document.body.append(badge);
  document.getElementById('start').classList.add('hide');
  started = true;
  startChapter(ch);
  if (STORY_TEST.from > 0) vnReplayTo(STORY_TEST.from);
});
