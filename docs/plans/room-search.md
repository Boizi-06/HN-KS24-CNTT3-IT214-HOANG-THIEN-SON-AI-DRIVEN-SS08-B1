# Plan: Tìm phòng trống

**Spec:** `docs/specs/room-search.md`

| Task | File sẽ sửa / tạo | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| Task 1: API tìm phòng trống | Tạo `server/availability.js`, sửa `server/index.js` | Có endpoint `GET /api/rooms/available?date=&startTime=&endTime=&capacity=` lọc đúng phòng đủ sức chứa và không trùng lịch chưa hủy; trả `400` khi `endTime <= startTime` hoặc thiếu/sai tham số | Chạy server và gọi API với 5 ca: `2026-12-14` `09:00–10:00` 4 người (2 phòng, không có Phòng Sen), `10:00–11:00` 4 người (3 phòng), `10:00–11:00` 8 người (2 phòng), `11:00–10:00` (400), `25` người (`[]`) |
| Task 2: Giao diện tìm phòng trống ở màn Phòng họp | Sửa `src/Rooms.jsx`, `src/styles.css` | Có 4 ô (`Ngày`, `Từ`, `Đến`, `Số người`) và nút chính `#b3121b` `"Tìm phòng trống"`; hiện kết quả dạng thẻ; báo lỗi khi `endTime <= startTime`; hiện `"Không còn phòng phù hợp"` khi rỗng | Chạy app thật, thử đủ 5 tiêu chí tìm phòng trên giao diện và kiểm tra `npm run build` sạch |
| Task 3: Điền sẵn form khi bấm "Đặt phòng này" | Sửa `src/main.jsx`, `src/BookingForm.jsx`, `src/Rooms.jsx` | Bấm `"Đặt phòng này"` từ kết quả tìm kiếm mở màn Đặt phòng với sẵn phòng, ngày, giờ bắt đầu, giờ kết thúc đã tìm và đặt thành công | Tìm `2026-12-14`, `09:00–10:00`, `4` người → bấm `"Đặt phòng này"` ở Phòng Trúc → kiểm tra form điền sẵn đúng 4 giá trị → đặt thử và kiểm tra lại trong "Lịch của tôi" |
