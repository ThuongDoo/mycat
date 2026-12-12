# Hướng dẫn viết kịch bản

Tài liệu này hướng dẫn viết và sửa cốt truyện của game bằng **trình soạn kịch bản** (`editor.html`). Phần cuối có bảng tra cứu đầy đủ các trường trong `js/story.js`, dành cho khi cần sửa tay.

**Mục lục**
1. [Bắt đầu](#1-bắt-đầu)
2. [Giao diện trình soạn](#2-giao-diện-trình-soạn)
3. [Thông tin chương](#3-thông-tin-chương)
4. [Các loại dòng](#4-các-loại-dòng)
5. [Sân khấu: nền, nhân vật, hiệu ứng, CG](#5-sân-khấu-nền-nhân-vật-hiệu-ứng-cg)
6. [Lựa chọn, điểm và kết thúc](#6-lựa-chọn-điểm-và-kết-thúc)
7. [Rẽ nhánh: các mẫu hay dùng](#7-rẽ-nhánh-các-mẫu-hay-dùng)
8. [Chạy thử và lưu](#8-chạy-thử-và-lưu)
9. [Thêm ảnh nền, CG, nhân vật mới](#9-thêm-ảnh-nền-cg-nhân-vật-mới)
10. [Lỗi thường gặp](#10-lỗi-thường-gặp)
11. [Tra cứu: các trường trong story.js](#11-tra-cứu-các-trường-trong-storyjs)
12. [Danh sách kiểm tra trước khi phát hành](#12-danh-sách-kiểm-tra-trước-khi-phát-hành)

---

## 1. Bắt đầu

1. Mở `editor.html` bằng **Chrome** hoặc **Edge** (bấm đúp vào file, hoặc mở qua Live Server của VS Code).
2. Chọn một chương ở cột trái để sửa, hoặc bấm **＋ Thêm chương**.
3. Viết, bấm **▶ Chạy thử chương** để xem trong game.
4. Bấm **💾 Lưu story.js** (hoặc `Ctrl+S`). Lần đầu lưu, hãy chọn file `js/story.js` trong thư mục game và chọn ghi đè. Các lần sau trình soạn tự nhớ file này.

> Trên Firefox, nút lưu sẽ tải file `story.js` về máy. Bạn cần tự chép đè file đó vào thư mục `js/`.

**Không lo mất bài:** mọi thay đổi được giữ nháp trong trình duyệt ngay khi gõ. Nếu đóng tab khi chưa lưu, lần mở sau sẽ hiện thanh vàng **"Có bản nháp chưa lưu"** để bạn khôi phục.

---

## 2. Giao diện trình soạn

```
┌────────────────────────────────────────────────────────────────────────┐
│ ↶ Hoàn tác  ↷   📖 Chế độ đọc   ▶ Chạy thử chương   ✅ Không có lỗi   💾 │
├──────────────┬─────────────────────────────────────────────────────────┤
│ Mở đầu       │  [Thông tin chương: tên, tiêu đề, mã, cấp, thưởng…]     │
│ Chương 1  2⚠ │  [Danh sách lỗi của chương — bấm để nhảy tới dòng]      │
│ Chương 2     │  ┌ 1 💬 [Mimi ▾][😊 Vui ▾] 🖼️Nền[Phố Mèo ▾] ＋Sân khấu ┐ │
│ …            │  │   Lời thoại…                                ▶⧉▲▼✕ │ │
│ ＋ Thêm chương│  └─────────────────────────────────────────────────────┘ │
│ 📚 Danh mục  │              ＋  (rê chuột giữa 2 dòng để chèn)          │
└──────────────┴─────────────────────────────────────────────────────────┘
```

| Thành phần | Công dụng |
|---|---|
| Cột trái | Danh sách chương. Số đỏ là **lỗi**, số vàng ⚠ là **cảnh báo**. |
| 📚 Danh mục & kết thúc | Xem mọi ảnh nền, CG, nhân vật, biểu cảm, hiệu ứng, cờ; sửa các kết thúc. |
| 📖 Chế độ đọc | Xem cả chương như kịch bản phim. Bấm vào câu nào là chuyển sang sửa câu đó. |
| Nút trên mỗi dòng | ▶ chạy thử từ dòng này · ⧉ nhân bản · ▲▼ di chuyển · ✕ xóa |
| ＋ giữa hai dòng | Chèn một dòng mới vào đúng chỗ đó |
| Thanh cuối trang | Thêm dòng vào cuối chương |

**Phím tắt:** `Ctrl+S` lưu · `Ctrl+Z` hoàn tác · `Ctrl+Y` làm lại. Hoàn tác và làm lại chỉ có tác dụng khi bạn **không** đang gõ trong ô chữ; trong ô chữ, `Ctrl+Z` hoàn tác từng ký tự như bình thường.

---

## 3. Thông tin chương

| Ô | Bắt buộc | Ý nghĩa |
|---|---|---|
| **Tên hiển thị** | ✔ | Ví dụ "Chương 3", "Chương cuối". |
| **Tiêu đề** | ✔ | Hiện to khi chương bắt đầu. |
| **Mã chương** | ✔ | Chỉ dùng chữ không dấu, số và dấu `_`, ví dụ `ch3`. ⚠️ **Không đổi mã sau khi đã có người chơi.** Bản lưu ghi chương đã xem theo mã này, và khu vực trên bản đồ cũng mở theo mã (xem bên dưới). |
| **Cần thân mật Lv** | ✔ | Cấp thân mật tối thiểu để mở chương. Người chơi còn phải xem xong **mọi chương phía trên**. |
| **Thưởng thân mật** | | Điểm thân mật được cộng khi xem xong chương **lần đầu**. |
| **Mở khóa** | | Dòng chữ "Mở khóa: …" hiện trong danh sách chương. |

> ⚠️ **"Mở khóa" chỉ là chữ hiển thị.** Khu vực trên bản đồ được mở bởi `AREAS` trong `js/data.js`, ví dụ `{ id: 'park', …, story: 'ch3' }` nghĩa là xem xong `ch3` thì mở Công Viên. Nếu đổi chương mở một khu vực, hãy sửa ở **cả hai chỗ**.

Thứ tự chương ở cột trái chính là thứ tự trong game. Dùng **▲ Lên / ▼ Xuống** trong phần thông tin chương để sắp xếp lại.

---

## 4. Các loại dòng

Một chương là danh sách các dòng, chạy **từ trên xuống**. Mỗi lần người chơi bấm, game chạy tới dòng tiếp theo **cần dừng lại** (lời thoại, lựa chọn, hỏi tên). Các dòng còn lại chạy ngay lập tức.

| Loại | Biểu tượng | Dừng chờ người chơi? | Dùng để |
|---|---|---|---|
| Lời thoại / dẫn | 💬 | ✔ | Nhân vật nói, hoặc lời kể |
| Lựa chọn | 🔀 | ✔ | Người chơi chọn câu trả lời |
| Hành động | 🖐️ | ✔ | Người chơi chạm / vuốt / kéo đúng chỗ mới đi tiếp (hướng dẫn chơi) |
| Hỏi tên | ✍️ | ✔ | Người chơi nhập tên mình, hoặc đặt tên cho bé mèo |
| Sân khấu | 🎬 | ✘ | Đổi nền, nhân vật ra/vào… mà không có lời |
| Nhãn | 🏷️ | ✘ | Đánh dấu một chỗ để nhảy tới |
| Nhảy | ↪️ | ✘ | Nhảy ngay tới một nhãn |
| Rẽ nhánh | ❓ | ✘ | Nếu thỏa điều kiện thì nhảy |
| Ghi chú | 📝 | ✘ | Ghi chú cho người viết, game bỏ qua |

### 💬 Lời thoại / lời dẫn
- Ô chọn đầu dòng là **người nói**:
  - **— Lời dẫn —**: lời kể, không có tên, chữ nghiêng.
  - **Mimi**: có thêm ô chọn **biểu cảm** ngay bên cạnh.
  - **Bạn (người chơi)**: hiện tên người chơi đã nhập.
  - **Bà Mướp, Kuro, Mochi, Sora, Luna**: các bé mèo.
- Viết `{p}` để chèn **tên người chơi**, ví dụ `Chào {p}!`.
- Viết `{c}` để chèn **tên người chơi đặt cho bé mèo** (mặc định “Mun”). Đây là hai biến duy nhất game tự thay.
- Ô **tên tạm** cạnh người nói: điền ví dụ `???` khi nhân vật chưa lộ danh tính, hoặc `Mèo đen`. Để trống thì hiện tên thật.
- Người nói **Mimi khi còn là mèo ({c})** là bé mèo đen ở Mở đầu; tên hiện ra là tên người chơi đã đặt.
- Khi một nhân vật nói, các nhân vật khác trên sân khấu tối đi (trừ khi người nói là "Bạn").
- Dòng thoại mới tự lấy người nói của dòng thoại gần nhất phía trên, để bạn đỡ phải chọn lại.

> 💡 Nhân vật nói **không cần** đang đứng trên sân khấu. Nhưng nếu muốn người chơi thấy họ, hãy thêm "🙋 Hiện" (xem mục 5).

### ✍️ Hỏi tên
Có hai kiểu, chọn trong ô của dòng:
- **Tên người chơi** (`{p}`): dùng một lần ở đầu Mở đầu.
- **Tên đặt cho bé mèo** (`{c}`): ô nhập điền sẵn “Mun”, người chơi có thể đổi.

Tên được lưu lại cho mọi chương sau.

### 🖐️ Hành động (hướng dẫn chơi)
Game dừng lại, hiện lời hướng dẫn ở trên màn hình, và **chỉ đi tiếp khi người chơi làm đúng**.

| Kiểu | Người chơi làm gì | Ví dụ trong Mở đầu |
|---|---|---|
| 👆 **Chạm vào** | Chạm vào mục tiêu (mục tiêu phát sáng) | Chạm cánh cửa, chạm công tắc, chạm đầu Mimi |
| 🧽 **Vuốt / lau** | Giữ và vuốt qua lại trên mục tiêu cho tới khi đầy thanh | Lau khô bé mèo bằng khăn |
| ✋ **Kéo thả** | Kéo đồ vật (hiện ở góc phải) thả vào mục tiêu | Kéo đĩa cá tới bé mèo |

Các ô của dòng Hành động:
- **Mục tiêu**: một nhân vật **đang đứng trên sân khấu** (nhớ cho xuất hiện bằng 🙋 Hiện trước đó), hoặc một đồ vật (cánh cửa, công tắc…, hiện to giữa màn hình).
- **bằng / kéo**: đồ vật cầm trên tay (chỉ với Vuốt và Kéo thả).
- **→ tăng**: chỉ số tăng khi làm xong (🍙 No bụng, 🎈 Vui vẻ, ⚡ Năng lượng, 🧼 Sạch sẽ) và tăng bao nhiêu. Chỉ số tăng **thật** trong game.
- **Lời hướng dẫn**: câu hiện cho người chơi, nên viết rõ động tác, ví dụ “Kéo đĩa cá đến chỗ bé mèo”.

### 📝 Ghi chú
Dùng để ghi chú ý tưởng, đánh dấu đoạn, nhắc việc… Game bỏ qua dòng này.
> Đừng viết chú thích `//` khi sửa tay `story.js`: lần lưu tiếp theo của trình soạn sẽ xóa chúng. Hãy dùng dòng ghi chú.

---

## 5. Sân khấu: nền, nhân vật, hiệu ứng, CG

Bấm **＋ Sân khấu** trên một dòng để gắn thay đổi sân khấu vào dòng đó. Thay đổi xảy ra **ngay trước** khi câu thoại hiện ra. Nếu chỉ muốn đổi sân khấu mà không có lời, hãy dùng dòng loại **🎬 Sân khấu**.

| Thay đổi | Lựa chọn | Lưu ý |
|---|---|---|
| 🖼️ **Nền** | Danh sách ảnh nền, có ảnh nhỏ xem trước | Đổi nền có hiệu ứng mờ dần. Mỗi chương bắt đầu bằng màn đen, nên **dòng đầu tiên nên đặt nền**. |
| 🔊 **Chữ âm thanh** | Chữ tự viết, ví dụ `Cạch… cạch…`, `Khè!` | Hiện chữ to kiểu truyện tranh trên màn hình rồi mờ dần. Game chưa có âm thanh thật, chữ này thay cho tiếng động. |
| ✨ **Hiệu ứng** | 🌧️ Mưa · 🌸 Hoa rơi · 🌠 Sao băng · ⛔ Tắt | Kéo dài cho tới khi đổi sang hiệu ứng khác hoặc chọn **Tắt**. |
| | ⚡ Sấm chớp · ✨ Lóe sáng | Chỉ xảy ra **một lần**. Hiệu ứng nền đang có (ví dụ mưa) vẫn giữ nguyên. |
| 🙋 **Hiện** nhân vật | Nhân vật + vị trí Trái / Giữa / Phải (+ biểu cảm nếu là Mimi) | Nếu nhân vật **đã có** trên sân khấu thì chỉ di chuyển tới vị trí mới. |
| 🙈 **Ẩn** nhân vật | Nhân vật | Trên cùng một dòng, Ẩn chạy trước Hiện, nên có thể "ẩn Kuro, hiện Mochi" trong một dòng. |
| 🎨 **CG** | Danh sách CG · ⛔ Tắt CG | CG phủ lên toàn màn hình và được ghi vào bộ sưu tập của người chơi. **Nhớ tắt CG** ở dòng sau khi xong. |
| 👘 **Trang phục** | Các bộ đồ · ↩️ Đồ thường | Chỉ có hiệu lực **trong chương này**. Hết chương, Mimi tự mặc lại đồ người chơi chọn. |
| 🚩 **Bật cờ** | Tên cờ | Xem mục 6. |
| 🏁 **Kết thúc** | Các kết thúc | Xem mục 6. |

**Mỗi dòng chỉ ẩn được một và hiện được một nhân vật.** Muốn ẩn hai nhân vật, hãy dùng hai dòng Sân khấu liền nhau; người chơi không thấy khác biệt vì các dòng này chạy ngay.

### Ví dụ: mở đầu một cảnh
| # | Loại | Nội dung |
|---|---|---|
| 1 | 💬 Lời dẫn | 🖼️ Nền: Phố Mèo · 🙋 Hiện: Mimi, trái · *"Phố Mèo buổi sáng nhộn nhịp."* |
| 2 | 🎬 Sân khấu | 🙋 Hiện: Bà Mướp, phải |
| 3 | 💬 Bà Mướp | *"Ôi trời… Mimi?!"* |
| 4 | 💬 Mimi (😲 Ngạc nhiên) | *"Bà… biết Mimi ạ?"* |

---

## 6. Lựa chọn, điểm và kết thúc

### 🔀 Lựa chọn
Mỗi câu trả lời có các ô:

| Ô | Ý nghĩa | Khi nào được tính |
|---|---|---|
| Nội dung | Câu người chơi bấm (dùng được `{p}`) | |
| 💞 **Gắn kết** | Điểm quyết định kết thúc của truyện | Chỉ khi xem chương **lần đầu** |
| 💗 **Thân mật** | Điểm thân mật (lên cấp, mở chương mới) | Chỉ khi xem chương **lần đầu** |
| 🚩 **Cờ** | Bật một cờ để dùng về sau | **Mỗi lần** chọn câu này |
| → **Nhảy tới** | Nhãn để nhảy tới. Chọn "⬇ đi tiếp xuống dưới" nếu không cần nhảy. | |

> Nếu người chơi **thoát giữa chương**, điểm 💞 gắn kết đã cộng trong chương đó bị trừ lại. Điểm 💗 thân mật thì không bị trừ.

### Hai loại điểm khác nhau thế nào?
- **💗 Thân mật**: tăng cả khi chơi phần nuôi mèo. Dùng để mở chương (ô "Cần thân mật Lv").
- **💞 Gắn kết**: **chỉ** có từ lựa chọn trong truyện. Cuối truyện, nếu gắn kết ≥ mức cần (đặt ở trang 📚 Danh mục & kết thúc, hiện là **6**) thì người chơi đạt **kết thúc trọn vẹn**.

Trang 📚 Danh mục cho biết **số điểm gắn kết tối đa người chơi đạt được** (hiện là 11). Nếu bạn thêm hoặc bớt câu có 💞, hãy xem lại mức cần cho kết thúc trọn vẹn để nó vẫn đạt được nhưng không quá dễ.

### 🚩 Cờ
Cờ là một "dấu" ghi lại người chơi đã làm gì, ví dụ đã chọn câu vị tha thì bật cờ `selfless`. Về sau dùng dòng **❓ Rẽ nhánh** kiểu "Cờ đã bật" để kiểm tra cờ đó. Tên cờ chỉ dùng chữ không dấu, số và dấu `_`. Ô nhập tên cờ có gợi ý các cờ đã dùng, giúp tránh gõ sai chính tả.

> Các cờ đang dùng trong truyện:
> - `respected`: Mở đầu, người chơi ngồi xuống chìa tay cho mèo ngửi. Chương 4 dùng cờ này để Mimi nhắc lại chuyện đó.
> - `catname_ok`: Mở đầu, người chơi khen cái tên mình đặt dễ thương. Hiện chưa dùng, để dành cho thoại về sau.
> - `selfless`: Chương 7, người chơi chọn câu vị tha. Kết thúc thường ở chương cuối dùng cờ này để đổi lời chia tay.

### 🏁 Kết thúc
- Danh sách kết thúc nằm ở **📚 Danh mục & kết thúc**. Mỗi kết thúc có mã, biểu tượng, tên và mô tả, và được hiện trong 📖 Nhật ký của game.
- Trong chương, gắn **🏁 Kết thúc** vào một dòng để ghi nhận người chơi đã đạt kết thúc đó.
- Đổi mã kết thúc ở trang Danh mục sẽ **tự đổi theo** ở mọi dòng đang dùng mã đó.

---

## 7. Rẽ nhánh: các mẫu hay dùng

Nhãn và lệnh nhảy chỉ hoạt động **trong cùng một chương**.

### Mẫu 1: Hai nhánh rồi nhập lại
Mẫu dùng nhiều nhất trong truyện.

```
🔀 Lựa chọn
   1. "Mình sẽ không để em biến mất đâu."   💞1 💗4 → p
   2. "Dù có chuyện gì, mình vẫn sẽ nhớ em." 💗3    → q
🏷️ p
💬 Mimi: …Hứa nhé?
↪️ Nhảy tới r              ← đừng quên dòng này, nếu không sẽ chạy tiếp vào nhánh q!
🏷️ q
💬 Mimi: Nhớ Mimi… ư?
🏷️ r                       ← hai nhánh gặp lại nhau ở đây
💬 Lời dẫn: Cơn mưa dần ngớt…
```

### Mẫu 2: Một nhánh có thêm đoạn, nhánh kia đi thẳng
```
🔀 Lựa chọn
   1. "Họ đến từ đâu?"                    → a
   2. "Cậu nói vậy có cơ sở không đấy?"   → b
🏷️ b
💬 Kuro: Hừ. Tôi có sổ ghi chép hẳn hoi đây này.
🏷️ a                       ← nhánh b chạy tiếp xuống đây, nhánh a nhảy thẳng tới đây
💬 Kuro: Theo điều tra của tôi…
```

### Mẫu 3: Lựa chọn chỉ để lấy điểm, không rẽ nhánh
Để cả hai câu ở "⬇ đi tiếp xuống dưới". Câu chuyện đi tiếp như nhau, chỉ khác điểm 💞 / 💗.

### Mẫu 4: Rẽ nhánh theo điều kiện
```
❓ Nếu [⭐ Đủ điều kiện kết thúc trọn vẹn] thì nhảy tới true
   … đoạn kết thúc thường …
   🏁 Kết thúc: Lời hứa dưới sao
↪️ Nhảy tới fin
🏷️ true
   … đoạn kết thúc trọn vẹn …
   🏁 Kết thúc: Ở lại bên nhau
🏷️ fin
```

Các điều kiện có sẵn trong dòng ❓ Rẽ nhánh:

| Điều kiện | Đúng khi |
|---|---|
| ⭐ Đủ điều kiện kết thúc trọn vẹn | Gắn kết ≥ mức cần, **hoặc** đã từng có kết thúc thường và thân mật đạt Lv 10 |
| 🚩 Cờ đã bật | Cờ đã được bật ở bất kỳ chương nào trước đó |
| 💞 Gắn kết ít nhất | Tổng điểm gắn kết ≥ số đã nhập |
| 💗 Thân mật ít nhất Lv | Cấp thân mật ≥ số đã nhập |
| 🏁 Đã từng có kết thúc | Người chơi đã từng đạt kết thúc đó |

Nếu cần điều kiện phức tạp hơn, hãy thêm vào `STORY_CONDS` trong `js/story-meta.js`. Phần này cần viết code (xem điều kiện `true_ending` có sẵn ở đó làm mẫu). Điều kiện mới sẽ tự xuất hiện trong ô chọn với dấu ⭐.

---

## 8. Chạy thử và lưu

### ▶ Chạy thử
- **▶ Chạy thử chương** (trên thanh công cụ): mở game ở tab mới và chạy chương đang mở từ đầu.
- **▶ trên một dòng**: chạy từ dòng đó. Nền, nhân vật, hiệu ứng và CG được dựng lại theo các dòng phía trên.
- Chạy thử dùng **kịch bản đang soạn**, nên **không cần lưu trước**. Chế độ này **không ghi vào bản lưu** của bạn (góc trái dưới có nhãn 🧪), nên chơi thử thoải mái.

> Khi chạy từ giữa chương, sân khấu được dựng theo **tất cả** dòng phía trên, kể cả của nhánh không đi qua. Vì vậy nếu hai nhánh đổi nền khác nhau, cảnh có thể hơi lệch so với khi chơi thật. Muốn chắc chắn, hãy chạy từ đầu chương.

### 💾 Lưu
- Góc phải thanh công cụ cho biết trạng thái: **✓ Đã khớp với story.js** hoặc **● Có thay đổi chưa lưu**.
- Nếu còn lỗi, trình soạn sẽ hỏi lại trước khi lưu. Nên sửa hết lỗi rồi mới lưu.
- Sau khi lưu, tải lại trang game (`F5`) để thấy thay đổi.

---

## 9. Thêm ảnh nền, CG, nhân vật mới

Trình soạn tự lấy danh sách từ các file của game. Thêm vào đúng chỗ, tải lại `editor.html`, và lựa chọn mới sẽ xuất hiện trong ô chọn.

| Muốn thêm | Sửa ở đâu |
|---|---|
| **Ảnh nền** | 1. `js/assets.js` → `backgrounds`: thêm khóa, ví dụ `beach: 'assets/backgrounds/beach.webp'` (hoặc `null` nếu chưa có ảnh). <br>2. `js/story-meta.js` → `PH_BG`: thêm tên tiếng Việt và màu tạm, ví dụ `beach: { label: 'Bãi biển', g: '#9ad8ff', deco: [] }`. |
| **CG** | 1. `js/assets.js` → `cg`: thêm khóa. <br>2. `js/story-meta.js` → `CG_INFO`: thêm tên và mô tả để họa sĩ biết cần vẽ gì. |
| **Bé mèo mới** | `js/data.js` → `NPCS` (thêm vào danh sách), và `js/assets.js` → `npcs` (ảnh). |
| **Trang phục** | `js/data.js` → `OUTFITS`. |
| **Đồ vật cho dòng Hành động** | `js/story-meta.js` → `STORY_PROPS`, ví dụ `ball: { icon: '⚽', name: 'Quả bóng' }`. |
| **Nhân vật chỉ có trong truyện** (như bé mèo đen) | `js/story-meta.js` → `STORY_EXTRA_CHARS` (màu lông, màu mắt), ảnh ở `js/assets.js` → `npcs`. |
| **Biểu cảm / hiệu ứng** | Cần sửa cả code vẽ trong game; hãy nhờ lập trình viên. Danh sách nằm ở `STORY_EXPR` / `STORY_FX` trong `js/story-meta.js`. |

Trang **📚 Danh mục & kết thúc** cho biết ảnh nào đã có ảnh thật (✅) và ảnh nào đang dùng ảnh tạm (⏳).

---

## 10. Lỗi thường gặp

Lỗi (⛔) có thể làm game chạy sai, cần sửa. Cảnh báo (⚠️) không làm hỏng game nhưng nên xem lại.

| Thông báo | Nguyên nhân | Cách sửa |
|---|---|---|
| ⛔ Lời thoại / Lời dẫn đang trống | Dòng chưa có chữ | Viết nội dung hoặc xóa dòng |
| ⛔ chưa chọn nhãn để nhảy tới | Dòng Nhảy / Rẽ nhánh chưa chọn đích | Chọn nhãn trong ô |
| ⛔ không có nhãn "x" trong chương này | Nhãn đã bị đổi tên hoặc xóa | Chọn lại nhãn, hoặc tạo lại nhãn đó |
| ⛔ Nhãn "x" trùng với dòng N | Hai nhãn cùng tên trong một chương | Đổi tên một nhãn |
| ⛔ Ảnh nền / CG "x" không có trong assets.js | Khóa ảnh đã bị xóa hoặc đổi tên | Chọn ảnh khác, hoặc thêm lại khóa (mục 9) |
| ⛔ Mã chương trùng / thiếu tiêu đề… | Thông tin chương chưa đủ | Điền ở phần đầu chương |
| ⚠️ Có {x} — chỉ {p} và {c} được thay tự động | Gõ nhầm biến | Sửa thành `{p}` / `{c}`, hoặc bỏ dấu ngoặc nhọn |
| ⚠️ Phía trên chưa có dòng 🙋 Hiện … | Dòng Hành động nhắm vào nhân vật chưa xuất hiện | Thêm 🙋 Hiện nhân vật đó ở dòng trước |
| ⚠️ Không có chỗ nào nhảy tới nhãn "x" | Nhãn thừa | Xóa nhãn, hoặc kiểm tra lại nhánh |
| ⚠️ Biểu cảm chỉ dùng cho Mimi | Đặt biểu cảm cho dòng không có Mimi | Bỏ qua được, game không dùng nó |
| ⚠️ Cấp thân mật thấp hơn chương trước | Thứ tự cấp bị ngược | Kiểm tra lại, vì người chơi vẫn phải xem chương trước |
| ⚠️ Cần N điểm gắn kết nhưng tối đa chỉ đạt M | Kết thúc trọn vẹn không thể đạt | Giảm mức cần hoặc thêm câu có 💞 |
| ⚠️ Kết thúc "x" chưa được dùng | Chưa chương nào ghi nhận kết thúc này | Thêm 🏁 vào chương cuối, hoặc xóa kết thúc |

**Lỗi hay gặp nhất khi viết nhánh:** quên dòng **↪️ Nhảy** ở cuối nhánh thứ nhất (mẫu 1, mục 7), khiến người chơi xem luôn cả nhánh thứ hai. Hãy dùng **📖 Chế độ đọc** hoặc **▶ Chạy thử** cả hai lựa chọn để kiểm tra.

---

## 11. Tra cứu: các trường trong story.js

Trình soạn tạo ra file `js/story.js`. Phần này dành cho khi cần đọc hoặc sửa tay file đó.

### Cấu trúc file
```js
const ENDINGS = { true: { title, icon, desc }, normal: { … } }; // các kết thúc
const BOND_TRUE = 6;                                              // gắn kết cần cho kết thúc trọn vẹn
const STORY = [ { id, no, title, lvl, reward, unlock, script: [ …các dòng… ] }, … ];
```

### Trường của chương
| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | chữ | Mã chương (không dấu, không đổi sau khi phát hành) |
| `no` | chữ | Tên hiển thị |
| `title` | chữ | Tiêu đề |
| `lvl` | số 1–10 | Cấp thân mật cần có |
| `reward` | số | Thân mật thưởng khi xem xong lần đầu |
| `unlock` | chữ | Chữ "Mở khóa: …" (chỉ để hiển thị) |
| `script` | mảng | Các dòng lệnh |

### Trường của dòng lệnh
| Trường | Ví dụ | Ý nghĩa |
|---|---|---|
| `n` | `{ n: 'Trời mưa.' }` | Lời dẫn |
| `s`, `t` | `{ s: 'kuro', t: 'Hừ.' }` | Lời thoại. Không có `s` thì mặc định là Mimi. `s` gồm: `mimi`, `me`, `muop`, `kuro`, `mochi`, `sora`, `luna`, `kitten` (Mimi khi còn là mèo). |
| `as` | `as: '???'` | Tên hiển thị tạm thay cho tên thật của người nói |
| `sfx` | `sfx: 'Cạch… cạch…'` | Chữ âm thanh bay trên màn hình |
| `act`, `obj`, `tool`, `hint`, `stat`, `amt` | `{ act: 'drag', obj: 'kitten', tool: 'fish', hint: 'Kéo đĩa cá…', stat: 'hunger', amt: 40 }` | Hành động: `act` là `tap` / `rub` / `drag`; `obj` là nhân vật hoặc đồ vật; `tool` là đồ cầm trên tay; `stat` là `hunger` / `fun` / `energy` / `clean` |
| `e` | `e: 'happy'` | Biểu cảm Mimi: `normal` `happy` `love` `sad` `angry` `surprised` `sleepy` `sleep` `eat` `sing`. Chỉ có tác dụng khi dòng có `s: 'mimi'` hoặc `show: 'mimi'`. |
| `bg` | `bg: 'street'` | Đổi nền (khóa trong `ASSETS.backgrounds`) |
| `fx` | `fx: 'rain'` | `rain` `sakura` `stars` `none` (kéo dài) · `thunder` `flash` (một lần) |
| `show`, `at` | `show: 'kuro', at: 'right'` | Hiện nhân vật; `at`: `left` `center` `right` (mặc định `center`) |
| `hide` | `hide: 'kuro'` | Ẩn nhân vật |
| `cg` | `cg: 'rain_meeting'` / `cg: null` | Hiện / tắt CG. Không ghi trường này nghĩa là giữ nguyên CG. |
| `outfit` | `outfit: 'kimono'` / `outfit: null` | Trang phục Mimi trong chương / về đồ thường |
| `choice` | `choice: [{ t, bond, aff, set, go }]` | Lựa chọn (xem mục 6) |
| `ask` | `ask: 'player'` / `ask: 'cat'` | Hỏi tên người chơi (`{p}`) / tên đặt cho bé mèo (`{c}`, mặc định Mun) |
| `label` | `label: 'open'` | Nhãn |
| `go` | `go: 'open'` | Nhảy tới nhãn |
| `if` | `if: 'flag:selfless', go: 'x'` | Rẽ nhánh. Điều kiện: `'true_ending'`, `'flag:ten'`, `'bond:6'`, `'lvl:5'`, `'ending:normal'` |
| `set` | `set: 'selfless'` | Bật cờ |
| `ending` | `ending: 'true'` | Ghi nhận kết thúc |
| `note` | `note: '…'` | Ghi chú, game bỏ qua |

### Thứ tự game xử lý một dòng
```
label → note → if → go → bg → fx → outfit → hide → show → cg → e → set → ending → sfx → ask → act → choice → n/t
```
- Dòng có `label`, `note`, `if` hoặc `go` (không kèm `choice`) **chỉ làm việc đó**; các trường khác trên dòng bị bỏ qua.
- Mọi thay đổi sân khấu xảy ra **trước** khi lời thoại hoặc lựa chọn hiện ra.
- Mỗi dòng chỉ nên có **một** trong `ask` / `act` / `choice` / `n` / `t`.

### Khi sửa tay
- Dùng dấu nháy đơn `'…'`. Dấu nháy cong `“…”` trong lời thoại thì thoải mái dùng.
- Mỗi dòng kết thúc bằng dấu phẩy `},`.
- Sau khi sửa tay, mở `editor.html` để kiểm tra lỗi. Nếu trang trắng hoặc không có chương nào, nhiều khả năng file bị lỗi cú pháp; mở Console (`F12`) để xem dòng bị lỗi.

---

## 12. Danh sách kiểm tra trước khi phát hành

- [ ] Thanh công cụ hiện **✅ Không có lỗi**, và các cảnh báo ⚠️ còn lại đều đã xem qua.
- [ ] Mỗi chương đã **▶ Chạy thử** từ đầu tới cuối, thử **mọi lựa chọn** ít nhất một lần.
- [ ] Mỗi nhánh rẽ đều có **↪️ Nhảy** ở cuối (trừ nhánh cuối cùng).
- [ ] CG nào được bật cũng có dòng **⛔ Tắt CG** sau đó.
- [ ] Dòng đầu tiên của mỗi chương có đặt **🖼️ Nền**.
- [ ] Mức gắn kết cho kết thúc trọn vẹn ≤ số tối đa đạt được (xem 📚 Danh mục).
- [ ] Chữ "Mở khóa" của chương khớp với `AREAS` trong `js/data.js`.
- [ ] **Không đổi mã** của chương đã phát hành.
- [ ] Đã **💾 Lưu story.js** (thanh trạng thái hiện **✓ Đã khớp với story.js**).

## 13. Thoại hằng ngày của Mimi (ngoài cốt truyện)

Thoại khi chơi ở nhà / ngoài phố không nằm trong `story.js` mà ở `js/data.js`, phần **THOẠI CỦA MIMI**. Trình soạn kịch bản không sửa phần này — mở file và sửa trực tiếp.

| Biến | Dùng khi |
|---|---|
| `LEVEL_LINES` | Lên cấp thân mật (mỗi cấp một câu) |
| `MIMI_LINES` | Các tình huống: cho ăn, tắm, ngủ, chạm tai/đuôi, mua đồ, đi phố, chào khi quay lại… |
| `INTERACTIONS[].lines` | Câu đáp cho từng tương tác (xoa đầu, nhéo má, ôm…) |
| `CHATTER`, `IDLE_LINES` | Tán gẫu và câu nói lúc rảnh |
| `AREAS[].mimi` | Câu nói khi vào một khu phố |
| `TOPICS` | Các cuộc trò chuyện dài (một lần) |

Thoại đổi theo cấp thân mật bằng cách viết `{ cấp: [câu, câu…] }`. Game lấy **mốc cao nhất không vượt quá cấp hiện tại** rồi chọn ngẫu nhiên một câu:

```js
full: { 1: ['No rồi. Đừng nhét nữa.'], 6: ['No căng rồi… để dành lần sau nhé.'] },
//      Lv 1–5 dùng câu ở mốc 1           Lv 6–10 dùng câu ở mốc 6
```

Các mốc đang dùng: **1** gai góc · **3** khó chịu nhưng hay lỡ lời · **6** lộ ra quan tâm, vẫn ngại · **9** thật lòng, vẫn hay trêu. Thêm mốc mới (ví dụ `8`) là được, không cần sửa code. Trong mọi câu đều dùng được `{p}` (tên người chơi) và `{c}` (tên người chơi đặt cho mèo).

Giọng nhất quán: Mimi xưng **“tôi”**, gọi người chơi là **“cậu”**, hay nói “Hừ”, chối trước rồi mới thừa nhận (“…Không phải tôi chờ đâu”). Mê cá nướng, ghét bông cải và ghét tắm.

## 14. Thêm nội thất và tương tác với đồ vật

Mọi món đồ nằm trong `DECOR` ở `js/data.js`. Thêm một món = thêm một dòng; không cần sửa code.

```js
{ id: 'corner_fridge', slot: 'corner', name: 'Tủ lạnh', icon: '🧊', price: 120, lvl: 2, art: 'fridge',
  use: { name: 'Tủ lạnh — cho Mimi ăn', action: 'feed', at: [-80, 110], pose: 'sit', line: 'useFridge' },
  want: { hunger: 6 } },
```

| Trường | Ý nghĩa |
|---|---|
| `slot` | Ô đặt đồ (xem `DECOR_SLOTS`): `tv`, `corner`, `left`, `right`, `poster`, `shelf`… Mỗi ô chỉ đặt được một món. |
| `price`, `lvl`, `shop` | Giá, cấp thân mật cần, `shop: 'rare'` = bán ở Sạp Đồ Hiếm (mặc định: Nhà Nệm Mèo). `price: 0` = có sẵn. |
| `art` | Hình vẽ sẵn trong `FURNI_ART` (home.js): `tv`, `fridge`, `plant`, `sofa`. Không ghi thì dùng ảnh `ASSETS.decor[id]`, rồi tới `icon`. |
| `use` | Mimi làm gì với món đồ — bỏ trống nếu chỉ để ngắm. |
| `idle` | Mimi tự đến dùng lúc rảnh: `{ day: 1, eve: 3, night: 2 }` (số càng lớn càng hay đến). |
| `want` | Thêm lý do để đến khi chỉ số dưới 30: `{ hunger: 6 }`, `{ energy: 3 }`… |

Các trường trong `use`:

| Trường | Ý nghĩa |
|---|---|
| `name` | Chữ hiện khi rê chuột lên món đồ |
| `action` | Mở chức năng có sẵn: `feed`, `bath`, `sleep`, `wardrobe`, `town`, `play` |
| `at` | Chỗ Mimi đứng khi dùng, lệch so với điểm đặt đồ: `[dx, dy]` (phòng rộng 1600 x 1000) |
| `pose` | `sit` ngồi · `lie` nằm · `back` quay lưng · `sleep` ngủ |
| `stat`, `aff`, `cd` | Cộng chỉ số (`{ fun: 8, energy: -3 }`), điểm thân mật, giây hồi |
| `fx` | Emoji bay lên khi dùng |
| `line` | Khóa câu nói trong `MIMI_LINES` (viết theo cấp thân mật như mục 13) |
| `on` | Số giây món đồ "bật": ti vi sáng màn hình, đồ emoji nhún nhảy |

**Bấm vào món đồ** → Mimi đi tới và dùng nó (hoặc mở chức năng `action`). **Lúc rảnh** Mimi cũng tự tìm đến theo `idle` / `want`.

Thêm **chỗ đặt mới** (ví dụ góc bếp): thêm một dòng vào `DECOR_SLOTS` với `at: [x, y]` (điểm giữa-đáy của món đồ) và một nhóm `<g class="h-slot s-<id>"></g>` trong `roomSVG()` ở `js/home.js`; nhớ thêm món `<id>_none` giá 0 và giá trị mặc định trong `room` của `defaults()` (game.js).

Thêm **hình vẽ mới**: viết một hàm trong `FURNI_ART` (home.js) nhận `(x, y)` và trả về SVG; phần tử có `class="scr"` sẽ sáng lên khi món đồ "bật". Có tranh thật thì chỉ cần khai báo `ASSETS.decor[id]`.

## 15. Đi dạo phố (lựa chọn kiểu visual novel)

Bấm **🚶 Dạo phố** ở nhà → Mimi ra phố, màn hình dùng khung VN: lời dẫn + câu của Mimi, rồi hiện các lựa chọn bên phải. Mọi địa điểm nằm trong `TOWN` ở `js/data.js`:

```js
{
  id: 'konbini', name: 'Cửa hàng tiện lợi', icon: '🏪',
  area: 'street',            // khu vực (AREAS) – khóa theo chương
  bg: 'konbini',             // tên ảnh nền trong ASSETS.backgrounds
  desc: { day: '...', eve: '...', night: '...' }, // lời dẫn theo giờ (hoặc mảng câu)
  mimi: { 1: ['...'], 5: ['...'] },               // câu Mimi theo độ thân mật
  shops: ['konbini'],        // cửa hàng có thể vào (SHOPS)
  go: ['street', 'station'], // nơi có thể đi tiếp
  acts: [{                   // hoạt động tại chỗ
    t: '🍙 Mua cơm nắm ăn thử', cost: 10, cd: 120, lvl: 2,
    stat: { hunger: 15 }, aff: 2,
    lines: [{ n: 'Lời dẫn...' }, { t: { 1: '...', 6: '...' }, e: 'happy' }],
  }],
}
```

- NPC hiện ở nơi có `place` trùng `id` (trong `NPCS`).
- Nơi chưa mở (chương chưa tới) vẫn hiện nhưng bị khóa kèm gợi ý.
- Thêm địa điểm mới: thêm object vào `TOWN.places`, rồi thêm `id` đó vào `go` của nơi khác để đi tới được. Ảnh nền thật đặt vào `ASSETS.backgrounds.<bg>` (chưa có thì game dùng ảnh tạm).
