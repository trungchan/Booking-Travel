package com.vti.form;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/** Tham số lọc của GET /api/v1/Tours (tất cả đều không bắt buộc, kết hợp bằng AND). */
@Data
@NoArgsConstructor
public class ToursFilterForm {
    /** Tìm trong tên tour, điểm đi, điểm đến */
    private String search;
    /** Loại tour: Domestic | Foreign */
    private String findTour;
    private String departureName;
    private String searchDestination;
    /** Ngày đi từ ngày này trở đi (yyyy-MM-dd) */
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate arrivalFrom;
    /** Ngày về trước hoặc bằng ngày này (yyyy-MM-dd) */
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate leavingTo;
    private Double minRatting;
    private Double maxRatting;
    private Double minDiscount;
    private Double maxDiscount;
    /** Lọc theo giá sau giảm (priceSale) – đúng với giá hiển thị trên web */
    private Double minPrice;
    private Double maxPrice;
}
