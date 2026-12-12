// ================== CĂN PHÒNG (màn hình chính) ==================
// Màn hình chính. Căn phòng nhìn chếch từ trên xuống, rộng hơn màn hình — kéo sang hai bên để xem.
// Mimi ngồi / nằm ở một chỗ trong phòng (HOME_SPOTS trong data.js), tùy giờ trong ngày, chỉ số và lúc ngủ.
// Bấm vào Mimi → vào cảnh cận (nói chuyện kiểu visual novel).
// Hai chế độ (biến `view` trong game.js):  'home' = căn phòng  ·  'close' = cận cảnh.
//
// Căn phòng là một hình SVG 1600 x 1000 (vẽ tạm). Có tranh thật thì khai báo ASSETS.home.room
// (cùng tỉ lệ 16:10): đồ vẽ tạm ẩn đi, vùng bấm giữ nguyên vị trí bên dưới.

const O = 'class="o"';   // nét viền
function roomSVG() {
  const bulbs = [];
  for (let i = 0; i < 16; i++) { const t = ((i % 4) + 0.5) / 4, x = i * 100 + 50, y = 26 + 2 * t * (1 - t) * 44 * 2; bulbs.push(`<circle cx="${x}" cy="${y}" r="9" class="bulb b${i % 4}"/>`); }
  return `<svg class="h-svg" viewBox="0 0 1600 1000" preserveAspectRatio="none">
<defs>
  <pattern id="wpDots" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#f4eee3"/><circle cx="11" cy="11" r="3" fill="#e4d8c4"/><circle cx="33" cy="33" r="3" fill="#e4d8c4"/></pattern>
  <pattern id="wpCream" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#f6efe1"/><path d="M0 30L30 0L60 30L30 60Z" fill="none" stroke="#e9ddc7" stroke-width="2"/></pattern>
  <pattern id="wpMint" width="56" height="10" patternUnits="userSpaceOnUse"><rect width="56" height="10" fill="#eef6f0"/><rect width="28" height="10" fill="#dfede3"/></pattern>
  <pattern id="wpSakura" width="120" height="110" patternUnits="userSpaceOnUse"><rect width="120" height="110" fill="#fbf4f0"/><text x="14" y="40" font-size="26" opacity=".45">🌸</text><text x="70" y="96" font-size="20" opacity=".35">🌸</text></pattern>
  <pattern id="wpNight" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#2c2f5e"/><circle cx="12" cy="20" r="2" fill="#fff"/><circle cx="60" cy="54" r="1.6" fill="#ffe9a8"/><circle cx="40" cy="80" r="1.2" fill="#fff"/></pattern>
  <pattern id="flWood" width="360" height="104" patternUnits="userSpaceOnUse"><rect width="360" height="104" fill="#dcb88c"/><rect y="52" width="360" height="52" fill="#d5b083"/><path d="M0 52H360M0 104H360M230 0V52M90 52V104" stroke="#b98f65" stroke-width="2.5"/></pattern>
  <pattern id="flCheck" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#efe7d8"/><rect width="45" height="45" fill="#d7c7ac"/><rect x="45" y="45" width="45" height="45" fill="#d7c7ac"/></pattern>
  <pattern id="flTatami" width="260" height="130" patternUnits="userSpaceOnUse"><rect width="260" height="130" fill="#d9d59f"/><path d="M0 0H260V130H0ZM130 0V130" fill="none" stroke="#a8a466" stroke-width="5"/></pattern>
  <pattern id="flCloud" width="160" height="110" patternUnits="userSpaceOnUse"><rect width="160" height="110" fill="#d4e8f7"/><circle cx="40" cy="40" r="22" fill="#fff" opacity=".8"/><circle cx="62" cy="46" r="16" fill="#fff" opacity=".8"/><circle cx="120" cy="90" r="14" fill="#fff" opacity=".7"/></pattern>
  <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c8ee"/><stop offset="1" stop-color="#dff2fb"/></linearGradient>
  <linearGradient id="skyEve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee9466"/><stop offset="1" stop-color="#fbd79c"/></linearGradient>
  <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2150"/><stop offset="1" stop-color="#3c4a86"/></linearGradient>
  <linearGradient id="skyRain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74818f"/><stop offset="1" stop-color="#a9b3bf"/></linearGradient>
  <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".07"/><stop offset=".3" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3b30" stop-opacity=".22"/><stop offset="1" stop-color="#4a3b30" stop-opacity="0"/></linearGradient>
  <clipPath id="glass"><rect x="262" y="112" width="266" height="266"/></clipPath>
</defs>

<!-- TƯỜNG -->
<rect class="h-wallfill" width="1600" height="448"/>
<rect width="1600" height="448" fill="url(#wallShade)"/>
<rect width="1600" height="16" fill="#e8dcc8"/><path ${O} d="M0 16H1600"/>
<g class="h-garland"><path d="M0 26Q200 114 400 26Q600 114 800 26Q1000 114 1200 26Q1400 114 1600 26" fill="none" stroke="#6b5a4c" stroke-width="2"/>${bulbs.join('')}</g>
<g class="h-lantern"><text x="660" y="110" font-size="60" text-anchor="middle">🏮</text><text x="1240" y="104" font-size="60" text-anchor="middle">🏮</text></g>

<!-- CỬA RA VÀO -->
<g class="h-hot" data-hot="town"><title>Cửa — ra phố</title>
  <rect x="36" y="138" width="180" height="300" fill="#e9dfd0" ${O}/>
  <rect x="50" y="152" width="152" height="292" rx="4" fill="#b98c62" ${O}/>
  <rect x="68" y="176" width="116" height="104" rx="6" fill="none" stroke="#8f6a48" stroke-width="3"/>
  <rect x="68" y="300" width="116" height="124" rx="6" fill="none" stroke="#8f6a48" stroke-width="3"/>
  <rect x="96" y="196" width="60" height="44" rx="6" fill="#cfe6f2" ${O}/>
  <circle cx="180" cy="300" r="7" fill="#f2d48a" ${O}/>
  <path ${O} d="M28 462H226L242 514H12Z" fill="#9db3a0"/>
  <path d="M46 474H208M38 488H216M30 502H224" stroke="#86a08a" stroke-width="4"/>
  <ellipse cx="70" cy="492" rx="17" ry="8" fill="#6f7d8c" ${O}/><ellipse cx="104" cy="496" rx="17" ry="8" fill="#6f7d8c" ${O}/>
</g>

<!-- CỬA SỔ -->
<g class="h-window">
  <rect x="248" y="98" width="294" height="294" rx="6" fill="#fbf8f2" ${O}/>
  <rect class="h-skyfill" x="262" y="112" width="266" height="266"/>
  <g clip-path="url(#glass)">
    <circle class="h-sun" cx="470" cy="165" r="26" fill="#fff3b0"/>
    <circle class="h-moon" cx="470" cy="165" r="22" fill="#fff6d0"/>
    <g class="h-stars" fill="#fff"><circle cx="300" cy="140" r="2"/><circle cx="350" cy="190" r="1.6"/><circle cx="420" cy="130" r="2"/><circle cx="500" cy="220" r="1.5"/><circle cx="330" cy="240" r="1.4"/></g>
    <path d="M262 300h30v-60h40v40h26v-84h44v74h30v-44h36v54h30v-34h30V378H262Z" fill="#fff" opacity=".5"/>
    <path d="M262 344q30-40 60-6q30-34 64 0q34-30 66 2q30-26 76 4V378H262Z" fill="#8fbf8a"/>
    <rect class="h-outdark" x="262" y="112" width="266" height="266" fill="#0b1030"/>
    <g class="h-rainlines" stroke="#fff" stroke-width="2" opacity=".6"><path d="M270 60l-16 44M310 90l-16 44M350 50l-16 44M390 100l-16 44M430 70l-16 44M470 40l-16 44M510 90l-16 44M540 60l-16 44M290 180l-16 44M330 220l-16 44M370 160l-16 44M410 240l-16 44M450 190l-16 44M490 260l-16 44M530 200l-16 44M300 300l-16 44M380 320l-16 44M460 330l-16 44M520 310l-16 44"/></g>
  </g>
  <rect x="390" y="112" width="10" height="266" fill="#fbf8f2" ${O}/><rect x="262" y="240" width="266" height="10" fill="#fbf8f2" ${O}/>
  <rect x="236" y="390" width="318" height="16" rx="3" fill="#efe6d7" ${O}/>
  <path ${O} d="M222 84H568"/><circle cx="222" cy="84" r="7" fill="#c49b72" ${O}/><circle cx="568" cy="84" r="7" fill="#c49b72" ${O}/>
  <path ${O} fill="#bcd3dc" d="M228 86H294Q282 240 302 398H228Z"/><path d="M250 100Q246 250 256 390M272 100Q266 250 280 392" stroke="#a3bfca" stroke-width="3" fill="none"/>
  <path ${O} fill="#bcd3dc" d="M562 86H496Q508 240 488 398H562Z"/><path d="M540 100Q544 250 534 390M518 100Q524 250 510 392" stroke="#a3bfca" stroke-width="3" fill="none"/>
  <rect x="448" y="362" width="30" height="28" rx="4" fill="#d98c5f" ${O}/><path ${O} fill="#7fb072" d="M463 362c-12-18-8-34 0-40c8 6 12 22 0 40z"/>
</g>

<!-- ĐỒNG HỒ + TRANH (ô "Treo tường") -->
<circle cx="640" cy="108" r="34" fill="#fbf8f2" ${O}/><path ${O} d="M640 108V86M640 108L656 116"/><circle cx="640" cy="108" r="3" fill="#5b4b40"/>
<g class="h-slot s-poster"></g>

<!-- KỆ TƯỜNG (ô "Kệ") + TỦ THẤP -->
<path ${O} fill="#c49b72" d="M790 164l14 22h-14zM1020 164l-14 22h14z"/>
<rect x="762" y="150" width="286" height="14" rx="3" fill="#c49b72" ${O}/>
<g class="h-slot s-shelf"></g>
<rect x="770" y="330" width="270" height="112" rx="6" fill="#fbf8f2" ${O}/>
<path ${O} d="M905 336V436M838 380h30M942 380h30M786 442v12M1024 442v12"/>
<g class="h-cabtop"><!-- đồ để bàn: ẩn khi "Kệ ti vi" có món -->
<rect x="796" y="276" width="48" height="54" rx="3" fill="#fff" ${O}/><rect x="804" y="284" width="32" height="38" fill="#b7d3e2"/><path d="M804 322l12-14 8 8 6-6 6 12z" fill="#8fbf8a"/>
<rect x="880" y="300" width="36" height="30" rx="4" fill="#d98c5f" ${O}/><path ${O} fill="#7fb072" d="M898 300c-20-16-22-34-14-44c12 8 16 26 14 44zM898 300c18-14 26-30 20-42c-12 6-20 22-20 42z"/>
<path ${O} fill="#f6e3b0" d="M962 248h50l-10 40h-30z"/><path ${O} d="M987 288v42M970 330h34"/>
</g>
<g class="h-slot s-tv"></g>

<!-- TỦ QUẦN ÁO -->
<g class="h-hot" data-hot="wardrobe"><title>Tủ đồ</title>
  <rect x="1108" y="92" width="72" height="30" rx="3" fill="#e8d3b0" ${O}/>
  <rect x="1088" y="130" width="176" height="316" rx="6" fill="#c9a079" ${O}/>
  <rect x="1080" y="120" width="192" height="18" rx="4" fill="#b88f68" ${O}/>
  <path ${O} d="M1176 140V436M1100 446v10M1252 446v10"/>
  <rect x="1100" y="152" width="64" height="272" rx="4" fill="none" stroke="#a9805b" stroke-width="3"/>
  <rect x="1188" y="152" width="64" height="272" rx="4" fill="none" stroke="#a9805b" stroke-width="3"/>
  <circle cx="1166" cy="292" r="5" fill="#f2d48a" ${O}/><circle cx="1186" cy="292" r="5" fill="#f2d48a" ${O}/>
</g>

<!-- CỬA PHÒNG TẮM -->
<g class="h-hot" data-hot="bath"><title>Phòng tắm</title>
  <rect x="1296" y="148" width="152" height="296" fill="#e9dfd0" ${O}/>
  <rect x="1308" y="160" width="128" height="284" rx="4" fill="#eef3f5" ${O}/>
  <rect x="1330" y="188" width="84" height="58" rx="10" fill="#fff" ${O}/><text x="1372" y="230" font-size="34" text-anchor="middle">🛁</text>
  <circle cx="1420" cy="310" r="7" fill="#c9d3da" ${O}/>
</g>

<!-- GÓC PHÒNG (cây cảnh / tủ lạnh…) -->
<g class="h-slot s-corner"></g>

<!-- SÀN -->
<rect class="h-floorfill" y="448" width="1600" height="552"/>
<rect y="448" width="1600" height="60" fill="url(#floorShade)"/>
<rect y="428" width="1600" height="20" fill="#e6d9c3"/><path ${O} d="M0 428H1600M0 448H1600"/>
<path class="h-patch" d="M262 448H528L700 760H400Z"/>

<!-- THẢM -->
<g class="h-rug">
  <g class="rug-ears"><path class="o rug-a" d="M612 690l36-86 56 66z"/><path class="o rug-a" d="M1028 690l-36-86-56 66z"/></g>
  <ellipse class="o rug-a" cx="820" cy="770" rx="320" ry="128"/>
  <ellipse class="rug-b" cx="820" cy="770" rx="266" ry="102" fill="none" stroke-width="10" stroke-dasharray="26 14"/>
  <ellipse class="rug-c" cx="820" cy="770" rx="200" ry="74"/>
</g>

<!-- BÀN THẤP -->
<path ${O} fill="#fbf8f2" d="M702 694H948L968 728H682Z"/>
<rect x="682" y="728" width="286" height="16" fill="#e6ddd0" ${O}/>
<path ${O} d="M698 744v34M952 744v34"/>
<rect x="752" y="678" width="24" height="26" rx="4" fill="#e9a36b" ${O}/><path ${O} fill="none" d="M776 684q12 6 0 14"/>
<path ${O} fill="#7fa9c9" d="M846 704h62l8 14h-62z"/>

<!-- ĐỆM LƯỜI -->
<ellipse cx="300" cy="846" rx="112" ry="58" fill="#e7c36d" ${O}/><ellipse cx="282" cy="830" rx="62" ry="24" fill="#f1d690"/>

<!-- Ổ NỆM CỦA MIMI -->
<g class="h-hot" data-hot="bed"><title>Ổ nệm của Mimi — cho đi ngủ</title>
  <ellipse cx="1300" cy="664" rx="132" ry="62" fill="#9db7c7" ${O}/>
  <ellipse cx="1300" cy="656" rx="96" ry="40" fill="#f4efe6" ${O}/>
  <ellipse cx="1250" cy="646" rx="30" ry="14" fill="#e4ecf1" ${O}/>
</g>

<!-- BÁT ĂN -->
<g class="h-hot" data-hot="feed"><title>Bát ăn — cho Mimi ăn</title>
  <rect x="440" y="902" width="176" height="56" rx="16" fill="#cfdccd" ${O}/>
  <ellipse cx="490" cy="926" rx="36" ry="16" fill="#e48d6a" ${O}/><ellipse cx="490" cy="922" rx="24" ry="8" fill="#9a6b45"/>
  <ellipse cx="568" cy="926" rx="36" ry="16" fill="#7eb1cf" ${O}/><ellipse cx="568" cy="922" rx="24" ry="8" fill="#d4ecf8"/>
</g>

<!-- CUỘN LEN -->
<circle cx="1110" cy="900" r="24" fill="#e48d6a" ${O}/><path ${O} fill="none" d="M1092 886q18 14 36 0M1090 906q20 12 40 0M1132 910q30 20 64 4"/>

<!-- ĐỒ TRANG TRÍ ("Góc trái", "Góc phải") -->
<g class="h-slot s-left"></g>
<g class="h-slot s-right"></g>
</svg>`;
}

// ---------- Hình vẽ sẵn cho đồ nội thất ----------
// Mỗi hàm nhận (x, y) = điểm giữa-đáy của món đồ trong hình phòng. Thêm món mới: thêm một hàm ở đây
// rồi ghi art: '<tên hàm>' trong DECOR (data.js). Phần tử có class "scr" sẽ sáng lên khi món đồ "bật".
const FURNI_ART = {
  tv: (x, y) => `<path ${O} fill="#6b7280" d="M${x - 22} ${y - 16}h44l10 16h-64z"/>
    <rect x="${x - 96}" y="${y - 128}" width="192" height="114" rx="8" fill="#3b4250" ${O}/>
    <rect class="scr" x="${x - 86}" y="${y - 118}" width="172" height="94" rx="4"/>
    <circle cx="${x + 80}" cy="${y - 20}" r="2.5" fill="#8fe08a"/>`,
  fridge: (x, y) => `<rect x="${x - 60}" y="${y - 256}" width="120" height="256" rx="12" fill="#eef2f4" ${O}/>
    <path ${O} d="M${x - 60} ${y - 164}H${x + 60}"/><path ${O} stroke-width="6" d="M${x + 42} ${y - 226}v40M${x + 42} ${y - 146}v56"/>
    <rect x="${x - 40}" y="${y - 236}" width="34" height="40" fill="#fff6c8" ${O} transform="rotate(-6 ${x - 23} ${y - 216})"/>
    <circle cx="${x - 10}" cy="${y - 232}" r="7" fill="#e48d6a" ${O}/><text x="${x - 30}" y="${y - 120}" font-size="26">🐟</text>
    <path ${O} d="M${x - 48} ${y}v8M${x + 48} ${y}v8"/>`,
  plant: (x, y) => `<g transform="translate(${x - 1530} ${y - 448})">
    <path ${O} fill="#7fb072" d="M1530 384C1496 330 1478 296 1490 252C1522 284 1532 330 1530 384Z"/>
    <path ${O} fill="#6a9e5f" d="M1530 384C1560 324 1584 300 1590 262C1556 280 1536 324 1530 384Z"/>
    <path ${O} fill="#8fbf7f" d="M1530 384C1520 320 1526 260 1540 220C1556 262 1548 330 1530 384Z"/>
    <path ${O} fill="#d98c5f" d="M1488 380h84l-10 68h-64z"/></g>`,
  sofa: (x, y) => `<rect x="${x - 112}" y="${y - 128}" width="224" height="74" rx="26" fill="#8fa9bf" ${O}/>
    <path d="M${x} ${y - 122}v62" stroke="#7a95ad" stroke-width="3"/>
    <rect x="${x - 120}" y="${y - 66}" width="240" height="50" rx="16" fill="#a7bfd2" ${O}/>
    <rect x="${x - 138}" y="${y - 96}" width="36" height="84" rx="16" fill="#8fa9bf" ${O}/>
    <rect x="${x + 102}" y="${y - 96}" width="36" height="84" rx="16" fill="#8fa9bf" ${O}/>
    <rect x="${x - 86}" y="${y - 92}" width="44" height="34" rx="10" fill="#f1d690" ${O} transform="rotate(-10 ${x - 64} ${y - 75})"/>
    <path ${O} d="M${x - 100} ${y - 16}v14M${x + 100} ${y - 16}v14"/>`,
};

const homeEl = el('div');
homeEl.id = 'home';
homeEl.innerHTML = `
<div class="h-room">
  ${roomSVG()}
  <div class="h-mimi" id="hMimi"><div class="bubble-say h-say"></div><div class="h-need"></div><div class="h-sprite"></div></div>
  <div class="h-tint"></div>
</div>`;
$('#charWrap').after(homeEl);

const talkBox = el('div', '', '<div class="talk-name">Mimi</div><div class="talk-text"></div>');
talkBox.id = 'talkBox';
$('#stage').append(talkBox);

let homeSpot = null, homePose = '', homeBusy = false, walkTimer = 0, homeSayTimer = 0, talkTimer = 0;
let homeRain = Math.random() < 0.25;          // thỉnh thoảng trời mưa (đổi mỗi 15 phút)
setInterval(() => { homeRain = Math.random() < 0.25; homeRender(); }, 15 * 60 * 1000);

// ---------- Giờ trong ngày ----------
function timeSlot(h = new Date().getHours()) { return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'eve' : 'night'; }

// ---------- Chọn chỗ cho Mimi ----------
// Chỗ Mimi có thể đến để dùng đồ đang đặt trong phòng (DECOR có use.at)
function itemSpots() {
  const out = [];
  for (const sl of DECOR_SLOTS) {
    const it = sl.at && byId(DECOR, state.room[sl.id]);
    if (!it || !it.use || !it.use.at) continue;
    const u = it.use;
    out.push({ id: 'item:' + it.id, item: it, x: (sl.at[0] + u.at[0]) / 16, y: (sl.at[1] + u.at[1]) / 10,
      pose: u.pose || 'sit', greet: u.line, when: it.idle || {}, want: it.want || {} });
  }
  return out;
}
function allSpots() { return HOME_SPOTS.concat(itemSpots()); }
function chooseSpot() {
  if (state.sleeping) return byId(HOME_SPOTS, 'bed');
  const s = state.stats, slot = timeSlot(), w = {};
  const spots = allSpots();
  for (const sp of spots) {
    w[sp.id] = sp.when[slot] || 0;
    for (const [k, v] of Object.entries(sp.want || {})) if (s[k] < 30) w[sp.id] += v;
  }
  if (homeRain && w.window != null) w.window += 6;      // trời mưa: ngồi bên cửa sổ
  if (homeRain && w.sun != null) w.sun = 0;              // mưa thì không có nắng
  if (s.hunger < 30) w.bowl += 8;                        // đói: ra ngồi cạnh bát
  if (s.energy < 30) { w.bed += 4; w.cushion += 3; }     // mệt: tìm chỗ nằm
  if (s.fun < 30 && areaOpen(AREAS[0])) w.door += 3;     // chán: ngồi chờ ở cửa
  if (homeSpot && w[homeSpot.id]) w[homeSpot.id] *= 0.25; // ưu tiên đổi chỗ
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  if (!total) return byId(HOME_SPOTS, 'rug');
  let r = Math.random() * total;
  for (const sp of spots) { r -= w[sp.id]; if (r <= 0) return sp; }
  return HOME_SPOTS[0];
}
function spotPose(sp) {
  if (state.sleeping) return 'sleep';
  if (sp.id === 'bowl') return affLevel() <= 2 ? 'back' : 'sit';   // chưa thân: quay lưng mới chịu ăn
  return sp.pose;
}

// ---------- Hình Mimi thu nhỏ ----------
function miniHead(cx, cy, o = {}) {
  const ears = `<polygon class="m-hair" points="-21,-6 -18,-35 -3,-19"/><polygon class="m-hair" points="21,-6 18,-35 3,-19"/>`
    + (o.back ? '' : `<polygon class="m-ear" points="-17,-12 -16,-28 -8,-18"/><polygon class="m-ear" points="17,-12 16,-28 8,-18"/>`);
  const eyes = o.closed
    ? `<path class="m-line" d="M-12 4 q3.5 3.5 7 0 M5 4 q3.5 3.5 7 0"/>`
    : `<ellipse class="m-eye" cx="-8" cy="3" rx="3.4" ry="4.4"/><ellipse class="m-eye" cx="8" cy="3" rx="3.4" ry="4.4"/>`
      + `<circle fill="#fff" cx="-7" cy="1.4" r="1.3"/><circle fill="#fff" cx="9" cy="1.4" r="1.3"/>`;
  const face = o.back ? `<circle class="m-hair" r="22" cy="1"/><path class="m-dark" d="M-14 14 Q0 22 14 14"/>` : `
    <path class="m-hair" d="M-23 4 Q-25 22 -15 26 L15 26 Q25 22 23 4 Z"/>
    <circle class="m-skin" r="21" cy="2"/>
    <path class="m-hair" d="M-22 3 Q-25 -22 0 -22 Q25 -22 22 3 Q17 -7 10 -4 Q5 -12 0 -4 Q-5 -12 -10 -4 Q-17 -7 -22 3Z"/>
    ${eyes}
    <ellipse class="m-blush" cx="-13" cy="9" rx="4" ry="2.2"/><ellipse class="m-blush" cx="13" cy="9" rx="4" ry="2.2"/>
    <path class="m-line thin" d="M-3 10 q1.5 2 3 0 q1.5 2 3 0"/>`;
  return `<g transform="translate(${cx} ${cy})${o.rot ? ` rotate(${o.rot})` : ''}">${ears}${face}</g>`;
}
function miniSVG(pose) {
  const shadow = (cx, rx) => `<ellipse class="m-shadow" cx="${cx}" cy="94" rx="${rx}" ry="6"/>`;
  const tail = (d, ox, oy) => `<path class="m-tail" d="${d}" style="transform-origin:${ox}px ${oy}px"/>`;
  const parts = {
    sit: shadow(50, 26) + tail('M64 88 C86 90 92 70 80 62', 64, 88)
      + `<path class="m-cloth" d="M32 92 Q33 62 50 57 Q67 62 68 92 Z"/>`
      + `<ellipse class="m-skin" cx="42" cy="91" rx="6" ry="3.4"/><ellipse class="m-skin" cx="58" cy="91" rx="6" ry="3.4"/>`
      + miniHead(50, 40),
    back: shadow(50, 26) + `<path class="m-cloth" d="M32 92 Q33 62 50 57 Q67 62 68 92 Z"/>`
      + tail('M52 90 C52 100 70 100 74 90', 52, 90) + miniHead(50, 40, { back: true }),
    lie: shadow(54, 40) + tail('M84 72 C96 64 96 50 87 46', 84, 72)
      + `<ellipse class="m-cloth" cx="66" cy="78" rx="24" ry="11"/><ellipse class="m-skin" cx="89" cy="80" rx="5" ry="3.6"/>`
      + `<ellipse class="m-skin" cx="38" cy="89" rx="15" ry="5"/>` + miniHead(38, 66),
    sleep: shadow(52, 38) + `<ellipse class="m-cloth" cx="58" cy="78" rx="29" ry="14"/>`
      + tail('M84 80 C90 96 52 98 30 90', 84, 80) + miniHead(36, 70, { closed: true, rot: -14 }),
  };
  return `<svg viewBox="0 0 100 100" class="mini-mimi pose-${pose}">${parts[pose] || parts.sit}</svg>`;
}
function setPose(pose) {
  if (pose === homePose) return;
  homePose = pose;
  const src = ASSETS.home && ASSETS.home.mimi[pose];
  $('#hMimi .h-sprite').innerHTML = src ? `<img src="${src}" alt="Mimi" draggable="false">` : miniSVG(pose);
  $('#hMimi').dataset.pose = pose;
}

// ---------- Đặt / đi lại ----------
function placeAt(sp) {
  const m = $('#hMimi');
  m.style.left = sp.x + '%';
  m.style.top = sp.y + '%';
  m.style.zIndex = Math.round(sp.y) + 5;   // đứng sau đồ vật ở thấp hơn
}
function homeWalkTo(sp, instant, done) {
  const arrive = () => { if (done) done(); else if (sp.item) useItem(sp, false); };
  const m = $('#hMimi'), prev = homeSpot;
  homeSpot = sp;
  clearTimeout(walkTimer);
  if (instant || !prev || view !== 'home' || prev.id === sp.id) {
    m.style.transition = 'none';
    m.classList.remove('walking', 'flip');
    placeAt(sp); setPose(spotPose(sp));
    return arrive();
  }
  const dx = sp.x - prev.x, dy = sp.y - prev.y;
  const dur = Math.max(900, Math.hypot(dx, dy) * 65);
  setPose('sit');
  m.classList.add('walking');
  m.classList.toggle('flip', dx < 0);
  m.style.zIndex = Math.round(Math.max(sp.y, prev.y)) + 5;
  m.style.transition = `left ${dur}ms linear, top ${dur}ms linear`;
  requestAnimationFrame(() => { m.style.left = sp.x + '%'; m.style.top = sp.y + '%'; });
  walkTimer = setTimeout(() => { m.classList.remove('walking', 'flip'); placeAt(sp); setPose(spotPose(sp)); arrive(); }, dur);
}
function homePlace(instant) { homeWalkTo(chooseSpot(), instant, instant ? () => {} : null); }

// ---------- Mimi dùng đồ trong phòng ----------
const itemTimers = {};
function itemOn(id, sec) {
  const g = $(`.h-svg [data-item="${id}"]`);
  if (!g || !sec) return;
  g.classList.add('on');
  clearTimeout(itemTimers[id]);
  itemTimers[id] = setTimeout(() => $(`.h-svg [data-item="${id}"]`)?.classList.remove('on'), sec * 1000);
}
function useItem(sp, byPlayer) {
  const it = sp.item, u = it.use;
  if (state.sleeping || u.action) return;
  itemOn(it.id, u.on);
  if (cdReady('use_' + it.id)) {
    setCd('use_' + it.id, u.cd || 60);
    for (const [k, v] of Object.entries(u.stat || {})) state.stats[k] = clamp(state.stats[k] + v);
    if (u.aff) gainAff(u.aff);
    if (u.fx) burst(u.fx, 3);
    state.counts['use_' + it.id] = (state.counts['use_' + it.id] || 0) + 1;
    updateUI();
  }
  if (u.line && (byPlayer || Math.random() < 0.5)) say(mimiLine(u.line));
}
const ITEM_ACTIONS = {
  feed: () => enterClose(openFeed), bath: () => enterClose(toggleBath), wardrobe: () => enterClose(openWardrobe),
  sleep: () => toggleSleep(), town: () => openTown(), play: () => startGame(),
};
// Người chơi bấm vào món đồ
function tapItem(id) {
  const sp = itemSpots().find((x) => x.item.id === id);
  if (!sp) return;
  const u = sp.item.use;
  lastAct = Date.now();
  if (state.sleeping) return say(mimiLine('sleepTalk'));
  if (u.action) {
    homeWalkTo(sp, true, () => {});
    if (u.line) say(mimiLine(u.line));
    return setTimeout(() => ITEM_ACTIONS[u.action](), u.line ? 700 : 0);
  }
  homeWalkTo(sp, false, () => useItem(sp, true));
}

// ---------- Vẽ phòng theo đồ trang trí ----------
function homeRender() {
  const r = state.room, room = $('.h-room', homeEl);
  const img = ASSETS.home && ASSETS.home.room;
  room.className = `h-room ${r.wall} ${r.floor} ${r.rug} ${r.light} ${timeSlot()}` + (homeRain ? ' rain' : '') + (img ? ' has-img' : '');
  room.style.backgroundImage = img ? `url("${img}")` : '';
  for (const sl of DECOR_SLOTS) { const g = sl.at && $('.s-' + sl.id, room); if (g) g.innerHTML = itemSvg(sl, r[sl.id]); }
  room.classList.toggle('has-tv', !!r.tv && !r.tv.endsWith('_none'));
  // cửa sổ ở cận cảnh cũng mưa / tối theo
  const side = $('#room'), sky = $('.sky', side);
  side.classList.remove('day', 'eve', 'night', 'rain');
  side.classList.add(timeSlot());
  side.classList.toggle('rain', homeRain);
  if (!$('.h-rain', sky)) sky.append(el('i', 'h-rain'));
  if (homeSpot) setPose(spotPose(homeSpot));
}
// Một món đồ trong hình phòng: ảnh của bạn (ASSETS.decor) → hình vẽ sẵn (FURNI_ART) → emoji
function itemSvg(sl, id) {
  const it = byId(DECOR, id);
  if (!it || id.endsWith('_none')) return '';
  const [x, y] = sl.at, size = it.size || sl.size, src = ASSETS.decor[id];
  let art = src ? `<image href="${src}" x="${x - size / 2}" y="${y - size}" width="${size}" height="${size}" preserveAspectRatio="xMidYMax meet"/>`
    : it.art && FURNI_ART[it.art] ? FURNI_ART[it.art](x, y, size)
    : `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${it.icon}</text>`;
  if (sl.id === 'poster') art = `<rect x="${x - 56}" y="${y - 96}" width="112" height="126" rx="4" fill="#fbf8f2" ${O}/>` + art;
  const u = it.use;
  return `<g class="h-item${u ? ' h-hot' : ''}" data-item="${id}">${u ? `<title>${u.name}</title>` : ''}${art}</g>`;
}
// Cuộn phòng cho Mimi nằm giữa màn hình
function homeCenter(smooth) {
  const room = $('.h-room', homeEl), sp = homeSpot;
  if (!sp) return;
  homeEl.scrollTo({ left: room.offsetWidth * sp.x / 100 - homeEl.clientWidth / 2, top: room.offsetHeight * sp.y / 100 - homeEl.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
}
// Gọi mỗi giây từ updateUI
let lastSlot = '';
function homeUpdate() {
  const m = $('#hMimi');
  const h = byId(HAIRS, state.look.hair) || HAIRS[0], e = byId(EYES, state.look.eye) || EYES[0];
  const o = byId(OUTFITS, state.look.outfit) || OUTFITS[0];
  m.style.setProperty('--hair', h.hair); m.style.setProperty('--hair-dark', h.dark);
  m.style.setProperty('--eye', e.eye); m.style.setProperty('--cloth', o.color || '#fff');
  // bong bóng nhu cầu
  const low = Object.entries(state.stats).sort((a, b) => a[1] - b[1])[0];
  const need = !state.sleeping && low[1] < 30 ? { hunger: '🍙', fun: '🎈', energy: '💤', clean: '🛁' }[low[0]] : '';
  const n = $('.h-need', m);
  if (n.textContent !== need) n.textContent = need;
  // chấm "MỚI" ở nút Gọi Mimi khi có tương tác / chuyện mới
  $('#actions [data-act="call"]')?.classList.toggle('new', !!$('#actions [data-view="close"].new'));
  if (timeSlot() !== lastSlot) { lastSlot = timeSlot(); homeRender(); }
  // gợi ý lần đầu
  if (started && !vn && view === 'home' && !state.homeHint && $('#start').classList.contains('hide')) {
    state.homeHint = true;
    toast('🏠 Căn phòng của Mimi', 'Bấm vào Mimi để nói chuyện · bấm bát ăn, cửa phòng tắm, ổ nệm, tủ đồ hoặc cửa ra vào · kéo sang hai bên để xem cả phòng');
  }
}

// ---------- Lời nói ----------
function homeSay(text, ms) {
  const m = $('#hMimi'), b = $('.h-say', m);
  b.textContent = text;
  b.classList.add('show'); m.classList.add('talking');
  clearTimeout(homeSayTimer);
  homeSayTimer = setTimeout(() => { b.classList.remove('show'); m.classList.remove('talking'); }, ms || Math.max(2400, text.length * 65));
}
function talkSay(text) {
  const t = $('.talk-text', talkBox);
  clearInterval(talkTimer);
  let i = 0;
  t.textContent = '';
  talkTimer = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i >= text.length) clearInterval(talkTimer); }, 28);
}

// ---------- Chuyển cảnh ----------
function setView(v) {
  view = v;
  document.body.classList.toggle('view-home', v === 'home');
  document.body.classList.toggle('view-close', v === 'close');
  $('#bubble').classList.remove('show');
  $('.h-say', homeEl).classList.remove('show');
  if (v === 'close') $('.talk-text', talkBox).textContent = '';
  updateUI();
}
function enterClose(after) {
  if (view === 'close') return after && after();
  if (homeBusy || dlgOpen() || vn || inTown) return;
  homeBusy = true;
  lastAct = Date.now();
  const r = homeEl.getBoundingClientRect(), mr = $('#hMimi .h-sprite').getBoundingClientRect();
  homeEl.style.transformOrigin = `${mr.left + mr.width / 2 - r.left}px ${mr.top + mr.height / 2 - r.top}px`;
  homeEl.classList.add('zoom');
  setTimeout(() => {
    homeEl.classList.remove('zoom');
    setView('close');
    homeBusy = false;
    applyLook(); refreshExpr(true);
    if (after) return after();
    greetClose();
  }, 430);
}
function greetClose() {
  if (state.sleeping) return say(mimiLine('sleepTalk'));
  const sp = homeSpot || HOME_SPOTS[0];
  const key = sp.id === 'window' && homeRain ? 'atRain' : sp.greet;
  setExpr(key === 'atRain' ? 'sad' : affLevel() <= 2 ? 'normal' : 'happy', 1800);
  if (affLevel() <= 2) anim('twitch', 800); else anim('bounce', 600);
  say(mimiLine(key));
}
function exitClose() {
  if (view !== 'close' || bathMode) return;
  setView('home');
  homeEl.classList.add('back-in');
  setTimeout(() => homeEl.classList.remove('back-in'), 450);
  homeRender();
  if (homeSpot) setPose(spotPose(homeSpot));
  homeCenter();
}

// ---------- Tự nhiên khi rảnh (gọi từ idle() trong game.js) ----------
function homeIdle() {
  if (state.sleeping) return;
  const r = Math.random();
  if (r < 0.45) return homePlace();
  const low = Object.entries(state.stats).sort((a, b) => a[1] - b[1])[0];
  if (r < 0.8) return say(pick(byLv(low[1] < 30 ? IDLE_LINES[low[0]] : IDLE_LINES.happy)));
  const m = $('#hMimi');
  m.classList.add('flick'); setTimeout(() => m.classList.remove('flick'), 1000);
}

// ---------- Bấm trong phòng ----------
// Kéo chuột để xem cả phòng (trên điện thoại thì vuốt), lăn chuột để cuộn ngang
let pan = null, panMoved = false;
homeEl.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  pan = { x: e.clientX, y: e.clientY, l: homeEl.scrollLeft, t: homeEl.scrollTop };
  panMoved = false;
});
window.addEventListener('pointermove', (e) => {
  if (!pan) return;
  const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
  if (Math.abs(dx) + Math.abs(dy) > 6) { panMoved = true; homeEl.classList.add('panning'); }
  if (panMoved) { homeEl.scrollLeft = pan.l - dx; homeEl.scrollTop = pan.t - dy; }
});
window.addEventListener('pointerup', () => { pan = null; homeEl.classList.remove('panning'); setTimeout(() => { panMoved = false; }, 0); });
homeEl.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || homeEl.scrollWidth <= homeEl.clientWidth) return;
  homeEl.scrollLeft += e.deltaY;
  e.preventDefault();
}, { passive: false });

$('#hMimi').addEventListener('click', () => { if (!panMoved) enterClose(); });
const HOTSPOTS = {
  feed: () => enterClose(openFeed),
  bath: () => enterClose(toggleBath),
  wardrobe: () => enterClose(openWardrobe),
  town: () => openTown(),
  bed: () => { if (state.sleeping) return enterClose(); lastAct = Date.now(); toggleSleep(); },
};
homeEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hot], [data-item]');
  if (!b || dlgOpen() || homeBusy || panMoved) return;
  if (b.dataset.item) return tapItem(b.dataset.item);
  HOTSPOTS[b.dataset.hot]();
});
ACTIONS.call = () => enterClose();
ACTIONS.back = exitClose;

setView('home');
homeRender();
homePlace(true);
requestAnimationFrame(() => homeCenter());
