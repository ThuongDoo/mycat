// =====================================================================
//  TRÌNH SOẠN KỊCH BẢN — phần xử lý dữ liệu (không đụng tới giao diện)
//   - typeOf / newCmd : nhận biết & tạo dòng lệnh
//   - validate(doc)   : tìm lỗi / cảnh báo
//   - generate(doc)   : xuất nội dung file story.js
//  doc = { endings: {...}, bondTrue: 6, story: [...] }
// =====================================================================

// ---------------- Danh mục (lấy từ assets.js, data.js, story-meta.js) ----------------
const CAT = {
  bg: Object.keys(ASSETS.backgrounds).map((k) => [k, PH_BG[k]?.label || k]),
  cg: Object.keys(ASSETS.cg).map((k) => [k, CG_INFO[k]?.title || k]),
  chars: [['mimi', 'Mimi'], ...NPCS.map((n) => [n.id, n.name]), ...Object.values(STORY_EXTRA_CHARS).map((n) => [n.id, `${n.title} (${n.name})`])],
  speakers: [['mimi', 'Mimi'], ['me', 'Bạn (người chơi)'], ...NPCS.map((n) => [n.id, n.name]), ...Object.values(STORY_EXTRA_CHARS).map((n) => [n.id, `${n.title} (${n.name})`])],
  props: Object.entries(STORY_PROPS).map(([k, p]) => [k, `${p.icon} ${p.name}`]),
  acts: Object.entries(STORY_ACTS),
  stats: Object.entries(STORY_STATS),
  asks: [['player', '✍️ Tên người chơi — {p}'], ['cat', '🐈‍⬛ Tên đặt cho bé mèo — {c}']],
  outfits: OUTFITS.map((o) => [o.id, `${o.icon} ${o.name}`]),
  expr: Object.entries(STORY_EXPR),
  fx: Object.entries(STORY_FX),
  pos: Object.entries(STORY_POS),
};
const has = (list, v) => list.some(([k]) => k === v);
const nameOf = (list, v) => (list.find(([k]) => k === v) || [, v])[1];

const CMD_TYPES = {
  line: { icon: '💬', name: 'Lời thoại / dẫn', hint: 'Nhân vật nói, hoặc lời kể của người dẫn truyện' },
  choice: { icon: '🔀', name: 'Lựa chọn', hint: 'Người chơi chọn một trong các câu trả lời' },
  stage: { icon: '🎬', name: 'Sân khấu', hint: 'Đổi nền, hiệu ứng, cho nhân vật ra/vào… mà không có lời' },
  label: { icon: '🏷️', name: 'Nhãn', hint: 'Đánh dấu một chỗ để các lệnh khác nhảy tới' },
  go: { icon: '↪️', name: 'Nhảy', hint: 'Nhảy ngay tới một nhãn' },
  if: { icon: '❓', name: 'Rẽ nhánh', hint: 'Nếu thỏa điều kiện thì nhảy tới nhãn, không thì đi tiếp' },
  act: { icon: '🖐️', name: 'Hành động', hint: 'Người chơi phải chạm / vuốt / kéo đúng chỗ mới đi tiếp (hướng dẫn chơi)' },
  ask: { icon: '✍️', name: 'Hỏi tên', hint: 'Hỏi tên người chơi ({p}) hoặc tên đặt cho bé mèo ({c})' },
  note: { icon: '📝', name: 'Ghi chú', hint: 'Ghi chú cho người viết, không hiện trong game' },
};

// Các thay đổi sân khấu có thể gắn vào một dòng
const STAGE_FIELDS = [
  { key: 'bg', name: '🖼️ Nền', add: (c) => { c.bg = 'black'; } },
  { key: 'fx', name: '✨ Hiệu ứng', add: (c) => { c.fx = 'none'; } },
  { key: 'show', name: '🙋 Hiện nhân vật', add: (c) => { c.show = 'mimi'; c.at = 'center'; } },
  { key: 'hide', name: '🙈 Ẩn nhân vật', add: (c) => { c.hide = 'mimi'; } },
  { key: 'cg', name: '🎨 Tranh CG', add: (c) => { c.cg = CAT.cg[0]?.[0] ?? null; } },
  { key: 'outfit', name: '👘 Trang phục Mimi', add: (c) => { c.outfit = null; } },
  { key: 'sfx', name: '🔊 Chữ âm thanh', add: (c) => { c.sfx = ''; } },
  { key: 'set', name: '🚩 Bật cờ', add: (c) => { c.set = ''; } },
  { key: 'ending', name: '🏁 Ghi nhận kết thúc', add: (c, doc) => { c.ending = Object.keys(doc.endings)[0] || ''; } },
];

function typeOf(c) {
  if ('label' in c) return 'label';
  if ('note' in c) return 'note';
  if ('if' in c) return 'if';
  if ('go' in c && !c.choice) return 'go';
  if (c.choice) return 'choice';
  if (c.act) return 'act';
  if (c.ask) return 'ask';
  if ('n' in c || 't' in c) return 'line';
  return 'stage';
}
function newCmd(type) {
  return {
    line: { s: 'mimi', e: 'normal', t: '' },
    choice: { choice: [{ t: '' }, { t: '' }] },
    stage: {},
    label: { label: '' },
    go: { go: '' },
    if: { if: 'true_ending', go: '' },
    act: { act: 'tap', obj: 'mimi', hint: '' },
    ask: { ask: 'player' },
    note: { note: '' },
  }[type];
}

// Điều kiện rẽ nhánh: 'true_ending' | 'flag:x' | 'bond:6' | 'lvl:5' | 'ending:normal'
const COND_KINDS = {
  flag: { name: '🚩 Cờ đã bật', arg: 'flag' },
  bond: { name: '💞 Gắn kết ít nhất', arg: 'num' },
  lvl: { name: '💗 Thân mật ít nhất Lv', arg: 'num' },
  ending: { name: '🏁 Đã từng có kết thúc', arg: 'ending' },
};
function parseCond(s) {
  s = String(s ?? '');
  if (STORY_CONDS[s]) return { kind: s, arg: '' };
  const i = s.indexOf(':');
  return i < 0 ? { kind: s, arg: '' } : { kind: s.slice(0, i), arg: s.slice(i + 1) };
}
function condText(s, doc) {
  const { kind, arg } = parseCond(s);
  if (STORY_CONDS[kind]) return STORY_CONDS[kind].label;
  if (kind === 'flag') return `cờ “${arg}” đã bật`;
  if (kind === 'bond') return `gắn kết ≥ ${arg}`;
  if (kind === 'lvl') return `thân mật ≥ Lv ${arg}`;
  if (kind === 'ending') return `đã có kết thúc “${doc.endings[arg]?.title || arg}”`;
  return s;
}

const isId = (s) => /^[A-Za-z0-9_]+$/.test(s || '');
const filled = (s) => typeof s === 'string' && s.trim() !== '';

// Điểm gắn kết tối đa người chơi có thể đạt (mỗi lần chọn lấy câu có gắn kết cao nhất)
function maxBond(doc) {
  let sum = 0;
  doc.story.forEach((ch) => ch.script.forEach((c) => { if (c.choice) sum += Math.max(0, ...c.choice.map((o) => o.bond || 0)); }));
  return sum;
}
function allFlags(doc) {
  const s = new Set();
  doc.story.forEach((ch) => ch.script.forEach((c) => {
    if (filled(c.set)) s.add(c.set);
    (c.choice || []).forEach((o) => filled(o.set) && s.add(o.set));
    if (c.if && parseCond(c.if).kind === 'flag' && parseCond(c.if).arg) s.add(parseCond(c.if).arg);
  }));
  return [...s].sort();
}

// ---------------- Kiểm tra lỗi ----------------
// Trả về [{ ch: chỉ số chương | 'settings', i: chỉ số dòng | null, lv: 'err' | 'warn', msg }]
function validate(doc) {
  const out = [];
  const E = (ch, i, msg) => out.push({ ch, i, lv: 'err', msg });
  const W = (ch, i, msg) => out.push({ ch, i, lv: 'warn', msg });
  const maxLv = AFF_LEVELS.length;
  const ids = {};
  const endingsUsed = new Set();

  doc.story.forEach((ch, ci) => {
    if (!filled(ch.id)) E(ci, null, 'Thiếu mã chương');
    else if (!isId(ch.id)) E(ci, null, 'Mã chương chỉ được dùng chữ không dấu, số và dấu _');
    else if (ids[ch.id] !== undefined) E(ci, null, `Mã chương “${ch.id}” trùng với chương ${ids[ch.id] + 1}`);
    else ids[ch.id] = ci;
    if (!filled(ch.no)) E(ci, null, 'Thiếu tên hiển thị (vd “Chương 1”)');
    if (!filled(ch.title)) E(ci, null, 'Thiếu tiêu đề chương');
    if (!Number.isInteger(ch.lvl) || ch.lvl < 1 || ch.lvl > maxLv) E(ci, null, `Cấp thân mật cần có phải từ 1 đến ${maxLv}`);
    else if (ci > 0 && ch.lvl < doc.story[ci - 1].lvl) W(ci, null, 'Cấp thân mật thấp hơn chương trước');
    if (!Number.isInteger(ch.reward) || ch.reward < 0) E(ci, null, 'Thưởng thân mật phải là số nguyên ≥ 0');

    const sc = ch.script;
    if (!sc.length) E(ci, null, 'Chương chưa có dòng nào');

    const labels = {};
    sc.forEach((c, i) => {
      if (!('label' in c)) return;
      if (!filled(c.label)) E(ci, i, 'Nhãn chưa có tên');
      else if (!isId(c.label)) E(ci, i, 'Tên nhãn chỉ được dùng chữ không dấu, số và dấu _');
      else if (labels[c.label] !== undefined) E(ci, i, `Nhãn “${c.label}” trùng với dòng ${labels[c.label] + 1}`);
      else labels[c.label] = i;
    });
    const used = new Set();
    const target = (i, g, where) => {
      if (!filled(g)) E(ci, i, `${where}: chưa chọn nhãn để nhảy tới`);
      else if (labels[g] === undefined) E(ci, i, `${where}: không có nhãn “${g}” trong chương này`);
      else used.add(g);
    };
    const text = (i, v, what) => {
      if (!filled(v)) return E(ci, i, `${what} đang trống`);
      const bad = String(v).match(/\{(?![pc]\})[^}]*\}/g);
      if (bad) W(ci, i, `Có ${bad.join(', ')} — chỉ {p} (tên người chơi) và {c} (tên bé mèo) được thay tự động`);
    };

    sc.forEach((c, i) => {
      const ty = typeOf(c);
      if (ty === 'line') {
        if ('n' in c) text(i, c.n, 'Lời dẫn');
        else {
          text(i, c.t, 'Lời thoại');
          if (!has(CAT.speakers, c.s)) E(ci, i, `Người nói “${c.s}” không tồn tại`);
        }
      }
      if (c.e !== undefined) {
        if (!STORY_EXPR[c.e]) E(ci, i, `Biểu cảm “${c.e}” không tồn tại`);
        else if (c.s !== 'mimi' && c.show !== 'mimi') W(ci, i, 'Biểu cảm chỉ dùng cho Mimi — dòng này sẽ bỏ qua nó');
      }
      if (ty === 'choice') {
        if (!c.choice.length) E(ci, i, 'Lựa chọn chưa có câu trả lời nào');
        else if (c.choice.length === 1) W(ci, i, 'Chỉ có 1 câu trả lời để chọn');
        c.choice.forEach((o, k) => {
          const w = `Câu trả lời ${k + 1}`;
          text(i, o.t, w);
          if (o.go !== undefined) target(i, o.go, w);
          if (o.bond !== undefined && !Number.isInteger(o.bond)) E(ci, i, `${w}: điểm gắn kết phải là số nguyên`);
          if (o.aff !== undefined && !Number.isInteger(o.aff)) E(ci, i, `${w}: điểm thân mật phải là số nguyên`);
          if (o.set !== undefined && !isId(o.set)) E(ci, i, `${w}: tên cờ chỉ được dùng chữ không dấu, số và dấu _`);
        });
      }
      if (ty === 'go') target(i, c.go, 'Nhảy');
      if (ty === 'if') {
        const { kind, arg } = parseCond(c.if);
        if (STORY_CONDS[kind]) { /* hợp lệ */ }
        else if (kind === 'flag') { if (!isId(arg)) E(ci, i, 'Rẽ nhánh: tên cờ chưa đúng'); }
        else if (kind === 'bond' || kind === 'lvl') { if (!/^\d+$/.test(arg)) E(ci, i, 'Rẽ nhánh: cần một con số'); }
        else if (kind === 'ending') { if (!doc.endings[arg]) E(ci, i, `Rẽ nhánh: không có kết thúc “${arg}”`); }
        else E(ci, i, `Rẽ nhánh: điều kiện “${c.if}” không tồn tại`);
        target(i, c.go, 'Rẽ nhánh');
      }
      if (ty === 'act') {
        if (!STORY_ACTS[c.act]) E(ci, i, `Kiểu hành động “${c.act}” không tồn tại`);
        if (!has(CAT.chars, c.obj) && !STORY_PROPS[c.obj]) E(ci, i, `Mục tiêu “${c.obj}” không phải nhân vật hay đồ vật nào`);
        else if (has(CAT.chars, c.obj) && !sc.slice(0, i + 1).some((x) => x.show === c.obj)) W(ci, i, `Phía trên chưa có dòng 🙋 Hiện “${nameOf(CAT.chars, c.obj)}” — mục tiêu sẽ thành dấu ❓`);
        if ((c.act === 'rub' || c.act === 'drag') && c.tool !== undefined && !STORY_PROPS[c.tool]) E(ci, i, `Đồ vật “${c.tool}” không tồn tại`);
        text(i, c.hint, 'Lời hướng dẫn');
        if (c.stat !== undefined && !STORY_STATS[c.stat]) E(ci, i, `Chỉ số “${c.stat}” không tồn tại`);
        if (c.amt !== undefined && !Number.isInteger(c.amt)) E(ci, i, 'Mức tăng chỉ số phải là số nguyên');
      }
      if (ty === 'ask' && !has(CAT.asks, c.ask)) E(ci, i, `Kiểu hỏi tên “${c.ask}” không tồn tại`);
      if (c.as !== undefined && !filled(c.as)) W(ci, i, 'Tên hiển thị tạm đang trống — xóa đi để dùng tên thật');
      if ('sfx' in c && !filled(c.sfx)) W(ci, i, 'Chữ âm thanh đang trống');
      if (ty === 'note' && !filled(c.note)) W(ci, i, 'Ghi chú đang trống');
      if (ty === 'stage' && !STAGE_FIELDS.some((f) => f.key in c) && c.e === undefined) W(ci, i, 'Dòng sân khấu chưa có thay đổi nào — bấm “+ Sân khấu” để thêm');

      if ('bg' in c && !has(CAT.bg, c.bg)) E(ci, i, `Ảnh nền “${c.bg}” không có trong assets.js`);
      if ('fx' in c && !STORY_FX[c.fx]) E(ci, i, `Hiệu ứng “${c.fx}” không tồn tại`);
      if ('show' in c) {
        if (!has(CAT.chars, c.show)) E(ci, i, `Nhân vật “${c.show}” không tồn tại`);
        if (c.at !== undefined && !STORY_POS[c.at]) E(ci, i, `Vị trí “${c.at}” không tồn tại`);
      }
      if ('hide' in c && !has(CAT.chars, c.hide)) E(ci, i, `Nhân vật “${c.hide}” không tồn tại`);
      if ('show' in c && c.show === c.hide) W(ci, i, 'Vừa ẩn vừa hiện cùng một nhân vật');
      if ('cg' in c && c.cg !== null && !has(CAT.cg, c.cg)) E(ci, i, `Tranh CG “${c.cg}” không có trong assets.js`);
      if ('outfit' in c && c.outfit !== null && !has(CAT.outfits, c.outfit)) E(ci, i, `Trang phục “${c.outfit}” không tồn tại`);
      if ('set' in c && !isId(c.set)) E(ci, i, 'Tên cờ chỉ được dùng chữ không dấu, số và dấu _');
      if ('ending' in c) { if (!doc.endings[c.ending]) E(ci, i, `Không có kết thúc “${c.ending}”`); else endingsUsed.add(c.ending); }
    });
    Object.entries(labels).forEach(([l, i]) => { if (!used.has(l)) W(ci, i, `Không có chỗ nào nhảy tới nhãn “${l}”`); });
  });

  // Cài đặt chung
  const ek = Object.keys(doc.endings);
  if (!ek.length) E('settings', null, 'Cần ít nhất một kết thúc');
  ek.forEach((k) => {
    const e = doc.endings[k];
    if (!isId(k)) E('settings', null, `Mã kết thúc “${k}” chỉ được dùng chữ không dấu, số và dấu _`);
    if (!filled(e.title)) E('settings', null, `Kết thúc “${k}” chưa có tên`);
    if (!filled(e.icon)) E('settings', null, `Kết thúc “${k}” chưa có biểu tượng`);
    if (!endingsUsed.has(k)) W('settings', null, `Kết thúc “${k}” chưa được dùng ở chương nào`);
  });
  if (!Number.isInteger(doc.bondTrue) || doc.bondTrue < 0) E('settings', null, 'Điểm gắn kết cần cho kết thúc trọn vẹn phải là số nguyên ≥ 0');
  else if (doc.bondTrue > maxBond(doc)) W('settings', null, `Cần ${doc.bondTrue} điểm gắn kết nhưng tối đa chỉ đạt được ${maxBond(doc)}`);
  return out;
}

// ---------------- Xuất file story.js ----------------
const CMD_ORDER = ['label', 'note', 'if', 'go', 'outfit', 'bg', 'fx', 'hide', 'show', 'at', 'cg', 'sfx', 's', 'as', 'e', 'set', 'ending', 'ask', 'act', 'obj', 'tool', 'hint', 'stat', 'amt', 'choice', 'n', 't'];
const OPT_ORDER = ['t', 'bond', 'aff', 'set', 'go'];
const quote = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n') + "'";
const keyName = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k));
function lit(v) {
  if (v === null) return 'null';
  if (typeof v === 'string') return quote(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return '[' + v.map(lit).join(', ') + ']';
  return objLit(v);
}
function orderedKeys(o, order) {
  return [...order.filter((k) => k in o), ...Object.keys(o).filter((k) => !order.includes(k))].filter((k) => o[k] !== undefined);
}
function objLit(o, order = []) {
  const ks = orderedKeys(o, order);
  return ks.length ? '{ ' + ks.map((k) => `${keyName(k)}: ${lit(o[k])}`).join(', ') + ' }' : '{}';
}
function cmdLit(c, ind) {
  if (!c.choice) return ind + objLit(c, CMD_ORDER) + ',';
  const parts = orderedKeys(c, CMD_ORDER).filter((k) => k !== 'choice').map((k) => `${keyName(k)}: ${lit(c[k])}`);
  const opts = c.choice.map((o) => objLit(o, OPT_ORDER));
  const inline = ind + '{ ' + [...parts, 'choice: [' + opts.join(', ') + ']'].join(', ') + ' },';
  if (inline.length <= 120) return inline;
  return ind + '{ ' + [...parts, 'choice: ['].join(', ') + '\n' + opts.map((o) => `${ind}  ${o},`).join('\n') + `\n${ind}] },`;
}

const STORY_HEADER = `// =====================================================================
//  CỐT TRUYỆN — "Mimi và vì sao lạc"
//
//  ✏️ Nên chỉnh file này bằng TRÌNH SOẠN KỊCH BẢN: mở editor.html
//     (có ô chọn sẵn, tự kiểm tra lỗi, chạy thử ngay trong game).
//     Hướng dẫn đầy đủ: HUONG_DAN_KICH_BAN.md
//     File được trình soạn ghi lại toàn bộ, nên chú thích // viết tay sẽ mất —
//     hãy dùng dòng { note: '...' } nếu muốn để lại ghi chú.
//
//  Mỗi chương là một danh sách lệnh, chạy từ trên xuống:
//   { n: '...' }                         lời dẫn truyện
//   { s: 'mimi', e: 'happy', t: '...' }  nhân vật nói (s: mimi | me | id mèo trong NPCS)
//                                        e: biểu cảm của Mimi (xem STORY_EXPR trong story-meta.js)
//   { bg: 'street' }                     đổi ảnh nền (khóa trong ASSETS.backgrounds)
//   { fx: 'rain' }                       hiệu ứng (xem STORY_FX trong story-meta.js)
//   { show: 'kuro', at: 'right' }        hiện nhân vật (left | center | right)
//   { hide: 'kuro' }                     ẩn nhân vật
//   { cg: 'rain_meeting' } / { cg: null } hiện / tắt tranh CG
//   { outfit: 'kimono' }                 cho Mimi mặc đồ riêng trong chương này (null = đồ thường)
//   { choice: [{ t, go, bond, aff, set }] } lựa chọn (bond = điểm gắn kết quyết định kết thúc)
//   { label: 'x' } / { go: 'x' }         nhãn / nhảy tới nhãn
//   { if: 'true_ending', go: 'x' }       nhảy có điều kiện (xem STORY_CONDS trong story-meta.js,
//                                        hoặc 'flag:ten_co' | 'bond:6' | 'lvl:5' | 'ending:normal')
//   { set: 'ten_co' }                    bật cờ
//   { s: 'mimi', as: '???', t: '...' }   as: tên hiển thị tạm (khi chưa lộ danh tính)
//   { sfx: 'Cạch… cạch…' }               chữ âm thanh bay trên màn hình
//   { ask: 'player' } / { ask: 'cat' }   hỏi tên người chơi ({p}) / tên đặt cho bé mèo ({c}, mặc định Mun)
//   { act: 'tap'|'rub'|'drag', obj, tool, hint, stat, amt }  hành động hướng dẫn chơi: chạm / vuốt / kéo
//                                        obj: nhân vật trên sân khấu hoặc đồ vật (STORY_PROPS); stat: chỉ số tăng
//   { ending: 'true' }                   ghi nhận kết thúc
//   { note: '...' }                      ghi chú cho người viết, không hiện trong game
//  {p} sẽ được thay bằng tên người chơi, {c} bằng tên người chơi đặt cho bé mèo.
// =====================================================================
`;

function generate(doc) {
  const L = [STORY_HEADER, 'const ENDINGS = {'];
  Object.entries(doc.endings).forEach(([k, e]) => L.push(`  ${keyName(k)}: ${objLit(e, ['title', 'icon', 'desc'])},`));
  L.push('};');
  L.push(`const BOND_TRUE = ${doc.bondTrue}; // số điểm gắn kết cần cho kết thúc trọn vẹn (tối đa đạt được: ${maxBond(doc)})`);
  L.push('', 'const STORY = [');
  doc.story.forEach((ch, ci) => {
    if (ci) L.push('');
    L.push('  // ------------------------------------------------------------------');
    const head = objLit({ id: ch.id, no: ch.no, title: ch.title, lvl: ch.lvl, reward: ch.reward, unlock: ch.unlock ?? '' });
    L.push(`  ${head.slice(0, -2)}, script: [`);
    ch.script.forEach((c) => L.push(cmdLit(c, '    ')));
    L.push('  ] },');
  });
  L.push('];', '');
  return L.join('\n');
}
