package com.example.AjavaProject.dto;

import com.example.AjavaProject.entity.ChargingStation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@Builder
@NoArgsConstructor
public class NearbyStation {
    private ChargingStation station;
    private double distanceKm;
}
