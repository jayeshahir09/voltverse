package com.example.AjavaProject.dto;

import com.example.AjavaProject.entity.type.ChargerType;
import com.example.AjavaProject.entity.type.ConnectorType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChargerDto {
    private Long chargerId;
    private ChargerType chargerType;
    private Double powerKw;
    private Double pricePerUnit;
    private String connectorType;
    private String status;
    private Long stationId;
}
