# Town Kit cho series làng

Dùng với createVillage trong Three.js. Ví dụ chạy được ở series/check.html.
Tạo cảnh và poseTrack một lần trước khi bắt đầu render.

```js
import { street, ground, clinic, poseTrack } from './town-kit/index.js'

const road = await street(rig, world)
const react = poseTrack([
  [0, { lean: -0.1, turn: 0.32, right: -0.8 }],
  [0.45, { lean: 0, turn: 0, right: 0 }],
])
// Trong mỗi frame, sau rig.begin(t)
rig.person(nam, 0, 0, 0, 'shock')
react(nam, t - startOfShot)
```

Dùng giây và radian. Gọi hiệu ứng một lần sau person hoặc walk, trước reach.
Các kênh gồm lean, spin, rock, nod, turn, tilt, left, right, leftOut và rightOut.
Tư thế đích được giữ cho đến khi có khóa mới. Đầu trễ 1 frame, tay trễ 2 frame ở 30 fps.

Dùng await ground('grass', 12, 8, 4) để tạo vật liệu cho bề mặt 12 × 8,
lặp mỗi 4 đơn vị. Có thêm asphalt và concrete. Tái sử dụng vật liệu cùng kích thước.
Gọi material.dispose() khi bỏ vật liệu để giải phóng cả hai texture.

Trong cảnh bệnh viện, gọi const { room, bed, cabinet } = clinic(rig, world).
Đặt room.position tại mặt sàn. Có thể di chuyển từng món riêng.

## Nguồn

- Town Story Engine, bounce/core/anim.py và bounce/STYLE.md cho thông số
  chuyển động. Bản JavaScript tính trực tiếp theo thời gian để hỗ trợ tua.
- Giường khám và tủ thuốc chuyển từ bounce/render/proplib.py sang Three.js.
  Xem LICENSE cho thông báo MIT của Town Story Engine.
- Vật liệu ambientCG theo CC0, xem ground/LICENSES.md.
- Không phụ thuộc Roblox Studio, Blender hoặc thư mục Town Story Engine bên ngoài.

## Kiểm tra

```sh
node --test series/town-kit/test.mjs
node series/preview.mjs lang
node core/render/readcheck.mjs series/check.html --aspect both
```

## Thư viện diễn viên và đạo cụ cục bộ

Chạy từ thư mục gốc sau khi cài phụ thuộc của project. Cần Python có NumPy.
Bộ nhập chạy các module Python chuyển động của Town Story Engine. Chỉ trỏ
đến bản nguồn tin cậy. Nếu bỏ đường dẫn, công cụ tìm town-story-engine-main
nằm cạnh project này.

```sh
python series/town-kit/import_town.py ../town-story-engine-main
npm run town:cast
npm run town:verify -- --film
```

Trên Windows có thể thay python bằng out/venv/Scripts/python.exe và npm bằng npm.cmd.
Lệnh town:cast phục vụ trang chọn nhân vật tại http://127.0.0.1:18846/series/town-kit/cast.html.
Đổi cổng qua TOWN_PORT. Lệnh town:verify chạy độc lập và tạo các bảng ảnh trong
out/town-library. Tùy chọn --film xuất thêm video mẫu 12 giây không âm thanh bằng FFmpeg.

```js
import { townLibrary } from './town-kit/library.js'
import { townSet } from './town-kit/sets.js'

const lib = await townLibrary()
const school = await townSet(lib, rig, world, 'school')
const mai = await lib.actor(world, 'lily', {
  clothes: 'nora', hair: 'mom', rig, eyes: 'lashes'
})
mai.root.position.set(0, 0, 0)
const mug = lib.prop(world, 'mug')
mai.hold(mug, 'Right')
const cues = [
  { start: 0, clip: 'idle', face: 'smile' },
  { start: 1, end: 3, clip: 'bounce_nod', face: 'happy', series: false }
]
// Trong vòng lặp, sau rig.begin(t), truyền các lượt thoại riêng của Mai.
mai.perform(t, cues, [{start: 1, end: 2, fps: 5, amp: [0, .4, .8, .2, 0]}])
```

- Truyền rig để dùng nét mặt series, eyes chọn classic hoặc lashes. Bỏ rig
  hoặc đặt series thành false để dùng biểu cảm từ project nguồn. Chọn original
  cho mặt mặc định, classic/happy cho biến thể cổ điển. Khẩu hình dùng biên độ
  đã chuẩn hóa theo từng mẫu. API play nhận thời gian cục bộ và perform nhận
  thời gian toàn phim. Đặt blend bằng 0 khi chuyển cảnh cứng.
- Danh mục lib.catalog chứa actors, faces, clips, props, models, sounds, fonts,
  seats, surfaces và sets. Tạo model bằng await lib.model(world, tên hoặc ID).
  Dùng ID khi tên trùng nhau. Xem stats.mesh_fail và stats.skipped để kiểm tra
  dữ liệu thiếu của model nguồn. Chỉ street, school và clinic là cảnh 3D lắp sẵn.
  Các mục sets khác là thông tin bố trí gốc theo trục Z hướng lên.
- Tệp âm thanh nằm trong out/town-library/sfx. lib.sound trả đường dẫn WAV.
  Nhạc nền và giọng đọc vẫn theo quy trình của từng series.
- Nguồn chuyển động từ bounce/core, bounce/moves và assets/anims/r6.json.
  Mã dựng đạo cụ chuyển từ bounce/render/proplib.py. Xem LICENSE.
  Các vật phẩm Roblox, hiệu ứng âm thanh và phông chữ giữ điều khoản nguồn.
  Không đưa out/town-library, dữ liệu riêng hoặc bản render vào Git.

## Phòng diễn R6

Mở /series/town-kit/motions.html từ máy chủ của dự án. Chạy node series/town-kit/pack-motions.mjs để đóng gói Town-Kit-100.html dùng ngoại tuyến. Trang này trình diễn 100 clip mới, 8 cặp và 5 nhóm. Danh sách lib.catalog.clips trong lúc chạy bao gồm cả 80 clip gốc. Các clip mới dùng tiền tố v_, được biên dịch khi dùng lần đầu với tối thiểu 60 mẫu mỗi giây.

~~~js
const nam = await lib.actor(world, 'jax', { rig, eyes:'classic' })
const mai = await lib.actor(world, 'lily', { rig, eyes:'lashes' })
const cues = [
  { start:0, clip:'v_ponder', loop:true },
  { start:1.7, clip:'v_doubletake', blend:.14 },
  { start:3.3, clip:'v_explain', blend:.18 }
]
nam.perform(t, cues, speech)
~~~

Dùng một cách điều khiển cho mỗi nhân vật trong một cảnh. Clip bước đi, bay và leo chạy tại chỗ. Đặt đường di chuyển của root theo thời gian trong cảnh. Dùng actor.hold cho đạo cụ cầm tay. Các động tác cần điểm tiếp xúc nên được kiểm tra lại theo tỉ lệ và trang phục của diễn viên.

~~~js
// Hai diễn viên và quà ở cùng một nhóm. Đặt vị trí của nhóm trong cảnh.
lib.duet(nam, mai, 'handoff', t, gift)

// Trong một cảnh khác, truyền danh sách theo thứ tự từ trái sang phải.
lib.ensemble(cast, 'applause', t, 3)
~~~

Các cặp gồm handshake, greeting, handoff, collision, apology, argument, embrace, highfive. Các nhóm gồm applause, audience, celebration, surprise, conversation. Nhóm cấp tối đa 10 clip khác nhau trước khi quay vòng. Nếu có nhiều hàng, chọn seed lệch nhau giữa các hàng và kiểm tra góc máy. Không dùng cùng clip cho các nhân vật đứng cạnh nhau. Có thể truyền tùy chọn biểu cảm và âm lượng thoại riêng ở tham số thứ năm theo thứ tự diễn viên.

Kiểm tra bằng node --test series/town-kit/motion-bank.test.mjs và node series/town-kit/verify-motions.mjs. Ảnh thử nằm trong out/motion-qa.

## Kho đạo cụ 3D có sẵn

Mở Kho-dao-cu.html trong thư mục Downloads/video 3d/kho-dao-cu để tìm theo tên tiếng Việt, mã, tác giả hoặc giấy phép. HTML chứa ảnh xem trước. Mô hình và texture nằm trong series/town-kit/local-props, tách khỏi out của các tập. Nguồn Kenney CC0 được tải qua bản lưu shorepine/kenney cố định theo commit. Mỗi mẫu từ Poly Pizza lưu trang gốc, tác giả và giấy phép.

~~~js
const props = await lib.everyday()
const house = await props.place(world, 'poly/cabin', {at:[0,0,-8], size:8, yaw:.24})
const tap = await props.place(world, 'poly/faucet', {at:[-1.4,1.1,0]})
const balloon = await props.place(world, 'poly/balloon', {at:[.6,1,0]})
const credits = props.credits()
~~~

size đặt cạnh dài nhất của hộp bao theo đơn vị cảnh. at đặt giữa đáy, hoặc tâm nếu dùng center:true. yaw tính bằng radian. Các bản sao dùng chung vật liệu, cần clone vật liệu trước khi đổi màu riêng. Đối với đạo cụ chuyển động, tự đặt điểm xoay và đường chuyển động. Xem props-check.html để tham khảo cách dựng cảnh. Khi làm video dùng credits() sau khi thêm mô hình, chuyển chuỗi từ trang render về tiến trình xuất để ghi công. Có thể truyền danh sách mã thực sự xuất hiện cho credits(ids) nếu đã tải trước nhiều mẫu.

Các mô hình và texture có sẵn sau khi kéo Git. Xem [nguồn và giấy phép](local-props/CREDITS.md). Chỉ cần Python với requests và lệnh get-props.py nếu phải tải lại tệp thiếu. Sau khi cài phụ thuộc, chạy hai lệnh Node từ thư mục gốc để kiểm tra và dựng trang tra cứu.

~~~sh
python series/town-kit/get-props.py
node series/town-kit/verify-props.mjs
node series/town-kit/prop-catalog.mjs
~~~

Đặt CODE_VIDEO_DIR cho bước cuối nếu muốn đổi thư mục chứa HTML. Trang tra cứu chạy ngoại tuyến và không cần Roblox Studio.

### Tư thế khi cầm đồ và chạm vật thể

Dùng `contactPoses(T)` từ `contact-poses.js` sau `actor.play()` ở mỗi khung hình. Các hàm nhận rig R6 của Town Kit. Giữ nguyên kích thước các khối tay chân. Truyền tiến độ 0–1 vào guard (kiếm), strike (đấm), press (nâng hai tay), hammer (đóng đinh), bite (ăn) và plant (chống tay). Với brace (đỡ khiên) chỉ truyền nhân vật và khiên. Các tư thế cúi thân đặt hông theo đơn vị rig R6. Hàm reach nhận đích thế giới, trả về vị trí bàn tay thực trong tầm với của vai. Hàm hold nhận đạo cụ gắn trực tiếp vào scene, điểm nắm trong hệ tọa độ của đạo cụ trước khi scale, góc XYZ theo radian và tỉ lệ. Đo lại điểm nắm nếu đổi mẫu. Mẫu guard dùng quest_sword cao 1.98, trục Y hướng về mũi.

Nếu clip có sẵn không phù hợp, tạo chuyển động riêng và kiểm tra các mốc chuẩn bị, tiếp xúc, thu tay ở góc máy thật trước khi lưu vào kho. Đối chiếu bàn chân với sàn và điểm nắm với tay khi đạo cụ xoay.
