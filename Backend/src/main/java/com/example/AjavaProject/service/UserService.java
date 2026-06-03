package com.example.AjavaProject.service;

import com.example.AjavaProject.dto.BookingDto;
import com.example.AjavaProject.dto.UserDto;
import com.example.AjavaProject.dto.request.CreateUserRequestDto;
import com.example.AjavaProject.dto.request.LoginUserRequestDto;
import org.springframework.data.domain.Page;

import java.util.Map;


public interface UserService {
    public UserDto registerUser(CreateUserRequestDto createUserRequestDto);
    public String loginUser(LoginUserRequestDto loginUserRequestDto);
    public UserDto findUser();
    public void deleteUser();
    public UserDto partialUpdateUser( Map<String,Object> updates);
}
