package com.vti.controller;

import com.vti.dto.BookingsDTO;
import com.vti.entity.Bookings;
import com.vti.form.BookingsFilterForm;
import com.vti.form.BookingsFormForCreatingOrUpdate;
import com.vti.service.IBookingsService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("api/v1/Bookings")
public class BookingsController {

    private final IBookingsService service;

    public BookingsController(IBookingsService service) {
        this.service = service;
    }

    /** ADMIN: danh sách booking, mới nhất trước */
    @GetMapping
    public ResponseEntity<Page<BookingsDTO>> getAllBookings(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable, BookingsFilterForm form) {
        return ResponseEntity.ok(service.getAllBookings(pageable, form).map(BookingsDTO::from));
    }

    @GetMapping("/{id}")
    public BookingsDTO getBookingById(@PathVariable("id") int id) {
        return BookingsDTO.from(service.getBookingById(id));
    }

    /** USER, ADMIN: đặt tour */
    @PostMapping
    public ResponseEntity<BookingsDTO> createBooking(@Valid @RequestBody BookingsFormForCreatingOrUpdate form,
                                                     Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> "ADMIN".equals(a.getAuthority()));
        Bookings saved = service.createBooking(form, auth.getName(), isAdmin);
        return new ResponseEntity<>(BookingsDTO.from(saved), HttpStatus.CREATED);
    }

    /** ADMIN: sửa số khách / trạng thái / thông tin liên hệ */
    @PutMapping
    public ResponseEntity<BookingsDTO> updateBooking(@Valid @RequestBody BookingsFormForCreatingOrUpdate form) {
        return ResponseEntity.ok(BookingsDTO.from(service.updateBooking(form)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBooking(@PathVariable("id") int id) {
        service.deleteBooking(id);
        return ResponseEntity.ok("Delete successfully!");
    }

    @DeleteMapping
    public ResponseEntity<Integer> deleteManyBookings(@RequestParam(name = "idDeleteList") List<Integer> idDeleteList) {
        return ResponseEntity.ok(service.deleteManyBookings(idDeleteList));
    }
}
