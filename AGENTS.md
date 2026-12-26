# Code Video (`xumakha/code-video`) — Agent Guide

Welcome! This repository is an open-source (MIT) pure-code motion graphics & YouTube explainer video studio for AI coding agents (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, **Cursor**, and **Gemini CLI**).

## Bắt buộc với mọi video: học cách làm trước khi dựng

1. Đọc trọn [cách làm video](series/film-kit/CACH-LAM.md): mổ kịch bản, bảng cảnh, nhịp kể, bối cảnh, diễn xuất, bảng lỗi hình và cách sửa. Áp dụng cho mọi video, theo mục “Theo loại video” ở cuối.
2. Với tập “Ở cái làng này” và video 3D mới, đọc thêm [Film Kit](series/film-kit/README.md) cùng mã trong `series/film-kit/starter/`, sao chép starter sang `episodes/<slug>/`. Dùng `kit.js`, `looks.js`, `film.js` có sẵn, không dựng lại renderer hay bộ đèn riêng. Series “Bạn đã phát minh ra” giữ `createInvention`.
3. Tự mở ảnh thử ở đầu, giữa, cuối **từng cảnh** ra xem, gọi tên lỗi, sửa rồi chụp lại. Không xuất cả phim khi còn cảnh chưa xem. Lệnh chạy thành công không thay cho việc nhìn hình.
4. Đoạn khám phá bí mật phải chậm, rõ, ngắt đúng dấu câu. Tốc độ đọc của phim làng dùng Film Kit theo README của bộ này, thay cho mức Anh Duy 1,5× ở dưới. `node series/film-kit/render.mjs check` thay cho readcheck với các phim đó.
5. Sau mỗi phim, thêm bài học dùng chung vào `CACH-LAM.md` theo mục 8 của tài liệu.

## Khi người dùng yêu cầu tạo video bằng một câu

- “Tạo 1 video Ở cái làng này” hoặc “Ở thị trấn này” → `lang`. Đọc [quy trình](series/README.md), [mã tạo nhân vật](series/village.js) và [cách gọi](series/check.html). Chọn nhân vật nguyên mẫu trong Town Kit theo quy tắc dưới đây cho cả phim và thumbnail. Không tự vẽ lại mẫu bằng hình khối khác.
- “Tạo 1 video Bạn đã phát minh” hoặc “Bạn đã phát minh ra” → `phat-minh`. Đọc [quy trình](series/README.md), [mã mô phỏng](series/invention.js) và [cách gọi](series/check.html). Dùng `createInvention(st, subs)`.
- Nhận cả câu không dấu, viết hoa và đề tài sau tên series. Nếu chưa có đề tài, tự nghĩ một tập mới và dựng đến khi có MP4 đã kiểm tra. Chỉ dừng ở ý tưởng nếu người dùng chỉ xin ý tưởng. Yêu cầu cụ thể của người dùng ưu tiên hơn mặc định.
- Lần đầu tự chạy `npm run studio:setup -- <mã>`, sau đó `npm run studio:check -- <mã>`. Xem ảnh kiểm tra máy tự dựng trong `out/series/`. Đừng yêu cầu người dùng gửi tập cũ. Nếu thiếu dữ liệu riêng, tiếp tục phần độc lập, báo chính xác phần thiếu và ghi rõ bản nháp.
- Đặt mã từng tập mới trong `episodes/<slug>/`, dữ liệu trong `out/<slug>/`. Chỉ đưa quy trình và thư viện dùng chung lên Git. Không đưa cả tập, hình trích phim, kịch bản, âm thanh hay video lên Git. Không tự push khi được yêu cầu làm video.

## Local delivery
- Use production prompts for story content and dialogue. Treat scene timestamps and suggested runtimes as optional unless the user explicitly asks to follow them. Set a natural delivery for each line first, then time scenes, animation and subtitles to the finished narration. Never slow down speech or pad pauses to fill a time slot. Respect applicable platform and series duration limits.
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
- Mỗi tập làng mới dựng bố cục làng và từng địa điểm riêng theo kịch bản, dùng lại công trình và tài nguyên rời. Không nạp nguyên bản đồ làng cũ. Kiểm tra xuyên vật, nhấp nháy và đường đi của camera.
- Nhân vật chính mặc định cho mọi tập làng và thumbnail là mẫu Vẽ gì được nấy, Jax nguyên bản với tóc Jax vàng nhạt, áo hoodie xanh, mắt classic, size 1. Dùng `await seriesHero(lib, stage, rig)` từ `series/town-kit/series-hero.js`, trừ khi người dùng chỉ định khác. Với vai phụ, lọc mẫu nhân vật Town Kit theo tuổi, giới tính, dáng vẻ trong prompt, rồi chọn ngẫu nhiên có seed theo tập trong nhóm phù hợp. Giữ mẫu xuyên suốt phim và thumbnail. Giữ nguyên tóc, đầu và phụ kiện mặt của mẫu, không ghép râu, chỉ thay quần áo khi cần. Không dùng cùng động tác cho người đứng cạnh nhau.
- Dựng các khung hình chính đủ đẹp để trích thumbnail trực tiếp. Chọn trước góc máy, phân lớp tiền cảnh, nhân vật và hậu cảnh có chiều sâu, ánh sáng rõ, chừa chỗ đặt chữ. Lưu vài khung sạch không phụ đề để chọn. Ưu tiên cú lướt máy ngắn, nhanh rồi dừng vào điểm cần nhìn. Giữ đủ nhịp đọc và tránh lướt chậm đều cả cảnh. Kiểm tra đầu, giữa và cuối đường máy để loại vật che nhân vật.
- Dựng nhanh và dứt khoát theo nhịp kể của “Chữa lành” (Rô Tới Chơi). Chia lời thành từng ý, xác định điều người xem cần thấy ở mỗi ý. Vào thẳng động tác chính, cắt ngay khi đã thấy kết quả. Bỏ bước đi, quay người, đưa tay về tư thế chờ nếu không kể thêm gì. Ưu tiên cắt thẳng giữa hành động, cận chi tiết và phản ứng. Giữ hướng nhìn và vị trí đạo cụ liên tục qua điểm cắt.
- Khi duyệt bản dựng, rà các đoạn hơn 2 giây không có thông tin hình ảnh mới. Cắt ngắn hoặc đổi điểm nhìn nếu cảnh bị chờ lời. Cảnh cảm xúc có thể giữ lâu khi nét mặt hoặc tình huống vẫn thay đổi. Tránh thêm cử động lặp hay zoom để lấp thời gian. Xem lại ở tốc độ thật để chắc khán giả kịp thấy nguyên nhân và kết quả.
- Mỗi địa điểm phải nhận ra được từ kiến trúc, nội thất, đạo cụ và hành động dù che biển hiệu. Không đổi mỗi bảng tên giữa các cửa hàng. Rà cả công trình phụ, kiểm tra camera rộng và cận. Xếp khách theo hàng hướng về quầy, có khoảng cách và lối đi. Kiểm tra cả vị trí thực của bản sao NPC khi clip ngồi có độ lệch gốc, tránh lọt vào lối đi. Khách ngồi đúng ghế, tay và đồ vật đặt đúng mặt bàn.
- Không chạy hay đi tại chỗ. Gắn pha bước chân với quãng đường thực dọc đường đi, hướng người theo tiếp tuyến, giảm nhịp khi dừng và chuyển sang tư thế chờ. Đối chiếu đầu, giữa, cuối chuyển động với điểm mốc cố định. Loại động tác di chuyển khỏi nhóm đứng yên. Chừa lối đi xuyên suốt giữa các hàng ghế và giữ người đứng dậy đúng vị trí ghế. Với sân nhỏ, so tỉ lệ nội thất, ghế, hàng rào với nhân vật và cửa nhà, bỏ đồ thừa chắn lối hay che công trình. Chạy checkTravel trong series/town-kit/check-travel.js trước khi xuất, truyền vị trí thế giới và pha động tác từng vai. Đèn, dây, đồ trang trí phải gắn vào điểm tựa nhìn rõ ở góc máy thực tế. Bỏ chi tiết trông như hạt lơ lửng. Khi sửa lỗi, lưu biện pháp phòng tránh dùng chung và kiểm tra lại các cảnh liên quan.
- Khi nhân vật khóc, dùng nước mắt có sẵn trên biểu cảm khuôn mặt trong phim và thumbnail. Không thêm giọt nước lơ lửng trước mặt.
- Ưu tiên lời kể liền mạch, rõ nguyên nhân và kết quả. Dành nhịp nghỉ cho phản ứng, lược chi tiết phụ trước khi tăng tốc đọc để vừa thời lượng.
- Use `{ eyes: 'lashes' }` for female characters, including extras, in the film and thumbnail. Keep `{ eyes: 'classic' }` for male characters. Pass the option after `uniform` in `rig.actor`. Roles M and N default to lashes, all other roles default to classic. Choose eyes independently of hair and voice.
- Compose each village thumbnail around the episode's most intriguing situation. Vary the setting, camera, palette and subject placement. Avoid repeating the blue radial background, centered character and red banner layout. Keep a short, readable hook near the bottom. See the thumbnail guidance in `series/README.md`.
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

## Diễn xuất cho các tập làng tiếp theo

- Ưu tiên nhân vật từ kho Town Kit mới cho cả vai chính và phụ. Giữ mẫu nhân vật, chỉ thay quần áo theo yêu cầu của chủ kênh.
- Hai nhân vật đứng cạnh nhau phải có động tác khác nhau. Thay đổi cả tư thế, hướng nhìn và nhịp phản ứng. Chỉ lệch thời gian bắt đầu của cùng một clip là chưa đủ. Với đám đông, xếp diễn viên theo vị trí trên màn hình rồi dùng lib.ensemble trong series/town-kit/library.js hoặc phân vai riêng. Xem series/town-kit/README.md. Kiểm tra lại khi nhân vật di chuyển đổi chỗ hoặc đổi góc máy.

## Kho đạo cụ dùng cho video làng

- Trước khi tự ghép hình khối, tìm trong series/town-kit/local-props/names.json, catalog.json và kho Town Kit có sẵn. Ưu tiên mẫu 3D đã kiểm tra cho nhà cửa, cây cối, đồ dùng, công cụ, phương tiện và tiền cảnh. Chọn mẫu phù hợp bối cảnh Việt Nam và kiểm tra tỉ lệ, điểm chạm tay, điểm đặt xuống sàn trong cảnh thực.
- Dùng const props = await lib.everyday() với thư viện Town Kit. Nạp trước khi render và dùng lại. Xem series/town-kit/README.md. Khi dùng mẫu CC BY, xuất props.credits() ra credits.txt và đưa phần ghi công vào mô tả bài đăng. Ghi thêm thay đổi nếu có. Giữ nguyên caption.txt nếu người dùng đã cung cấp nguyên văn. Giữ local-props khi dọn file từng tập.

## Bổ sung tài nguyên cho mọi video

- Khi kho thiếu mẫu hoặc mẫu sẵn có trông đơn điệu ở góc quay thực tế, chủ động tìm trên mạng và tải mẫu phù hợp với phong cách tập phim. Ưu tiên CC0, kiểm tra quyền sử dụng, lưu nguồn và ghi công theo giấy phép. Thử mẫu trong cảnh trước khi xuất và thêm mẫu đạt yêu cầu vào kho dùng chung cùng danh mục tra cứu. Để đồng nhất phong cách, chỉ dùng lại mẫu trong kho khi đạt yêu cầu hình ảnh, nếu chưa đạt thì tìm và tải mẫu đẹp hơn từ mạng, kể cả đồ nhỏ trong cận cảnh. Chỉ tự dựng khi đã tìm mà không có mẫu phù hợp hoặc khi người dùng yêu cầu.
- Với nhà dân, chọn nhiều kiểu kiến trúc phù hợp hoàn cảnh từng gia đình. Ưu tiên mẫu có chiều sâu ở mái, hiên, khung cửa, bậc thềm, vật liệu và sân vườn. Nhà nghèo vẫn cần chi tiết đời sống. Tránh lặp một mặt tiền chỉ đổi màu. Với mọi loại tài nguyên, so sánh các mẫu ở góc quay dự kiến và kích thước điện thoại, chọn mẫu đẹp, rõ và đồng bộ với phong cách phim, kể cả khi kho đã có mẫu đơn giản cùng loại.

### Chất lượng hình ảnh và hiệu ứng cho các tập sau

- Chọn tài nguyên chất lượng cao cho mọi thành phần lên hình, kể cả đạo cụ nhỏ và sức mạnh của từng nhân vật. Thử các mẫu tải được ở đúng cỡ cảnh trước khi chọn. Tra kho dùng chung trong `series/town-kit/scene-assets` và tải bổ sung khi cần. Lưu nguồn, giấy phép và cách nạp lại.
- Dàn cảnh có chiều sâu, vật liệu rõ và ánh sáng phù hợp. Kiểm tra góc toàn, trung và cận trên màn hình dọc. Xem cả phần nền sau vai và dưới chân nhân vật. Tránh mặt phẳng trống, chữ bị cắt, vật thể xuyên nhau hoặc che hành động.
- Mỗi sức mạnh cần có dấu hiệu riêng, điểm phát gắn với tay, quỹ đạo và phản ứng trúng đích theo kịch bản. Dùng hiệu ứng có chi tiết, ánh sáng hắt lên chủ thể, bóng và phản ứng môi trường phù hợp. Xem lại lúc phát, chạm và tan ở tốc độ thật. Giữ rõ khuôn mặt, bàn tay và phụ đề. Không để hình khối thử hay hạt rời thay cho hiệu ứng hoàn chỉnh.
- Ngoại cảnh nên có khoảng nhìn xa tự nhiên. Chọn góc thấy đường hoặc bờ sông dẫn qua nhà cửa, tán cây và địa hình xa như sườn đồi, dãy núi. Tách các lớp bằng khoảng cách thật, hướng sáng, độ tương phản và sương nhẹ. Kiểm tra hình sau vai ở cảnh cận và độ dịch chuyển tương đối của các lớp khi máy lướt. Giữ địa hình và đường chân trời nhất quán giữa các góc. Trong nhà, tận dụng cửa sổ, hiên hoặc hành lang nếu phù hợp.

### Kiểm tra tư thế R6 và nhịp giới thiệu

- Khi kho thiếu tư thế phù hợp, tạo động tác mới đúng khớp vai và hông R6, giữ tay chân thẳng nguyên khối. Kiểm tra đầu, điểm tiếp xúc và cuối động tác trong góc quay thực rồi lưu vào kho. Xem series/town-kit/contact-poses.js. Xoay đạo cụ quanh vị trí nắm, tránh xuyên thân hoặc che mặt.
- Khi giới thiệu nhiều năng lực, dành một nhịp lời và một hành động có kết quả cho từng năng lực. Giữ góc máy ổn định trong từng lần thể hiện. Chọn tốc độ nói dễ nghe, kiểm tra cả những câu nhanh bất thường và tận dụng thời lượng dưới ba phút.

### Dàn cảnh theo từng ý kể

- Kể cả với cảnh thoáng qua hoặc hồi tưởng, xác định địa điểm, người thực hiện hành động, đạo cụ và phản ứng của nhân vật. Chọn góc cho thấy nguyên nhân trước hoặc cùng lúc với phản ứng. Khi duyệt, tắt tiếng và che phụ đề để kiểm tra xem người xem có hiểu chuyện gì đang xảy ra và ở đâu không.
- Ví dụ, khi kể chuyện sợ tiêm, cho thấy phòng tiêm bệnh viện với giường khám và khay dụng cụ, bác sĩ cầm bơm kim tiêm và cậu bé co người ngay khi nhìn thấy kim. Nếu lời kể nói cậu đã khóc trước khi bác sĩ bóc bao thì giữ nguyên bao ở nhịp đó.
