package com.coffee.service;

import org.springframework.stereotype.Service;
import java.util.List;

import com.coffee.entity.Booking;
import com.coffee.repository.BookingRepo;

@Service
public class BookingService {

    private final BookingRepo bookingRepo;

    public BookingService(BookingRepo bookingRepo) {
        this.bookingRepo = bookingRepo;
    }

    public Booking createBooking(Booking booking) {

        booking.setStatus("PENDING");

        return bookingRepo.save(booking);
    }

    public List<Booking> getCafeBookings(Long cafeId) {

        return bookingRepo.findByCafeId(cafeId);

    }

    public List<Booking> getCustomerBookings(Long customerId) {
        return bookingRepo.findByCustomerIdOrderByIdDesc(customerId);
    }

    public Booking updateStatus(Long id, String status) {

        Booking booking = bookingRepo.findById(id)
                .orElseThrow();

        booking.setStatus(status == null ? "PENDING" : status.trim().toUpperCase());

        return bookingRepo.save(booking);

    }
}
