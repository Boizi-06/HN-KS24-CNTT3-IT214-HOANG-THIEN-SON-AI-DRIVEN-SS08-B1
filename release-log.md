# Nhật ký bản 0.1

- Sinh viên: Hoàng Thiên Sơn · Lớp: HN-K24-CNTT3
- Link chạy: *(điền địa chỉ `https://<ten-service>.onrender.com` sau khi deploy trên Render theo `docs/deploy.md`)*
- Dịch vụ dùng: Render (Web Service - gói Free)
- Commit gắn tag v0.1: `4ff0f63` (`feat(deploy): chạy một tiến trình Node duy nhất trên PORT và thêm docs/deploy.md`)

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 (`1f2516d`) | Tạo `server/availability.js` và thêm route `GET /api/rooms/available` lọc phòng đủ sức chứa, không trùng lịch chưa hủy, trả `400` khi sai giờ/thiếu tham số | Chạy kiểm tra 5 ca với SQLite mẫu: `14/12 09:00–10:00` 4 người, `10:00–11:00` 4 người, `10:00–11:00` 8 người, `11:00–10:00` 4 người, `25` người | Đạt 5/5: trả đúng `["Phòng Trúc","Phòng Mai"]`, đủ 3 phòng, `["Phòng Trúc","Phòng Mai"]`, lỗi `400 Giờ kết thúc phải sau giờ bắt đầu`, `[]` | Không lệch phạm vi; chỉ tạo `server/availability.js` và thêm route vào `server/index.js`, giữ nguyên API cũ |
| Task 2 (`d802e07`) | Thêm biểu mẫu 4 ô (`Ngày`, `Từ`, `Đến`, `Số người`) và nút chính `#b3121b` `"Tìm phòng trống"` ở `src/Rooms.jsx`, giữ trình bày dạng thẻ | Chạy `npm run build` và kiểm tra trực tiếp hiển thị 4 ô, màu nút chính, trạng thái rỗng `"Không còn phòng phù hợp"` và báo lỗi giờ sai | Đạt: build sạch (`294ms`), giao diện thẻ đúng `AGENTS.md`, hiện đủ thông báo lỗi và nút `"Xem tất cả phòng"` | Cần chỉnh thêm style `.search-form .btn-secondary` để nút phụ không bị rule `form button` tô đỏ `#b3121b` |
| Task 3 (`b6d5ede`) | Khi bấm `"Đặt phòng này"` từ kết quả tìm kiếm, truyền `roomId`, `date`, `startTime`, `endTime` sang `BookingForm.jsx` qua `src/main.jsx` | Chạy `npm run build` và gọi `POST /api/bookings` cho Phòng Trúc ngày `2026-12-14` `09:00–10:00`, rồi gọi lại `/api/rooms/available` | Đạt: đặt thành công (`201`), Phòng Trúc biến mất khỏi kết quả tìm khung giờ đó (chỉ còn `["Phòng Mai"]`) | `BookingForm` gốc chưa gửi header `content-type: application/json` và chưa đồng bộ lại state khi `initialBooking` đổi; đã bổ sung `useEffect` đồng bộ và xóa draft khi bấm tab `Đặt phòng` trực tiếp |
| Chuẩn bị deploy (`4ff0f63`) | Dùng nguyên văn `prompt-deploy.txt`: một tiến trình Node duy nhất (`npm run build` → `npm start`) chạy cả giao diện `dist/` lẫn API trên `process.env.PORT`, viết `docs/deploy.md` | Chạy `npm run build` rồi `PORT=4050 npm start`; gọi live `GET /`, bundle JS, `GET /api/health` và chạy lại đủ 6 tiêu chí spec trên `http://127.0.0.1:4050` | Đạt 100%: `/` trả HTML SPA (`200`), bundle JS (`200`), `/api/health` trả `{ok: true}`, cả 6 ca spec qua trên cùng một cổng `4050` | Cần bổ sung `"engines": { "node": ">=22.5.0" }` vào `package.json` và bind `0.0.0.0` để Render chạy đúng `node:sqlite` tích hợp |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy (`PORT=4050 npm start`) | Trên mạng (kiểm bằng điện thoại sau khi deploy) |
|---|---|---|
| 1. Tìm `2026-12-14`, `09:00–10:00`, `4` người: không thấy Phòng Sen, chỉ thấy Phòng Trúc và Phòng Mai | Đạt (`["Phòng Trúc", "Phòng Mai"]`) | Chưa kiểm (sẽ mở link Render trên điện thoại để chạy lại) |
| 2. Tìm `2026-12-14`, `10:00–11:00`, `4` người: thấy đủ cả 3 phòng | Đạt (`["Phòng Sen", "Phòng Trúc", "Phòng Mai"]`) | Chưa kiểm (sẽ mở link Render trên điện thoại để chạy lại) |
| 3. Tìm `2026-12-14`, `10:00–11:00`, `8` người: không thấy Phòng Sen, chỉ thấy Phòng Trúc và Phòng Mai | Đạt (`["Phòng Trúc", "Phòng Mai"]`) | Chưa kiểm |
| 4. Nhập giờ kết thúc không sau giờ bắt đầu (`11:00–10:00`): báo lỗi `"Giờ kết thúc phải sau giờ bắt đầu"` | Đạt (`400`, đúng nguyên văn câu lỗi) | Chưa kiểm |
| 5. Tìm `2026-12-14`, `10:00–11:00`, `25` người: hiện `"Không còn phòng phù hợp"` | Đạt (API trả `[]`, UI hiện `"Không còn phòng phù hợp"`) | Chưa kiểm |
| 6. Bấm `"Đặt phòng này"` trên Phòng Trúc từ kết quả tìm `14/12 09:00–10:00`: form điền sẵn phòng, ngày, giờ và đặt thành công | Đạt (`POST /api/bookings` trả `201`, Phòng Trúc không còn trong kết quả trống khung giờ đó) | Chưa kiểm |

## Cách quay lại bản trước

1. **Quay lại ngay trên Render Dashboard (nhanh nhất):**
   - Mở dịch vụ Web Service trên Render → chọn tab **Events** (hoặc **Deploys**).
   - Chọn bản deploy ổn định gần nhất (ví dụ bản ứng với tag `v0.1`, commit `4ff0f63`) → bấm **Rollback to this deploy** để khôi phục ngay.
2. **Quay lại bằng Git (an toàn lịch sử):**
   - Chạy `git revert <ma-commit-loi>` rồi `git push origin main` để Render tự build và phát hành lại bản ổn định.
   - Có thể kiểm tra lại đúng mã nguồn bản phát hành đầu tiên bằng `git checkout v0.1`.

## Giới hạn người dùng thử cần biết

- Ứng dụng bản `v0.1` chạy trên gói miễn phí (Render Free Tier) nên dịch vụ tự **ngủ sau 15 phút** không có truy cập; lần mở lại đầu tiên có thể mất khoảng **30–60 giây** để khởi động.
- Dữ liệu lưu bằng tệp SQLite cục bộ (`server/data.db`) trên đĩa tạm (ephemeral filesystem): mọi lịch đặt mới hoặc thay đổi sẽ **quay về dữ liệu mẫu ban đầu** (3 phòng: Phòng Sen, Phòng Trúc, Phòng Mai và 3 lịch mẫu) mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại.
- Thông báo giới hạn này đã được ghi trực tiếp ở cuối trang giao diện ứng dụng để người dùng thử nắm rõ.
