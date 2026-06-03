package com.example.AjavaProject.repository;

import com.example.AjavaProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User,Long> {
    boolean existsByMobileNumber(String mobileNumber);
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);
}
