package com.vti.service;

import com.vti.entity.Bookings;
import com.vti.form.BookingsFilterForm;
import com.vti.form.BookingsFormForCreatingOrUpdate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IBookingsService {
    Page<Bookings> getAllBookings(Pageable pageable, BookingsFilterForm form);

    Bookings getBookingById(int id);

    /** userName: người đang đăng nhập; isAdmin: admin được đặt hộ (chọn userId) */
    Bookings createBooking(BookingsFormForCreatingOrUpdate form, String userName, boolean isAdmin);

    Bookings updateBooking(BookingsFormForCreatingOrUpdate form);

    void deleteBooking(int id);

    int deleteManyBookings(List<Integer> idDeleteList);
}
