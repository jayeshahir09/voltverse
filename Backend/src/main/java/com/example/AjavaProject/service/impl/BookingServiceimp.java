package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.BookingDto;
import com.example.AjavaProject.dto.ChargerDto;
import com.example.AjavaProject.dto.ChargingStationDto;
import com.example.AjavaProject.dto.SlotDto;
import com.example.AjavaProject.dto.UserDto;
import com.example.AjavaProject.dto.request.CreateBookingRequest;
import com.example.AjavaProject.entity.*;
import com.example.AjavaProject.entity.type.BookingStatus;
import com.example.AjavaProject.entity.type.SlotStatus;
import com.example.AjavaProject.repository.BookingRepository;
import com.example.AjavaProject.repository.SlotRepository;
import com.example.AjavaProject.repository.UserRepository;
import com.example.AjavaProject.service.BookingService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;


import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingServiceimp implements BookingService {
    private final BookingRepository bookingRepository;
    private final SlotRepository slotRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    private BookingDto convertToDto(Booking booking) {
        BookingDto bookingDto = modelMapper.map(booking, BookingDto.class);
        if (booking.getSlot() != null) {
            bookingDto.setSlotDto(modelMapper.map(booking.getSlot(), SlotDto.class));
        }
        if (booking.getCharger() != null) {
            bookingDto.setChargerDto(modelMapper.map(booking.getCharger(), ChargerDto.class));
        }
        if (booking.getChargingStation() != null) {
            bookingDto.setChargingStationDto(modelMapper.map(booking.getChargingStation(), ChargingStationDto.class));
        }
        if (booking.getUser() != null) {
            bookingDto.setUserDto(modelMapper.map(booking.getUser(), UserDto.class));
        }
        return bookingDto;
    }

    public Page<BookingDto> getBookings(int page, int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Pageable pageable = PageRequest.of(page,size);
        Page<Booking> bookings = bookingRepository.findAllBookingByEmail(email,pageable);
        return bookings.map(this::convertToDto);
    }

    public Page<BookingDto> getOwnerBookings(int page, int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Pageable pageable = PageRequest.of(page,size);
        Page<Booking> bookings = bookingRepository.findAllBookingByOwnerEmail(email,pageable);
        return bookings.map(this::convertToDto);
    }

    @Transactional
    public BookingDto doBook(CreateBookingRequest createBookingRequest){
        SlotDto slotDto = createBookingRequest.getSlotDto();
        Long slotId = slotDto.getSlotId();
        Slot slot=slotRepository.findById(slotId).orElseThrow(()->new IllegalArgumentException("slot is not valid"));
        
//        Slot slot = slotRepository.findById(slotId).orElseThrow(()->new IllegalArgumentException("slot not found with this id"+slotId));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        User user = userRepository.findByEmail(email).orElseThrow(()->new IllegalArgumentException("user not found"));
        if(slot.getSlotStatus()==SlotStatus.BOOKED){
            throw new IllegalArgumentException("this slot is already Booked");
        }
        ChargerDto chargerDto = createBookingRequest.getChargerDto();
        Charger charger = modelMapper.map(chargerDto,Charger.class);
        ChargingStationDto stationDto = createBookingRequest.getChargingStationDto();
        ChargingStation station = modelMapper.map(stationDto,ChargingStation.class);

//        Charger charger = slot.getCharger();
//        LocalTime start = slot.getStartTime().toLocalTime();
//        LocalTime end = slot.getEndTime().toLocalTime();
//        double hours = Duration.between(start,end).toMinutes()/60.0;
//
//        double energy = hours* charger.getPowerKw();
//
//        double amount = energy*charger.getPricePerUnit();
        Booking booking = Booking.builder()
                .cost(createBookingRequest.getCost())
                .user(user)
                .slot(slot)
                .bookingStatus(BookingStatus.CONFIRMED)
                .build();
        slot.setSlotStatus(SlotStatus.BOOKED);
        booking.setCharger(charger);
        booking.setChargingStation(station);
        Booking newBooking = bookingRepository.save(booking);
        return convertToDto(newBooking);
    }

    @Transactional
    public void deleteBooking(Long bookingId){
        Booking booking = bookingRepository.findById(bookingId).orElseThrow(()->new IllegalArgumentException("booking not found "));
//        User user = booking.getUser();
//        user.getBookingList().remove(booking);
//        userRepository.save(user);
        Slot slot = booking.getSlot();
        slot.setSlotStatus(SlotStatus.AVAILABLE);
        slot.setBooking(null);

        slotRepository.save(slot);
        bookingRepository.delete(booking);
    }

    public List<BookingDto> getAllBookings(){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        List<Booking> bookings = bookingRepository.findAllBookingByEmail(email).orElseThrow(()-> new IllegalArgumentException("no Bookings wiht this user"));
        List<BookingDto> bookingDtos = new ArrayList<>();
        for(Booking booking:bookings){
            bookingDtos.add(convertToDto(booking));
        }
        return bookingDtos;
    }

    public BookingDto cancelBooking(Long bookingId){
        Booking booking = bookingRepository.findById(bookingId).orElseThrow(()-> new IllegalArgumentException("booking not found"));
        booking.setBookingStatus(BookingStatus.CANCELLED);
        
        // Free up the slot
        Slot slot = booking.getSlot();
        if (slot != null) {
            slot.setSlotStatus(SlotStatus.AVAILABLE);
            slotRepository.save(slot);
        }
        
        bookingRepository.save(booking);
        return convertToDto(booking);
    }
}
