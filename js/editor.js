// =====================================================================
//  TRÌNH SOẠN KỊCH BẢN — giao diện (editor.html)
// =====================================================================
'use strict';

const DRAFT_KEY = 'mycat_story_draft';
const TEST_KEY = 'mycat_story_test';
const clone = (v) => JSON.parse(JSON.stringify(v));

let doc = { endings: clone(ENDINGS), bondTrue: BOND_TRUE, story: clone(STORY) };
let savedJSON = JSON.stringify(doc); // nội dung đang có trong file story.js
let cur = 0; // chỉ số chương đang mở, hoặc 'settings'
let mode = 'edit'; // 'edit' | 'read'
let issues = [];
let fileHandle = null;

// ---------------- Tiện ích DOM ----------------
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return e;
}
const $ = (s, r = document) => r.querySelector(s);
const NULLV = '\u0000null';
const enc = (v) => (v === null ? NULLV : String(v ?? ''));

// Ô chọn. opts = [[giá trị, nhãn]]. Giá trị không có trong danh sách sẽ hiện ⚠️.
function sel(opts, value, onChange, cls = '') {
  const s = h('select', { class: cls });
  let found = false;
  opts.forEach(([v, l]) => { s.append(h('option', { value: enc(v) }, l)); if (enc(v) === enc(value)) found = true; });
  if (!found) { s.prepend(h('option', { value: enc(value) }, `⚠️ ${value} (không tồn tại)`)); s.classList.add('bad'); }
  s.value = enc(value);
  s.onchange = () => onChange(s.value === NULLV ? null : s.value);
  return s;
}
function text(value, onInput, { multi = false, placeholder = '', cls = '', list } = {}) {
  const t = h(multi ? 'textarea' : 'input', { class: cls, placeholder, value: value ?? '', rows: multi ? 1 : null, list, spellcheck: 'false' });
  t.addEventListener('input', () => { if (multi) autoGrow(t); onInput(t.value); });
  return t;
}
function num(value, onInput, { placeholder = '', title = '', min } = {}) {
  const t = h('input', { type: 'number', class: 'num', value: value ?? '', placeholder, title, min });
  t.addEventListener('input', () => onInput(t.value === '' ? undefined : Number(t.value)));
  return t;
}
function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
function btn(label, onClick, { title = '', cls = '' } = {}) {
  return h('button', { type: 'button', class: cls, title, onclick: (e) => { e.stopPropagation(); onClick(e); } }, label);
}

// ---------------- Menu bật ra & hộp thoại ----------------
function closeMenu() { $('.menu')?.remove(); }
function openMenu(anchor, items) {
  closeMenu();
  const m = h('div', { class: 'menu' }, items.map((it) => h('button', { type: 'button', title: it.hint || '', onclick: () => { closeMenu(); it.run(); } }, it.label)));
  document.body.append(m);
  const r = anchor.getBoundingClientRect();
  const top = r.bottom + 4 + m.offsetHeight > innerHeight ? r.top - m.offsetHeight - 4 : r.bottom + 4;
  m.style.top = Math.max(4, top) + 'px';
  m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 8) + 'px';
}
document.addEventListener('mousedown', (e) => { if (!e.target.closest('.menu')) closeMenu(); });

function openModal(title, body, buttons) {
  const close = () => wrap.remove();
  const wrap = h('div', { class: 'modal-wrap', onmousedown: (e) => { if (e.target === wrap) close(); } },
    h('div', { class: 'modal' }, h('h3', {}, title), body,
      h('div', { class: 'modal-btns' }, buttons.map(([l, fn, cls]) => btn(l, () => { if (fn() !== false) close(); }, { cls })))));
  document.body.append(wrap);
  return close;
}
let toastTimer = 0;
function toast(msg, bad = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 3200);
}

// ---------------- Hoàn tác & thay đổi ----------------
const undoStack = [], redoStack = [];
let lastGroup = null, lastTime = 0;
const snap = () => JSON.stringify({ doc, cur });
// Mọi thay đổi đi qua đây. group: gộp các lần gõ liên tiếp vào cùng một bước hoàn tác.
function change(fn, { group = null, render = true } = {}) {
  const now = Date.now();
  if (!(group && group === lastGroup && now - lastTime < 2000)) {
    undoStack.push(snap());
    if (undoStack.length > 300) undoStack.shift();
    redoStack.length = 0;
  }
  lastGroup = group; lastTime = now;
  fn();
  if (render) renderAll(); else refreshStatus();
  scheduleDraft();
}
function restore(s) {
  const o = JSON.parse(s);
  doc = o.doc;
  cur = o.cur === 'settings' || doc.story[o.cur] ? o.cur : 0;
  lastGroup = null;
  renderAll();
  scheduleDraft();
}
function undo() { if (!undoStack.length) return toast('Không còn gì để hoàn tác'); redoStack.push(snap()); restore(undoStack.pop()); }
function redo() { if (!redoStack.length) return; undoStack.push(snap()); restore(redoStack.pop()); }

// ---------------- Bản nháp (tự lưu trong trình duyệt) ----------------
let draftTimer = 0;
const isDirty = () => JSON.stringify(doc) !== savedJSON;
function scheduleDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    if (isDirty()) localStorage.setItem(DRAFT_KEY, JSON.stringify({ at: Date.now(), doc }));
    else localStorage.removeItem(DRAFT_KEY);
    refreshSaveState();
  }, 400);
  refreshSaveState();
}
function refreshSaveState() {
  const d = isDirty();
  const b = $('#saveBtn');
  b.classList.toggle('dirty', d);
  $('#saveState').textContent = d ? '● Có thay đổi chưa lưu vào story.js (đã giữ nháp trong trình duyệt)' : '✓ Đã khớp với story.js';
}
window.addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

// ---------------- Lưu file story.js ----------------
const idb = {
  db: null,
  open() {
    return this.db || (this.db = new Promise((res, rej) => {
      const r = indexedDB.open('mycat-editor', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
  },
  async get(k) { try { const db = await this.open(); return await new Promise((res) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch { return null; } },
  async set(k, v) { try { const db = await this.open(); await new Promise((res) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); } catch { /* bỏ qua */ } },
};
function download(textOut) {
  const a = h('a', { href: URL.createObjectURL(new Blob([textOut], { type: 'text/javascript' })), download: 'story.js' });
  document.body.append(a); a.click(); a.remove();
  toast('📥 Đã tải story.js — chép đè vào thư mục js/ của game');
}
async function writeTo(handle, textOut) {
  const w = await handle.createWritable();
  await w.write(textOut);
  await w.close();
  fileHandle = handle;
  savedJSON = JSON.stringify(doc);
  localStorage.removeItem(DRAFT_KEY);
  refreshSaveState();
  toast(`💾 Đã lưu vào ${handle.name} lúc ${new Date().toLocaleTimeString('vi-VN')}`);
}
async function pickAndWrite(textOut) {
  try {
    const hd = await showSaveFilePicker({ suggestedName: 'story.js', types: [{ description: 'Kịch bản (JavaScript)', accept: { 'text/javascript': ['.js'] } }] });
    if (hd.name !== 'story.js' && !confirm(`Bạn đang lưu vào “${hd.name}”, không phải story.js. Game chỉ đọc js/story.js. Vẫn lưu?`)) return;
    await idb.set('storyHandle', hd);
    await writeTo(hd, textOut);
  } catch (e) { if (e.name !== 'AbortError') { console.error(e); toast('Không lưu được: ' + e.message, true); } }
}
async function saveFile() {
  const errs = issues.filter((x) => x.lv === 'err').length;
  if (errs && !confirm(`Kịch bản còn ${errs} lỗi — game có thể chạy sai. Vẫn lưu?`)) return;
  const textOut = generate(doc);
  if (!window.showSaveFilePicker) return download(textOut);
  let hd = fileHandle || await idb.get('storyHandle');
  if (hd) {
    try {
      if ((await hd.queryPermission({ mode: 'readwrite' })) === 'granted' || (await hd.requestPermission({ mode: 'readwrite' })) === 'granted') return await writeTo(hd, textOut);
    } catch (e) { console.warn(e); }
  }
  // Lần đầu: hướng dẫn chọn đúng file
  openModal('💾 Chọn file story.js để lưu', h('div', {},
    h('p', {}, 'Lần đầu lưu, hãy chọn file ', h('b', {}, 'js/story.js'), ' trong thư mục game và chọn ghi đè.'),
    h('p', { class: 'muted' }, 'Trình soạn sẽ nhớ file này cho các lần lưu sau (Ctrl+S).')),
  [['Chọn file…', () => { pickAndWrite(textOut); }, 'primary'], ['Tải về thay vì ghi', () => download(textOut)], ['Hủy', () => {}]]);
}

// ---------------- Chạy thử trong game ----------------
function testRun(from = 0) {
  const ch = doc.story[cur];
  if (!ch) return;
  localStorage.setItem(TEST_KEY, JSON.stringify({ data: doc, ch: ch.id, from }));
  window.open('index.html?test=1', 'mycat_test');
}

// ---------------- Kiểm tra & cập nhật trạng thái ----------------
function refreshStatus() {
  issues = validate(doc);
  // Danh sách chương
  document.querySelectorAll('#chapters [data-ch]').forEach((li) => {
    const k = li.dataset.ch === 'settings' ? 'settings' : +li.dataset.ch;
    const mine = issues.filter((x) => x.ch === k);
    const e = mine.filter((x) => x.lv === 'err').length, w = mine.length - e;
    li.querySelector('.badge').textContent = e ? `${e} lỗi` : w ? `${w} ⚠` : '';
    li.querySelector('.badge').className = 'badge' + (e ? ' err' : w ? ' warn' : '');
  });
  const tot = issues.filter((x) => x.lv === 'err').length;
  $('#totalIssues').textContent = tot ? `⛔ ${tot} lỗi trong toàn bộ kịch bản` : '✅ Không có lỗi';
  $('#totalIssues').className = tot ? 'err' : 'ok';
  // Bảng vấn đề của trang đang mở
  const box = $('#problems');
  if (!box) return;
  const mine = issues.filter((x) => x.ch === cur);
  box.innerHTML = '';
  box.hidden = !mine.length;
  mine.forEach((x) => box.append(h('div', { class: 'prob ' + x.lv, onclick: () => x.i != null && focusRow(x.i) },
    x.lv === 'err' ? '⛔ ' : '⚠️ ', x.i != null ? h('b', {}, `Dòng ${x.i + 1}: `) : '', x.msg)));
  // Thông báo trên từng dòng
  document.querySelectorAll('.row[data-i]').forEach((r) => {
    const i = +r.dataset.i;
    const rs = mine.filter((x) => x.i === i);
    r.classList.toggle('has-err', rs.some((x) => x.lv === 'err'));
    r.classList.toggle('has-warn', !rs.some((x) => x.lv === 'err') && rs.length > 0);
    const m = r.querySelector(':scope > .msgs');
    m.innerHTML = '';
    rs.forEach((x) => m.append(h('div', { class: x.lv }, (x.lv === 'err' ? '⛔ ' : '⚠️ ') + x.msg)));
  });
}
function focusRow(i) {
  if (mode !== 'edit') { mode = 'edit'; renderAll(); }
  const r = $(`.row[data-i="${i}"]`);
  if (!r) return;
  r.scrollIntoView({ block: 'center', behavior: 'smooth' });
  r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash');
  setTimeout(() => (r.querySelector('textarea') || r.querySelector('input, select'))?.focus({ preventScroll: true }), 300);
}

// ---------------- Vẽ giao diện ----------------
function renderAll() {
  const main = $('#main');
  const keep = main.scrollTop;
  renderSidebar();
  main.innerHTML = '';
  if (cur === 'settings') main.append(renderSettings());
  else if (mode === 'read') main.append(renderRead(doc.story[cur]));
  else main.append(renderChapter(doc.story[cur]));
  main.scrollTop = keep;
  $('#flagList').replaceChildren(...allFlags(doc).map((f) => h('option', { value: f })));
  main.querySelectorAll('textarea').forEach(autoGrow);
  $('#testBtn').disabled = cur === 'settings';
  $('#modeBtn').disabled = cur === 'settings';
  $('#modeBtn').textContent = mode === 'read' ? '✏️ Chế độ soạn' : '📖 Chế độ đọc';
  refreshStatus();
}

function renderSidebar() {
  const ul = $('#chapters');
  ul.innerHTML = '';
  doc.story.forEach((ch, ci) => ul.append(h('li', { 'data-ch': ci, class: ci === cur ? 'on' : '', onclick: () => { cur = ci; $('#main').scrollTop = 0; renderAll(); } },
    h('small', {}, ch.no || '(chưa đặt tên)'), h('span', {}, ch.title || '(chưa có tiêu đề)'), h('span', { class: 'badge' }))));
  ul.append(h('li', { class: 'add', onclick: addChapter }, '＋ Thêm chương'));
  ul.append(h('li', { 'data-ch': 'settings', class: 'settings' + (cur === 'settings' ? ' on' : ''), onclick: () => { cur = 'settings'; $('#main').scrollTop = 0; renderAll(); } },
    h('span', {}, '📚 Danh mục & kết thúc'), h('span', { class: 'badge' })));
}

function addChapter() {
  change(() => {
    const last = doc.story[doc.story.length - 1];
    let n = doc.story.length;
    while (doc.story.some((c) => c.id === 'ch' + n)) n++;
    doc.story.push({ id: 'ch' + n, no: 'Chương ' + n, title: '', lvl: Math.min(AFF_LEVELS.length, (last?.lvl || 0) + 1), reward: 10, unlock: '', script: [{ bg: 'home_day', n: '' }] });
    cur = doc.story.length - 1;
  });
}
function moveChapter(d) {
  const j = cur + d;
  if (j < 0 || j >= doc.story.length) return;
  change(() => { [doc.story[cur], doc.story[j]] = [doc.story[j], doc.story[cur]]; cur = j; });
}
function deleteChapter() {
  const ch = doc.story[cur];
  if (!confirm(`Xóa “${ch.no}: ${ch.title}”? (Có thể hoàn tác bằng Ctrl+Z)`)) return;
  change(() => { doc.story.splice(cur, 1); cur = Math.max(0, Math.min(cur, doc.story.length - 1)); if (!doc.story.length) cur = 'settings'; });
}

// ----- Trang chương -----
function field(label, input, hint) {
  return h('label', { class: 'field' }, h('span', {}, label), input, hint ? h('small', {}, hint) : null);
}
function renderChapter(ch) {
  const g = (k) => 'ch:' + k;
  const head = h('section', { class: 'ch-head' },
    h('div', { class: 'ch-grid' },
      field('Tên hiển thị *', text(ch.no, (v) => change(() => { ch.no = v; renderSidebarSoft(); }, { group: g('no'), render: false }), { placeholder: 'vd: Chương 1' })),
      field('Tiêu đề *', text(ch.title, (v) => change(() => { ch.title = v; renderSidebarSoft(); }, { group: g('title'), render: false }), { placeholder: 'vd: Người quen cũ' })),
      field('Mã chương *', text(ch.id, (v) => change(() => { ch.id = v.trim(); }, { group: g('id'), render: false }), { placeholder: 'vd: ch1' }), 'Không dấu, không đổi sau khi đã phát hành (bản lưu dùng mã này)'),
      field('Cần thân mật Lv *', num(ch.lvl, (v) => change(() => { ch.lvl = v; }, { group: g('lvl'), render: false }), { min: 1 })),
      field('Thưởng thân mật', num(ch.reward, (v) => change(() => { ch.reward = v; }, { group: g('rw'), render: false }), { min: 0 }), 'Cộng khi xem xong lần đầu'),
      field('Mở khóa (chữ hiển thị)', text(ch.unlock, (v) => change(() => { ch.unlock = v; }, { group: g('un'), render: false }), { placeholder: 'vd: 🏙️ Phố Mua Sắm — để trống nếu không có' })),
    ),
    h('div', { class: 'ch-tools' },
      btn('▲ Lên', () => moveChapter(-1), { title: 'Đưa chương lên trước' }),
      btn('▼ Xuống', () => moveChapter(1), { title: 'Đưa chương xuống sau' }),
      btn('🗑 Xóa chương', deleteChapter, { cls: 'danger' })));

  const list = h('div', { class: 'rows' });
  list.append(insertBar(-1));
  ch.script.forEach((c, i) => { list.append(renderRow(ch, c, i)); list.append(insertBar(i)); });

  const adder = h('div', { class: 'adder' }, h('span', {}, 'Thêm dòng cuối:'),
    Object.entries(CMD_TYPES).map(([t, d]) => btn(`${d.icon} ${d.name}`, () => insertCmd(ch.script.length - 1, t), { title: d.hint })));
  return h('div', {}, head, h('div', { id: 'problems', hidden: true }), list, adder);
}
function renderSidebarSoft() {
  const ch = doc.story[cur];
  const li = $(`#chapters [data-ch="${cur}"]`);
  if (li) { li.children[0].textContent = ch.no || '(chưa đặt tên)'; li.children[1].textContent = ch.title || '(chưa có tiêu đề)'; }
}

function insertBar(after) {
  return h('div', { class: 'ins' }, btn('＋', (e) => openMenu(e.currentTarget,
    Object.entries(CMD_TYPES).map(([t, d]) => ({ label: `${d.icon} ${d.name}`, hint: d.hint, run: () => insertCmd(after, t) }))), { title: 'Chèn dòng vào đây' }));
}
function insertCmd(after, type) {
  const sc = doc.story[cur].script;
  const c = newCmd(type);
  // Dòng thoại mới: lấy người nói của dòng thoại gần nhất phía trên cho tiện
  if (type === 'line') {
    for (let k = after; k >= 0; k--) {
      const p = sc[k];
      if (typeOf(p) !== 'line') continue;
      if ('n' in p) { delete c.s; delete c.e; delete c.t; c.n = ''; } else { c.s = p.s; if (p.s === 'mimi') c.e = p.e || 'normal'; else delete c.e; }
      break;
    }
  }
  change(() => sc.splice(after + 1, 0, c));
  focusRow(after + 1);
}

function labelsOf(ch) { return ch.script.filter((c) => 'label' in c && c.label).map((c) => c.label); }
function labelSel(ch, value, onChange, emptyLabel) {
  const opts = [['', emptyLabel], ...labelsOf(ch).map((l) => [l, '🏷️ ' + l])];
  return sel(opts, value ?? '', onChange, 'label-sel');
}

function renderRow(ch, c, i) {
  const ty = typeOf(c);
  const sc = ch.script;
  const G = (k) => `r:${cur}:${i}:${k}`;
  const set = (fn, k) => change(fn, k ? { group: G(k), render: false } : {});
  const body = h('div', { class: 'body' });

  if (ty === 'line') {
    const narr = 'n' in c;
    const who = sel([['', '— Lời dẫn —'], ...CAT.speakers], narr ? '' : c.s, (v) => set(() => {
      if (v === '') { if (!narr) { c.n = c.t ?? ''; delete c.t; delete c.s; if (c.show !== 'mimi') delete c.e; } }
      else {
        if (narr) { c.t = c.n ?? ''; delete c.n; }
        c.s = v;
        if (v === 'mimi') c.e = c.e || 'normal'; else if (c.show !== 'mimi') delete c.e;
      }
    }), 'who');
    const top = h('div', { class: 'line-top' }, who);
    if (!narr && c.s === 'mimi') top.append(sel(CAT.expr, c.e ?? 'normal', (v) => set(() => { c.e = v; })));
    if (!narr) top.append(text(c.as, (v) => set(() => { if (v === '') delete c.as; else c.as = v; }, 'as'),
      { cls: 'as-in', placeholder: 'tên tạm' }));
    if (!narr) top.lastChild.title = 'Tên hiển thị tạm, vd ??? khi nhân vật chưa lộ danh tính. Để trống = tên thật.';
    const ta = text(narr ? c.n : c.t, (v) => set(() => { if (narr) c.n = v; else c.t = v; }, 'txt'),
      { multi: true, cls: 'say' + (narr ? ' narr' : ''), placeholder: narr ? 'Lời dẫn truyện…' : 'Lời thoại… (dùng {p} cho tên người chơi)' });
    body.append(top, ta);
  }
  if (ty === 'choice') {
    const opts = h('div', { class: 'opts' });
    c.choice.forEach((o, k) => {
      const og = (x) => `o${k}${x}`;
      opts.append(h('div', { class: 'opt' },
        h('span', { class: 'opt-no' }, k + 1 + '.'),
        text(o.t, (v) => set(() => { o.t = v; }, og('t')), { cls: 'opt-t', placeholder: 'Câu trả lời… ({p} = tên người chơi)' }),
        h('label', { class: 'mini', title: 'Điểm gắn kết — quyết định kết thúc' }, '💞', num(o.bond, (v) => set(() => { o.bond = v || undefined; }, og('b')), { placeholder: '–' })),
        h('label', { class: 'mini', title: 'Điểm thân mật cộng thêm' }, '💗', num(o.aff, (v) => set(() => { o.aff = v || undefined; }, og('a')), { placeholder: '–' })),
        h('label', { class: 'mini', title: 'Bật cờ khi chọn câu này (để trống nếu không cần)' }, '🚩', text(o.set, (v) => set(() => { o.set = v.trim() || undefined; }, og('s')), { cls: 'flag', placeholder: 'cờ', list: 'flagList' })),
        h('span', { class: 'arrow' }, '→'),
        labelSel(ch, o.go, (v) => set(() => { o.go = v || undefined; }), '⬇ đi tiếp xuống dưới'),
        h('span', { class: 'opt-tools' },
          btn('▲', () => k > 0 && set(() => { [c.choice[k - 1], c.choice[k]] = [c.choice[k], c.choice[k - 1]]; }), { title: 'Lên' }),
          btn('▼', () => k < c.choice.length - 1 && set(() => { [c.choice[k + 1], c.choice[k]] = [c.choice[k], c.choice[k + 1]]; }), { title: 'Xuống' }),
          btn('✕', () => set(() => { c.choice.splice(k, 1); }), { title: 'Xóa câu trả lời', cls: 'danger' }))));
    });
    opts.append(btn('＋ Thêm câu trả lời', () => set(() => { c.choice.push({ t: '' }); }), { cls: 'small' }));
    body.append(opts);
  }
  if (ty === 'label') {
    const inp = text(c.label, (v) => set(() => { c.label = v.trim(); }, 'lb'), { cls: 'label-in', placeholder: 'ten_nhan' });
    inp.addEventListener('change', () => renderAll()); // cập nhật các ô chọn nhãn
    const refs = sc.filter((x) => x.go === c.label || (x.choice || []).some((o) => o.go === c.label)).length;
    body.append(h('div', { class: 'line-top' }, h('b', {}, 'Nhãn'), inp, h('small', { class: 'muted' }, c.label ? `${refs} chỗ nhảy tới đây` : '')));
  }
  if (ty === 'go') body.append(h('div', { class: 'line-top' }, h('b', {}, 'Nhảy tới'), labelSel(ch, c.go, (v) => set(() => { c.go = v; }), '— chọn nhãn —')));
  if (ty === 'if') body.append(condEditor(ch, c, set));
  if (ty === 'ask') body.append(h('div', { class: 'line-top' }, h('b', {}, 'Hỏi'), sel(CAT.asks, c.ask, (v) => set(() => { c.ask = v; })),
    h('small', { class: 'muted' }, c.ask === 'cat' ? 'Mặc định “Mun”. Từ đây {c} là tên bé mèo' : 'Từ đây {p} là tên người chơi')));
  if (ty === 'act') body.append(actEditor(c, set));
  if (ty === 'note') body.append(text(c.note, (v) => set(() => { c.note = v; }, 'nt'), { multi: true, cls: 'note-in', placeholder: 'Ghi chú cho người viết (không hiện trong game)…' }));

  // Dòng thoại / hỏi tên: các thay đổi sân khấu nằm cùng hàng với người nói cho gọn
  if (ty === 'line' || ty === 'ask') body.firstChild.append(stageStrip(c, ty, set));
  if (ty === 'choice' || ty === 'stage' || ty === 'act') body.prepend(stageStrip(c, ty, set));

  const d = CMD_TYPES[ty];
  return h('div', { class: `row t-${ty}`, 'data-i': i },
    h('div', { class: 'gut' }, h('span', { class: 'no' }, i + 1), h('span', { class: 'ic', title: d.name }, d.icon)),
    body,
    h('div', { class: 'tools' },
      btn('▶', () => testRun(i), { title: 'Chạy thử trong game từ dòng này' }),
      btn('⧉', () => change(() => sc.splice(i + 1, 0, clone(c))), { title: 'Nhân bản dòng' }),
      btn('▲', () => i > 0 && change(() => { [sc[i - 1], sc[i]] = [sc[i], sc[i - 1]]; }), { title: 'Đưa lên' }),
      btn('▼', () => i < sc.length - 1 && change(() => { [sc[i + 1], sc[i]] = [sc[i], sc[i + 1]]; }), { title: 'Đưa xuống' }),
      btn('✕', () => change(() => sc.splice(i, 1)), { title: 'Xóa dòng (Ctrl+Z để hoàn tác)', cls: 'danger' })),
    h('div', { class: 'msgs' }));
}

function actEditor(c, set) {
  const objs = [...CAT.chars.map(([k, l]) => [k, '🙋 ' + l]), ...CAT.props];
  const top = h('div', { class: 'line-top' },
    sel(CAT.acts, c.act, (v) => set(() => {
      c.act = v;
      if (v === 'tap') delete c.tool;
      else if (!c.tool) c.tool = v === 'rub' ? 'towel' : 'fish';
    })),
    sel(objs, c.obj, (v) => set(() => { c.obj = v; })));
  if (c.act === 'rub' || c.act === 'drag') top.append(h('b', {}, c.act === 'rub' ? 'bằng' : 'kéo'), sel(CAT.props, c.tool ?? 'towel', (v) => set(() => { c.tool = v; })));
  top.append(h('b', {}, '→ tăng'), sel([['', '— không —'], ...CAT.stats], c.stat ?? '', (v) => set(() => { if (v) { c.stat = v; c.amt = c.amt || 20; } else { delete c.stat; delete c.amt; } })));
  if (c.stat) top.append(num(c.amt, (v) => set(() => { c.amt = v; }, 'amt'), { min: 1 }));
  const hint = text(c.hint, (v) => set(() => { c.hint = v; }, 'hint'), { cls: 'act-hint-in', placeholder: 'Lời hướng dẫn hiện cho người chơi, vd: Chạm vào cánh cửa để mở' });
  return h('div', { class: 'act-ed' }, top, hint,
    h('small', { class: 'muted' }, c.act === 'tap' ? 'Người chơi chạm vào mục tiêu để đi tiếp.' : c.act === 'rub' ? 'Người chơi giữ và vuốt qua lại trên mục tiêu cho tới khi đầy thanh.' : 'Người chơi kéo đồ vật (góc phải) thả vào mục tiêu.'));
}
function bgThumb(key) {
  const src = ASSETS.backgrounds[key];
  return h('span', { class: 'thumb', title: src ? src : 'Ảnh tạm (chưa có ảnh thật)', style: `background:${src ? `url("${src}") center/cover` : PH_BG[key]?.g || '#ccc'}` });
}
function stageStrip(c, ty, set) {
  const strip = h('div', { class: 'stage' });
  const chip = (name, ...inner) => h('span', { class: 'chip' }, h('b', {}, name), ...inner);
  const rm = (...keys) => btn('✕', () => set(() => { keys.forEach((k) => delete c[k]); if (keys.includes('show') && c.e !== undefined && !(ty === 'line' && c.s === 'mimi')) delete c.e; }), { title: 'Bỏ thay đổi này', cls: 'x' });

  if ('bg' in c) strip.append(chip('🖼️ Nền', bgThumb(c.bg), sel(CAT.bg, c.bg, (v) => set(() => { c.bg = v; })), rm('bg')));
  if ('fx' in c) strip.append(chip('✨ Hiệu ứng', sel(CAT.fx, c.fx, (v) => set(() => { c.fx = v; })), rm('fx')));
  if ('hide' in c) strip.append(chip('🙈 Ẩn', sel(CAT.chars, c.hide, (v) => set(() => { c.hide = v; })), rm('hide')));
  if ('show' in c) {
    const ch = chip('🙋 Hiện', sel(CAT.chars, c.show, (v) => set(() => { c.show = v; if (v !== 'mimi' && c.s !== 'mimi') delete c.e; else if (v === 'mimi' && c.e === undefined) c.e = 'normal'; })),
      sel(CAT.pos, c.at ?? 'center', (v) => set(() => { c.at = v; })));
    if (c.show === 'mimi' && !(ty === 'line' && c.s === 'mimi')) ch.append(sel(CAT.expr, c.e ?? 'normal', (v) => set(() => { c.e = v; })));
    ch.append(rm('show', 'at'));
    strip.append(ch);
  }
  if ('cg' in c) strip.append(chip('🎨 CG', sel([[null, '⛔ Tắt CG'], ...CAT.cg], c.cg, (v) => set(() => { c.cg = v; })), rm('cg')));
  if ('outfit' in c) strip.append(chip('👘 Trang phục', sel([[null, '↩️ Đồ thường của người chơi'], ...CAT.outfits], c.outfit, (v) => set(() => { c.outfit = v; })), rm('outfit')));
  if ('sfx' in c) strip.append(chip('🔊 Âm thanh', text(c.sfx, (v) => set(() => { c.sfx = v; }, 'sfx'), { cls: 'sfx-in', placeholder: 'Cạch… cạch…' }), rm('sfx')));
  if ('set' in c) strip.append(chip('🚩 Bật cờ', text(c.set, (v) => set(() => { c.set = v.trim(); }, 'set'), { cls: 'flag', placeholder: 'ten_co', list: 'flagList' }), rm('set')));
  if ('ending' in c) strip.append(chip('🏁 Kết thúc', sel(Object.entries(doc.endings).map(([k, e]) => [k, `${e.icon} ${e.title}`]), c.ending, (v) => set(() => { c.ending = v; })), rm('ending')));

  const missing = STAGE_FIELDS.filter((f) => !(f.key in c));
  if (missing.length) {
    const items = missing.map((f) => ({
      label: f.name,
      run: () => set(() => { f.add(c, doc); if (f.key === 'show' && c.s !== 'mimi') c.e = 'normal'; }),
    }));
    strip.append(btn('＋ Sân khấu', (e) => openMenu(e.currentTarget, items), { cls: 'add-stage', title: 'Đổi nền, hiệu ứng, cho nhân vật ra/vào… cùng lúc với dòng này' }));
  }
  return strip;
}

function condEditor(ch, c, set) {
  const { kind, arg } = parseCond(c.if);
  const kinds = [...Object.entries(STORY_CONDS).map(([k, v]) => [k, '⭐ ' + v.label]), ...Object.entries(COND_KINDS).map(([k, v]) => [k, v.name])];
  const wrap = h('div', { class: 'line-top' }, h('b', {}, 'Nếu'));
  wrap.append(sel(kinds, kind, (v) => set(() => {
    c.if = STORY_CONDS[v] ? v : `${v}:${v === 'ending' ? Object.keys(doc.endings)[0] || '' : v === 'flag' ? '' : '1'}`;
  })));
  const arg$ = COND_KINDS[kind]?.arg;
  if (arg$ === 'flag') wrap.append(text(arg, (v) => set(() => { c.if = 'flag:' + v.trim(); }, 'cf'), { cls: 'flag', placeholder: 'ten_co', list: 'flagList' }));
  if (arg$ === 'num') wrap.append(num(arg, (v) => set(() => { c.if = `${kind}:${v ?? ''}`; }, 'cn'), { min: 0 }));
  if (arg$ === 'ending') wrap.append(sel(Object.entries(doc.endings).map(([k, e]) => [k, `${e.icon} ${e.title}`]), arg, (v) => set(() => { c.if = 'ending:' + v; })));
  wrap.append(h('b', {}, 'thì nhảy tới'), labelSel(ch, c.go, (v) => set(() => { c.go = v; }), '— chọn nhãn —'));
  const desc = STORY_CONDS[kind]?.desc;
  return h('div', {}, wrap, h('small', { class: 'muted' }, desc || 'Nếu không thỏa điều kiện thì đi tiếp dòng bên dưới.'));
}

// ----- Chế độ đọc: xem chương như kịch bản phim -----
function renderRead(ch) {
  const pfmt = (s) => {
    const span = h('span');
    String(s ?? '').split(/(\{[pc]\})/).forEach((part) => span.append(part === '{p}' ? h('span', { class: 'p' }, '{tên bạn}') : part === '{c}' ? h('span', { class: 'p' }, '{tên mèo}') : part));
    return span;
  };
  const stageText = (c) => {
    const p = [];
    if ('bg' in c) p.push('Nền: ' + nameOf(CAT.bg, c.bg));
    if ('fx' in c) p.push('Hiệu ứng: ' + nameOf(CAT.fx, c.fx));
    if ('hide' in c) p.push(nameOf(CAT.chars, c.hide) + ' rời đi');
    if ('show' in c) p.push(`${nameOf(CAT.chars, c.show)} xuất hiện (${nameOf(CAT.pos, c.at ?? 'center').replace(/^\S+ /, '').toLowerCase()})` + (c.show === 'mimi' && c.e && c.s !== 'mimi' ? ', ' + nameOf(CAT.expr, c.e) : ''));
    if ('cg' in c) p.push(c.cg === null ? 'Tắt CG' : 'CG: ' + nameOf(CAT.cg, c.cg));
    if ('outfit' in c) p.push(c.outfit === null ? 'Mimi mặc lại đồ thường' : 'Mimi mặc ' + nameOf(CAT.outfits, c.outfit));
    if ('set' in c) p.push('Bật cờ ' + c.set);
    if ('sfx' in c) p.push('🔊 ' + c.sfx);
    if ('ending' in c) p.push('Ghi nhận kết thúc: ' + (doc.endings[c.ending]?.title || c.ending));
    return p.join(' · ');
  };
  const out = h('div', { class: 'read' }, h('h2', {}, h('small', {}, ch.no), ch.title));
  ch.script.forEach((c, i) => {
    const ty = typeOf(c);
    const go = () => focusRow(i);
    const st = stageText(c);
    if (st) out.append(h('p', { class: 'r-stage', onclick: go }, '[ ', st, ' ]'));
    if (ty === 'label') out.append(h('h4', { class: 'r-label', onclick: go }, '🏷️ ', c.label));
    if (ty === 'note') out.append(h('p', { class: 'r-note', onclick: go }, '📝 ', c.note));
    if (ty === 'go') out.append(h('p', { class: 'r-go', onclick: go }, '↪️ nhảy tới ', h('b', {}, c.go || '?')));
    if (ty === 'if') out.append(h('p', { class: 'r-go', onclick: go }, '❓ Nếu ', condText(c.if, doc), ' → nhảy tới ', h('b', {}, c.go || '?')));
    if (ty === 'ask') out.append(h('p', { class: 'r-go', onclick: go }, c.ask === 'cat' ? '✍️ Người chơi đặt tên cho bé mèo ({c})' : '✍️ Hỏi tên người chơi'));
    if (ty === 'act') out.append(h('p', { class: 'r-act', onclick: go }, `🖐️ [${nameOf(CAT.acts, c.act)} ${nameOf([...CAT.chars, ...CAT.props], c.obj)}${c.tool ? ' bằng ' + nameOf(CAT.props, c.tool) : ''}] `,
      h('i', {}, c.hint || ''), c.stat ? h('small', {}, ` → ${nameOf(CAT.stats, c.stat)} +${c.amt || 20}`) : ''));
    if (ty === 'line') {
      if ('n' in c) out.append(h('p', { class: 'r-n', onclick: go }, pfmt(c.n)));
      else out.append(h('p', { class: 'r-s', onclick: go }, h('b', {}, c.as || (c.s === 'me' ? 'Bạn' : nameOf(CAT.speakers, c.s))),
        c.s === 'mimi' && c.e ? h('i', {}, ` (${nameOf(CAT.expr, c.e).replace(/^\S+ /, '').toLowerCase()})`) : '', ': ', pfmt(c.t)));
    }
    if (ty === 'choice') out.append(h('ul', { class: 'r-choice', onclick: go }, c.choice.map((o) => h('li', {}, pfmt(o.t),
      h('small', {}, [o.bond ? ` 💞+${o.bond}` : '', o.aff ? ` 💗+${o.aff}` : '', o.set ? ` 🚩${o.set}` : '', o.go ? ` → ${o.go}` : ''].join(''))))));
  });
  out.append(h('p', { class: 'muted r-end' }, '— hết chương — (bấm vào một dòng để sửa)'));
  return out;
}

// ----- Trang danh mục & kết thúc -----
function renderSettings() {
  const wrap = h('div', { class: 'settings' }, h('div', { id: 'problems', hidden: true }));

  // Kết thúc
  const ends = h('div', { class: 'ends' });
  Object.entries(doc.endings).forEach(([k, e]) => {
    ends.append(h('div', { class: 'end' },
      field('Mã', text(k, () => {}, {}), 'Đổi mã sẽ tự đổi ở mọi dòng'),
      field('Biểu tượng', text(e.icon, (v) => change(() => { e.icon = v; }, { group: 'e:i:' + k, render: false }), { cls: 'icon-in' })),
      field('Tên kết thúc', text(e.title, (v) => change(() => { e.title = v; }, { group: 'e:t:' + k, render: false }))),
      field('Mô tả', text(e.desc, (v) => change(() => { e.desc = v; }, { group: 'e:d:' + k, render: false }), { multi: true })),
      btn('🗑', () => confirm(`Xóa kết thúc “${e.title}”?`) && change(() => { delete doc.endings[k]; }), { cls: 'danger', title: 'Xóa kết thúc' })));
    // Đổi mã kết thúc: đổi luôn ở mọi chỗ dùng
    const keyIn = ends.lastChild.querySelector('input');
    keyIn.addEventListener('change', () => {
      const nk = keyIn.value.trim();
      if (!nk || nk === k) return (keyIn.value = k);
      if (doc.endings[nk]) { toast(`Đã có kết thúc mã “${nk}”`, true); keyIn.value = k; return; }
      change(() => {
        doc.endings = Object.fromEntries(Object.entries(doc.endings).map(([kk, vv]) => [kk === k ? nk : kk, vv]));
        doc.story.forEach((ch) => ch.script.forEach((c) => { if (c.ending === k) c.ending = nk; if (c.if === 'ending:' + k) c.if = 'ending:' + nk; }));
      });
      toast(`Đã đổi mã “${k}” → “${nk}” ở mọi dòng`);
    });
  });
  ends.append(btn('＋ Thêm kết thúc', () => change(() => { let n = 1; while (doc.endings['end' + n]) n++; doc.endings['end' + n] = { title: '', icon: '🌙', desc: '' }; }), { cls: 'small' }));
  wrap.append(h('section', {}, h('h3', {}, '🏁 Các kết thúc'), ends,
    field('Điểm gắn kết cần cho kết thúc trọn vẹn', num(doc.bondTrue, (v) => change(() => { doc.bondTrue = v; }, { group: 'bt', render: false }), { min: 0 }),
      `Tối đa người chơi đạt được: ${maxBond(doc)} điểm (cộng câu có 💞 cao nhất ở mỗi lựa chọn)`)));

  // Danh mục
  const cat = (title, note, items) => h('section', {}, h('h3', {}, title), note ? h('p', { class: 'muted' }, note) : null, h('div', { class: 'cat' }, items));
  wrap.append(cat('🖼️ Ảnh nền', 'Thêm nền mới: thêm khóa vào ASSETS.backgrounds (assets.js) và nhãn vào PH_BG (story-meta.js).',
    CAT.bg.map(([k, l]) => h('div', { class: 'cat-item' }, bgThumb(k), h('div', {}, h('b', {}, l), h('code', {}, k),
      h('small', {}, ASSETS.backgrounds[k] ? '✅ ' + ASSETS.backgrounds[k] : '⏳ đang dùng ảnh tạm'))))));
  wrap.append(cat('🎨 Tranh CG', 'Thêm CG mới: thêm khóa vào ASSETS.cg (assets.js) và mô tả vào CG_INFO (story-meta.js).',
    CAT.cg.map(([k, l]) => h('div', { class: 'cat-item' }, h('div', {}, h('b', {}, l), h('code', {}, k), h('small', {}, CG_INFO[k]?.desc || ''),
      h('small', {}, ASSETS.cg[k] ? '✅ ' + ASSETS.cg[k] : '⏳ chưa có tranh'))))));
  wrap.append(cat('🙋 Nhân vật', 'Thêm mèo mới: thêm vào NPCS trong data.js.',
    CAT.speakers.map(([k, l]) => h('div', { class: 'cat-item' }, h('div', {}, h('b', {}, l), h('code', {}, k))))));
  wrap.append(cat('😊 Biểu cảm của Mimi', '', CAT.expr.map(([k, l]) => h('div', { class: 'cat-item' }, h('div', {}, h('b', {}, l), h('code', {}, k))))));
  wrap.append(cat('✨ Hiệu ứng', '', CAT.fx.map(([k, l]) => h('div', { class: 'cat-item' }, h('div', {}, h('b', {}, l), h('code', {}, k))))));
  wrap.append(cat('❓ Điều kiện rẽ nhánh có sẵn', 'Điều kiện phức tạp viết bằng code trong STORY_CONDS (story-meta.js). Điều kiện đơn giản (cờ, gắn kết, thân mật, kết thúc) chọn thẳng trong dòng Rẽ nhánh.',
    Object.entries(STORY_CONDS).map(([k, v]) => h('div', { class: 'cat-item' }, h('div', {}, h('b', {}, v.label), h('code', {}, k), h('small', {}, v.desc || ''))))));
  const flags = allFlags(doc);
  wrap.append(cat('🚩 Cờ đang dùng', flags.length ? '' : 'Chưa có cờ nào.', flags.map((f) => h('div', { class: 'cat-item' }, h('div', {}, h('code', {}, f))))));
  return wrap;
}

// ---------------- Khởi động ----------------
function init() {
  $('#saveBtn').onclick = saveFile;
  $('#undoBtn').onclick = undo;
  $('#redoBtn').onclick = redo;
  $('#testBtn').onclick = () => testRun(0);
  $('#modeBtn').onclick = () => { mode = mode === 'edit' ? 'read' : 'edit'; renderAll(); };
  $('#helpBtn').onclick = showHelp;
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    const inField = e.target.closest('input, textarea');
    if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); saveFile(); }
    if ((e.ctrlKey || e.metaKey) && !inField && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.ctrlKey || e.metaKey) && !inField && k === 'y') { e.preventDefault(); redo(); }
    if (k === 'escape') closeMenu();
  });

  // Có bản nháp chưa lưu từ lần trước?
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (d && JSON.stringify(d.doc) !== savedJSON) {
      const when = new Date(d.at).toLocaleString('vi-VN');
      const bar = h('div', { class: 'draft-bar' }, `📝 Có bản nháp chưa lưu vào story.js (lúc ${when}).`,
        btn('Khôi phục nháp', () => { change(() => { doc = d.doc; cur = 0; }); bar.remove(); }, { cls: 'primary' }),
        btn('Bỏ nháp', () => { localStorage.removeItem(DRAFT_KEY); bar.remove(); }));
      $('#app').prepend(bar);
    }
  } catch { /* nháp hỏng thì bỏ qua */ }

  renderAll();
  refreshSaveState();
}
function showHelp() {
  openModal('❓ Cách dùng trình soạn', h('div', { class: 'help' },
    h('ul', {},
      h('li', {}, h('b', {}, 'Mỗi dòng'), ' là một bước trong chương, chạy từ trên xuống. Bấm ', h('b', {}, '＋'), ' giữa hai dòng để chèn.'),
      h('li', {}, h('b', {}, '＋ Sân khấu'), ' trên một dòng: đổi nền, hiệu ứng, cho nhân vật ra/vào, hiện CG… cùng lúc với lời thoại đó.'),
      h('li', {}, h('b', {}, 'Lựa chọn'), ': mỗi câu trả lời có thể cộng 💞 gắn kết (quyết định kết thúc), 💗 thân mật, bật 🚩 cờ, và nhảy tới một 🏷️ nhãn.'),
      h('li', {}, 'Viết ', h('code', {}, '{p}'), ' để chèn tên người chơi, ', h('code', {}, '{c}'), ' để chèn tên người chơi đặt cho bé mèo.'),
      h('li', {}, 'Lỗi hiện ngay trên dòng và ở danh sách chương bên trái. Bấm vào lỗi để nhảy tới dòng đó.'),
      h('li', {}, h('b', {}, '▶'), ' chạy thử trong game (tab mới) với kịch bản đang soạn — không cần lưu, không ảnh hưởng bản lưu của bạn.'),
      h('li', {}, h('b', {}, 'Ctrl+S'), ' lưu vào js/story.js · ', h('b', {}, 'Ctrl+Z / Ctrl+Y'), ' hoàn tác / làm lại (khi không đang gõ chữ).'),
      h('li', {}, 'Mọi thay đổi được giữ nháp trong trình duyệt, đóng nhầm tab cũng không mất.')),
    h('p', {}, '📘 Hướng dẫn đầy đủ (các mẫu rẽ nhánh, bảng lỗi, tra cứu trường): file ', h('b', {}, 'HUONG_DAN_KICH_BAN.md'), ' trong thư mục game.')),
  [['Đã hiểu', () => {}, 'primary']]);
}
init();
