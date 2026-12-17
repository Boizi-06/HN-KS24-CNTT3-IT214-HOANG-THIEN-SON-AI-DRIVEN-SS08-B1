# Hướng dẫn đưa bản v0.1 lên mạng và quay lại bản trước

## 1. Chạy thử bản production ở máy (một tiến trình Node duy nhất)

Yêu cầu: **Node.js 22.5+** (ứng dụng dùng `node:sqlite` tích hợp sẵn, không cần biên dịch thư viện native).

```bash
npm install
npm run build
PORT=4050 npm start
```

Mở `http://localhost:4050`: cùng một tiến trình Node phục vụ cả giao diện tĩnh trong `dist/` lẫn toàn bộ API `/api/*` trên cổng `PORT`.

## 2. Đưa lên dịch vụ miễn phí (Render)

1. Đẩy repo lên GitHub (nhớ đẩy cả tag `v0.1`: `git push -u origin main --tags`).
2. Tạo tài khoản miễn phí tại [render.com](https://render.com) và chọn **New + → Web Service**.
3. Kết nối repository GitHub chứa ứng dụng đặt phòng họp.
4. Cấu hình dịch vụ:
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
   - **Environment Variables:** thêm `NODE_VERSION` = `22.14.0` (hoặc bản Node 22.x mới nhất hỗ trợ `node:sqlite`).
   - **Health Check Path (tùy chọn):** `/api/health`
5. Bấm **Create Web Service**, chờ build xong và mở địa chỉ `https://<ten-service>.onrender.com`.

> **Bảo mật:** Không lưu khóa API, mật khẩu hay token vào repo, `docs/deploy.md` hay `release-log.md`.

## 3. Giới hạn dữ liệu SQLite trên gói miễn phí

- Trên gói miễn phí của Render, dịch vụ tự ngủ sau khoảng **15 phút** không có truy cập; lần mở lại đầu tiên có thể chờ khoảng **30–60 giây**.
- Hệ thống tệp của gói miễn phí là **tạm thời (ephemeral)**: tệp `server/data.db` bị xóa mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại. Khi bật lại, `server/db.js` tự khởi tạo lại 3 phòng mẫu (**Phòng Sen**, **Phòng Trúc**, **Phòng Mai**) và 3 lịch mẫu ban đầu.
- Giới hạn này được chấp nhận cho bản thử nghiệm `v0.1` và đã hiển thị thông báo ngay cuối màn hình ứng dụng cho người dùng thử.

## 4. Cách quay lại bản trước (Rollback)

### Cách A: Quay lại ngay trên Render Dashboard (nhanh nhất, < 2 phút)
1. Vào dịch vụ Web Service trên Render → mở tab **Events** (hoặc **Deploys**).
2. Tìm bản deploy ổn định trước đó (ví dụ bản gắn với commit của tag `v0.1`).
3. Bấm **Rollback to this deploy** (hoặc **Redeploy** bản cũ) để khôi phục dịch vụ ngay lập tức.

### Cách B: Quay lại bằng Git trên repo
1. Xem lịch sử commit và tag:
   ```bash
   git log --oneline --decorate
   ```
2. Hoàn tác commit lỗi bằng `git revert <ma-commit-loi>` (an toàn, giữ nguyên lịch sử) rồi đẩy lên nhánh `main`:
   ```bash
   git revert <ma-commit-loi>
   git push origin main
   ```
   Render tự động build và deploy lại bản đã hoàn tác.
3. Nếu cần dựng lại đúng trạng thái của bản `v0.1`:
   ```bash
   git checkout -b hotfix-v0.1 v0.1
   ```
