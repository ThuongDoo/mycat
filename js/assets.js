// =====================================================================
//  DANH SÁCH HÌNH ẢNH CỦA GAME
//  - Để null  => game dùng đồ họa tạm (vẽ bằng SVG/CSS).
//  - Điền đường dẫn (vd 'assets/backgrounds/street.webp') => game dùng ảnh của bạn.
//  - Ảnh nào lỗi / không tìm thấy sẽ tự quay về đồ họa tạm (xem Console để biết ảnh nào lỗi).
//  Xem hướng dẫn kích thước & cách đặt tên trong assets/README.md
// =====================================================================
const ASSETS = {
  // ---------- MIMI ----------
  mimi: {
    // Ảnh toàn thân theo biểu cảm (PNG/WebP nền trong suốt, tỉ lệ khoảng 2:3).
    // Biểu cảm: normal, happy, love, sad, angry, surprised, sleepy, sleep, eat, sing
    // Thiếu biểu cảm nào sẽ tự dùng biểu cảm gần giống (vd love -> happy -> normal).
    sprites: {
      normal: "assets/characters/mimi/normal.png", // 'assets/characters/mimi/normal.png'
      happy: null,
      love: null,
      sad: null,
      angry: null,
      surprised: null,
      sleepy: null,
      sleep: null,
      eat: null,
      sing: null,
    },
    // (Tùy chọn) Ảnh riêng cho từng trang phục — ưu tiên hơn "sprites".
    // vd: kimono: { normal: 'assets/characters/mimi/kimono_normal.png', happy: '...' }
    byOutfit: {
      sailor: {},
      hoodie: {},
      summer: {},
      maid: {},
      kimono: {},
      princess: {},
    },
    // Vùng chạm khi dùng ảnh (đơn vị % của khung ảnh: [x, y, rộng, cao]).
    // Chỉnh lại cho khớp với tranh của bạn.
    zones: {
      ear: [
        [24, 4, 20, 14],
        [56, 4, 20, 14],
      ],
      face: [[28, 27, 44, 24]],
      head: [[22, 10, 56, 20]],
      tail: [[78, 38, 16, 36]],
      body: [[20, 50, 60, 48]],
    },
  },

  // ---------- HOẠT ẢNH TƯƠNG TÁC ----------
  // Khi có hoạt ảnh, nó phát đè lên nhân vật rồi tự biến mất.
  // Ba kiểu khai báo:
  //   { frames: ['.../poke_1.png', '.../poke_2.png', ...], fps: 12 }  // chuỗi ảnh
  //   { src: 'assets/anims/poke.gif', duration: 1200 }               // ảnh GIF / WebP động
  //   { src: 'assets/anims/poke.webm', duration: 1200 }              // video nền trong suốt
  anims: {
    poke: null, // Nhéo má
    pat: null, // Xoa đầu
    wave: null,
    tickle: null,
    highfive: null,
    compliment: null,
    hug: null,
    sing: null,
    dance: null,
    photo: null,
    story: null,
    hold: null,
    stargaze: null,
    ear: null, // Chạm tai
    tail: null, // Chạm đuôi
    angry: null, // Bị chọc giận
    eat: null, // Đang ăn
  },

  // ---------- MÈO HÀNG XÓM (ảnh toàn thân, nền trong suốt) ----------
  npcs: {
    muop: null,
    kuro: null,
    mochi: null,
    sora: null,
    luna: null,
    kitten: null, // Mimi khi còn là mèo đen (chỉ xuất hiện trong truyện)
  },

  // ---------- ẢNH NỀN (16:9, khuyên dùng 1920x1080 WebP) ----------
  backgrounds: {
    // dùng trong cốt truyện
    black: null,
    home_day: null,
    home_night: null,
    rain_door: null,
    bakery: null,
    festival: null,
    sky: null,
    // dùng cho Phố Mèo (cả khi đi dạo lẫn trong truyện)
    alley: null,         // đầu ngõ trước nhà
    konbini: null,       // cửa hàng tiện lợi
    station: null,       // ga tàu
    street: null,
    park: null,
    night_market: null,
  },

  // ---------- CG (tranh minh họa sự kiện, 16:9) ----------
  cg: {
    rain_meeting: null, // Bé mèo đen ướt sũng dưới chân cửa trong đêm mưa
    morning_reveal: null, // Sáng hôm sau: cô gái tai mèo ngủ cuộn tròn trên sofa
    sakura_hands: null, // Nắm tay dưới hoa anh đào
    storm_night: null, // Mimi ngủ tựa vai trong đêm giông
    star_return: null, // Ngôi sao băng trở lại, Mimi phát sáng
    ending_true: null, // Kết thúc "Ở lại bên nhau"
    ending_normal: null, // Kết thúc "Lời hứa dưới sao"
  },

  // ---------- CĂN PHÒNG NHÌN TỪ TRÊN XUỐNG (màn hình chính) ----------
  home: {
    // Ảnh cả căn phòng (khuyên dùng 1600x1200 WebP). Khi có ảnh, đồ vật vẽ tạm sẽ ẩn đi
    // nhưng vùng bấm (bát ăn, bồn tắm, ổ nệm, tủ đồ, cửa) vẫn ở chỗ cũ — vẽ đồ vật khớp vị trí đó.
    room: null, // 'assets/home/room.webp'
    // Mimi thu nhỏ theo tư thế (PNG nền trong suốt, khung vuông, chân chạm đáy ảnh)
    mimi: { sit: null, lie: null, back: null, sleep: null },
  },

  // ---------- NỘI THẤT (thay cho biểu tượng emoji) ----------
  // Tường/sàn: ảnh lặp hoặc phủ kín. Đồ vật: PNG nền trong suốt.
  // vd: wall_sakura: 'assets/decor/wall_sakura.webp', left_sofa: 'assets/decor/sofa.png'
  decor: {},
};
