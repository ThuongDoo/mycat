// =====================================================================
//  DANH MỤC DÙNG CHUNG CHO CỐT TRUYỆN
//  Game (vn.js) và trình soạn kịch bản (editor.html) cùng đọc file này,
//  nên mọi lựa chọn hiện trong trình soạn đều lấy từ đây + assets.js + data.js.
//  Muốn thêm ảnh nền / CG mới: thêm khóa vào ASSETS (assets.js) và nhãn ở dưới.
// =====================================================================

// Ảnh nền tạm (khi ASSETS.backgrounds[key] trống). [emoji, x%, y%, cỡ px]
const PH_BG = {
  black: { label: 'Màn đen', g: '#0d0b14', deco: [] },
  home_day: { label: 'Phòng (ban ngày)', g: 'linear-gradient(#f6f0e6, #ebe0cf 62%, #dcb88c 62%)', deco: [['🌤️', 10, 12, 90], ['🧸', 80, 52, 70], ['📚', 74, 22, 44], ['🌱', 86, 22, 40]] },
  home_night: { label: 'Phòng (ban đêm)', g: 'linear-gradient(#2a2755, #3d3570 62%, #4b3a52 62%)', deco: [['🌙', 14, 12, 60], ['🛏️', 6, 52, 110], ['🕯️', 82, 50, 46]] },
  rain_door: { label: 'Cửa nhà trong đêm mưa', g: 'linear-gradient(#1c2233, #2d3550)', deco: [['🚪', 40, 18, 200], ['💡', 46, 6, 40], ['☔', 80, 62, 60]] },
  street: { label: 'Phố Mèo', g: 'linear-gradient(#9ad8ff, #e3f5ff 55%, #dccbbf 55%)', deco: [['🏪', 6, 26, 110], ['🥐', 40, 30, 90], ['🏠', 74, 26, 110], ['🚲', 8, 70, 50]] },
  bakery: { label: 'Trong tiệm bánh', g: 'linear-gradient(#fff2dd, #ffd9a8 65%, #c98a5a 65%)', deco: [['🥐', 12, 22, 64], ['🍞', 32, 18, 58], ['🧁', 70, 22, 56], ['🍰', 84, 30, 56], ['☕', 50, 20, 50]] },
  alley: { label: 'Đầu ngõ', g: 'linear-gradient(#a9d8f2, #e6f3f8 50%, #cfc6b8 50%)', deco: [['🏠', 4, 20, 120], ['🧱', 70, 36, 70], ['🌼', 14, 62, 36], ['🪴', 84, 56, 50], ['🐈', 76, 28, 40]] },
  konbini: { label: 'Cửa hàng tiện lợi', g: 'linear-gradient(#f4f7f8, #e3ecef 64%, #c9d3d8 64%)', deco: [['🍙', 8, 20, 50], ['🥤', 22, 22, 44], ['🍜', 36, 20, 46], ['🧃', 62, 22, 44], ['🍦', 78, 20, 48], ['🧊', 90, 40, 54]] },
  station: { label: 'Ga tàu', g: 'linear-gradient(#9fd0ef, #e3f2f9 52%, #b9b3aa 52%)', deco: [['🚉', 6, 16, 90], ['🚃', 40, 24, 120], ['🕰️', 84, 10, 50], ['🪑', 76, 58, 60]] },
  park: { label: 'Công viên anh đào', g: 'linear-gradient(#bfe8ff, #fff0f6 58%, #9fdc8f 58%)', deco: [['🌳', 0, 12, 170], ['🌳', 74, 8, 180], ['🌸', 16, 16, 50], ['🌸', 82, 18, 54], ['⛲', 44, 34, 100]] },
  night_market: { label: 'Chợ đêm đèn lồng', g: 'linear-gradient(#141640, #3d2f6e 60%, #3f3559 60%)', deco: [['🏮', 8, 10, 54], ['🏮', 30, 6, 54], ['🏮', 56, 10, 54], ['🏮', 82, 6, 54], ['🍢', 10, 52, 60], ['🔮', 78, 50, 60], ['🎐', 44, 30, 44]] },
  festival: { label: 'Lễ hội Sao Băng', g: 'linear-gradient(#0f1238, #3b2a6b 60%, #2e2645 60%)', deco: [['🎆', 10, 6, 90], ['🎇', 72, 4, 90], ['🏮', 30, 24, 50], ['🏮', 62, 24, 50], ['🎋', 86, 40, 80]] },
  sky: { label: 'Bầu trời sao', g: 'radial-gradient(circle at 70% 20%, #3b3a8a, #0b0a24 70%)', deco: [['🌠', 66, 10, 90], ['✨', 20, 20, 40], ['⭐', 40, 8, 30], ['✨', 84, 40, 34]] },
};

// Mô tả CG để họa sĩ biết cần vẽ gì
const CG_INFO = {
  rain_meeting: { title: 'Gặp nhau trong mưa', desc: 'Cửa mở trong đêm mưa: dưới chân là một bé mèo đen nhỏ ướt sũng, run rẩy, đôi mắt vàng óng ngước lên. Ánh đèn hành lang vàng ấm.' },
  morning_reveal: { title: 'Buổi sáng kỳ lạ', desc: 'Nắng sớm qua rèm cửa. Trên ghế sofa, một cô gái tóc đen dài, tai và đuôi mèo đen, cuộn tròn ngủ, quấn tấm khăn tắm tối qua.' },
  sakura_hands: { title: 'Bàn tay dưới hoa', desc: 'Cận cảnh hai bàn tay nắm nhau, cánh hoa anh đào rơi. Mimi quay mặt đi, tai đỏ ửng.' },
  storm_night: { title: 'Đêm giông', desc: 'Mimi ngủ tựa vai nhân vật chính, ngoài cửa sổ mưa đã ngớt, một ngôi sao lóe sáng.' },
  star_return: { title: 'Vì sao trở lại', desc: 'Sao băng khổng lồ trên bầu trời lễ hội, Mimi mặc kimono, người tỏa sáng.' },
  ending_true: { title: 'Ở lại bên nhau', desc: 'Mimi giữa lễ hội, pháo hoa phía sau, cười thật lòng lần đầu tiên (nhưng vẫn quay mặt đi một nửa).' },
  ending_normal: { title: 'Lời hứa dưới sao', desc: 'Buổi sáng sau đêm mưa, Mimi đứng ở cửa nhà, khoanh tay, đuôi vẫy: “Đã bảo là Mimi cơ mà.”' },
};

// Nhân vật chỉ xuất hiện trong truyện (không đi dạo ở Phố Mèo). Tên có thể dùng {c}.
const STORY_EXTRA_CHARS = {
  kitten: { id: 'kitten', name: '{c}', title: 'Mimi khi còn là mèo', look: { fur: '#2e2838', belly: '#463d54', eye: '#ffc247' } },
};

// Đồ vật dùng trong dòng Hành động (hướng dẫn chơi)
const STORY_PROPS = {
  door: { icon: '🚪', name: 'Cánh cửa' },
  switch: { icon: '💡', name: 'Công tắc đèn' },
  towel: { icon: '🧺', name: 'Khăn tắm' },
  fish: { icon: '🐟', name: 'Đĩa cá' },
  milk: { icon: '🥛', name: 'Sữa' },
  brush: { icon: '🪮', name: 'Lược chải lông' },
  gift: { icon: '🎁', name: 'Món quà' },
};
// Kiểu hành động: chạm vào mục tiêu | vuốt qua lại trên mục tiêu | kéo đồ vật thả vào mục tiêu
const STORY_ACTS = { tap: '👆 Chạm vào', rub: '🧽 Vuốt / lau', drag: '✋ Kéo thả' };
const STORY_STATS = { hunger: '🍙 No bụng', fun: '🎈 Vui vẻ', energy: '⚡ Năng lượng', clean: '🧼 Sạch sẽ' };

// Hiệu ứng màn hình (khóa dùng trong { fx: '...' })
const STORY_FX = {
  rain: '🌧️ Mưa',
  sakura: '🌸 Hoa anh đào rơi',
  stars: '🌠 Sao băng',
  thunder: '⚡ Sấm chớp (một lần, giữ hiệu ứng đang có)',
  flash: '✨ Lóe sáng (một lần, giữ hiệu ứng đang có)',
  none: '⛔ Tắt hiệu ứng',
};

// Biểu cảm của Mimi (thứ tự giống ASSETS.mimi.sprites)
const STORY_EXPR = {
  normal: '😐 Bình thường', happy: '😊 Vui', love: '🥰 Thương', sad: '😢 Buồn', angry: '😠 Giận',
  surprised: '😲 Ngạc nhiên', sleepy: '😪 Buồn ngủ', sleep: '😴 Ngủ', eat: '😋 Đang ăn', sing: '🎵 Hát',
};

// Vị trí đứng trên sân khấu
const STORY_POS = { left: '⬅️ Trái', center: '⏺️ Giữa', right: '➡️ Phải' };

// Điều kiện rẽ nhánh có tên — dùng trong { if: 'tên', go: 'nhãn' }.
// Ngoài các điều kiện ở đây, còn dùng được dạng ngắn:
//   'flag:ten_co'   cờ đã được bật (bằng set)
//   'bond:6'        điểm gắn kết ≥ 6
//   'lvl:5'         thân mật ≥ Lv 5
//   'ending:normal' đã từng nhận kết thúc đó
const STORY_CONDS = {
  true_ending: {
    label: 'Đủ điều kiện kết thúc trọn vẹn',
    desc: 'Gắn kết ≥ mức cần cho kết thúc trọn vẹn, HOẶC đã từng nhận kết thúc thường và thân mật đạt Lv 10',
    test: (st) => st.story.bond >= storyBondTrue() || (st.story.endings.normal && st.aff >= AFF_LEVELS[9]),
  },
};

function storyCondTest(key, st) {
  if (typeof key === 'function') return !!key(st);
  const [k, v] = String(key).split(':');
  if (v !== undefined) {
    if (k === 'flag') return !!st.story.flags[v];
    if (k === 'bond') return st.story.bond >= +v;
    if (k === 'lvl') return affLevel(st.aff) >= +v;
    if (k === 'ending') return !!st.story.endings[v];
  }
  const c = STORY_CONDS[key];
  if (!c) { console.error('[Truyện] Không có điều kiện:', key); return false; }
  return !!c.test(st);
}

// ---------------- Chế độ chạy thử từ trình soạn (index.html?test=1) ----------------
// Dùng kịch bản đang soạn (chưa cần lưu file) và KHÔNG ghi vào bản lưu của người chơi.
const STORY_TEST = (() => {
  if (typeof location === 'undefined' || !/[?&]test=1\b/.test(location.search)) return null;
  try {
    const t = JSON.parse(localStorage.getItem('mycat_story_test'));
    STORY.splice(0, STORY.length, ...t.data.story);
    Object.keys(ENDINGS).forEach((k) => delete ENDINGS[k]);
    Object.assign(ENDINGS, t.data.endings);
    return t;
  } catch (e) { console.error('[Chạy thử] Không đọc được kịch bản thử', e); return null; }
})();
function storyBondTrue() { return STORY_TEST ? STORY_TEST.data.bondTrue : BOND_TRUE; }
