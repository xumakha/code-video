# Kho cảnh và hiệu ứng Three.js

Dữ liệu nằm tại `~/.code-video/assets/scenes`. Hai tệp `catalog.json` và `effects.json` lưu tên, nguồn, đường dẫn tương đối và giấy phép. Tải lại bằng Python 3 và curl từ thư mục gốc khi thiết lập máy mới.

```sh
python3 series/town-kit/scene-assets/fetch.py
python3 series/town-kit/scene-assets/fx.py
```

Để tải bổ sung từng mẫu, truyền tên vào `fetch.py`, ví dụ `python3 series/town-kit/scene-assets/fetch.py treeB wind clay_roof_tiles_02`. Tài nguyên đã tải được giữ trong kho ngay cả khi dọn thư mục out. Script lọc mô hình Poly Pizza theo CC0. Vật liệu và bầu trời từ Poly Haven cũng có giấy phép CC0.

## Nạp vào cảnh

Dùng `startStaticServer({extraMount: path.join(os.homedir(), '.code-video/assets/scenes')})` trong script render. Chỉ phục vụ thư mục chứa tài nguyên này. Khởi tạo thư viện một lần trước khi vẽ.

```js
import {sceneAssets} from '/series/town-kit/scene-assets/library.js'
import {powers} from '/series/town-kit/scene-assets/powers.js'
const lib = await sceneAssets()
const tree = await lib.model(scene,'treeB',-3,0,-4,6.8,0.8)
const map = await lib.texture('herringbone_pavement_02')
const normalMap = await lib.texture('herringbone_pavement_02','nor_gl')
const fx = await powers(scene,camera,pointLight)
```

Các đối số sau tên mô hình là x, y tại chân, z, độ dài cạnh lớn nhất và góc xoay quanh Y theo radian. Xem `tree.userData.dim` để lấy kích thước sau khi đổi tỉ lệ. Sao chép texture nếu thay hệ số lặp riêng cho một vật liệu. Dùng `lib.credits()` cho danh mục đã nạp. Ghi thêm nguồn của các texture hiệu ứng bằng tên trong `fx.used` và bảng `effects.json`.

## Dàn cảnh

Thử toàn cảnh ở khổ dọc trước. Chừa tầm nhìn từ máy qua khoảng hở giữa hai công trình tới điểm xa. Đặt tiền cảnh ở mép khung. Khi nhân vật quay hoặc chạy, kiểm tra lại đường viền tóc, tay, biển hiệu và điểm tiếp xúc. Điều chỉnh bố cục và nguồn sáng riêng cho mỗi tập.

## Hiệu ứng

Cập nhật tư thế và camera, gọi `fx.begin(t)` mỗi khung hình rồi gọi hiệu ứng. Dùng tọa độ thế giới tại khớp hoặc đạo cụ. `fx.charge(origin, blue, size)` tích năng lượng. `fx.projectile(origin, target, progress, blue)` phóng lửa hoặc điện. `fx.bolt(from, to)` tạo tia điện. `fx.burst(at, progress, blue, size)` tạo va chạm. `fx.heal(at, strength, cyan)` tạo vòng sáng xanh ngọc hoặc vàng. Đèn điểm đi theo hiệu ứng gần nhất. Đưa độ sáng lên rồi giảm dần theo hành động. Kiểm tra da mặt, phụ đề, gờ mái và vật liệu sáng ở khung hình có cường độ cao nhất. Chọn màu, quỹ đạo và hình dáng phù hợp từng năng lực.

Các nguồn gồm bộ Particle Pack của Kenney, bộ texture của Raffaele Picca và LintyTextures. Giữ thông tin tác giả gốc khi ghi công. Không đưa dữ liệu của riêng từng tập vào kho này.

## Đạo cụ kỳ ảo

Các mẫu CC0 đã thử trong cảnh gồm `quest_tower` (tháp canh), `quest_cannon` (đại pháo), `quest_staff` (trượng), `quest_sword`, `quest_shield`, `quest_slime`, `quest_medal` (cúp), `quest_bread` và `quest_slipper` (một đôi dép). Trục nòng súng hướng về +Z. Khi dùng mô hình có xương ở tư thế cố định, cập nhật ma trận và xương trước khi lấy tọa độ đỉnh bằng getVertexPosition. Tạo lưới tĩnh ở tư thế này để các lần đổi tỉ lệ theo nhóm cha hoạt động nhất quán. Kiểm tra lại kích thước thực trong cảnh.
