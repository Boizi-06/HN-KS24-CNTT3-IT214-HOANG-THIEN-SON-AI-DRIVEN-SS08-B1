# Spec: Tìm phòng trống

Người duyệt: Hoàng Thiên Sơn · Trạng thái: đã duyệt

## Vấn đề
Lễ tân phải thử đặt từng phòng mới biết phòng nào trống và đủ chỗ cho nhóm họp.

## Phạm vi
- Làm: chọn ngày, giờ bắt đầu, giờ kết thúc, số người; xem danh sách các phòng trống và đủ sức chứa; bấm "Đặt phòng này" để mở sẵn form đặt phòng với đúng phòng, ngày, giờ vừa tìm.
- Không làm: gợi ý khung giờ khác; tìm nhiều ngày cùng lúc; đặt tự động; lọc theo thiết bị hay tầng.

## Hành vi
1. Ở màn **Phòng họp** có 4 ô nhập (`Ngày`, `Từ`, `Đến`, `Số người`) và nút chính `"Tìm phòng trống"`.
2. Kết quả chỉ gồm các phòng có sức chứa (`capacity`) lớn hơn hoặc bằng số người yêu cầu và không có lịch chưa hủy (`cancelled_at IS NULL`) trùng giờ trên ngày đã chọn (`start_time < endTime` và `end_time > startTime`).
3. Không có phòng nào đạt thì hiện đúng thông báo `"Không còn phòng phù hợp"`.
4. Giờ kết thúc không sau giờ bắt đầu (`endTime <= startTime`) hoặc thiếu thông tin hợp lệ thì báo lỗi rõ ràng bằng tiếng Việt, không hiển thị danh sách kết quả sai.
5. Bấm `"Đặt phòng này"` ở thẻ phòng trong kết quả tìm kiếm thì chuyển sang màn **Đặt phòng** với sẵn phòng, ngày, giờ bắt đầu, giờ kết thúc đã tìm.

## Tiêu chí nghiệm thu
1. Tìm `2026-12-14`, `09:00–10:00`, `4` người: không thấy **Phòng Sen** (đã có lịch của Nam), chỉ thấy **Phòng Trúc** và **Phòng Mai**.
2. Tìm `2026-12-14`, `10:00–11:00`, `4` người: thấy đủ cả 3 phòng (**Phòng Sen**, **Phòng Trúc**, **Phòng Mai**).
3. Tìm `2026-12-14`, `10:00–11:00`, `8` người: không thấy **Phòng Sen** (sức chứa 6), chỉ thấy **Phòng Trúc** và **Phòng Mai**.
4. Nhập giờ kết thúc không sau giờ bắt đầu (ví dụ `11:00–10:00` hoặc `10:00–10:00`): báo lỗi `"Giờ kết thúc phải sau giờ bắt đầu"`.
5. Tìm `2026-12-14`, `10:00–11:00`, `25` người (vượt sức chứa mọi phòng): hiện `"Không còn phòng phù hợp"`.
6. Từ kết quả tìm `2026-12-14`, `09:00–10:00`, `4` người, bấm `"Đặt phòng này"` trên **Phòng Trúc**: mở màn Đặt phòng đã điền sẵn `Phòng Trúc`, ngày `2026-12-14`, từ `09:00`, đến `10:00`.
