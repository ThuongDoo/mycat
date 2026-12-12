// ================== DỮ LIỆU GAME ==================
// Mọi nội dung (tương tác, hội thoại, vật phẩm, NPC) nằm ở đây để dễ thêm/sửa.

// Điểm thân mật cần để đạt mỗi cấp (index 0 = cấp 1)
const AFF_LEVELS = [0, 15, 40, 75, 120, 175, 240, 320, 410, 520];
const AFF_TITLES = ['Người lạ', 'Người quen', 'Bạn bè', 'Bạn tốt', 'Bạn thân', 'Tri kỷ', 'Gia đình', 'Không thể thiếu', 'Một nửa', 'Người quan trọng nhất'];

// ================== THOẠI CỦA MIMI ==================
// Tính cách: mèo đen khó chiều — miệng chối, đuôi thì vẫy. Xưng “tôi”, gọi người chơi là “cậu”.
// Thoại đổi theo độ thân mật. Cách viết: { cấp: [các câu] } — game lấy mốc cao nhất ≤ cấp hiện tại,
// rồi chọn ngẫu nhiên một câu. Ví dụ { 1: [...], 6: [...] }: Lv 1–5 dùng câu ở mốc 1, Lv 6–10 dùng mốc 6.
// Các mốc đang dùng:  1 = gai góc (Lv 1–2) · 3 = khó chịu nhưng hay lỡ lời (Lv 3–5)
//                     6 = lộ ra quan tâm, vẫn ngại (Lv 6–8) · 9 = thật lòng, vẫn hay trêu (Lv 9–10)
// {p} = tên người chơi · {c} = tên người chơi đặt cho bé mèo (Mimi ghét tên này… lúc đầu).

// Lời Mimi nói khi lên cấp thân mật
const LEVEL_LINES = {
  2: 'Hừ. Cậu cũng… không tệ như tôi nghĩ. Chỉ một chút thôi.',
  3: 'Tôi cho phép cậu gọi là “bạn”. Đừng có mà vênh mặt lên.',
  4: '…Hôm nay cậu về muộn. Không phải tôi chờ đâu. Chỉ là nhìn ra cửa nhiều lần thôi.',
  5: 'Bạn thân á? …Ừ. Thì cứ cho là vậy đi. Đừng nói với ai.',
  6: '…Từ giờ cậu được chạm vào đuôi tôi. Chỉ mình cậu thôi đấy. Đừng làm tôi hối hận.',
  7: 'Nhà này… có mùi của cậu rồi. Tôi thấy yên tâm. …Đó là lời khen đấy.',
  8: 'Hôm nay cậu đi vắng, tôi chẳng ăn được miếng cá nào. …Cậu chịu trách nhiệm đi.',
  9: 'Tôi không giỏi nói mấy chuyện này. Nhưng… ở cạnh cậu, tôi không muốn biến lại thành mèo nữa.',
  10: '{p}. Tôi có chuyện muốn nói. …Lần này tôi sẽ không quay mặt đi đâu.',
};

// Câu Mimi nói trong các tình huống ở nhà / ngoài phố
const MIMI_LINES = {
  // --- Tương tác ---
  shy: { 1: ['Hả?! Chưa thân đến mức đó đâu!', 'Cậu nghĩ mình là ai vậy hả?', 'Lùi lại. Ba bước.'],
         3: ['…Chưa được. Đợi thêm đi.', 'Từ từ đã… tôi còn chưa quen.'],
         6: ['Cái đó… để sau. Tôi chưa sẵn sàng.'] },
  tired: { 1: ['Mệt. Để tôi yên.'], 6: ['Mệt quá… để tôi nghỉ chút rồi chơi tiếp với cậu.'] },
  unwell: { 1: ['…Người tôi khó chịu. Cậu chăm sóc tôi kiểu gì vậy.'], 6: ['Tôi không khỏe lắm… chăm tôi một chút đi.'] },
  tooMuch: { 1: ['Đủ rồi đấy! Muốn bị cào hả?!', 'HỪ! Chạm nữa là tôi giận thật!'],
             6: ['Bình tĩnh! Tôi đâu có chạy mất mà cậu cứ chạm mãi!'] },
  earNo: { 1: ['Á! Tai mèo nhạy cảm lắm đấy!', 'Đừng có chạm tai! Đồ…!'] },
  ear: { 3: ['…Tai mềm thì sao. Cấm nghịch.', 'Nhột! …Thôi, chạm nhẹ thì được.'],
         6: ['Tai tôi mềm không? …Tôi chỉ hỏi.', '(tai giật giật) …Cậu thích tai mèo lắm hả.'],
         9: ['Cậu là người duy nhất được nghịch tai tôi đấy.'] },
  tailNo: { 1: ['Không được chạm vào đuôi!', 'Đuôi là chỗ riêng tư! Cậu có biết không hả?!'], 3: ['Đ-đuôi thì chưa được! Đợi thêm đi!'] },
  tailPull: { 1: ['HỪ! Đã bảo đừng kéo đuôi tôi mà!'] },
  tail: { 6: ['Chỉ cậu mới được chạm vào đuôi tôi thôi đấy…', 'Đuôi tôi mượt không? …Tôi tự chải đấy.'],
          9: ['(đuôi quấn quanh cổ tay cậu) …Không phải cố ý đâu.'] },

  // --- Ăn uống --- (cấp thấp: không thích bị nhìn lúc ăn; cấp cao: rủ cậu ăn cùng)
  full: { 1: ['No rồi. Đừng nhét nữa.'], 6: ['No căng rồi… để dành lần sau nhé.'] },
  eat: { 1: ['…Tạm được.', 'Măm. …Đừng nhìn tôi ăn.', 'Quay đi chỗ khác rồi tôi mới ăn.'],
         3: ['Ngon. …Tôi nói nhỏ thôi đấy.', 'Măm măm… Đừng nhìn!'],
         6: ['Ngon quá~ …Cảm ơn.', 'Măm măm ♪'],
         9: ['Đồ cậu đưa ăn ngon hơn hẳn. Lạ thật.', 'Măm măm~ Cậu ăn thử một miếng không?'] },
  fav: { 1: ['CÁ!!! …Ý tôi là, ừ, cá. Bình thường.', 'Cá nướng… Hừ, coi như cậu biết điều.'],
         6: ['Cá nướng! Cậu nhớ tôi thích cá à? …Cảm ơn.'],
         9: ['Cá nướng! {p} là nhất! …Câu này không được kể với ai đâu.'] },
  dislike: { 1: ['Bông cải?! Cậu muốn đầu độc tôi à?!', 'Kẻ thù của loài mèo! Mang đi!'] },

  // --- Tắm --- (luật thứ hai: KHÔNG được tắm)
  bathStart: { 1: ['KHÔNG! Luật thứ hai! KHÔNG ĐƯỢC TẮM!', 'Cậu dám…! …Nhanh lên rồi thả tôi ra!'],
               3: ['…Tắm thì tắm. Nhẹ tay thôi đấy.'],
               6: ['Lần này thôi đấy. Nước ấm vào.'],
               9: ['…Được cậu tắm cho thì cũng không tệ lắm. Đừng để bọt vào mắt tôi.'] },
  scrub: { 1: ['Ư… ướt hết rồi…', 'Mau lên!', 'Đừng có chà chỗ đó!'],
           6: ['Hihi, nhột quá~ …Không phải tôi cười!', 'Thơm mùi dâu… cũng được.'],
           9: ['Chà lưng giúp tôi với~', 'Bọt nhiều quá, giống mây ghê.'] },
  bathDone: { 1: ['Xong rồi chứ gì. …Lông tôi mượt hơn thật. Hừ.'], 6: ['Sạch sẽ thơm tho rồi. …Cảm ơn.'],
              9: ['Thơm chưa? Ngửi thử đi. …Đùa đấy, đừng ngửi thật!'] },
  bathSkip: { 1: ['Ơ… chưa kỳ cọ gì mà đã xả nước? …Không phải tôi muốn tắm lâu đâu.'] },

  // --- Ngủ ---
  notSleepy: { 1: ['Tôi chưa buồn ngủ. Cậu đi mà ngủ.'], 6: ['Chưa buồn ngủ… chơi thêm chút nữa đi.'] },
  goodnight: { 1: ['…Ngủ đây. Đừng làm ồn.'], 3: ['Ngủ ngon. …Tôi nói theo phép lịch sự thôi.'],
               6: ['Chúc ngủ ngon, {p}. Zzz…'], 9: ['Ngủ ngon… mơ thấy tôi thì kể lại nhé. Zzz…'] },
  wake: { 1: ['…Sáng rồi à. Hừ.', '*ngáp* …Cá đâu?'], 6: ['Chào buổi sáng. …Cậu dậy trước tôi à. Hiếm ghê.'],
          9: ['Chào buổi sáng, {p} ☀️ …Mặt tôi có dính gì không? Sao cậu nhìn mãi.'] },
  sleepTalk: { 1: ['Ưm… đang ngủ mà…', 'Zzz… cá… zzz', '*trở mình*', 'Năm phút nữa thôi…'],
               9: ['Zzz… {p}… đừng đi…', 'Ưm… xoa đầu thêm đi… zzz'] },

  // --- Tủ đồ, trang trí, mua sắm ---
  dress: { 1: ['…Mặc thử thôi. Không phải tôi thích.', 'Hợp không? …Đừng trả lời.'], 3: ['Cái này… cũng được. Cậu chọn khéo đấy.'],
           6: ['Xinh không? …Nói thật đi.', 'Đồ mới! …Ý tôi là, cảm ơn.'], 9: ['Mặc cho cậu ngắm đấy. Ngắm kỹ vào.'] },
  decor: { 1: ['Hừm. Phòng đỡ chán hơn rồi.', '…Chỗ này đặt cũng hợp lý.'],
           6: ['Phòng mình đẹp hơn rồi. …“Phòng mình” là phòng tôi với cậu đấy.'], 9: ['Nhà mình xinh ghê. Ở đây mãi cũng được.'] },
  shopBuy: { 1: ['…Mua cho tôi à? Hừ. Nhận thì nhận.', 'Tiêu tiền hoang thế. …Cảm ơn.'], 6: ['Waa— ý tôi là, cảm ơn.', 'Tôi thích cái này. Cậu chọn khéo đấy.'] },

  // --- Đi phố, trò chơi ---
  tiredOut: { 1: ['Mệt. Không đi đâu hết.'], 6: ['Mệt quá… cho tôi nghỉ chút đã.'] },
  home: { 1: ['Về rồi. Chân mỏi. Cậu bóp chân cho tôi đi.', 'Đi phố cũng… không tệ.'], 6: ['Về nhà rồi! Đi chơi vui ghê. …Lần sau đi tiếp nhé.'],
          9: ['Đi đâu cũng vui, nhưng về nhà với cậu vẫn là nhất.'] },
  npcFriend: { 1: ['{npc} à… cũng được.', 'Cậu thân với họ làm gì. …Thôi, kệ cậu.'],
               6: ['{npc} tốt bụng ghê. …Nhưng đừng thân hơn tôi đấy.', 'Phố Mèo cũng ấm áp ra phết.'] },
  gameGood: { 1: ['…Cậu cũng giỏi đấy. Một chút.'], 6: ['Giỏi ghê! Tôi phục cậu luôn. …Chỉ hôm nay thôi.'] },
  gameOk: { 1: ['Kém. Lần sau chơi lại.'], 6: ['Vui mà. Lần sau chơi tiếp nhé.'] },

  // --- Khi bấm vào Mimi trong phòng (theo chỗ cô ấy đang ngồi) ---
  atBowl: { 1: ['…Nhìn gì. Tôi ăn thì quay lưng là chuyện của tôi.', 'Bát trống rồi. Cậu tự hiểu đi.'],
            6: ['Ăn cùng tôi không? …Ngồi xuống đây.'], 9: ['Có cậu ngồi cạnh thì cơm cũng ngon hơn. …Đó là sự thật khoa học.'] },
  atWindow: { 1: ['Đang ngắm chim. Có việc gì?', 'Đừng che nắng của tôi.'], 3: ['Ngoài kia có con chim sẻ béo ghê. …Không, tôi không định bắt nó.'],
              6: ['Ngồi đây nhìn ra phố… thấy yên yên.', 'Cậu cũng ngồi xuống đi. Chỗ này đủ cho hai người.'] },
  atRain: { 1: ['…Mưa.'], 3: ['…Mưa giống hôm đó nhỉ.'], 9: ['…Mưa giống hôm đó nhỉ. Nhưng giờ tôi không còn ở ngoài kia nữa.'] },
  atSun: { 1: ['Chỗ có nắng là của tôi. Đi chỗ khác.', '…Ấm. Đừng làm phiền.'], 6: ['Nắng ấm ghê… nằm xuống đây với tôi một chút không?'] },
  atBed: { 1: ['Ổ của tôi. Cấm ngồi.', '*ngáp* …Có chuyện gì?'], 6: ['Ổ này êm lắm. …Cậu chọn khéo đấy.'], 9: ['Lại đây, tôi nhường cậu một góc. Góc nhỏ thôi.'] },
  atCushion: { 1: ['Đang nghỉ. Nói nhanh lên.'], 6: ['Đệm này vừa khít người tôi. Cậu muốn ngồi thì… ngồi sát vào.'] },
  atRug: { 1: ['Hừm? Gọi tôi à?', 'Gì đấy?'], 3: ['Đến rồi à. …Tôi không có ngồi chờ.'], 6: ['Cậu gọi tôi? …Tôi cũng đang định gọi cậu.'], 9: ['{p}~ Chơi với tôi đi.'] },
  atDoor: { 1: ['…Cậu đi đâu đấy? Không phải tôi muốn đi theo đâu.', 'Ngoài phố hôm nay chắc có cá nướng.'], 6: ['Ra phố đi! Tôi muốn ăn cá nướng tiệm Bà Mướp.'] },

  // --- Dùng đồ trong phòng (khóa "line" của món đồ trong DECOR) ---
  useTv: { 1: ['…Tôi không xem đâu. Chỉ là tình cờ ngồi đây thôi.', 'Chương trình nấu cá. …Đừng chuyển kênh.'],
           6: ['Ngồi xuống xem cùng tôi đi. Chỗ này còn trống.', 'Phim này buồn quá… Không phải tôi khóc. Bụi bay vào mắt.'] },
  useRadio: { 1: ['…Nhạc gì mà ồn thế. Vặn nhỏ… à, để nguyên đi.'], 6: ['♪ Bài này hay ghê. Mở lại lần nữa nhé.'] },
  usePlant: { 1: ['Cái lá này cứ đung đưa trêu tôi!', 'Hừ! Bắt được rồi!'], 6: ['…Đừng nhìn. Bản năng mèo thôi.'] },
  useFridge: { 1: ['Tủ lạnh có cá không? …Tôi chỉ hỏi.', 'Mở ra đi. Tôi nghe thấy tiếng cá gọi.'], 6: ['Ăn gì đây ta~ Cậu chọn đi.'] },
  useSofa: { 1: ['Chỗ này của tôi. Cậu ngồi đất đi.'], 6: ['Sofa êm quá… Ngồi cạnh tôi cũng được. Một chút thôi.'] },
  usePiano: { 1: ['…Đừng cười. Mèo chỉ bấm được mấy phím thôi.'], 6: ['♪ Bài này tôi tập cả tuần đấy. Nghe cho kỹ.'] },
  useBear: { 1: ['Con gấu này… cũng mềm. Không phải tôi thích đâu.'], 6: ['Ôm gấu cho ấm. …Nhưng cậu ấm hơn.'] },
  useFish: { 1: ['…', 'Con cá đỏ kia béo ghê.', '(nhìn chằm chằm không chớp mắt)'], 6: ['Tôi chỉ ngắm thôi! Không ăn đâu! …Chắc vậy.'] },

  // --- Khi người chơi quay lại game ---
  welcome: { 1: ['…Về rồi à. Cá đâu?', 'Hừ. Cậu đi lâu thế.'], 3: ['Về rồi à. …Không phải tôi ngồi chờ ở cửa đâu.'],
             6: ['{p} về rồi! …Ý tôi là, ừ, chào.', 'Cậu về muộn. Tôi đói rồi đấy.'],
             9: ['{p}! Tôi nhớ cậu… à, nhớ cá cậu mua. Cả hai.'] },
};

// ---------------- Tương tác ----------------
// lines: thoại theo cấp thân mật (xem cách viết ở đầu phần THOẠI). lvl: cấp cần để mở tương tác.
const INTERACTIONS = [
  { id: 'pat', name: 'Xoa đầu', icon: '🤚', lvl: 1, aff: 2, cd: 8, fun: 4, energy: 0, expr: 'love', anim: 'squish', fx: '💕', fxN: 3,
    lines: { 1: ['…Hừ. Chỉ được ba giây thôi.', 'Ai cho cậu xoa đầu tôi?! …Thôi, xoa thì xoa nhanh lên.', '(tai cụp xuống) …Không phải dễ chịu đâu. Là tai tự cụp.'],
             3: ['…Thêm chút nữa cũng được. Đừng có hiểu lầm.', 'Rừ… rừ… T-tôi không có kêu!', 'Cậu xoa đầu… cũng tạm được.'],
             6: ['…Ừm. Chỗ đó. Đúng chỗ đó.', 'Hôm nay cậu chưa xoa đầu tôi lần nào đấy. …Tôi chỉ nhắc thôi.', 'Rừ rừ… lần này là tôi kêu thật. Vừa lòng chưa.'],
             9: ['Tay cậu ấm quá… để yên đó thêm chút nữa đi.', 'Cả ngày tôi chỉ chờ lúc này thôi. …Nói vậy được chưa.', 'Rừ rừ~ …Đừng cười. Cậu cũng thích mà.'] } },
  { id: 'poke', name: 'Nhéo má', icon: '👌', lvl: 1, aff: 1, cd: 6, fun: 2, energy: 0, expr: 'surprised', then: 'angry', anim: 'pinch', blush: true, fx: '❗', fxN: 1,
    lines: { 1: ['Á! Má tôi đâu phải đồ chơi!', 'Nhéo nữa là tôi cào đấy.', 'Hừ! Cậu muốn ăn vuốt mèo không?'],
             3: ['…Lại nhéo. Cậu rảnh quá hả.', 'Má tôi mềm thì sao? Đâu phải của cậu.', 'Nhéo nhẹ thôi… ý tôi là ĐỪNG nhéo!'],
             6: ['Hừm… nhột. Nhéo thêm cái nữa là tôi nhéo lại đấy.', 'Cậu thích má tôi lắm à? …Hừ.', '(phồng má) …Vậy đó. Vừa lòng chưa.'],
             9: ['Đến lượt tôi nhéo lại! …Hihi. Má cậu cũng mềm ghê.', 'Nhéo thì nhéo, nhưng phải xoa lại đấy.', 'Lại nhéo… cậu thích tôi lắm hả? …Tôi biết rồi.'] } },
  { id: 'wave', name: 'Vẫy tay chào', icon: '👋', lvl: 1, aff: 1, cd: 10, fun: 2, energy: 0, expr: 'normal', anim: 'wave', fx: '✨', fxN: 2,
    lines: { 1: ['…Ừ. Chào.', 'Vẫy gì mà vẫy. Tôi thấy cậu rồi.', 'Hừ. Chào.'],
             3: ['…Chào. (vẫy đuôi một cái)', 'Hôm nay cậu thế nào? …Tôi hỏi cho có thôi.'],
             6: ['Cậu về rồi à. …Tôi không có chờ.', 'Chào. Hôm nay nhớ mua cá đấy.'],
             9: ['Cậu đây rồi! …Ý tôi là, ừ, chào.', 'Mỗi lần cậu vẫy tay là đuôi tôi tự vẫy theo. Phiền ghê.'] } },
  { id: 'tickle', name: 'Cù lét', icon: '✋', lvl: 2, aff: 3, cd: 15, fun: 8, energy: 3, expr: 'happy', anim: 'bounce', fx: '😆', fxN: 2,
    lines: { 1: ['Kh-không được! Dừng lại! Hahaha— Hừ!', 'Cậu dám…! Ha… haha… tôi sẽ trả thù!'],
             3: ['Hahaha! Đồ ăn gian! Nhớ đấy!', 'Kyaa—! Đ-đừng có cù bụng mèo!'],
             6: ['Hahaha… cậu biết hết chỗ nhột của tôi rồi. Không công bằng!', 'Thôi… thôi mà… tôi chịu thua rồi! Hahaha!'],
             9: ['Hahaha! Lần sau tôi cù cậu cho cậu biết tay!', 'Hết thở nổi rồi… Hihi. …Cậu không được kể với ai là tôi cười như thế.'] } },
  { id: 'highfive', name: 'Đập tay', icon: '🙌', lvl: 2, aff: 3, cd: 15, fun: 6, energy: 2, expr: 'happy', anim: 'cheer', fx: '✨', fxN: 4,
    lines: { 1: ['…Đập tay á? Trẻ con quá. …Thôi, một lần.', 'Hừ. Bàn tay cậu to thế để làm gì.'],
             3: ['Ừ, được rồi. Đập tay. …Vui hơn tôi tưởng.', 'Mạnh lên chứ! Cậu yếu xìu à?'],
             6: ['Đội tôi với cậu… không tệ.', 'Đập tay! …Hừ, tôi chỉ chiều cậu thôi.'],
             9: ['Cặp đôi mạnh nhất Phố Mèo. …Tôi nói “cặp đôi” à? Quên đi.', 'Đập tay rồi… nắm luôn được không. Không được thì thôi.'] } },
  { id: 'compliment', name: 'Khen ngợi', icon: '🌟', lvl: 2, aff: 3, cd: 20, fun: 5, energy: 0, expr: 'love', blush: true, fx: '🌟', fxN: 3,
    lines: { 1: ['…Nịnh à? Không ăn thua đâu.', 'Tôi biết mình đẹp rồi. Không cần cậu nói.'],
             3: ['D-dễ thương cái gì! …Nói lại lần nữa xem.', 'Hừ. Khen mãi cũng chẳng được thêm cá đâu.'],
             6: ['…Cậu nói thật à? …Tôi nhớ đấy.', 'Đừng khen nữa… tai tôi nóng hết rồi.'],
             9: ['Chỉ khi cậu khen, tôi mới thấy mình đẹp thật. …Đó, tôi nói rồi đấy.', 'Khen nữa đi. Tôi không chán đâu. …Đùa thôi. Nhưng cứ khen.'] } },
  { id: 'hug', name: 'Ôm', icon: '🤗', lvl: 3, aff: 5, cd: 25, fun: 8, energy: 0, expr: 'love', anim: 'squish', blush: true, fx: '💞', fxN: 5,
    lines: { 3: ['Ơ… ôm á?! …Ba giây. Đếm đi.', '…Cậu ấm quá. Đó là lý do duy nhất.'],
             6: ['…Thêm một chút nữa. Một chút thôi.', 'Cậu có mùi nắng. …Tôi thích mùi nắng. Chỉ vậy thôi.'],
             9: ['Không buông ra đâu. Cậu chịu khó đi.', 'Giá mà đêm mưa nào cũng được ôm như thế này…'] } },
  { id: 'sing', name: 'Hát cùng nhau', icon: '🎵', lvl: 4, aff: 5, cd: 30, fun: 10, energy: 5, expr: 'happy', anim: 'sway', fx: '🎵', fxN: 6, special: 'sing',
    lines: { 3: ['♪ …Hừm hừm… ♪ Đừng nhìn! Tôi chỉ ngân nga thôi!'],
             6: ['♪ Mèo đen đi lạc, gõ cửa đêm mưa~ ♪ …Bài tôi tự nghĩ đấy.'],
             9: ['♪ Có cậu bên cạnh, trời mưa cũng hóa nắng~ ♪ …Hát cùng tôi đi chứ.'] } },
  { id: 'dance', name: 'Nhảy múa', icon: '💃', lvl: 5, aff: 6, cd: 35, fun: 12, energy: 10, expr: 'happy', anim: 'dance', fx: '🎶', fxN: 5,
    lines: { 3: ['Nhảy á?! …Chỉ xoay một vòng thôi đấy!', 'Đừng có cười! Mèo không sinh ra để nhảy!'],
             6: ['Một, hai, ba… cậu giẫm chân tôi rồi! …Lại lần nữa.'],
             9: ['Điệu nhảy này… tôi chỉ nhảy cho mình cậu xem thôi.'] } },
  { id: 'photo', name: 'Chụp ảnh', icon: '📸', lvl: 6, aff: 6, cd: 40, fun: 8, energy: 2, expr: 'happy', anim: 'cheer', fx: '✨', fxN: 3, special: 'photo',
    lines: { 6: ['Chụp nhanh lên. Tôi không tạo dáng đâu. …Được rồi, một kiểu thôi.', 'Xóa tấm vừa rồi đi! Tôi nhắm mắt!'],
             9: ['Thêm một tấm vào album của hai đứa mình.', 'Tạo dáng tai mèo nè. …Chỉ cho cậu xem thôi đấy.'] } },
  { id: 'story', name: 'Kể chuyện', icon: '📖', lvl: 7, aff: 7, cd: 50, fun: 6, energy: 0, expr: 'happy', special: 'story', fx: '📖', fxN: 1,
    lines: { 6: ['Kể chuyện đi. Tôi đang… hơi buồn ngủ thôi.'] } },
  { id: 'hold', name: 'Nắm tay', icon: '🤝', lvl: 8, aff: 8, cd: 50, fun: 6, energy: 0, expr: 'love', blush: true, fx: '💗', fxN: 4,
    lines: { 6: ['…Tay cậu.', 'Đừng nhìn tôi. Nhìn đường kìa.'],
             9: ['Đừng buông tay tôi nhé.', 'Cứ nắm như vậy… lâu thêm một chút.'] } },
  { id: 'stargaze', name: 'Ngắm sao', icon: '🌠', lvl: 9, aff: 10, cd: 70, fun: 10, energy: 0, expr: 'love', special: 'stargaze',
    // câu đầu nói trước, sau đó chọn ngẫu nhiên một câu
    lines: { 9: ['Nhìn kìa, sao băng! Mau ước đi!', 'Tôi ước… à không, không nói đâu. Nói ra mất thiêng.', 'Đêm mưa đó tôi cũng ước một điều. Giờ thì… thành thật rồi.'] } },
];

// Câu chuyện khi dùng "Kể chuyện" (người chơi kể, câu cuối là Mimi)
const STORIES = [
  ['Ngày xửa ngày xưa, có một chú mèo con muốn bay lên mặt trăng…', 'Chú leo lên mái nhà cao nhất mỗi đêm…', 'Rồi một hôm, mặt trăng cúi xuống và nói: "Lên đây chơi với ta nào!"', 'Mèo mà đòi lên mặt trăng… ngốc thật. …Kể lại đoạn mặt trăng cúi xuống đi.'],
  ['Ở một thị trấn xa xôi, có tiệm bánh chỉ mở cửa lúc nửa đêm…', 'Ai ăn bánh ở đó sẽ mơ một giấc mơ thật đẹp.', 'Nghe xong tôi đói rồi. Cậu chịu trách nhiệm đi.'],
  ['Có một cô bé tai mèo luôn chờ ai đó bên khung cửa sổ…', 'Cuối cùng người ấy cũng đến, và cô bé không còn cô đơn nữa.', '…Câu chuyện này giống ai đó ghê. Không phải tôi đâu. …Kể tiếp đi.'],
  ['Có một chú mèo đen bị gọi bằng đủ thứ tên…', 'Mực, Than, Bé Đen… chẳng ai hỏi tên thật của nó.', 'Cho đến một ngày, có người chịu ngồi xuống và hỏi.', 'Hừ. Ai bảo cậu kể chuyện của tôi. …Nhưng kết thúc hay đấy.'],
];

// ---------------- Hội thoại với Mimi ----------------
// Mỗi node: t (lời), who ('mimi' | 'me' | 'npc' | 'narr'), expr, c (lựa chọn), next, end, reward
// Lựa chọn: t, go, aff (điểm thân mật), friend (điểm NPC), need (id đồ ăn cần có), reward
const TOPICS = [
  { id: 'intro', title: 'Bạn cùng nhà', icon: '🌱', lvl: 1, start: 'a', nodes: {
    a: { t: 'Này. Ở chung với tôi… có phiền cậu không? Tôi chỉ hỏi để biết thôi.', expr: 'sad',
         c: [{ t: 'Không phiền chút nào', aff: 3, go: 'b' }, { t: 'Hơi phiền… vì em ăn hết cá', aff: 1, go: 'c' }] },
    b: { t: 'Hừ. Biết thế là được.', expr: 'love', next: 'd' },
    c: { t: 'Tôi chỉ ăn… có ba con thôi! Mà là cậu mua ít quá đấy!', expr: 'angry', next: 'd' },
    d: { t: 'Nhớ ba luật của tôi đấy. Cho ăn, không tắm, và… thỉnh thoảng xoa đầu.', expr: 'normal', end: true },
  } },
  { id: 'hobby', title: 'Sở thích', icon: '🎨', lvl: 2, start: 'a', nodes: {
    a: { t: 'Cậu muốn biết tôi thích làm gì à? …Tò mò ghê.', c: [{ t: 'Ừ, kể đi', aff: 2, go: 'b' }, { t: 'Để tôi đoán… ngủ cả ngày?', aff: 1, go: 'c' }] },
    c: { t: 'Ngủ là việc quan trọng! Mèo ngủ mười bốn tiếng là bình thường.', expr: 'angry', next: 'b' },
    b: { t: 'Tôi thích nằm chỗ nắng chiếu qua cửa sổ. Rồi nhìn chim sẻ đậu ngoài lan can.', expr: 'happy', next: 'd' },
    d: { t: '…Và thỉnh thoảng nghe cậu hát dở tệ lúc tắm. Đừng hỏi sao tôi biết.', expr: 'normal', end: true },
  } },
  { id: 'food', title: 'Món ăn yêu thích', icon: '🐟', lvl: 3, start: 'a', nodes: {
    a: { t: 'Đố cậu, món tôi thích nhất là gì?', c: [{ t: 'Cá nướng!', aff: 4, go: 'b' }, { t: 'Bánh pudding!', go: 'c' }, { t: 'Bông cải xanh?', go: 'd' }] },
    b: { t: 'Hừ… đoán dễ quá. Thôi được, coi như cậu hiểu tôi một chút.', expr: 'love', next: 'e' },
    c: { t: 'Pudding cũng ngon… nhưng sao bằng cá được.', expr: 'normal', next: 'e' },
    d: { t: 'Cậu muốn bị cào không. Bông cải là kẻ thù của loài mèo.', expr: 'angry', next: 'e' },
    e: { t: 'Cá nướng tiệm Bà Mướp là nhất. Mua cho tôi thì… tôi sẽ cân nhắc vui vẻ cả tuần.', expr: 'happy', end: true },
  } },
  { id: 'town', title: 'Hàng xóm Phố Mèo', icon: '🏘️', lvl: 3, start: 'a', nodes: {
    a: { t: 'Cậu ra phố gặp ai chưa? Hàng xóm ở đây… phiền phức lắm.', c: [{ t: 'Kể tôi nghe về họ đi', aff: 2, go: 'b' }, { t: 'Tôi chỉ cần Mimi thôi', aff: 3, go: 'c' }] },
    c: { t: 'Đ-đồ ngốc… nói thế ai mà không ngại chứ!', expr: 'love', next: 'b' },
    b: { t: 'Bà Mướp thì tốt, nhưng cứ gọi tôi là “bé Mực”. Kuro lúc nào cũng làm mặt ngầu, nhìn là thấy ghét. …Nhưng cậu ta cũng không xấu.', expr: 'normal', next: 'd' },
    d: { t: 'Ở công viên có Mochi ham ăn và Sora hay đọc thơ. Đừng có thân với họ hơn tôi đấy.', expr: 'angry', end: true },
  } },
  { id: 'fear', title: 'Điều Mimi sợ', icon: '⛈️', lvl: 4, start: 'a', nodes: {
    a: { t: 'Này… cậu có sợ cái gì không?', expr: 'sad', c: [{ t: 'Tôi sợ cô đơn', aff: 3, go: 'b' }, { t: 'Không, tôi chẳng sợ gì', aff: 1, go: 'c' }] },
    b: { t: '…Tôi cũng vậy. Hồi lang thang ngoài phố, đêm nào cũng dài lắm.', expr: 'sad', next: 'd' },
    c: { t: 'Ghê nhỉ. Tôi thì ghét sấm… và cái máy hút bụi. Nó là quái vật.', expr: 'surprised', next: 'd' },
    d: { t: 'Nhưng mà… có cậu ở đây thì cũng đỡ. Chỉ đỡ một chút thôi.', expr: 'love', end: true },
  } },
  { id: 'dream', title: 'Ước mơ', icon: '☕', lvl: 5, start: 'a', nodes: {
    a: { t: 'Cậu biết không, tôi có một ước mơ. …Đừng cười.', c: [{ t: 'Ước mơ gì vậy?', aff: 2, go: 'b' }] },
    b: { t: 'Mở một quán cà phê mèo. Mèo hoang nào ghé cũng có cá ăn, có chỗ trú mưa.', expr: 'happy',
         c: [{ t: 'Nghe tuyệt quá, tôi sẽ phụ Mimi!', aff: 4, go: 'c' }, { t: 'Mimi sẽ ăn hết cá mất', aff: 2, go: 'd' }] },
    c: { t: 'Thật hả?! …Vậy cậu làm chủ quán. Tôi làm… người nếm thử cá.', expr: 'love', end: true },
    d: { t: 'Không có! …Chỉ một nửa thôi. Nhưng có cậu phụ thì chắc quán đông khách.', expr: 'angry', end: true },
  } },
  { id: 'past', title: 'Ngày xưa', icon: '🌧️', lvl: 7, start: 'a', nodes: {
    a: { t: 'Hôm nay… tôi kể cậu nghe chuyện hồi trước nhé. Chỉ lần này thôi.', expr: 'sad', next: 'b' },
    b: { t: 'Sau khi lạc mất người chủ cũ, tôi lang thang khắp Phố Mèo. Trời mưa thì ngồi trú trước tiệm Bà Mướp.', expr: 'sad', next: 'c' },
    c: { t: 'Ai đi qua cũng đặt cho tôi một cái tên. Mực, Than, Bé Đen… Chẳng ai hỏi tên thật của tôi cả.', expr: 'sad',
         c: [{ t: 'Tên thật của em là Mimi. Tôi nhớ mà', aff: 6, go: 'e' }, { t: 'Chắc em đã cô đơn lắm', aff: 4, go: 'd' }] },
    d: { t: '…Ừ. Nhưng giờ thì đỡ rồi. Đừng nhìn tôi bằng ánh mắt thương hại đó.', expr: 'normal', end: true },
    e: { t: '…Cậu nhớ thật à. …Hứa là đừng bao giờ quên đấy.', expr: 'love', end: true },
  } },
  { id: 'secret', title: 'Bí mật nhỏ', icon: '🤫', lvl: 8, start: 'a', nodes: {
    a: { t: 'Cậu… giữ bí mật được không?', c: [{ t: 'Tất nhiên rồi', aff: 2, go: 'b' }] },
    b: { t: 'Mỗi tối khi cậu ngủ, tôi hay ngồi ở cuối giường nhìn cậu một lúc rồi mới ngủ.', expr: 'love',
         c: [{ t: 'Thật á? Dễ thương quá', aff: 4, go: 'c' }, { t: 'Hơi đáng sợ đó Mimi…', aff: 1, go: 'd' }] },
    c: { t: 'Đ-đừng cười! Tại… nghe cậu thở đều thì tôi mới ngủ được.', expr: 'love', end: true },
    d: { t: 'Hừ! Tôi chỉ canh cho cậu khỏi bị muỗi cắn thôi!', expr: 'angry', end: true },
  } },
  { id: 'heart', title: 'Lời thật lòng', icon: '💌', lvl: 10, start: 'a', nodes: {
    a: { t: '{p}. Tôi có chuyện quan trọng muốn nói. …Đứng yên đó.', expr: 'normal', next: 'b' },
    b: { t: 'Từ đêm cậu mở cửa, ngày nào của tôi cũng ấm. Được cậu cho ăn, được xoa đầu, được đi dạo cùng…', expr: 'love', next: 'c' },
    c: { t: 'Tôi muốn ở lại đây mãi. Ở bên cậu. …Cậu cũng muốn vậy, đúng không?', expr: 'love',
         c: [{ t: 'Mãi mãi luôn, Mimi à', aff: 10, go: 'd' }, { t: 'Tôi hứa', aff: 10, go: 'd' }] },
    d: { t: '…Hừ. Biết ngay mà. Đây, quà tôi tự làm. Cấm chê xấu.', expr: 'happy', reward: { item: 'poster_heart' }, end: true },
  } },
];

// Tán gẫu ngẫu nhiên (lặp lại được) — theo cấp thân mật
const CHATTER = {
  1: ['…Nhìn gì? Tôi đang ngắm chim.', 'Hôm nay cá đâu?', 'Cậu ồn ào quá. …Nói tiếp đi, tôi nghe.', 'Đừng có ngồi chỗ của tôi. Chỗ có nắng là của tôi.'],
  3: ['Hôm qua tôi mơ thấy con cá to bằng cái nhà. …Đừng cười.', 'Kuro hôm nay lại làm mặt ngầu. Phát ghét.', 'Cậu thích chó hay mèo? …Chọn cho kỹ vào.', 'Bà Mướp lại gọi tôi là bé Mực. Tôi sắp chịu hết nổi rồi.'],
  6: ['Nếu tôi biến lại thành mèo, cậu có còn nuôi không? …Tôi hỏi cho vui thôi.', 'Hôm nay cậu đi đâu mà lâu vậy. …Không phải tôi đếm giờ đâu.', 'Ở cạnh cậu, thời gian trôi nhanh kỳ lạ.', 'Mưa rồi kìa… Mưa giống hôm đó nhỉ.'],
  9: ['Sau này mình đi biển nhé. Tôi không sợ nước đâu. …Chắc vậy.', '{p}. Không có gì. Chỉ muốn gọi tên cậu thôi.', 'Cậu có biết tôi thích cậu nhiều cỡ nào không? …Không nói đâu. Tự đoán đi.', 'Cái tên {c} ấy… nghe mãi cũng quen tai rồi.'],
};

// Câu nói tự nhiên khi Mimi rảnh — theo cấp thân mật
const IDLE_LINES = {
  hunger: { 1: ['Đói rồi. Luật thứ nhất đâu?', 'Bát của tôi trống trơn kìa. Cậu không thấy à?'], 6: ['Đói quá… cho tôi ăn đi mà. …“Mà” là lỡ miệng thôi.', 'Bụng kêu rồi. Nghe thấy không?'] },
  clean: { 1: ['…Lông tôi bết rồi. KHÔNG phải tôi muốn tắm đâu nhé.', 'Ư… hơi dơ. Chỉ hơi thôi.'], 6: ['Hôm nay… tắm cũng được. Chỉ hôm nay thôi.'] },
  energy: { 1: ['Buồn ngủ… đừng làm phiền.', '*ngáp* …Cậu không thấy gì hết.'], 6: ['Mắt díp lại rồi… cho tôi mượn vai cậu năm phút.'] },
  fun: { 1: ['Chán. Cậu làm gì đi chứ.', 'Không ai chơi với tôi hết. …Không phải tôi cần.'], 6: ['Chơi với tôi đi. …Tôi nói thẳng rồi đấy.'] },
  happy: { 1: ['…', 'Hừm.', '(liếc cậu một cái rồi quay đi)'],
           3: ['Hôm nay trời đẹp. …Đi đâu đó không?', 'Thử xoa đầu tôi xem. …Thử thôi.', '(đuôi vẫy nhẹ)'],
           6: ['Nya~ …Cậu không nghe thấy gì cả.', 'Ra phố không? Tôi muốn ăn cá nướng.', '♪ Hừm hừm~ ♪'],
           9: ['Ở cạnh cậu là đủ rồi.', '{p}~ …Gọi vậy thôi.', '♪ La la~ ♪ …Hát cùng tôi đi.'] },
};

// ---------------- Căn phòng (màn hình chính) ----------------
// Mimi ngồi/nằm ở một trong các chỗ này. x, y: chỗ chân Mimi chạm sàn (% của căn phòng 1600x1000).
// pose: sit (ngồi) · lie (nằm sấp) · back (ngồi quay lưng) · sleep (cuộn tròn ngủ)
// greet: câu nói khi bấm vào Mimi ở chỗ này (khóa trong MIMI_LINES)
// when: giờ trong ngày cô ấy thích chỗ này { day 6–17h, eve 17–21h, night 21–6h }: trọng số
const HOME_SPOTS = [
  { id: 'rug', name: 'Thảm', x: 37, y: 82, pose: 'sit', greet: 'atRug', when: { day: 2, eve: 2, night: 1 } },
  { id: 'sun', name: 'Vệt nắng', x: 31, y: 66, pose: 'lie', greet: 'atSun', when: { day: 4 } },
  { id: 'window', name: 'Bên cửa sổ', x: 24.5, y: 50, pose: 'back', greet: 'atWindow', when: { day: 1, eve: 3, night: 2 } },
  { id: 'cushion', name: 'Đệm lười', x: 18.5, y: 85, pose: 'lie', greet: 'atCushion', when: { day: 1, eve: 2, night: 2 } },
  { id: 'bed', name: 'Ổ nệm', x: 81, y: 67, pose: 'lie', greet: 'atBed', when: { night: 3 } },
  { id: 'bowl', name: 'Bát ăn', x: 24, y: 94, pose: 'sit', greet: 'atBowl', when: {} },
  { id: 'door', name: 'Cửa ra vào', x: 7.5, y: 50, pose: 'sit', greet: 'atDoor', when: {} },
];

// ---------------- Ngoại hình ----------------
const HAIRS = [
  { id: 'pink', name: 'Hồng', hair: '#f7a8c8', dark: '#d9779f', light: '#ffd0e2', price: 0, lvl: 1 },
  { id: 'brown', name: 'Nâu', hair: '#a8714f', dark: '#7a4c33', light: '#cf9a76', price: 0, lvl: 1 },
  { id: 'silver', name: 'Bạch kim', hair: '#ecebf3', dark: '#aaa6c0', light: '#ffffff', price: 40, lvl: 2 },
  { id: 'black', name: 'Đen tuyền', hair: '#3b3346', dark: '#1e1826', light: '#5b5168', price: 0, lvl: 1 },
  { id: 'blue', name: 'Xanh biển', hair: '#8ec5ff', dark: '#5a8fd6', light: '#c4e2ff', price: 60, lvl: 3 },
  { id: 'orange', name: 'Cam', hair: '#ffb36b', dark: '#e08540', light: '#ffd5a8', price: 60, lvl: 4 },
  { id: 'purple', name: 'Tím mộng mơ', hair: '#c3a3ff', dark: '#8f6ad6', light: '#e1d1ff', price: 80, lvl: 5 },
];
const EYES = [
  { id: 'blue', eye: '#4fa3ff', dark: '#2a4fa8' }, { id: 'pink', eye: '#ff6fa5', dark: '#b8336a' },
  { id: 'green', eye: '#6fd68a', dark: '#2f8a4c' }, { id: 'purple', eye: '#b07cff', dark: '#6a3fc0' },
  { id: 'gold', eye: '#ffc247', dark: '#c27a12' }, { id: 'red', eye: '#ff5c5c', dark: '#a82424' },
];
const OUTFITS = [
  { id: 'sailor', name: 'Đồng phục thủy thủ', icon: '⚓', color: '#f4f6ff', price: 0, lvl: 1 },
  { id: 'hoodie', name: 'Áo hoodie tím', icon: '🧥', color: '#b49cff', price: 60, lvl: 2 },
  { id: 'summer', name: 'Váy hè', icon: '🌻', color: '#ffe27a', price: 80, lvl: 3 },
  { id: 'maid', name: 'Váy hầu gái', icon: '🎀', color: '#4a4058', price: 120, lvl: 4 },
  { id: 'kimono', name: 'Kimono', icon: '🌸', color: '#ff8fb6', price: 150, lvl: 6 },
  { id: 'princess', name: 'Váy công chúa', icon: '👸', color: '#ffc4e1', price: 250, lvl: 8 },
];
const ACCS = [
  { id: 'none', name: 'Không đeo', icon: '🚫', price: 0, lvl: 1 },
  { id: 'bow', name: 'Nơ hồng', icon: '🎀', price: 0, lvl: 1 },
  { id: 'flower', name: 'Hoa cài tóc', icon: '🌸', price: 30, lvl: 2 },
  { id: 'strawhat', name: 'Mũ rơm', icon: '👒', price: 60, lvl: 3 },
  { id: 'glasses', name: 'Kính tròn', icon: '👓', price: 40, lvl: 3 },
  { id: 'headphones', name: 'Tai nghe', icon: '🎧', price: 70, lvl: 4 },
  { id: 'detective', name: 'Mũ thám tử', icon: '🕵️', price: 0, lvl: 1, gift: 'Quà của Kuro' },
  { id: 'starclip', name: 'Kẹp sao', icon: '⭐', price: 0, lvl: 1, gift: 'Quà của Luna' },
  { id: 'crown', name: 'Vương miện', icon: '👑', price: 200, lvl: 7, shop: 'rare' },
];

// ---------------- Nội thất ----------------
// ---- Ô đặt đồ ----
// at: [x, y] — chỗ đặt đồ trong căn phòng (hình 1600 x 1000), là điểm giữa-đáy của món đồ.
// size: cỡ mặc định (đồ dùng emoji / ảnh). Ô không có "at" là tường, sàn, thảm, đèn (đổi màu cả phòng).
// Muốn có chỗ đặt mới: thêm một dòng ở đây + một nhóm <g class="h-slot s-<id>"> trong roomSVG() (home.js).
const DECOR_SLOTS = [
  { id: 'wall', name: 'Tường', icon: '🧱' }, { id: 'floor', name: 'Sàn', icon: '🟫' }, { id: 'rug', name: 'Thảm', icon: '⭕' },
  { id: 'tv', name: 'Kệ ti vi', icon: '📺', at: [905, 332], size: 90 },
  { id: 'corner', name: 'Góc phòng', icon: '🪴', at: [1530, 452], size: 130 },
  { id: 'left', name: 'Góc trái', icon: '🛋️', at: [150, 700], size: 150 },
  { id: 'right', name: 'Góc phải', icon: '🧸', at: [1500, 880], size: 120 },
  { id: 'poster', name: 'Treo tường', icon: '🖼️', at: [640, 262], size: 76 },
  { id: 'shelf', name: 'Kệ', icon: '📚', at: [905, 144], size: 50 },
  { id: 'light', name: 'Đèn', icon: '💡' },
];
// ---- Món đồ ----
// art: hình vẽ sẵn trong FURNI_ART (home.js): tv, fridge, plant, sofa. Không có thì dùng ảnh ASSETS.decor[id], rồi tới icon.
// use: Mimi làm gì với món đồ (bỏ trống = đồ để ngắm):
//   name    chữ hiện khi rê chuột
//   action  mở chức năng có sẵn: feed (cho ăn) · bath · sleep · wardrobe · town · play
//   at      chỗ Mimi đứng khi dùng, lệch so với điểm đặt đồ [dx, dy] (đơn vị như ô "at")
//   pose    sit · lie · back (quay lưng) · sleep
//   stat    cộng chỉ số, vd { fun: 8, energy: -3 } · aff: điểm thân mật · cd: giây hồi (mặc định 60)
//   fx      emoji bay lên · line: khóa câu nói trong MIMI_LINES · on: số giây món đồ "bật" (ti vi sáng, emoji nhún)
// idle: Mimi tự đến dùng lúc rảnh — trọng số theo giờ { day, eve, night } (giống HOME_SPOTS)
// want: thêm trọng số khi chỉ số dưới 30, vd { hunger: 6 } — đói thì ra ngồi trước tủ lạnh
const DECOR = [
  { id: 'wall_dots', slot: 'wall', name: 'Chấm bi kem', icon: '⚪', price: 0, lvl: 1 },
  { id: 'wall_cream', slot: 'wall', name: 'Kem sữa', icon: '🍦', price: 40, lvl: 2 },
  { id: 'wall_mint', slot: 'wall', name: 'Sọc bạc hà', icon: '🌿', price: 50, lvl: 2 },
  { id: 'wall_sakura', slot: 'wall', name: 'Hoa anh đào', icon: '🌸', price: 90, lvl: 4 },
  { id: 'wall_night', slot: 'wall', name: 'Bầu trời sao', icon: '🌌', price: 160, lvl: 7, shop: 'rare' },
  { id: 'floor_wood', slot: 'floor', name: 'Sàn gỗ', icon: '🟫', price: 0, lvl: 1 },
  { id: 'floor_check', slot: 'floor', name: 'Ô caro', icon: '🏁', price: 60, lvl: 2 },
  { id: 'floor_tatami', slot: 'floor', name: 'Chiếu tatami', icon: '🎋', price: 70, lvl: 3 },
  { id: 'floor_cloud', slot: 'floor', name: 'Sàn mây', icon: '☁️', price: 120, lvl: 7, shop: 'rare' },
  { id: 'rug_pink', slot: 'rug', name: 'Thảm hoa văn', icon: '🔷', price: 0, lvl: 1 },
  { id: 'rug_blue', slot: 'rug', name: 'Thảm xanh', icon: '💙', price: 30, lvl: 2 },
  { id: 'rug_cat', slot: 'rug', name: 'Thảm mặt mèo', icon: '🐱', price: 80, lvl: 4 },
  { id: 'tv_none', slot: 'tv', name: 'Đồ để bàn', icon: '🪴', price: 0, lvl: 1 },
  { id: 'left_tv', slot: 'tv', name: 'Ti vi', icon: '📺', price: 100, lvl: 2, art: 'tv',
    use: { name: 'Bật ti vi cho Mimi xem', at: [0, 300], pose: 'back', stat: { fun: 8 }, aff: 1, cd: 90, fx: '📺', line: 'useTv', on: 14 },
    idle: { day: 1, eve: 3, night: 2 } },
  { id: 'tv_radio', slot: 'tv', name: 'Đài cát-sét', icon: '📻', price: 40, lvl: 1,
    use: { name: 'Mở nhạc', at: [0, 230], pose: 'sit', stat: { fun: 5 }, cd: 60, fx: '🎵', line: 'useRadio', on: 10 },
    idle: { day: 1, eve: 1 } },
  { id: 'corner_plant', slot: 'corner', name: 'Cây cảnh', icon: '🪴', price: 0, lvl: 1, art: 'plant',
    use: { name: 'Mimi nghịch lá cây', at: [-60, 110], pose: 'lie', stat: { fun: 4 }, cd: 60, fx: '🍃', line: 'usePlant', on: 3 },
    idle: { day: 1 } },
  { id: 'corner_fridge', slot: 'corner', name: 'Tủ lạnh', icon: '🧊', price: 120, lvl: 2, art: 'fridge',
    use: { name: 'Tủ lạnh — cho Mimi ăn', action: 'feed', at: [-80, 110], pose: 'sit', line: 'useFridge' },
    want: { hunger: 6 } },
  { id: 'left_none', slot: 'left', name: 'Để trống', icon: '▫️', price: 0, lvl: 1 },
  { id: 'left_sofa', slot: 'left', name: 'Ghế sofa', icon: '🛋️', price: 80, lvl: 2, art: 'sofa',
    use: { name: 'Cho Mimi lên sofa nằm', at: [0, -40], pose: 'lie', stat: { energy: 8 }, cd: 90, fx: '💤', line: 'useSofa' },
    idle: { day: 1, eve: 2, night: 1 }, want: { energy: 3 } },
  { id: 'left_bed', slot: 'left', name: 'Giường ngủ', icon: '🛏️', price: 120, lvl: 3 },
    { id: 'left_piano', slot: 'left', name: 'Đàn piano', icon: '🎹', price: 200, lvl: 6,
    use: { name: 'Mimi chơi đàn', at: [50, 20], pose: 'back', stat: { fun: 8, energy: -3 }, aff: 1, cd: 90, fx: '🎵', line: 'usePiano', on: 6 },
    idle: { day: 1, eve: 1 } },
  { id: 'right_none', slot: 'right', name: 'Để trống', icon: '▫️', price: 0, lvl: 1 },
  { id: 'right_bear', slot: 'right', name: 'Gấu bông', icon: '🧸', price: 30, lvl: 1,
    use: { name: 'Mimi ôm gấu', at: [-90, 0], pose: 'lie', stat: { fun: 4 }, aff: 1, cd: 90, fx: '💕', line: 'useBear', on: 3 },
    idle: { night: 1 }, want: { energy: 2 } },
  { id: 'right_sunflower', slot: 'right', name: 'Hoa hướng dương', icon: '🌻', price: 35, lvl: 2 },
  { id: 'right_cactus', slot: 'right', name: 'Xương rồng', icon: '🌵', price: 25, lvl: 2 },
  { id: 'right_tree', slot: 'right', name: 'Cây thông', icon: '🎄', price: 90, lvl: 5 },
  { id: 'right_fish', slot: 'right', name: 'Bể cá', icon: '🐠', price: 110, lvl: 5,
    use: { name: 'Mimi ngắm cá', at: [-110, 10], pose: 'back', stat: { fun: 6 }, cd: 60, fx: '🐟', line: 'useFish', on: 6 },
    idle: { day: 2, eve: 1 } },
  { id: 'poster_none', slot: 'poster', name: 'Để trống', icon: '▫️', price: 0, lvl: 1 },
  { id: 'poster_rainbow', slot: 'poster', name: 'Cầu vồng', icon: '🌈', price: 30, lvl: 2 },
  { id: 'poster_art', slot: 'poster', name: 'Bức tranh', icon: '🖼️', price: 40, lvl: 3 },
  { id: 'poster_koi', slot: 'poster', name: 'Cờ cá chép', icon: '🎏', price: 50, lvl: 4 },
  { id: 'poster_heart', slot: 'poster', name: 'Trái tim của Mimi', icon: '💝', price: 0, lvl: 1, gift: 'Quà của Mimi' },
  { id: 'shelf_basic', slot: 'shelf', name: 'Sách & cây', icon: '📚🌱', price: 0, lvl: 1 },
  { id: 'shelf_cute', slot: 'shelf', name: 'Đồ dễ thương', icon: '🧸🎀🍓', price: 40, lvl: 2 },
  { id: 'shelf_star', slot: 'shelf', name: 'Thiên văn', icon: '🔭🌙⭐', price: 60, lvl: 4 },
  { id: 'shelf_trophy', slot: 'shelf', name: 'Cúp vô địch', icon: '🏆🎖️⭐', price: 100, lvl: 5 },
  { id: 'light_none', slot: 'light', name: 'Không', icon: '▫️', price: 0, lvl: 1 },
  { id: 'light_garland', slot: 'light', name: 'Dây đèn nháy', icon: '✨', price: 50, lvl: 3 },
  { id: 'light_lantern', slot: 'light', name: 'Đèn lồng', icon: '🏮', price: 70, lvl: 7, shop: 'rare' },
];

// ---------------- Đồ ăn ----------------
const FOODS = [
  { id: 'onigiri', name: 'Cơm nắm', icon: '🍙', price: 0, lvl: 1, hunger: 12, free: true },
  { id: 'fish', name: 'Cá nướng', icon: '🐟', price: 8, lvl: 1, hunger: 25, fun: 6, fav: true },
  { id: 'milk', name: 'Sữa', icon: '🥛', price: 5, lvl: 1, hunger: 8, energy: 8 },
  { id: 'strawberry', name: 'Dâu tây', icon: '🍓', price: 6, lvl: 1, hunger: 10, fun: 4 },
  { id: 'broccoli', name: 'Bông cải', icon: '🥦', price: 2, lvl: 1, hunger: 10, fun: -10, dislike: true },
  { id: 'cake', name: 'Bánh kem', icon: '🍰', price: 12, lvl: 2, hunger: 15, fun: 10 },
  { id: 'dango', name: 'Bánh dango', icon: '🍡', price: 10, lvl: 2, hunger: 15, fun: 5 },
  { id: 'sushi', name: 'Sushi', icon: '🍣', price: 15, lvl: 3, hunger: 30 },
  { id: 'pudding', name: 'Bánh pudding', icon: '🍮', price: 14, lvl: 3, hunger: 15, fun: 15 },
  { id: 'ramen', name: 'Mì ramen', icon: '🍜', price: 20, lvl: 4, hunger: 45 },
];

// ---------------- Khu phố ----------------
// Mỗi khu mở khóa khi xong một chương truyện (story). Các nơi trong TOWN thuộc một khu (area).
const AREAS = [
  { id: 'street', name: 'Phố Mua Sắm', icon: '🏪', story: 'ch1' },
  { id: 'park', name: 'Công Viên Anh Đào', icon: '🌸', story: 'ch3' },
  { id: 'night', name: 'Chợ Đêm Đèn Lồng', icon: '🏮', story: 'ch5' },
];
// ---------------- Đi dạo phố (kiểu visual novel) ----------------
// Mỗi nơi là một cảnh: ảnh nền + lời dẫn + Mimi nói một câu, rồi hiện các lựa chọn:
//   nói chuyện với bé mèo ở đây (NPCS có place = id nơi này) · vào cửa tiệm (shops) · việc để làm (acts) · đi tiếp (go) · về nhà.
// Trường của một nơi:
//   area   khu phố trong AREAS — nơi này chỉ mở khi đã xong chương mở khóa khu đó
//   bg     ảnh nền (ASSETS.backgrounds / PH_BG)
//   desc   lời dẫn khi tới: một mảng, hoặc theo giờ { day: [...], eve: [...], night: [...] } (chọn ngẫu nhiên)
//   mimi   Mimi nói khi tới, theo cấp thân mật { 1: [...], 6: [...] }
//   go     các nơi đi tiếp được từ đây
// Trường của một việc (acts):
//   t      chữ trên nút · cost: tốn bao nhiêu xu · lvl: cấp thân mật cần · cd: giây hồi (mặc định 120)
//   stat / aff   cộng chỉ số / điểm thân mật (chỉ khi hết thời gian hồi)
//   lines  các dòng hiện ra, viết như kịch bản: { n: 'lời dẫn' } hoặc { t: 'Mimi nói', e: 'biểu cảm' }
//          t có thể viết theo cấp thân mật: { t: { 1: ['...'], 6: ['...'] } }
const TOWN = { start: 'gate', places: [
  { id: 'gate', name: 'Đầu ngõ', icon: '🏘️', area: 'street', bg: 'alley',
    desc: { day: ['Con ngõ nhỏ trước nhà. Nắng rọi xuống mấy chậu hoa của bà hàng xóm.', 'Tiếng chuông xe đạp leng keng ngoài đầu ngõ.'],
            eve: ['Hoàng hôn nhuộm cam cả con ngõ. Đâu đó thoang thoảng mùi cơm chiều.'],
            night: ['Đèn đường vàng vọt. Con ngõ yên ắng, chỉ còn tiếng dế.'] },
    mimi: { 1: ['Đi đâu thì đi nhanh lên. Tôi không thích đứng giữa đường.', 'Hừ. Ra ngoài một chút cũng được.'], 6: ['Hôm nay mình đi đâu? …Cậu chọn đi.'] },
    go: ['street', 'konbini', 'station', 'park', 'night'],
    acts: [
      { t: '🐾 Chào chú mèo trên tường rào', cd: 300, stat: { fun: 3 }, lines: [
        { n: 'Một chú mèo mướp nằm phơi bụng trên tường rào, liếc hai người một cái rồi ngáp dài.' },
        { e: 'angry', t: { 1: ['Nhìn gì? Tôi không phải đồng loại của cậu. …Giờ thì không.'], 6: ['Nó chẳng thèm chào lại. …Hồi trước tôi cũng y như vậy đấy.'] } } ] },
    ] },
  { id: 'street', name: 'Phố Mua Sắm', icon: '🏪', area: 'street', bg: 'street', shops: ['clothes', 'furniture'],
    desc: { day: ['Phố Mua Sắm đông vui. Tiếng rao, tiếng chuông cửa tiệm leng keng khắp nơi.'], eve: ['Các cửa tiệm lần lượt lên đèn. Người tan làm đi lại tấp nập.'], night: ['Phố đã vắng, chỉ còn vài cửa tiệm sáng đèn.'] },
    mimi: { 1: ['Đông người quá… Đi sát tôi vào, đừng để lạc.'], 6: ['Phố đông vui ghê. Ghé tiệm Bà Mướp mua cá trước nhé!'] },
    go: ['gate', 'bakery', 'konbini', 'station', 'park'],
    acts: [
      { t: '👗 Ngắm tủ kính tiệm váy', cd: 180, stat: { fun: 3 }, lines: [
        { n: 'Trong tủ kính là một chiếc váy trắng thắt nơ xanh.' },
        { t: { 1: ['…Tôi không nhìn. Tại kính sáng quá thôi.'], 6: ['Cái váy kia… đẹp nhỉ. Tôi nói vu vơ thôi.'], 9: ['Nếu tôi mặc cái đó, cậu có thấy đẹp không? …Trả lời thật đi.'] } } ] },
    ] },
  { id: 'bakery', name: 'Tiệm bánh Bà Mướp', icon: '🥐', area: 'street', bg: 'bakery', shops: ['bakery'],
    desc: ['Mùi bơ và bánh mì mới nướng ấm cả căn tiệm.', 'Chuông cửa reo leng keng. Quầy bánh đầy ắp.'],
    mimi: { 1: ['…Đừng nói với bà là tôi thích chỗ này.'], 6: ['Mùi cá nướng! …Ý tôi là, mùi bánh. Cả hai.'] },
    go: ['street'],
    acts: [
      { t: '☕ Ngồi bàn cạnh cửa sổ', cost: 6, cd: 240, stat: { hunger: 10, fun: 5 }, aff: 1, lines: [
        { n: 'Hai người ngồi bàn cạnh cửa sổ. Bà Mướp mang ra hai cốc sữa ấm và một đĩa cá vụn — “bà mời thêm”.' },
        { e: 'eat', t: { 1: ['…Ăn thì ăn. Cậu quay mặt đi.'], 6: ['Ngon. …Lần sau lại tới đây nhé.'], 9: ['Ngồi thế này với cậu… giống hẹn hò nhỉ. …Không, tôi không nói gì cả!'] } } ] },
    ] },
  { id: 'konbini', name: 'Cửa hàng tiện lợi', icon: '🏬', area: 'street', bg: 'konbini', shops: ['konbini'],
    desc: { day: ['Cửa tự động mở ra “ting tong”. Điều hòa mát rượi.'], eve: ['Học sinh tan trường ghé mua đồ ăn vặt, ríu rít cả cửa hàng.'], night: ['Cửa hàng tiện lợi sáng trưng giữa phố đêm, như một ngọn hải đăng nhỏ.'] },
    mimi: { 1: ['Cửa này tự mở! …Tôi biết rồi, không cần giải thích.'], 3: ['Ở đây cái gì cũng có. Trừ cá nướng tử tế.'], 6: ['Mua kem đi. Tôi ăn vị gì cũng được… trừ vị bông cải.'] },
    go: ['gate', 'street', 'station'],
    acts: [
      { t: '🍦 Mua kem que cho Mimi', cost: 5, cd: 120, stat: { fun: 10 }, aff: 1, lines: [
        { n: 'Hai que kem. Mimi cắn một miếng to rồi nhăn mặt vì buốt răng.' },
        { e: 'surprised', t: { 1: ['L-lạnh! …Không sao. Mèo không sợ lạnh.'], 6: ['Lạnh quá! …Nhưng ngon. Đổi vị với cậu được không?'], 9: ['Cậu ăn thử của tôi đi. …Đừng cắn miếng to quá đấy!'] } } ] },
      { t: '📰 Xem kệ tạp chí', cd: 240, stat: { fun: 3 }, lines: [
        { n: 'Trên kệ là tạp chí “Mèo & Đời Sống”. Trang bìa là một chú mèo đen bóng mượt.' },
        { t: { 1: ['…Tôi đẹp hơn.'], 6: ['Tôi đẹp hơn con mèo trên bìa. Đúng không? …Trả lời đi.'] } } ] },
    ] },
  { id: 'station', name: 'Ga tàu', icon: '🚉', area: 'street', bg: 'station',
    desc: { day: ['Ga tàu nhỏ của Phố Mèo. Tiếng loa thông báo vọng ra từ sân ga.'], eve: ['Tàu chiều chở đầy người tan làm. Bầu trời cam phản chiếu trên đường ray.'], night: ['Sân ga vắng tanh. Chuyến tàu cuối sắp chạy.'] },
    mimi: { 1: ['Ồn quá. Tàu là cái hộp sắt biết kêu.'], 3: ['Tàu đi đâu nhỉ? …Tôi hỏi cho vui thôi.'], 6: ['Một ngày nào đó, mình đi tàu ra biển nhé. …Đừng cười.'] },
    go: ['gate', 'street', 'konbini'],
    acts: [
      { t: '🚃 Ngồi ghế chờ xem tàu chạy', cd: 180, stat: { fun: 6 }, aff: 1, lines: [
        { n: 'Một đoàn tàu ầm ầm lướt qua. Gió thổi tung mái tóc đen của Mimi.' },
        { e: 'surprised', t: { 1: ['…Đuôi tôi dựng hết lên rồi. Không phải sợ đâu!'], 6: ['Người chủ cũ của tôi… chắc cũng đi một chuyến tàu như thế này.'], 9: ['Hồi trước tôi sợ tiếng tàu lắm. Giờ có cậu ngồi cạnh thì… cũng không sao.'] } } ] },
      { t: '🗺️ Xem bảng giờ tàu', cd: 0, lines: [
        { n: 'Bảng giờ tàu ghi: “Phố Mèo → Biển Xanh: 7:00 · 12:00 · 17:30”.' },
        { t: { 1: ['Biển á? Toàn nước là nước. Ghét.'], 6: ['Biển… nghe nói có nhiều cá lắm. …Tôi chỉ tò mò thôi.'] } } ] },
    ] },
  { id: 'park', name: 'Công viên Anh Đào', icon: '🌸', area: 'park', bg: 'park',
    desc: { day: ['Cánh hoa anh đào bay lả tả. Trẻ con chạy quanh đài phun nước.'], eve: ['Hoàng hôn xuyên qua tán hoa, cả công viên ửng cam.'], night: ['Công viên về đêm, đèn lồng giấy treo dọc lối đi.'] },
    mimi: { 1: ['Hoa anh đào… cũng đẹp. Đừng có nhìn tôi, nhìn hoa kìa.'], 6: ['Hoa nở rồi kìa! …Lần sau mình mang cơm nắm ra đây ăn nhé.'] },
    go: ['gate', 'street'],
    acts: [
      { t: '🌸 Ngồi ghế đá ngắm hoa', cd: 180, stat: { fun: 6 }, aff: 1, lines: [
        { n: 'Một cánh hoa khẽ đậu lên tai mèo của Mimi.' },
        { t: { 1: ['…Gỡ ra giùm. Không, đừng chạm tai! …Thôi, gỡ đi.'], 6: ['Để yên đó. …Trông tôi có xinh hơn không?'] } } ] },
      { t: '🐟 Cho cá chép ăn', cost: 2, cd: 120, stat: { fun: 5 }, lines: [
        { n: 'Đàn cá chép đỏ ngoi lên đớp vụn bánh mì. Đuôi Mimi giật giật liên hồi.' },
        { t: { 1: ['…', '(nhìn chằm chằm, không chớp mắt)'], 6: ['Tôi chỉ cho ăn thôi! Tôi không định bắt! …Đừng nhìn tôi như thế.'] } } ] },
    ] },
  { id: 'night', name: 'Chợ Đêm Đèn Lồng', icon: '🏮', area: 'night', bg: 'night_market', shops: ['rare'],
    desc: ['Hàng trăm chiếc đèn lồng đỏ sáng rực. Mùi xiên nướng thơm lừng cả con phố.'],
    mimi: { 1: ['Đèn lồng sáng quá… Không phải tôi sợ tối đâu.'], 6: ['Đèn lồng lung linh ghê… nắm tay tôi kẻo lạc. …Cậu lạc, không phải tôi.'] },
    go: ['gate', 'street'],
    acts: [
      { t: '🍢 Ăn xiên cá nướng', cost: 8, cd: 180, stat: { hunger: 15, fun: 5 }, lines: [
        { n: 'Ông chủ quầy đưa hai xiên cá nướng nóng hổi, còn xèo xèo mỡ.' },
        { e: 'eat', t: { 1: ['Nóng! …Thổi giùm tôi. Không phải nhờ đâu, ra lệnh đấy.'], 6: ['Ngon quá! Chợ đêm là nhất!'] } } ] },
      { t: '🎣 Chơi vớt cá giấy', cost: 5, cd: 180, stat: { fun: 8 }, lines: [
        { n: 'Mimi cầm vợt giấy, mắt sáng rực. Vợt rách ngay lần đầu.' },
        { e: 'angry', t: { 1: ['Vợt dỏm! Không tính! Lại lần nữa!'], 6: ['Hừ… lần sau tôi bắt bằng tay. Mèo bắt cá bằng tay mới đúng.'] } } ] },
    ] },
] };

// Cửa tiệm — đặt vào một nơi bằng "shops" trong TOWN. foods: chỉ bán các món này (mặc định: mọi món)
const SHOPS = [
  { id: 'clothes', name: 'Tiệm Váy Nhung', icon: '👗' },
  { id: 'bakery', name: 'Tiệm Bánh Bà Mướp', icon: '🥐' },
  { id: 'furniture', name: 'Nhà Nệm Mèo', icon: '🛋️' },
  { id: 'rare', name: 'Sạp Đồ Hiếm', icon: '🔮' },
  { id: 'konbini', name: 'Cửa hàng tiện lợi', icon: '🏬', foods: ['milk', 'strawberry', 'pudding', 'ramen', 'broccoli'] },
];

// ---------------- Mèo hàng xóm ----------------
// place: nơi gặp bé mèo này khi đi dạo (id trong TOWN) · area: khu phố (để biết đã mở chưa)
// chapters: mở theo điểm thân thiết (need). done: true ở node = hoàn thành chương.
const NPCS = [
  { id: 'muop', name: 'Bà Mướp', title: 'Chủ tiệm bánh', area: 'street', place: 'bakery', x: 24, fav: 'fish',
    look: { fur: '#f2a65a', belly: '#fff1dc', eye: '#6bbf59', stripes: '#c9763a', prop: 'apron' },
    idle: ['Hôm nay trời đẹp ghê cháu à.', 'Bánh mới ra lò đấy, thơm không?', 'Nhớ cho Mimi ăn uống đầy đủ nhé.'],
    chapters: [
      { need: 0, start: 'a', nodes: {
        a: { t: 'Ôi chà, lại là cháu đấy à. Hôm nay bé Mực… à, Mimi, có chịu ăn uống đàng hoàng không?', c: [{ t: 'Dạ chào bà ạ!', friend: 3, go: 'b' }, { t: 'Bà có bánh gì ngon không ạ?', friend: 2, go: 'c' }] },
        b: { t: 'Ngoan quá! Con bé chịu theo cháu về nhà là bà yên tâm rồi.', done: true, end: true },
        c: { t: 'Hô hô, bánh nhà bà cái gì cũng ngon! Cháu vào tiệm xem thử nhé.', done: true, end: true },
      } },
      { need: 8, start: 'a', nodes: {
        a: { t: 'Dạo này lưng bà mỏi quá, chẳng đi chợ cá được… Cháu có con cá nào không?', c: [{ t: 'Dạ, cháu biếu bà một con cá 🐟', need: 'fish', friend: 6, go: 'b' }, { t: 'Cháu chưa có ạ, để lần sau', go: 'c' }] },
        b: { t: 'Ôi quý hóa quá! Cầm lấy ít xu này mua cá cho Mimi nhé.', reward: { coins: 40 }, done: true, end: true },
        c: { t: 'Không sao đâu cháu, khi nào tiện thì mang ghé bà. (Cá nướng có bán ngay trong tiệm bà đó!)', end: true },
      } },
      { need: 20, start: 'a', nodes: {
        a: { t: 'Cháu biết không, ngày trước bé Mực ngồi trú mưa trước tiệm bà suốt. Cho ăn thì ăn, nhưng chẳng ai được chạm vào.', next: 'b' },
        b: { t: 'Vậy mà giờ con bé chịu để cháu xoa đầu, còn hay đỏ mặt nữa. Là nhờ cháu cả.', c: [{ t: 'Cảm ơn bà đã che mưa cho Mimi ạ', friend: 5, aff: 5, go: 'c' }] },
        c: { t: 'Bà gửi cháu ba con cá nướng. Đừng nói là bà cho, kẻo con bé lại làm bộ không thèm.', reward: { food: { id: 'fish', n: 3 } }, done: true, end: true },
      } },
    ] },
  { id: 'kuro', name: 'Kuro', title: 'Thám tử mèo đen', area: 'street', place: 'street', x: 82, fav: 'milk',
    look: { fur: '#3a3346', belly: '#5a5168', eye: '#ffd34d', prop: 'scarf' },
    idle: ['…Gì đấy?', 'Đừng làm phiền, tôi đang điều tra.', 'Hừm. Hôm nay cậu cũng đến à.'],
    chapters: [
      { need: 0, start: 'a', nodes: {
        a: { t: '…Gì? Nhìn gì mà nhìn.', c: [{ t: 'Chào cậu, mình là bạn của Mimi', friend: 2, go: 'b' }, { t: 'Mèo đen ngầu ghê', friend: 3, go: 'c' }] },
        b: { t: 'Hừm. Con bé tai mèo đó hả. …Lo mà chăm nó cho tử tế đấy.', done: true, end: true },
        c: { t: 'Hử? …Đ-đương nhiên là ngầu rồi. Không cần cậu nói.', done: true, end: true },
      } },
      { need: 8, start: 'a', nodes: {
        a: { t: 'Này… cậu có sữa không? Không phải tôi muốn uống đâu, chỉ… hỏi thôi.', c: [{ t: 'Đưa cho Kuro hộp sữa 🥛', need: 'milk', friend: 6, go: 'b' }, { t: 'Không có, xin lỗi nhé', go: 'c' }] },
        b: { t: '…Cảm ơn. Đừng kể với ai là tôi thích sữa đấy.', reward: { coins: 25 }, done: true, end: true },
        c: { t: 'Hừ, tôi cũng chẳng cần.', end: true },
      } },
      { need: 20, start: 'a', nodes: {
        a: { t: 'Tôi đang điều tra vụ mất trộm cá ở tiệm Bà Mướp. Cậu có thấy ai khả nghi không?', c: [{ t: 'Có khi là Mochi ở công viên?', go: 'b', friend: 3 }, { t: 'Hay là chính cậu?', go: 'c', friend: 1 }] },
        b: { t: 'Mochi… có lý. Cậu ta lúc nào cũng nhai gì đó.', next: 'd' },
        c: { t: 'Đ-đừng có nói linh tinh! Tôi là thám tử đấy!', next: 'd' },
        d: { t: 'Dù sao cậu cũng có óc quan sát. Cầm lấy cái mũ thám tử dự phòng của tôi. Đội cho Mimi đi.', reward: { item: 'detective' }, done: true, end: true },
      } },
    ] },
  { id: 'mochi', name: 'Mochi', title: 'Mèo trắng ham ăn', area: 'park', place: 'park', x: 20, fav: 'cake',
    look: { fur: '#fbfbff', belly: '#ffe9f0', eye: '#4fa3ff', prop: 'leaf', chubby: true },
    idle: ['Nhồm nhoàm…', 'Cậu có ngửi thấy mùi bánh không?', 'Ăn no rồi ngủ là hạnh phúc nhất!'],
    chapters: [
      { need: 0, start: 'a', nodes: {
        a: { t: 'Nhồm nhoàm… Ơ, chào! Tớ là Mochi. Cậu có đồ ăn không?', c: [{ t: 'Chào Mochi! Mình không có gì cả', friend: 2, go: 'b' }, { t: 'Cậu vừa ăn gì thế?', friend: 2, go: 'c' }] },
        b: { t: 'Không sao! Gặp bạn mới cũng vui như được ăn bánh vậy!', done: true, end: true },
        c: { t: 'Bánh gạo! À không… bánh cá! À không… hình như cả hai.', done: true, end: true },
      } },
      { need: 8, start: 'a', nodes: {
        a: { t: 'Bụng tớ kêu ọc ọc… Cậu có bánh kem không? Chỉ một miếng thôi…', c: [{ t: 'Đây, tặng cậu bánh kem 🍰', need: 'cake', friend: 6, go: 'b' }, { t: 'Lần sau nhé', go: 'c' }] },
        b: { t: 'Ngon quá trời! Tớ hái được bông hoa này ở công viên, tặng cậu cài cho Mimi nè!', reward: { item: 'flower' }, done: true, end: true },
        c: { t: 'Huhu… tớ sẽ chờ!', end: true },
      } },
      { need: 20, start: 'a', nodes: {
        a: { t: 'Tớ… tớ phải thú nhận. Hôm trước tớ lỡ ăn vụng hai con cá của Bà Mướp…', c: [{ t: 'Mình giữ bí mật, nhưng cậu nên xin lỗi bà', friend: 6, go: 'b' }, { t: 'Mình sẽ mách Kuro!', friend: 1, go: 'c' }] },
        b: { t: 'Ừ… cậu nói đúng. Tớ sẽ đi xin lỗi bà! Đây là tiền tiết kiệm của tớ, cảm ơn cậu nhiều nha.', reward: { coins: 50 }, done: true, end: true },
        c: { t: 'Đừng mà! …Thôi được, tớ sẽ tự đi xin lỗi.', reward: { coins: 20 }, done: true, end: true },
      } },
    ] },
  { id: 'sora', name: 'Sora', title: 'Nhà thơ lang thang', area: 'park', place: 'park', x: 78, fav: 'dango',
    look: { fur: '#9fb3cc', belly: '#e6eef8', eye: '#b07cff', prop: 'beret' },
    idle: ['Gió hôm nay mang mùi hoa…', 'Mỗi cánh hoa rơi là một vần thơ.', 'Ngồi xuống nghe gió hát cùng ta.'],
    chapters: [
      { need: 0, start: 'a', nodes: {
        a: { t: 'Gió thổi qua cành anh đào… Ồ, xin chào lữ khách.', c: [{ t: 'Cậu đang làm thơ à?', friend: 3, go: 'b' }, { t: 'Lữ khách gì chứ, mình ở ngay đây mà', friend: 1, go: 'c' }] },
        c: { t: 'Ha… ai cũng là lữ khách trong đời cả thôi.', next: 'b' },
        b: { t: '"Cánh hoa rơi nhẹ / Mèo con ngủ trên mái hiên / Mùa xuân thở dài." Cậu thấy sao?', c: [{ t: 'Hay quá!', friend: 3, go: 'd' }, { t: 'Mình không hiểu lắm', friend: 1, go: 'd' }] },
        d: { t: 'Cảm ơn đã lắng nghe. Lần sau ghé, ta đọc tiếp cho nghe.', done: true, end: true },
      } },
      { need: 8, start: 'a', nodes: {
        a: { t: 'Ta bí ý thơ rồi… Một xiên dango sẽ giúp tâm hồn ta bay bổng.', c: [{ t: 'Mời cậu bánh dango 🍡', need: 'dango', friend: 6, go: 'b' }, { t: 'Để mình đi mua', go: 'c' }] },
        b: { t: '"Dango ba màu / Như ba mùa đi qua phố / Ngọt cả hoàng hôn." Tặng cậu giấy dán tường anh đào này.', reward: { item: 'wall_sakura' }, done: true, end: true },
        c: { t: 'Ta sẽ ngồi đây đợi, cùng gió.', end: true },
      } },
      { need: 20, start: 'a', nodes: {
        a: { t: 'Ta muốn viết một bài thơ về Mimi. Cô bé là người thế nào?', c: [{ t: 'Hay cáu nhưng tốt bụng', friend: 4, go: 'b' }, { t: 'Tham ăn và hay ngủ', friend: 3, go: 'c' }, { t: 'Là người quan trọng nhất với mình', friend: 6, aff: 5, go: 'd' }] },
        b: { t: '"Miệng nói hừ hoài / Mà đuôi vẫy không giấu được / Mèo đen ngại ngùng."', reward: { coins: 40 }, done: true, end: true },
        c: { t: '"Ngủ trưa rồi ăn / Ăn xong lại ngủ trưa tiếp / Ôi đời thảnh thơi." Hô hô!', reward: { coins: 40 }, done: true, end: true },
        d: { t: '"Hai trái tim nhỏ / Chung một mái nhà ấm áp / Mãi mãi bên nhau." …Ta sẽ đọc bài này cho Mimi nghe.', reward: { coins: 40 }, done: true, end: true },
      } },
    ] },
  { id: 'luna', name: 'Luna', title: 'Thầy bói sao trời', area: 'night', place: 'night', x: 26, fav: 'strawberry',
    look: { fur: '#fff3e6', belly: '#ffffff', eye: '#7fd6ff', patches: true, prop: 'witch' },
    idle: ['Sao trời đang thì thầm…', 'Vận mệnh của cậu hôm nay: rất tốt.', 'Đèn lồng đẹp chứ?'],
    chapters: [
      { need: 0, start: 'a', nodes: {
        a: { t: 'Sao trời nói với ta rằng cậu sẽ đến đêm nay… Ta là Luna, người đọc vận mệnh.', c: [{ t: 'Xem vận mệnh cho mình đi!', friend: 3, go: 'b' }, { t: 'Mình không tin bói toán đâu', friend: 1, go: 'c' }] },
        b: { t: 'Ta thấy… một cô mèo đen luôn nghĩ về cậu, dù cô ấy sẽ chối đến cùng. Hihi, vận mệnh tốt đấy.', done: true, end: true },
        c: { t: 'Không sao. Sao trời vẫn tin cậu.', done: true, end: true },
      } },
      { need: 8, start: 'a', nodes: {
        a: { t: 'Đêm nay ta thèm dâu tây… sao trời bảo cậu sẽ mang đến.', c: [{ t: 'Đúng là có thật! Tặng Luna dâu 🍓', need: 'strawberry', friend: 6, go: 'b' }, { t: 'Lần này sao trời sai rồi', go: 'c' }] },
        b: { t: 'Đúng như sao trời nói! Tặng cậu chiếc kẹp sao này, nó sẽ mang may mắn cho Mimi.', reward: { item: 'starclip' }, done: true, end: true },
        c: { t: 'Sao trời không bao giờ sai… chỉ là đến sớm thôi.', end: true },
      } },
      { need: 20, start: 'a', nodes: {
        a: { t: 'Có một ngôi sao băng sắp rơi xuống Phố Mèo. Hãy về ước cùng Mimi nhé.', next: 'b' },
        b: { t: 'Mang theo mảnh trời sao này về dán lên tường. Mỗi tối nhìn nó, hai người sẽ nhớ đến nhau.', reward: { item: 'wall_night', aff: 5 }, done: true, end: true },
      } },
    ] },
];
const FRIEND_MAX = 50;
