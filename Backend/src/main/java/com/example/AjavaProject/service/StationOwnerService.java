package com.example.AjavaProject.service;

import com.example.AjavaProject.dto.StationOwnerDto;
import com.example.AjavaProject.dto.request.CreateOwnerRequestDto;
import com.example.AjavaProject.dto.request.LoginOwnerRequestDto;

public interface StationOwnerService {
    public StationOwnerDto registerOwner(CreateOwnerRequestDto createOwnerRequestDto);
    public String loginOwner(LoginOwnerRequestDto loginOwnerRequestDto);
    public StationOwnerDto findOwner();
    public StationOwnerDto partialUpdateOwner(java.util.Map<String, Object> updates);
}
