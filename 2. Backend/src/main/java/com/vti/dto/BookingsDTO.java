package com.vti.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.vti.entity.Bookings;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingsDTO {
    private int id;
    private int guest;
    private int children;
    private int status;
    @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Ho_Chi_Minh")
    private Date bookingDate;
    private Double total_price;
    private int userId;
    private String userName;
    private int toursId;
    private String toursName;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String customerAddress;
    private String paymentMethod;
    private String note;

    /** Map tay để tránh ModelMapper nhầm giữa user.id / user.userName */
    public static BookingsDTO from(Bookings b) {
        BookingsDTO d = new BookingsDTO();
        d.id = b.getId();
        d.guest = b.getGuest();
        d.children = b.getChildren();
        d.status = b.getStatus();
        d.bookingDate = b.getBookingDate();
        d.total_price = b.getTotal_price();
        d.userId = b.getUser().getId();
        d.userName = b.getUser().getUserName();
        d.toursId = b.getTours().getId();
        d.toursName = b.getTours().getTourName();
        d.customerName = b.getCustomerName();
        d.customerPhone = b.getCustomerPhone();
        d.customerEmail = b.getCustomerEmail();
        d.customerAddress = b.getCustomerAddress();
        d.paymentMethod = b.getPaymentMethod();
        d.note = b.getNote();
        return d;
    }
}
