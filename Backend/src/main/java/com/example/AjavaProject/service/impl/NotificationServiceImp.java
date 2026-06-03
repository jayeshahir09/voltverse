package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.NotificationDto;
import com.example.AjavaProject.entity.Notification;
import com.example.AjavaProject.entity.User;
import com.example.AjavaProject.repository.NotificationRepository;
import com.example.AjavaProject.repository.UserRepository;
import com.example.AjavaProject.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImp implements NotificationService {
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final com.example.AjavaProject.repository.StationOwnerRepository stationOwnerRepository;
    private final ModelMapper modelMapper;
    public void marksAsRead(Long notificationId){
        Notification notification = notificationRepository.findById(notificationId).orElseThrow(()->new IllegalArgumentException("notification is not valid/found"));
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    public List<NotificationDto> getUserNotifications(){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        java.util.Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            List<Notification> notifications = notificationRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId());
            return notifications.stream().map((notification)->modelMapper.map(notification, NotificationDto.class)).toList();
        }
        
        // If not a user, check if it's an owner
        if (stationOwnerRepository.existsByEmail(email)) {
            return new java.util.ArrayList<>(); // Owners don't have notifications yet
        }
        
        throw new IllegalArgumentException("user not found");
    }
}
