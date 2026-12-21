# Thanh máu khổng lồ

Phim hoạt hình Three.js gồm 12 cảnh, 130 giây, 30 khung hình mỗi giây. Bản dọc 720 × 1280 có phụ đề trực tiếp trên hình. Thư mục xuất mặc định là `~/Downloads/video 3d/thanh-mau-khong-lo/`.

## Dựng lại trên Mac

Chạy từ thư mục gốc của dự án. Kịch bản riêng ở `out/skyhp/brief.txt`. Các tệp `altN.wav` trong cùng thư mục là bản đã duyệt, được ưu tiên khi tạo lịch thoại. Giọng kể và nhân vật Duy dùng hồ sơ Anh Duy, Phúc dùng mẫu cục bộ `out/promise/6`. Tốc độ riêng của tập này là 1,15×. Nhạc TEMPOREX – Numbers lấy từ `~/.code-video/temporex-numbers.mp3` qua `town.mac_audio.music_bed`.

```sh
set -e
export PATH="$PWD/out/venv/bin:$PATH"
python -B -m skyhp.voices
python -B skyhp/plan.py
python -B -m skyhp.score
ffmpeg -v error -y -i out/skyhp/rough.wav -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -ar 48000 out/skyhp/mix.wav
node skyhp/export.mjs sheet
node skyhp/export.mjs thumb
node skyhp/export.mjs qa
node core/render/readcheck.mjs skyhp/index.html --aspect both >out/skyhp/check.json
node skyhp/export.mjs final 1 2 3 4 5 6 7 8 9 10 11 12
python -B skyhp/verify.py
```

Khi chỉ sửa một số cảnh, truyền số thứ tự các cảnh đó cho lệnh `final`. Khi chỉ đổi âm thanh, bỏ các số để ghép lại với hình đã xuất. Lệnh kiểm tra giải mã toàn bộ 3.900 khung hình, kiểm tra đoạn cắt đen, đối chiếu SRT với 40 câu gốc và đo âm lượng.
