package com.example.AjavaProject.dto.request;

import com.example.AjavaProject.dto.ChargerDto;
import com.example.AjavaProject.dto.ChargingStationDto;
import com.example.AjavaProject.dto.SlotDto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateBookingRequest {
    private SlotDto slotDto;
    private ChargerDto chargerDto;
    private ChargingStationDto chargingStationDto;
    private Double cost;
}
