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
| `username1` | `123456` | ADMIN (vào được /admin) |
| `username7` | `123456` | USER |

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

Kết quả nằm ở thư mục `dist/` (file tĩnh: HTML/JS/CSS/ảnh). Địa chỉ BE lấy từ `.env.production`
(mặc định `/api/v1/`, tức BE nằm chung domain với FE). Nếu BE ở domain khác thì sửa `VITE_API_URL` rồi build lại.

> App dùng React Router: web server phải trả `index.html` cho các đường dẫn không phải file (`/search`, `/booking/5`…), nếu không F5 sẽ lỗi 404. Image Docker đã cấu hình sẵn.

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

## Build cho AWS (CloudFront + ALB chung domain)

File `.env.production` đã đặt `VITE_API_URL=/api/v1/` (đường dẫn tương đối). Build bằng Docker:

```bash
docker build -t booking-fe .
```

Image dùng nginx, có sẵn cấu hình trả `index.html` cho các trang con của React Router (`nginx.conf`).
