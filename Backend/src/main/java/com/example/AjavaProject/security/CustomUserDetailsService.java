package com.example.AjavaProject.security;

import com.example.AjavaProject.entity.AppUser;
import com.example.AjavaProject.repository.StationOwnerRepository;
import com.example.AjavaProject.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
public class CustomUserDetailsService implements UserDetailsService {
    @Autowired
    private UserRepository userRepo;

    @Autowired
    private StationOwnerRepository ownerRepo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        String role = "";
        String email = username;

        if (username.startsWith("USER:")) {
            role = "USER";
            email = username.substring(5);
        } else if (username.startsWith("OWNER:")) {
            role = "OWNER";
            email = username.substring(6);
        }

        AppUser appUser = null;
        if ("USER".equals(role)) {
            appUser = userRepo.findByEmail(email)
                    .map(u -> (AppUser) u)
                    .orElseThrow(() -> new UsernameNotFoundException("Customer account not found"));
        } else if ("OWNER".equals(role)) {
            appUser = ownerRepo.findByEmail(email)
                    .map(o -> (AppUser) o)
                    .orElseThrow(() -> new UsernameNotFoundException("Operator account not found"));
        } else {
            // Fallback for non-prefixed calls
            appUser = userRepo.findByEmail(email)
                    .map(u -> (AppUser) u)
                    .orElseGet(() -> ownerRepo.findByEmail(email)
                            .map(o -> (AppUser) o)
                            .orElseThrow(() -> new UsernameNotFoundException("User not found")));
        }

        return new org.springframework.security.core.userdetails.User(
                appUser.getEmail(),
                appUser.getPassword(),
                List.of(new SimpleGrantedAuthority(appUser.getRole()))
        );
    }
}
