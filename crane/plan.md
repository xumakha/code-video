# Xây nhà cao thế này, ai bê gạch lên?!

Truyện giả định với mô hình minh họa, đơn vị mét. Hệ tọa độ (ngang, sâu, cao) ánh xạ sang Three.js (ngang, cao, −sâu). Mọi tọa độ trên bản vẽ dùng chung gốc tại cao độ nền.

| ID | Kích thước, điểm tựa và trạng thái |
|---|---|
|terrain|Đất 31×26 từ −15,−9 đến 16,17, cổng trước x=−3, đường vào đi phía trái nhà|
|building|X 2..12, Y 0..10, cột lưới 3×3, các sàn tại 3, 6, 9, 12, 15. Thang hai vế ở ô phía trước bên trái, sàn 12 dành chỗ nhận hàng|
|foundation, tower|Móng 4×4 ở −7,5. Kết cấu thép từ đế tới cao độ 19|
|slew_pivot, jib, counter_jib, counterweight|Cụm quay mang hai giàn vươn +17 và −5. Đối trọng treo trên giàn sau|
|trolley, cable, hook|Xe chạy theo ray của giàn trước. Cáp từ xe tới móc. Khung cố định khi mang tải|
|load, delivery_pad|Kiện 1,2×0,9×0,8 và pallet 1,4×1,1×0,15. Từ −1,5;5;0 tới 6,5;5;12. Đổi vị trí ngang ở cao độ đáy 14. Chuyển điểm tựa từ móc sang sàn rồi thu móc trước khi thêm tầng|
|character|Đứng trên chiếu nghỉ rồi tại mô hình thử và bãi quan sát. Tách khỏi đường hàng đi|

## 20 góc máy
1. Cận cảnh thở mệt trên chiếu nghỉ. Nhìn xuống bãi vật liệu và thang. Qua vai nhìn khung còn dang dở.
2. Nhìn chéo giá thử. Góc chính diện thấy chuyển động ngược chiều của hai nhánh dây. Cận mặt quay về công trình.
3. Từ trên xuống nối hai vị trí. Từ chân tháp ngẩng theo từng đoạn. Ngang nhìn móc thử nâng thẳng đứng.
4. Nhìn dọc cần từ trên. Giữ cụm quay giữa hai mũi tên. Theo xe con dọc ray.
5. Cận tời cắt lớp. Theo móc xuống kiện. Ngang theo tải vừa rời nền.
6. Ngang thấy cả hai điểm và mái. Từ mái nhìn kiện đến rồi đặt. Toàn cảnh thu móc và thêm tầng.
7. Ngẩng theo ánh mắt nhân vật. Phối cảnh chéo công trình lúc chiều, giữ đến hết câu cuối.

Chỉ cho phép tiếp xúc ở các mối ghép, pa lăng, vòng treo và mặt đặt hàng. Dựng bối cảnh và các nhóm phụ thuộc một lần, trạng thái luôn theo giây của bản âm thanh.
