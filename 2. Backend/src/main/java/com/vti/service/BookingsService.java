package com.vti.service;

import com.vti.entity.Bookings;
import com.vti.entity.Tours;
import com.vti.entity.User;
import com.vti.exception.BadRequestException;
import com.vti.exception.NotFoundException;
import com.vti.form.BookingsFilterForm;
import com.vti.form.BookingsFormForCreatingOrUpdate;
import com.vti.repository.IBookingsRepository;
import com.vti.repository.IToursRepository;
import com.vti.repository.IUserRepository;
import com.vti.specification.BookingSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Date;
import java.util.List;

@Service
@Transactional
public class BookingsService implements IBookingsService {

    private final IBookingsRepository repository;
    private final IToursRepository toursRepository;
    private final IUserRepository userRepository;

    public BookingsService(IBookingsRepository repository, IToursRepository toursRepository, IUserRepository userRepository) {
        this.repository = repository;
        this.toursRepository = toursRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Bookings> getAllBookings(Pageable pageable, BookingsFilterForm form) {
        return repository.findAll(BookingSpecification.buildWhere(form), pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Bookings getBookingById(int id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Không tìm thấy booking #" + id));
    }

    @Override
    public Bookings createBooking(BookingsFormForCreatingOrUpdate form, String userName, boolean isAdmin) {
        User user = isAdmin && form.getUserId() > 0
                ? userRepository.findById(form.getUserId()).orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng #" + form.getUserId()))
                // Khách thường luôn đặt cho chính mình, không tin userId gửi lên
                : userRepository.findByUserName(userName).orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng " + userName));
        Tours tour = toursRepository.findById(form.getToursId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tour #" + form.getToursId()));
        if (form.getChildren() >= form.getGuest()) {
            throw new BadRequestException("Phải có ít nhất 1 người lớn");
        }

        Bookings b = new Bookings();
        b.setUser(user);
        b.setTours(tour);
        b.setBookingDate(new Date());
        b.setStatus(isAdmin ? form.getStatus() : 0);
        applyCommonFields(b, form);
        return repository.save(b);
    }

    @Override
    public Bookings updateBooking(BookingsFormForCreatingOrUpdate form) {
        Bookings b = getBookingById(form.getId());
        if (form.getChildren() >= form.getGuest()) {
            throw new BadRequestException("Phải có ít nhất 1 người lớn");
        }
        // Bản cũ tạo booking mới từ form nên mất tour / user khi admin chỉ sửa số khách
        b.setStatus(form.getStatus());
        applyCommonFields(b, form);
        return b;
    }

    private void applyCommonFields(Bookings b, BookingsFormForCreatingOrUpdate f) {
        b.setGuest(f.getGuest());
        b.setChildren(f.getChildren());
        if (f.getCustomerName() != null) b.setCustomerName(trim(f.getCustomerName()));
        if (f.getCustomerPhone() != null) b.setCustomerPhone(trim(f.getCustomerPhone()));
        if (f.getCustomerEmail() != null) b.setCustomerEmail(trim(f.getCustomerEmail()));
        if (f.getCustomerAddress() != null) b.setCustomerAddress(trim(f.getCustomerAddress()));
        if (f.getPaymentMethod() != null) b.setPaymentMethod(trim(f.getPaymentMethod()));
        if (f.getNote() != null) b.setNote(trim(f.getNote()));
        b.recalculateTotalPrice();
    }

    private static String trim(String s) {
        return StringUtils.hasText(s) ? s.trim() : null;
    }

    @Override
    public void deleteBooking(int id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Không tìm thấy booking #" + id);
        }
        repository.deleteById(id);
    }

    @Override
    public int deleteManyBookings(List<Integer> idDeleteList) {
        return repository.deleteManyBookings(idDeleteList);
    }
}
