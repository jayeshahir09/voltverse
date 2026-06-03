package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.StationOwnerDto;
import com.example.AjavaProject.dto.UserDto;
import com.example.AjavaProject.dto.request.CreateOwnerRequestDto;
import com.example.AjavaProject.dto.request.CreateUserRequestDto;
import com.example.AjavaProject.dto.request.LoginOwnerRequestDto;
import com.example.AjavaProject.dto.request.LoginUserRequestDto;
import com.example.AjavaProject.entity.StationOwner;
import com.example.AjavaProject.entity.User;
import com.example.AjavaProject.repository.StationOwnerRepository;
import com.example.AjavaProject.service.StationOwnerService;
import com.example.AjavaProject.security.JWTService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@jakarta.transaction.Transactional
public class StationOwnerServiceimp implements StationOwnerService {
    private final StationOwnerRepository stationOwnerRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authManager;
    @Autowired
    private JWTService jwtService;

    public StationOwnerDto registerOwner(CreateOwnerRequestDto createOwnerRequestDto){
        if(stationOwnerRepository.existsByEmail(createOwnerRequestDto.getEmail())){
            throw new IllegalArgumentException("Email already exist");
        }
        if(stationOwnerRepository.existsByMobileNumber(createOwnerRequestDto.getMobileNumber())){
            throw new IllegalArgumentException("Mobile Number already exist");
        }
        StationOwner stationOwner = modelMapper.map(createOwnerRequestDto,StationOwner.class);
        stationOwner.setPassword(passwordEncoder.encode(stationOwner.getPassword()));
        StationOwner newOwner = stationOwnerRepository.save(stationOwner);
        StationOwnerDto ownerDto = modelMapper.map(newOwner,StationOwnerDto.class);
        return ownerDto;
    }

    public String loginOwner(LoginOwnerRequestDto loginOwnerRequestDto){
        Authentication authentication = authManager.authenticate(
                new UsernamePasswordAuthenticationToken("OWNER:" + loginOwnerRequestDto.getEmail(), loginOwnerRequestDto.getPassword())
        );

        if(authentication.isAuthenticated()) {
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            return jwtService.generateToken(userDetails);
        }
        return "fail";
    }

    @Override
    public StationOwnerDto findOwner() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        StationOwner owner = stationOwnerRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("Owner not found"));
        return modelMapper.map(owner, StationOwnerDto.class);
    }

    @Override
    public StationOwnerDto partialUpdateOwner(java.util.Map<String, Object> updates) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        StationOwner owner = stationOwnerRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("Owner not found"));
        
        updates.forEach((field, value) -> {
            switch(field) {
                case "name":
                    owner.setName(value.toString());
                    break;
                case "email":
                    owner.setEmail(value.toString());
                    break;
                case "mobileNumber":
                    owner.setMobileNumber(value.toString());
                    break;
            }
        });
        
        stationOwnerRepository.save(owner);
        return modelMapper.map(owner, StationOwnerDto.class);
    }
}
