# Cửa hàng bán tuổi thọ

Phim ngắn Three.js gồm 13 cảnh. Bản dọc dài 138 giây, 720 × 1280, 30 khung hình mỗi giây. Các cảnh dùng chung dữ liệu thời gian trong `out/lifespan/plan.json`. Âm thanh, lời thoại và kịch bản gốc chỉ lưu trên máy.

## Dựng trên Mac

Chạy từ thư mục gốc dự án. Các lệnh dùng môi trường Python của dự án, FFmpeg, Node và Chromium. Đặt kịch bản riêng tại `out/lifespan/brief.txt`. Giọng kể lấy từ hồ sơ Anh Duy. Giọng mẹ và chủ tiệm dùng các mẫu cục bộ `out/town/3` và `out/promise/9` (WAV và TXT). Nhạc TEMPOREX – Numbers (Instrumental Perfect intro loop) lấy từ `~/.code-video/lifespan-numbers.mp3`. Riêng tập này dùng 1,15× theo kịch bản.

```sh
set -e
export PATH="$PWD/out/venv/bin:$PATH"
python -B -m lifespan.voices
python -B lifespan/plan.py
python -B -m lifespan.score
ffmpeg -v error -y -i out/lifespan/rough.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/lifespan/mix.wav
node core/render/readcheck.mjs lifespan/index.html --aspect both > out/lifespan/check.json
node lifespan/export.mjs qa
node lifespan/export.mjs thumb
node lifespan/export.mjs final 1 2 3 4 5 6 7 8 9 10 11 12 13
python -B lifespan/verify.py
```

Lệnh tạo giọng giữ lại các tệp WAV đã có. Nếu tạo mới câu 31, nghe lại đầu câu trước khi chạy `plan.py`. Bản đã duyệt cắt 0,59 giây đầu ở tệp `alt31-original.wav` để loại tiếng cười trước câu hỏi của Khoa.

Khi chỉ sửa cảnh cuối, dùng `node lifespan/export.mjs final 13` để giữ lại các cảnh khác. Nếu sửa lời thoại, dựng lại mọi cảnh chịu ảnh hưởng. Lệnh kiểm tra giải mã toàn phim và lưu ảnh đối chiếu ở `out/lifespan/finalcheck.jpg`. Bốn khung hình cuối màu đen là chủ ý của kịch bản.
