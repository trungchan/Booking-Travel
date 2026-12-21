# Booking Travel – Backend (Spring Boot)

Spring Boot 2.7.18 · Java 11 · Spring Security + JWT (jjwt 0.11, HS256) · JPA/Hibernate · MySQL 8

## Chạy trên máy

1. Tạo database (chỉ lần đầu, script sẽ **xoá và tạo lại** DB):

```bash
mysql -u root -p < "../1. MySQL/Bookings Travel.sql"
```

   Đang có dữ liệu cũ, muốn nâng cấp mà không mất dữ liệu: chạy `../1. MySQL/migration_v2.sql`.

2. Chạy BE (PowerShell):

```powershell
$env:SPRING_DATASOURCE_PASSWORD="<mật khẩu MySQL>"; ./mvnw spring-boot:run
```

   Kiểm tra: http://localhost:8080/actuator/health → `{"status":"UP"}`

### Biến môi trường

| Biến | Mặc định (chỉ dùng local) | Ghi chú |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/BookingTravels?...` | Trên AWS: endpoint RDS |
| `SPRING_DATASOURCE_USERNAME` | `root` | |
| `SPRING_DATASOURCE_PASSWORD` | (rỗng) | Trên AWS: Secrets Manager |
| `APP_JWT_SECRET` | chuỗi dev | **Tối thiểu 32 ký tự**. Trên AWS: Secrets Manager |
| `APP_JWT_EXPIRATION_MS` | `86400000` (1 ngày) | |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | **Trên AWS bắt buộc** = `https://travel.<tên-miền>` (xem chú thích trong `application.properties`) |
| `LOG_SQL` | `INFO` | `DEBUG` để in câu SQL |

## Tài khoản mẫu

Mật khẩu đều là `123456`: `username1` … `username6` = **ADMIN**, `username7` … `username10` = **USER**.

## Phân quyền API

| API | Quyền |
|---|---|
| `POST /api/v1/auth/login`, `POST /api/v1/Registers` | Ai cũng được |
| `GET /api/v1/Tours`, `/Tours/{id}`, `/departures`, `/Destinations` | Ai cũng được |
| `POST /api/v1/Bookings` | Đã đăng nhập (người đặt lấy từ token) |
| Còn lại (`POST/PUT/DELETE /Tours`, `GET/PUT/DELETE /Bookings`, `GET /user`, …) | **ADMIN** |
| `GET /actuator/health` | Ai cũng được (health check của ALB) |

Lỗi trả về dạng JSON thống nhất: `{ "status": 401, "message": "...", "path": "...", "timestamp": "..." }`
(400 dữ liệu sai · 401 chưa đăng nhập / sai mật khẩu · 403 không đủ quyền · 404 không tìm thấy · 409 trùng / đang được dùng)

### Lọc tour `GET /api/v1/Tours`

`page` (bắt đầu từ 1), `size`, `sort` (vd `priceSale,asc`), `search` (tên tour / điểm đi / điểm đến, không phân biệt dấu),
`findTour` (`Domestic` | `Foreign`), `departureName`, `searchDestination`, `arrivalFrom`, `leavingTo` (`yyyy-MM-dd`),
`minPrice`, `maxPrice` (theo **giá sau giảm**), `minDiscount`, `maxDiscount`, `minRatting`, `maxRatting`. Tất cả kết hợp bằng AND.

## Docker

```bash
docker build -t booking-be .
```

```bash
docker run -p 8080:8080 -e SPRING_DATASOURCE_URL="jdbc:mysql://<host>:3306/BookingTravels" -e SPRING_DATASOURCE_PASSWORD=... -e APP_JWT_SECRET=... booking-be
```

Chạy cả hệ thống (MySQL + BE + FE) bằng một lệnh: xem `docker-compose.yml` ở thư mục gốc.
