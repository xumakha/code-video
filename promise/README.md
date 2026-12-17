# Ở thị trấn này • Mỗi lời hứa đều có trọng lượng

Phim Three.js chạy từ thư mục gốc của code-video. Bản dọc 720 × 1280 được xuất ở 30 hình/giây. Trình duyệt dựng hình, còn FFmpeg ghép tiếng ở bước cuối.

## Dữ liệu cục bộ trên máy Mac

- `out/promise/brief.txt` là bản kịch bản gốc. `voices.py` trích lời thoại và dùng OmniVoice Q8 với hồ sơ Anh Duy, các mẫu ở `out/town` cùng một số giọng tổng hợp theo vai. Các đường dẫn nằm ở đầu tệp. Mẫu giọng, kịch bản và mô hình được giữ riêng trên máy.
- `out/promise/plan.json` chứa bố cục thời gian, lời phụ đề, biên độ và các sự kiện trong túi. `film.js` tính trạng thái từ thời điểm t, kể cả khi tua ngược.
- Môi trường hiện dùng Node, Chrome, FFmpeg và `out/venv` với NumPy, SciPy, Pillow.

## Dựng lại

```sh
out/venv/bin/python promise/voices.py
out/venv/bin/python promise/plan.py
out/venv/bin/python promise/score.py
ffmpeg -loglevel error -y -i out/promise/music.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/promise/mix.wav
node promise/layout.mjs
node promise/export.mjs sheet
node promise/export.mjs reel
node promise/scrub.mjs
PATH="$PWD/out/venv/bin:$PATH" node core/render/readcheck.mjs promise/index.html --aspect both > out/promise/read.log
node promise/export.mjs thumb
node promise/export.mjs final
out/venv/bin/python promise/verify.py
```

Trình xuất dùng lại các đoạn `out/promise/pose2-N.mp4` có sẵn. Khi sửa hình, truyền số thứ tự của các đoạn cần dựng lại, đếm từ 1 theo mảng `shots`. Ví dụ `node promise/export.mjs final 3 5` dựng lại đoạn thứ 3 và 5 rồi ghép cả tập. Để dựng mới toàn bộ từ dữ liệu hiện có, dùng `node promise/export.mjs final {1..51}` trong zsh. Khi đổi lời, lưu riêng bản WAV cũ của câu tương ứng trước khi chạy lại vì bước tạo giọng cũng dùng bộ nhớ đệm.

Ảnh đối chiếu từ video đã ghép nằm tại `out/promise/finalcheck.jpg`. MP4, SRT, ảnh bìa, nội dung đăng bài và báo cáo kiểm tra nằm trong `~/Downloads/video 3d` hoặc thư mục quy định bởi `CODE_VIDEO_DIR`.

## Bản YouTube Shorts

Chạy `node promise/shorts.mjs` sau khi đã xuất bản đầy đủ. Trình dựng đọc MP4 gốc, dữ liệu thời gian và `voice.npy`, rồi ghép lại hiệu ứng, phối nhạc và căn phụ đề. Bản ngắn giữ tốc độ lời thoại. Chỉ các đoạn vẽ bảng và treo cờ không lời được tăng tốc. Tệp xuất có hậu tố `-Shorts`. Quá trình kiểm tra xác nhận cả hình và tiếng ngắn hơn 180 giây trước khi chép ra thư mục đích.
