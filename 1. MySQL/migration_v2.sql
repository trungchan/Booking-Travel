-- =====================================================================
-- Nâng cấp database ĐANG CÓ DỮ LIỆU lên bản mới (không xoá dữ liệu).
-- Chạy 1 lần:  mysql -u root -p BookingTravels < migration_v2.sql
-- Nếu tạo mới từ đầu thì chỉ cần chạy "Bookings Travel.sql".
-- =====================================================================
USE BookingTravels;

-- 1. Booking lưu thông tin khách hàng, phương thức thanh toán, ghi chú, số trẻ em
ALTER TABLE Bookings
    ADD COLUMN children         SMALLINT     NOT NULL DEFAULT 0 AFTER guest,
    ADD COLUMN customer_name    VARCHAR(100) NULL,
    ADD COLUMN customer_phone   VARCHAR(20)  NULL,
    ADD COLUMN customer_email   VARCHAR(100) NULL,
    ADD COLUMN customer_address VARCHAR(255) NULL,
    ADD COLUMN payment_method   VARCHAR(20)  NULL,
    ADD COLUMN note             VARCHAR(500) NULL,
    MODIFY COLUMN booking_date  DATETIME NOT NULL DEFAULT NOW();

-- 2. Tour được phép chưa có ảnh
ALTER TABLE Tours MODIFY COLUMN image_url VARCHAR(500) NULL;

-- 3. Bảng token không còn dùng (BE không lưu token vào DB)
DROP TABLE IF EXISTS token;

-- 4. Sửa dữ liệu mẫu: mật khẩu username1 chưa được mã hoá BCrypt (mật khẩu: 123456)
UPDATE `User` SET `password` = '$2a$10$W2neF9.6Agi6kAKVq8q3fec5dHW8KUA.b0VSIGdIZyUravfLpyIFi'
 WHERE user_username = 'username1' AND `password` = '123456';

-- 5. Sửa dữ liệu mẫu: điểm đến của tour Nhật Bản / Thái Lan bị đảo
UPDATE Tours t JOIN Destinations d ON d.destination_name = 'Nhật Bản'
   SET t.destination_id = d.destination_id WHERE t.tour_name = 'Du lịch Nhật Bản';
UPDATE Tours t JOIN Destinations d ON d.destination_name = 'Thái Lan'
   SET t.destination_id = d.destination_id WHERE t.tour_name = 'Du lịch Thái Lan';
