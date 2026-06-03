package com.example.AjavaProject.controller;

import com.example.AjavaProject.dto.NotificationDto;
import com.example.AjavaProject.entity.Notification;

import com.example.AjavaProject.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/notification")
@CrossOrigin(origins="http://localhost:5173")
public class NotificationController {
    private final NotificationService notificationService;

    @GetMapping("/")
    public ResponseEntity<List<NotificationDto>> getUserNotifications() {
        return ResponseEntity.ok(notificationService.getUserNotifications());
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<String> markAsRead(@PathVariable Long notificationId) {
        notificationService.marksAsRead(notificationId);
        return ResponseEntity.ok("notification was read");
    }
}
