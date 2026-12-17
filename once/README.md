# Ở thị trấn này · Cỗ máy chỉ được dùng một lần trong đời

Chạy từ thư mục gốc của code-video trên máy đã cài FFmpeg, Node, Three.js, Playwright và môi trường giọng đọc Tuấn Anh. Dữ liệu giọng và nhạc nền ở máy cá nhân. Mở /once/index.html qua máy chủ của project để xem hoạt hình. Bản MP4 có lời kể và nhạc nền được ghép khi xuất.

```powershell
$env:PYTHONUTF8 = '1'
$voicePython = '../codex-blender/.venv/Scripts/python.exe'
& $voicePython once/narrate.py
& $voicePython once/align.py
python once/schedule.py
python once/music.py
node once/preview.mjs block full
node once/validate.mjs
node core/render/readcheck.mjs once/index.html --aspect both > out/once/readcheck.log
```

Xem bảng ảnh out/once/all.png, ảnh bìa out/once/thumbnail.png và nghe out/once/mix.wav. Sau khi duyệt, chạy hai lệnh sau.

```powershell
node once/export.mjs
python once/verify.py
```

Mặc định các file cuối nằm trong Downloads/video 3d/co-may-mot-lan. Thư mục out/once chứa âm thanh theo câu, mốc từ và ảnh tạm. Khi đổi câu trong narration.txt, cần tạo lại file MP3 tương ứng vì narrate.py dùng lại các file đã có. Câu và góc máy đánh số từ 0. Hàm perform dùng phần nguyên của q cho góc máy, phần thập phân cho tiến độ trong góc đó. Năm nốt nhạc được tổng hợp trong music.py và bắt đầu sau câu 32.
