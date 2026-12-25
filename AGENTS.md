# Code Video (`xumakha/code-video`) — Agent Guide

Welcome! This repository is an open-source (MIT) pure-code motion graphics & YouTube explainer video studio for AI coding agents (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, **Cursor**, and **Gemini CLI**).

## Khi người dùng yêu cầu tạo video bằng một câu

- “Tạo 1 video Ở cái làng này” hoặc “Ở thị trấn này” → `lang`. Đọc [quy trình](series/README.md), [mã tạo nhân vật](series/village.js) và [cách gọi](series/check.html). Dùng `createVillage(...).hero()` cho Nam trong phim và thumbnail. Không tự vẽ lại mẫu bằng hình khối khác.
- “Tạo 1 video Bạn đã phát minh” hoặc “Bạn đã phát minh ra” → `phat-minh`. Đọc [quy trình](series/README.md), [mã mô phỏng](series/invention.js) và [cách gọi](series/check.html). Dùng `createInvention(st, subs)`.
- Nhận cả câu không dấu, viết hoa và đề tài sau tên series. Nếu chưa có đề tài, tự nghĩ một tập mới và dựng đến khi có MP4 đã kiểm tra. Chỉ dừng ở ý tưởng nếu người dùng chỉ xin ý tưởng. Yêu cầu cụ thể của người dùng ưu tiên hơn mặc định.
- Lần đầu tự chạy `npm run studio:setup -- <mã>`, sau đó `npm run studio:check -- <mã>`. Xem ảnh kiểm tra máy tự dựng trong `out/series/`. Đừng yêu cầu người dùng gửi tập cũ. Nếu thiếu dữ liệu riêng, tiếp tục phần độc lập, báo chính xác phần thiếu và ghi rõ bản nháp.
- Đặt mã từng tập mới trong `episodes/<slug>/`, dữ liệu trong `out/<slug>/`. Chỉ đưa quy trình và thư viện dùng chung lên Git. Không đưa cả tập, hình trích phim, kịch bản, âm thanh hay video lên Git. Không tự push khi được yêu cầu làm video.

## Local delivery
- For every new video, create a separate folder under `~/Downloads/video 3d/` named after the video (e.g. `can-cau-thap/`). Save all final files for that video together there, including MP4, thumbnail, subtitles and post text, unless the user requests another destination. Set `CODE_VIDEO_DIR` to that folder for the export process and use `videoPath` from `core/render/video-path.mjs`. Keep intermediate files under `out/`.
- When a production prompt includes a social media caption, also export a separate UTF-8 `caption.txt` in that video's folder. Copy only the caption verbatim, preserving line breaks, emojis and hashtags. Keep the existing post text and subtitle files separate.
- Check for FFmpeg on PATH. On this Windows setup it is also available in `%ProgramFiles%\ClipClip\Tools\FFmpeg`.
- The only approved public voice reference is the existing pair `series/anh-duy/ref.wav` and `series/anh-duy/ref.txt`. Keep all other samples, private profiles, credentials, models and full production prompts off GitHub.

- Outside the town and invention series, new narrated videos use the user-provided 123.mp3 kept locally at `~/.code-video/background.mp3`. Use `preferred_bed` from `core/audio/background.py` for custom mixes or the default film builder. Keep it quiet under speech. Honor explicit alternate music or silence. Keep this music off GitHub.
- Default Vietnamese productions use the local Tuấn Anh voice and Montserrat from `valley-ta`, subject to the series and platform preferences below.
- For Vietnamese videos outside the invention series, aim for a lively narration pace about 1.25x the delivered co-may-mot-lan episode (roughly 1.075x raw Tuấn Anh audio for ordinary lines). Preserve pitch and music tempo, and sync subtitles and animation to the final speech.

## Bạn đã phát minh ra | Story and pacing
- For future episodes of this series, use narration and background music only. Omit all sound effects, including Foley, ambient sounds and transition cues. Disable automatic SFX generation and mixing.
- Default to the user-provided "Monkeys Spinning Monkeys" by Kevin MacLeod at `~/.code-video/monkeys-spinning-monkeys.mp3` for this series. Pass its expanded path to `preferred_bed` or set `CODE_VIDEO_MUSIC` for this export only. Preserve tempo and duck under speech. Honor explicit alternate music or silence. Keep the MP3 off GitHub.
- Start with a specific everyday problem and let viewers see why it matters. Use second person (bạn).
- Show what you notice, ask a natural question, try a simple idea, show the result and let its limitation motivate the next change. Introduce each component only when it solves a visible problem. Return to the original situation to show the improvement.
- Leave out unrelated subplots, unnecessary characters, forced jokes and lists of technical features.
- Keep the pace relaxed. Start near 1.0x raw Tuấn Anh, allow natural short pauses, and give questions and visual results time to register. Simplify the script before speeding up narration.

## Future episodes of “Ở cái làng này” (also called “Ở thị trấn này”)
- **Roblox-style 3D is mandatory for every new episode and its thumbnail.** Build original characters and environments in Three.js without Blender. Follow the user's Shorts reference image supplied after “Cửa hàng bán tuổi thọ”. Use Google Images for additional visual references when useful.
- Match the classic Roblox R6 silhouette. Use a broad rectangular torso, straight box-shaped arms and legs with crisp edges, and a short cylindrical head with rounded rims. Keep proportions consistent in wide shots and close-ups. Avoid oversized chibi heads, tiny limbs and heavily rounded toy bodies.
- Draw expressive faces directly on the head with bold outlines, changing brows, eyes and mouth shapes for each reaction. Use sculpted 3D hair in distinct locks, patterned clothing and recognizable accessories. Pose the block limbs clearly and animate the characters in 3D.
- Stage each scene in a textured game world with directional light, visible shadows, depth and distinct colors. Vary framing between full-body actions, close reactions and prop details. Keep subtitles short, bold white with a black outline in the lower safe area. Use red sparingly for key words.
- Before the full render, inspect a vertical full-body action, a face close-up and an environment shot against these visual criteria at phone size. Correct proportions, expression readability and subtitle placement as needed.
- Start the first spoken line of each new episode with “Ở cái làng này” and use the same opening words in the subtitles.
- On this Mac, use the Anh Duy narrator from `~/Documents/Anh Duy Voice/` and the supplied TEMPOREX – Numbers (Instrumental Perfect intro loop) stored locally as `~/.code-video/temporex-numbers.mp3` from “Thanh máu khổng lồ” onward. For new episodes, import `narrate` and `music_bed` from `town.mac_audio` when running from the project root. Keep distinct character voices where the script calls for them.
- For new village lines call `series.audio.speak("lang", text, path, role="V")`. This wraps the local narrator. Anh Duy uses 1.5× tempo and 0 semitones. Preserve natural intonation. Use the [role presets](series/README.md#cao-độ-theo-vai) for dialogue. Apply tempo and pitch once, then time animation and subtitles from the returned WAV. Keep the music at its original tempo.
- On other machines, retain Tuấn Anh and the same TEMPOREX – Numbers loop at `~/.code-video/temporex-numbers.mp3` for this series. Keep audio assets local, preserve music tempo and duck under speech.
- Keep the finished YouTube Shorts video strictly under 3 minutes. Verify the exported MP4 duration.
- When time is tight, speed up speech or animation as needed before cutting story details. Keep dialogue intelligible, preserve key reactions and a complete ending, and keep subtitles and sound in sync.

## Key Entry Points
- **Main Skill Workflow**: [`skills/explainer-video/SKILL.md`](skills/explainer-video/SKILL.md)
- **Director & Retention Playbook**: [`skills/explainer-video/references/director-playbook.md`](skills/explainer-video/references/director-playbook.md)
- **Engine & CLI Architecture**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **100+ YouTube 3D & Animation Styles and Developer Launches** (132 templates): [`styles/INDEX.md`](styles/INDEX.md)
- **Antigravity Interactive Studio MCP Server**: [`core/mcp/server.mjs`](core/mcp/server.mjs)

## Golden Guardrails
1. **Deterministic Frame Function**: Scene visuals must depend strictly on `t` (seconds). Never use `Math.random()` or wall-clock `Date.now()`.
2. **Dual-Aspect Native**: Every scene must adapt cleanly to `16:9` (`1920×1080`) and `9:16` (`1080×1920`) using `st.isPortrait` and `st.safe`.
3. **Mandatory QA**: Always run `node core/render/readcheck.mjs <style-or-html> --aspect both` and `npm test` after modifying core runtime or style demos.

## Kho ý tưởng Roblox Shorts

- Trước khi đề xuất ý tưởng hoặc dựng tập làng, thị trấn hay phát minh, đọc [kho ý tưởng và tiến độ](series/roblox-shorts.md). Khi có mạng, fetch origin main và đối chiếu cả bản trên origin/main. So sánh tên, quy luật, cơ chế và cú kết để tránh lặp dù đổi tên.
- Khi chốt tập, dùng lại ID nếu đã có. Với chủ đề mới, lấy số kế tiếp theo series R hoặc I, thêm vào cả kho ý tưởng và bảng theo dõi. Bản sửa hoặc dựng lại giữ nguyên ID. Sau khi kiểm tra MP4, cập nhật trạng thái thành Đã xuất MP4 và ghi tóm tắt đủ phân biệt tập. Giữ dữ liệu đăng và số liệu cũ, chỉ ghi Đã đăng khi có xác nhận.
- Đồng bộ riêng series/roblox-shorts.md lên origin/main sau mỗi tập theo yêu cầu của chủ kênh. Đối chiếu thay đổi từ máy khác trước khi push, xử lý trùng ID, không force push. Ngoại lệ này chỉ áp dụng cho kho ý tưởng. Không đẩy tập phim, prompt đầy đủ, dữ liệu riêng hay thay đổi khác. Báo nếu chưa đồng bộ được.
