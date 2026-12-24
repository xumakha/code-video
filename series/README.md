# Quy trình hai series tiếng Việt

Mở thư mục gốc của repo bằng Codex. Gửi **“Tạo 1 video Ở cái làng này”** hoặc **“Tạo 1 video Bạn đã phát minh”**. Có thể thêm một đề tài. Nếu AI không tự nạp hướng dẫn dự án, thêm “Đọc AGENTS.md trước khi làm” vào cùng câu lệnh.

## Trên máy mới

Cài Git, Node.js 20 trở lên, Python 3.9 trở lên có venv, Chrome hoặc Chromium hỗ trợ WebGL 2, FFmpeg và ffprobe trong PATH. Dùng CHROME_PATH nếu trình duyệt ở vị trí khác. Clone một lần bằng `git clone https://github.com/xumakha/code-video.git` rồi mở thư mục `code-video`.

AI thực hiện các bước này từ gốc dự án.

1. Nhận tên series theo [AGENTS.md](../AGENTS.md). Dùng mã `lang` hoặc `phat-minh` cho các lệnh dưới đây.
2. Lần đầu chạy `npm run studio:setup -- lang` hoặc `npm run studio:setup -- phat-minh`. Lệnh cài các gói Node còn thiếu, tạo môi trường Python trong `out/venv` và dựng ảnh kiểm tra. Không cần tập phim cũ. Những lần sau chỉ cần `npm run studio:preview -- lang` hoặc `npm run studio:preview -- phat-minh` khi cần xem lại.
3. Chạy `npm run studio:check -- lang` hoặc `npm run studio:check -- phat-minh`. Xem ảnh ở `out/series/<mã>.jpg`. Lệnh kiểm tra phát hiện tệp thiếu. Chạy thử một câu thật trước khi tạo toàn bộ lời đọc.
4. Dùng Python trong `out/venv/bin/python` trên macOS, Linux hoặc `out/venv/Scripts/python.exe` trên Windows. Đặt biến môi trường PYTHON thành đường dẫn tuyệt đối tới tệp đó cho readcheck và npm test. Trên Windows dùng UTF-8 và thêm thư mục FFmpeg vào PATH cho cả phiên dựng.

## Ở cái làng này

**Dùng chung hình học của nhân vật giữa các tập.** Nhập [village.js](village.js) qua ES module như [check.html](check.html), bao gồm import map của Three.js. Dựng tất cả bằng Three.js. Ảnh kiểm tra chỉ dùng để so tỷ lệ và biểu cảm. Tự thiết kế bối cảnh có chiều sâu cho từng câu chuyện.

```js
import { createVillage } from '/series/village.js'

// Khởi tạo một lần sau khi tạo Scene, PerspectiveCamera và ExplainerStage.
const rig = createVillage(world, camera, st, track)
const nam = rig.hero()
const light = rig.lighting(renderer)

// Trong hàm render(t), t tính bằng giây.
rig.begin(t)
rig.person(nam, 0, 0, 0, 'shock', { turn: 0.16, look: 1 })
rig.close(nam, st.isPortrait ? 1.95 : 1.63)
light(0, 0, 0, false)
renderer.render(world, camera)
st.ctx.drawImage(renderer.domElement, 0, 0, st.W, st.H)
```

- Giữ nguyên Nam cho cả phim và thumbnail. Mã `H` có tóc nâu dựng theo từng lọn, áo đỏ sao kem, hai sọc tay, quần xanh đậm và giày đỏ. Thân rộng 0,769, cao 0,758, sâu 0,388. Đầu trụ bán kính 0,302 có hai mép vát. Tay rộng khoảng 0,377 và chân rộng 0,381. Đổi góc máy để quay cận. Giữ nguyên tỷ lệ đầu, thân và tay chân.
- Nhân vật phụ dùng cùng khớp qua `rig.actor('N','f2a820','187259',rig.hair.brun,'ffd16c',0.8)`. Chọn mã riêng từng người. N có hai bím, M búi tóc, F đeo kính. Màu là chuỗi hex sáu ký tự.
- Trục Y hướng lên, mặt nhìn theo +Z, gốc ở chân. Gọi `begin(t)` trước khi tạo dáng mỗi khung. Dùng `person` hoặc `walk(nam,x,z,yaw,quãngĐường,mood)` rồi mới gọi `lift` hay `reach(nam,1,điểmNắm)`. Điểm nắm là Vector3 trong không gian thế giới. Kiểm tra sai số trả về, chỉnh vị trí người khi vật ở quá xa. Dùng `hand(nam,1)` để gắn vật vào tay. Hai phía tương ứng −1 và 1.
- Mắt, mày, miệng vẽ trên mặt trụ. Chọn calm, confused, fear, shock, angry, sad, cry, smile, grin hay laugh theo tình huống. Dùng turn, nod, tilt, look, lean và sit để kể chuyện bằng động tác. Truyền `track` gồm các mục `{role,start,end,amp}`, với role trùng mã nhân vật, amp là biên độ chuẩn hóa 0–1 mỗi 1/30 giây của câu thoại. Lời kể dùng mã V để Nam không nhép miệng thay người kể.
- Tạo chất liệu nền bằng `rig.surface(màu,kiểu)`, cho sàn nhận bóng. Luân phiên toàn cảnh, động tác, chi tiết vật chứng và phản ứng. Phụ đề Montserrat Black cỡ khoảng 73 trên khung dọc 1080, trắng viền đen, nhấn đỏ ít, mỗi cụm 2–5 từ. Giữ trong st.safe.
- Mở lời và phụ đề bằng “Ở cái làng này”. Đặt một luật kỳ lạ, cho thấy luật qua hành động, cài dấu hiệu, đẩy hậu quả lên cao rồi giải thích cú đảo bằng dấu hiệu đó. Kết bằng một lựa chọn có hậu quả rõ. Để đủ thời gian nhìn phản ứng sau câu cuối.

## Bạn đã phát minh

Nhập [invention.js](invention.js) theo nhánh `invention` trong [check.html](check.html). Tạo `const api = createInvention(st, subs)` với subs là các bộ `[bắtĐầu,kếtThúc,chữ]` tính bằng giây. Nạp Montserrat Black trước khi đo chữ.

- Dùng `api.world`, `group`, `mesh` và `box` để dựng cụm cơ khí riêng. Gom phần cố định bằng `batch`. Giữ từng trục, dây, tay quay và cơ cấu chuyển động độc lập. Nền trời sáng, mặt khối phẳng, bóng rõ. Tô vàng bộ phận đang giải thích, dùng mặt cắt để nhìn xuyên vỏ.
- Trong mỗi khung, tính góc quay, vị trí từ t và tỷ số truyền. Gọi `api.view([x,y,z],[tx,ty,tz],35)` cho phối cảnh. Truyền chiều rộng khác 0 làm đối số thứ tư khi cần hình chiếu song song. Gọi `api.draw()` rồi `api.captions(t)`. Nhãn vàng ngắn ở trên, tránh che chuyển động.
- Kể ngôi “bạn”. Mở bằng khó khăn quen thuộc. Cho người xem thấy lần thử đầu, giới hạn của nó và lý do cần bộ phận tiếp theo. Thử lại đúng tình huống đầu, kết bằng “Bạn đã phát minh ra …”. Kiểm tra nguyên lý thực tế. Nhạc và lời đọc là hai lớp âm thanh duy nhất, tắt toàn bộ SFX.

## Giọng và nhạc trên máy mới

Sau khi clone, dùng [ref.wav](anh-duy/ref.wav) và [ref.txt](anh-duy/ref.txt) để tạo giọng Anh Duy trong công cụ hỗ trợ giọng tham chiếu tiếng Việt. WAV dài 7,27 giây, mono PCM 16 bit, 24 kHz. Trên Mac Apple Silicon, `town.mac_audio` ưu tiên bộ mẫu riêng trong `~/.code-video/anh-duy/`, sau đó đến `~/Documents/Anh Duy Voice/`, rồi tự dùng mẫu trong repo nếu thiếu cặp tệp riêng. Cần cài OmniVoice và mô hình Q8 để đọc lời. Kiểm tra bằng `npm run studio:check -- lang`.

| Series | Giọng mặc định | Nhạc trong ~/.code-video/ |
| --- | --- | --- |
| lang trên Mac Apple Silicon | Anh Duy 1,5× | temporex-numbers.mp3 |
| lang trên máy khác | Tuấn Anh khoảng 1,075× | temporex-numbers.mp3 |
| phat-minh | Tuấn Anh 1,0× | monkeys-spinning-monkeys.mp3 |

- Mac Apple Silicon có thể dùng bộ Anh Duy đã cấu hình trong Documents và OmniVoice. Để chuyển sang Mac Apple Silicon khác, chạy `out/venv/bin/python -m series.mac_kit "$HOME/Downloads/bo-giong-rieng"` trên máy nguồn với thư mục đích chưa tồn tại. Chuyển riêng thư mục con `anh-duy` và tệp nhạc vào `~/.code-video/` bên máy mới, giữ quyền thực thi. Bộ này chứa mẫu giọng, mô hình và thư viện cục bộ. Giữ ngoài Git và chỉ chuyển giữa máy tin cậy.
- Tuấn Anh cần môi trường riêng `~/Documents/codex-blender/.venv` có giọng `local:tuan-anh` ở trạng thái ready. Chỉ dùng phần tổng hợp giọng. Cài đặt Python của repo không bao gồm bộ giọng Tuấn Anh hay nhạc.
- Dùng `from series.audio import speak, bed`. Gọi `speak(mã, lời, đường_dẫn_wav)` cho từng câu kể. Giữ vai phụ riêng nếu có thoại. Đo WAV cuối cùng, căn nhịp hình, phụ đề và khoảng nghỉ theo tiếng thật. Trộn `bed(mã, voice, sr)` với voice mono dạng số thực ở cùng tần số lấy mẫu. Nhạc giữ tốc độ gốc và tự giảm khi có lời. Không tăng tốc Anh Duy lần hai.
- Nếu thiếu giọng hoặc nhạc, báo rõ mục thiếu, làm tiếp kịch bản, cảnh và bản xem thử có đánh dấu nháp. Chỉ đổi giọng, nhạc hoặc xuất bản im lặng khi người dùng đồng ý.

### Cao độ theo vai

Dùng `speak("lang", lời, đường_dẫn_wav, role="V")` trong [series/audio.py](audio.py). Mặc định giữ nguyên ngữ điệu của Anh Duy ở tốc độ 1,5×. Cao độ trung vị khoảng 168 Hz trong tập tham chiếu chỉ là số đo để đối chiếu. Để từng câu lên xuống tự nhiên theo thanh điệu tiếng Việt.

| Vai | Mã | Chỉnh cao độ | Độ dài so với bản sau tăng tốc |
| --- | --- | ---: | ---: |
| Người kể, Nam, mẹ Nam | V, H, M | 0 bán âm | 100% |
| Bạn quái vật | B | −3,01 bán âm | 119% |
| Mẹ quái vật | D | −2,27 bán âm | 114% |
| Quái vật nhí | P | +0,89 bán âm | 95% |

Mã vai chọn hiệu ứng cao độ. Trên Mac, truyền thêm `reference=(tệp_wav, tệp_lời_mẫu)` cho vai cần giọng nguồn khác. Ba vai quái vật có thêm tiếng dội nhẹ sau khoảng 21,4 ms. `speak` đã xử lý cả độ dài lẫn cao độ, nên lấy WAV trả về để tính phụ đề và chuyển động miệng. Với bản thu riêng, dùng `village_pitch(samples, role, sr)` một lần trước khi chuẩn hóa âm lượng.

## Từ yêu cầu đến tệp cuối

1. Nếu không có đề tài, tự chọn ý tưởng mới, đối chiếu tên các tập có sẵn trên máy để tránh lặp. Viết lời, danh sách cảnh và caption. Chọn slug mới. Tạo mã từng tập trong `episodes/<slug>/`, dữ liệu tạm trong `out/<slug>/`. Hai thư mục này được Git bỏ qua.
2. Tạo index.html và module của tập. Dùng ExplainerStage như trang kiểm tra, thay vật thử bằng cảnh thật. Mỗi lần seek tới cùng t phải cho cùng một hình. Căn hai tỷ lệ bằng st.isPortrait và st.safe. Làm thumbnail riêng bằng cùng mô hình.
3. Dựng thử hành động toàn thân, cận mặt và bối cảnh hoặc góc toàn máy, mặt cắt và kết quả. Xem ở cỡ điện thoại, sửa lỗi xuyên vật, chữ che mặt, chuyển động giật hoặc chi tiết khó thấy. Chạy `node core/render/readcheck.mjs episodes/<slug>/index.html --aspect both`. Khi sửa thư viện hay demo chạy thêm `npm test`.
4. Đặt CODE_VIDEO_DIR cho riêng tiến trình xuất thành `~/Downloads/video 3d/<slug>` đã mở rộng theo máy. Dùng `videoPath` trong `core/render/video-path.mjs` và `renderExplainer` trong `core/render/render-video.mjs` với aspect 9:16, fps 30, scale 2/3, outMp4 và audioPath trỏ tới bản phối đã kiểm tra. Xuất cùng thư mục MP4, thumbnail PNG, SRT, prompt.txt và caption.txt UTF-8. Nếu có caption người dùng cung cấp, giữ nguyên văn.
5. Dùng ffprobe kiểm tra MP4 có hình H.264 720 × 1280, tiếng AAC, 30 fps và thời lượng dưới 180 giây cho Shorts. Kiểm tra tiếng và hình khớp ở đầu, giữa, cuối, xem hết đoạn kết. Trả đường dẫn tệp đã xác minh. Giữ mọi sản phẩm trên máy. Không đăng hay đẩy lên Git khi làm tập mới.

### Nhạc chuyển cảnh cho “Ở cái làng này”

Giữ bản MP3 người dùng cung cấp trong `~/.code-video/`, ngoài Git. Dùng `memory` (tệp `burning-memory.mp3`, tối đa 30 giây đầu) khi hồi tưởng, cô đơn. Dùng `cry` (tệp `cry-cigarettes-after-sex.mp3`, tối đa 48 giây đầu) cho đoạn lắng, xúc động hoặc đoàn tụ. Chọn theo nội dung từng cảnh. Sau khi chốt lời thoại, gọi hàm bên dưới trên nền nhạc stereo, trước khi cộng lời và hiệu ứng. Hàm chuyển nhạc tại chỗ, giữ tốc độ gốc và hạ nhạc khi có lời.

```python
from series.village_music import mix_intro

mix_intro(bg, voice, sr, "memory", start=45, stop=67)
mix_intro(bg, voice, sr, "cry", start=75, stop=112)
```

Khi dựng lời, để OmniVoice tự tính thời lượng. Nghe trọn từng câu trước khi căn phụ đề. Nếu đầu câu kéo dài hoặc cuối câu dồn chữ, thu lại theo cụm ý, kiểm tra chỗ ngắt và đo lại WAV. Tránh chèn im lặng giữa các tiếng để che lỗi đọc.
