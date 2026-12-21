package com.vti.form;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.validation.constraints.Email;
import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

/**
 * POST /Bookings: khách đặt tour (userId lấy từ token, admin được chọn userId).
 * PUT  /Bookings: admin sửa số khách / trạng thái / thông tin liên hệ (giữ nguyên tour và user).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookingsFormForCreatingOrUpdate {
    private int id;

    @Min(1) @Max(50)
    private int guest = 1;

    @Min(0) @Max(49)
    private int children;

    @Min(0) @Max(2)
    private int status;

    private int userId;
    private int toursId;

    @Size(max = 100)
    private String customerName;

    @Pattern(regexp = "^$|^0\\d{9,10}$", message = "Số điện thoại không hợp lệ")
    private String customerPhone;

    @Email
    @Size(max = 100)
    private String customerEmail;

    @Size(max = 255)
    private String customerAddress;

    @Pattern(regexp = "^$|^(BANK|OFFICE|ONLINE)$", message = "Phương thức thanh toán không hợp lệ")
    private String paymentMethod;

    @Size(max = 500)
    private String note;
}
