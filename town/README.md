# Ở thị trấn này — 100 từ mỗi ngày

Phim 3D dùng Three.js và ExplainerStage. Từ thư mục gốc, dùng môi trường Python của codex-blender cho các lệnh tạo giọng và căn thời gian.

```powershell
$voicePython = '../codex-blender/.venv/Scripts/python.exe'
& $voicePython town/narrate.py
& $voicePython town/opening.py
& $voicePython town/voices.py
python town/roles.py
& $voicePython town/align.py
python town/schedule.py
python town/music.py
node town/preview.mjs block full
node town/validate.mjs
node core/render/readcheck.mjs town/index.html --aspect both > out/town/readcheck.log
node town/export.mjs
```

Các track riêng nằm trong out/town. N là lời dẫn, Mom và Minh là hai vai chính. A, B và Pal là các bạn học. Các giọng ngắn dùng OmniVoice trên máy. Minh dùng bản Tuấn Anh chỉnh cao độ. Bản nhạc cá nhân chuyển dần sang hợp âm tổng hợp ở đoạn cuối.

Xem ledger trong index.html và events trong timing.json để kiểm tra thời điểm trừ từng tiếng. Hồi tưởng dùng bốn mốc trong ngày của mẹ. Giá trị 36 của khách chỉ dùng để minh họa, giữ nguyên suốt cảnh. Ảnh bìa dùng bố cục và số theo yêu cầu riêng, độc lập với các cảnh trong phim.

Đầu ra lưu ở Downloads/video 3d/100-tu-moi-ngay. Báo cáo kiểm tra và ảnh xem thử nằm trong out/town.
