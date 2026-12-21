# Booking Travel – Frontend

React 18 + Vite + Ant Design 5 + Redux (thunk). Giao diện theo bản thiết kế "Booking Travel – Redesign FE".

## Yêu cầu

- Node.js 20.19 trở lên (khuyên dùng 22 LTS) — Vite 7 yêu cầu. Kiểm tra: `node -v`

## Chạy thử với dữ liệu giả (không cần BE/DB)

```bash
npm install
npm run dev:mock
```

Mở http://localhost:3000

| Tài khoản | Mật khẩu | Quyền |
|---|---|---|
| `admin` | `123456` | ADMIN (vào được /admin) |
| `user` | `123456` | USER |

Dữ liệu mock lấy theo `1. MySQL/Bookings Travel.sql`. Dữ liệu thêm/sửa/xoá được giữ trong tab đang mở (sessionStorage); đóng tab là quay về dữ liệu gốc.

## Chạy với BE thật

1. Chạy MySQL + Spring Boot (`2. Backend`, cổng 8080).
2. Kiểm tra `VITE_API_URL` trong file `.env` (mặc định `http://localhost:8080/api/v1/`).
3. Chạy:

```bash
npm run dev
```

## Build

```bash
npm run build
```

Kết quả nằm ở thư mục `dist/` (file tĩnh: HTML/JS/CSS/ảnh), đưa lên S3 + CloudFront hoặc bất kỳ web server tĩnh nào.
Địa chỉ BE khi deploy: tạo file `.env.production` với `VITE_API_URL=https://<domain-api>/api/v1/` rồi build lại.

> Lưu ý khi deploy lên S3/CloudFront: app dùng React Router, cần cấu hình trả `index.html` cho lỗi 403/404 để F5 ở các trang con (vd `/search`) không bị lỗi.

## Cấu trúc thư mục

```
src/
  api/          gọi BE (axios, đọc VITE_API_URL, tự gửi JWT, xử lý lỗi)
  mocks/        dữ liệu giả + giả lập API (chỉ dùng khi VITE_USE_MOCK=true)
  redux/        store, actions (thunk), reducers
  layouts/      CustomerLayout (header/footer), AdminLayout (sidebar)
  components/   Header, Footer, HeroCarousel, SearchBox, TourCard, TourRow, ...
  pages/        HomePage, SearchPage, BookingPage, LoginPage, admin/*
  utils/        định dạng tiền/ngày, lưu thông tin đăng nhập, giỏ hàng
  theme.js      màu, font (design tokens) cho antd
```

## Các route

| Đường dẫn | Màn hình | Ghi chú |
|---|---|---|
| `/` | Trang chủ | |
| `/search` | Tìm kiếm tour | tham số trên URL: `q, type, dep, dest, from, to, price, rating, sort, page` |
| `/booking/:id` | Đặt tour | cần đăng nhập |
| `/login` | Đăng nhập / Đăng ký | |
| `/admin/tours`, `/admin/bookings`, `/admin/users` | Quản trị | cần quyền ADMIN |

## Việc cần làm ở BE / DB (FE đã sẵn sàng)

| # | Nội dung | Ghi chú |
|---|---|---|
| 1 | Lọc tour theo **điểm đi** và **ngày**: thêm `departureName`, `arrivalFrom`, `leavingTo` (yyyy-MM-dd) vào `ToursFilterForm` + `ToursSpecification` | FE đã gửi các tham số này, hiện chỉ mock xử lý |
| 2 | `WebSecutiryConfiguration`: đang `permitAll()` cho `/api/v1/**` → ai cũng gọi được API thêm/sửa/xoá | FE đã gửi `Authorization: Bearer <token>` |
| 3 | JWT secret đang hard-code `"123456"` trong `JwtTokenUtils` | chuyển sang biến môi trường |
| 4 | Sai mật khẩu đang ném `Exception` và chưa có `@ControllerAdvice` (nhiều khả năng trả 500, chưa test với BE thật) → nên trả 401 kèm message | FE đã hiển thị "Sai tên đăng nhập hoặc mật khẩu." |
| 5 | Booking chưa lưu họ tên / SĐT / email / địa chỉ / phương thức thanh toán / ghi chú; chưa tách người lớn – trẻ em | FE hiện gửi `guest = người lớn + trẻ em` |
| 6 | SQL: tour "Du lịch Nhật Bản" đang trỏ `destination_id = 19` (Thái Lan) và "Du lịch Thái Lan" trỏ `16` (Nhật Bản) | mock đã dùng đúng id |
| 7 | `@CrossOrigin("*")` → giới hạn theo domain FE khi deploy | |
