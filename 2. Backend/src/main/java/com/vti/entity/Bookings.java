package com.vti.entity;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.persistence.*;
import java.io.Serializable;
import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "Bookings")
public class Bookings implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private int id;

    /** Tổng số khách (người lớn + trẻ em) */
    @Column(name = "guest", nullable = false)
    private int guest = 1;

    /** Số trẻ em trong tổng số khách */
    @Column(name = "children", nullable = false)
    private int children;

    /** 0: chưa thanh toán, 1: đã thanh toán, 2: đã huỷ */
    @Column(name = "status", nullable = false)
    private int status;

    @Column(name = "booking_date", nullable = false)
    @Temporal(TemporalType.TIMESTAMP)
    private Date bookingDate;

    @Column(name = "total_price")
    private Double total_price;

    @Column(name = "customer_name", length = 100)
    private String customerName;

    @Column(name = "customer_phone", length = 20)
    private String customerPhone;

    @Column(name = "customer_email", length = 100)
    private String customerEmail;

    @Column(name = "customer_address", length = 255)
    private String customerAddress;

    /** BANK | OFFICE | ONLINE */
    @Column(name = "payment_method", length = 20)
    private String paymentMethod;

    @Column(name = "note", length = 500)
    private String note;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "tour_id", nullable = false)
    private Tours tours;

    /** Tổng tiền = số khách × giá sau giảm của tour (trẻ em tạm tính như người lớn). */
    public void recalculateTotalPrice() {
        double unit = tours == null || tours.getPriceSale() == null ? 0 : tours.getPriceSale();
        this.total_price = (double) Math.round(unit * guest);
    }
}
