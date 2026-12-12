# Hướng dẫn thay hình ảnh

Game đang dùng **đồ họa tạm** (SVG và CSS). Bạn thay bằng ảnh của mình qua 2 bước:

1. Chép file ảnh vào thư mục `assets/` (xem cấu trúc bên dưới).
2. Mở `js/assets.js` và điền đường dẫn vào đúng mục, ví dụ:

```js
sprites: {
  normal: 'assets/characters/mimi/normal.png',
  happy:  'assets/characters/mimi/happy.png',
  ...
}
```

Mục nào để `null` thì game tiếp tục dùng đồ họa tạm. Nếu đường dẫn sai, game cũng tự quay về đồ họa tạm. Mở Console (F12) để xem ảnh nào bị lỗi.

## Cấu trúc thư mục

| Thư mục | Nội dung | Kích thước gợi ý |
|---|---|---|
| `characters/mimi/` | Ảnh toàn thân Mimi theo từng biểu cảm, **nền trong suốt** | Tỉ lệ khoảng 2:3, ví dụ 800×1220 PNG/WebP |
| `characters/npcs/` | Ảnh toàn thân các bé mèo: `muop`, `kuro`, `mochi`, `sora`, `luna` | Khoảng 400×560, nền trong suốt |
| `backgrounds/` | Ảnh nền 16:9 | 1920×1080 WebP (khoảng 150–300 KB) |
| `cg/` | Tranh sự kiện trong truyện, 16:9 | 1920×1080 WebP |
| `anims/` | Hoạt ảnh tương tác: chuỗi ảnh, GIF/WebP động, hoặc video WebM | Cùng khung với ảnh Mimi |
| `decor/` | Nội thất: tường, sàn, thảm, đồ vật | Đồ vật dùng PNG nền trong suốt |

## Biểu cảm của Mimi

`normal`, `happy`, `love`, `sad`, `angry`, `surprised`, `sleepy`, `sleep`, `eat`, `sing`

Bạn không cần vẽ đủ cả 10. Biểu cảm nào thiếu, game sẽ dùng biểu cảm gần giống nhất:
love → happy → normal, angry → sad → normal, …

Nếu muốn mỗi bộ trang phục có ảnh riêng, khai báo trong `byOutfit`, ví dụ:
`kimono: { normal: '...', happy: '...' }`.

**Vùng chạm** (đầu, má, tai, đuôi, người) khi dùng ảnh được khai báo trong `ASSETS.mimi.zones`, theo đơn vị % của khung ảnh. Hãy chỉnh lại cho khớp với tranh của bạn.

## Hoạt ảnh (ví dụ: nhéo má)

```js
anims: {
  // Chuỗi ảnh, chạy 12 khung/giây
  poke: { frames: ['assets/anims/poke_1.png', 'assets/anims/poke_2.png', 'assets/anims/poke_3.png'], fps: 12 },
  // Hoặc một ảnh GIF / WebP động
  hug: { src: 'assets/anims/hug.gif', duration: 1500 },
  // Hoặc video nền trong suốt
  dance: { src: 'assets/anims/dance.webm', duration: 2400 },
}
```

Khi hoạt ảnh chạy, ảnh nhân vật tạm ẩn đi rồi hiện lại khi hoạt ảnh kết thúc. Vì vậy hãy vẽ hoạt ảnh **cùng khung và cùng vị trí** với ảnh nhân vật.

## Danh sách ảnh nền & CG cần vẽ

Khi chơi, các ảnh tạm đều có nhãn ghi rõ khóa cần thay (ví dụ `ASSETS.backgrounds.street`).
Mô tả từng CG nằm trong `CG_INFO` ở đầu file `js/vn.js`.

## Mẹo giữ game nhẹ

- Dùng **WebP** thay cho PNG (nhẹ hơn 3–5 lần, vẫn giữ được nền trong suốt).
- Ảnh nền không cần lớn hơn 1920px.
- Hoạt ảnh nên dưới 12 khung, hoặc dùng WebM.
