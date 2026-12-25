# An Bình và An Phú

Bản đồ dùng chung cho “Ở Cái Làng Này”. Hai làng nằm trong một hệ tọa độ Three.js, trục Y hướng lên. An Bình ở phía tây. Đường liên xã chạy dọc z = 12 từ An Bình về An Phú. Sông nằm quanh z = 70. Năm nội thất An Phú dùng cảnh riêng, khi quay trong nhà hệ thống ẩn ngoại cảnh.

## Xem lại bản đồ cũ

Tập mới dựng bối cảnh riêng và chọn từng tài nguyên phù hợp. Phần dưới dành cho việc xem bản đồ hoặc bảo trì tập cũ.

Dùng catalog góc quay trong Downloads/video 3d/lang-an-phu/So-goc-quay.html hoặc danh sách trả về từ map.places. Truyền ID dạng chuỗi, kể cả số có số 0 ở đầu. Chỉ tạo map một lần. Nếu đã có rig và thư viện nhân vật, truyền chúng qua options để tái sử dụng.

```js
import { createValley } from '/series/town-kit/an-phu/valley.js'

const map = await createValley(world, camera, renderer, { rig, lib })
const nam = map.rig.hero()

function draw(t, id, shotStart) {
  const [x, y, z] = map.mark(id)
  map.view(id, t, {
    mode: 'wide', weather: 'day', extras: true, traffic: false,
    progress: Math.min(1, (t - shotStart) / 5)
  })
  map.rig.begin(t)
  map.rig.person(nam, x, z, Math.atan2(camera.position.x - x, camera.position.z - z),
    'smile', { y: y + 0.04 })
  renderer.render(world, camera)
}
```

- Các góc từ 01 đến 45 dùng vị trí đầu và cuối của An Bình. map.shot(id, mode, aspect, progress) trả về [from, to, fov] trong hệ tọa độ chung. Các góc An Phú là mốc đặt máy, có thể truyền from và to tùy chỉnh vào map.view để tạo chuyển động.
- Dùng gate, school, home, hall, square, market cho các cảnh hằng ngày. Dùng classroom, clinic, bedroom, living, office cho nội thất. Dùng road, ferry, rest để nối hai làng. Dùng life, aura, sleep, lab, warehouse cho tập giả tưởng.
- Các mode gồm wide, actor, close và map. Các weather gồm day, sunset, night và rain. Tùy chọn power điều khiển tua-bin và đèn đường An Phú. Tắt extras khi cần tự điều phối diễn viên. Để kết hợp camera riêng với chuyển động theo giây, đặt camera trước rồi gọi map.update(t, {id, target, weather}).
- Chữ trong cảnh dùng Montserrat Black từ valley-ta, được tải trước khi vẽ texture. Căn chữ theo kích thước thực kể cả dấu.
- Giữ lại out/an-phu/an-binh.json và out/town-library trên máy dựng. Các tệp này và HTML gói sẵn chứa dữ liệu riêng, không đưa lên Git.

## Tạo lại từ thư mục gốc

Cần Three.js, Chrome, FFmpeg và thư viện Town Kit đã nhập theo README của thư mục cha. Đặt CODE_VIDEO_DIR vào thư mục thành phẩm. Tệp Studio nguồn mặc định là Downloads/Lang_An_Binh.rbxlx. Có thể truyền đường dẫn khác ngay sau tên script Python. Bộ nhập chỉ đọc hình học, biển hiệu và tọa độ, không thực thi Luau.

```powershell
$env:CODE_VIDEO_DIR = "$HOME/Downloads/video 3d/lang-an-phu"
out/venv/Scripts/python.exe series/town-kit/an-phu/import_an_binh.py
node series/town-kit/an-phu/render.mjs check
node series/town-kit/an-phu/album.mjs
node series/town-kit/an-phu/offline.mjs
node series/town-kit/an-phu/render.mjs film
```

Trình xem ngoại tuyến dùng Chrome hoặc Edge hiện đại hỗ trợ WebGL 2 và DecompressionStream. Giữ hai HTML trong cùng thư mục để các đường dẫn hoạt động. Các góc lưu bằng nút Lưu góc nằm trong bộ nhớ cục bộ của trình duyệt. Dùng Chép góc máy để chuyển thông số sang tập phim.

### Kiểm tra cảnh toàn làng

createAnPhu và createValley tự chỉnh camera.near theo độ cao ngoài trời ngay trước khi vẽ. Giữ callback scene.onBeforeRender khi thêm hiệu ứng. Chạy node series/town-kit/an-phu/depth.test.mjs khi đổi camera hoặc bản đồ. Trước khi giao phim, so sánh các khung hình liên tiếp tại giao lộ trong mỗi cảnh trên cao, kể cả đoạn mở đầu, và kiểm tra cảnh cận ngay sau đó.
