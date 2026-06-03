package com.example.AjavaProject.service;

import com.example.AjavaProject.dto.NotificationDto;
import com.example.AjavaProject.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

import java.util.List;


public interface NotificationService {
    public List<NotificationDto> getUserNotifications();
    public void marksAsRead(Long notificationId);
}
