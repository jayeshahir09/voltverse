package com.example.AjavaProject.service;


import com.example.AjavaProject.dto.BookingDto;
import com.example.AjavaProject.dto.request.CreateBookingRequest;
import org.springframework.data.domain.Page;

import java.util.List;

public interface BookingService {
    public BookingDto doBook(CreateBookingRequest createBookingRequest);
    public void deleteBooking(Long bookingId);
    public BookingDto cancelBooking(Long bookingId);
    public Page<BookingDto> getBookings( int page, int size);
    public Page<BookingDto> getOwnerBookings(int page, int size);
    public List<BookingDto> getAllBookings();
}
