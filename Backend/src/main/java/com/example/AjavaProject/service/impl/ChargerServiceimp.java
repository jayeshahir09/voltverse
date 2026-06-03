package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.ChargerDto;
import com.example.AjavaProject.dto.ChargingStationDto;
import com.example.AjavaProject.dto.request.CreateChargerRequestDto;
import com.example.AjavaProject.entity.Charger;
import com.example.AjavaProject.entity.ChargingStation;
import com.example.AjavaProject.entity.type.ChargerType;
import com.example.AjavaProject.repository.ChargerRepository;
import com.example.AjavaProject.repository.ChargingStationRepository;
import com.example.AjavaProject.service.ChargerService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ChargerServiceimp implements ChargerService {
    private final ChargerRepository chargerRepository;
    private final ChargingStationRepository chargingStationRepository;
    private final ModelMapper modelMapper;

    public ChargerDto createCharger(Long stationId, CreateChargerRequestDto createChargerRequestDto){
        ChargingStation chargingStation = chargingStationRepository.findById(stationId).orElseThrow(()->new IllegalArgumentException("station not found "+stationId));
        Charger charger = modelMapper.map(createChargerRequestDto,Charger.class);
        charger.setChargingStation(chargingStation);
        charger.setStatus(com.example.AjavaProject.entity.type.StationStatus.ACTIVE);
        Charger newCharger = chargerRepository.save(charger);
        chargingStation.getChargerList().add(newCharger);
        ChargerDto chargerDto = modelMapper.map(newCharger,ChargerDto.class);
        chargerDto.setStationId(stationId);
        return chargerDto;
    }

    public void deleteCharger(Long chargerId){
        chargerRepository.deleteById(chargerId);
    }

    public List<ChargerDto> getAllCharger(Long stationId){
        List<Charger> chargerList = chargerRepository.findAllByChargingStationStationId(stationId);
        return chargerList.stream().map((charger)->{
            ChargerDto chargerDto = modelMapper.map(charger,ChargerDto.class);
            chargerDto.setStationId(stationId);
            return chargerDto;
        }).toList();
    }

    public ChargerDto getChargerById(Long chargerId){
        Charger charger = chargerRepository.findById(chargerId).orElseThrow(()->new IllegalArgumentException("charger not found with this id "+chargerId));
        ChargerDto chargerDto = modelMapper.map(charger,ChargerDto.class);
        if (charger.getChargingStation() != null) {
            chargerDto.setStationId(charger.getChargingStation().getStationId());
        }
        return chargerDto;
    }

    public ChargerDto partialUpdateChargerDetails(Long chargerId, Map<String,Object> updates){
        Charger charger = chargerRepository.findById(chargerId).orElseThrow(()->new IllegalArgumentException("charger is not found with this id "+chargerId));
        updates.forEach((fields,value)->{
            switch(fields){
                case "chargerType":
                    charger.setChargerType(ChargerType.valueOf(value.toString()));
                    break;
                case "powerKw":
                    charger.setPowerKw((Double)value);
                    break;
                case "pricePerUnit":
                    charger.setPricePerUnit(Double.valueOf(value.toString()));
                    break;
                case "status":
                    charger.setStatus(com.example.AjavaProject.entity.type.StationStatus.valueOf(value.toString()));
                    break;
                default :
                    throw new IllegalArgumentException("field not found with this name");
            }
        });
        chargerRepository.save(charger);
        ChargerDto chargerDto = modelMapper.map(charger,ChargerDto.class);
        if (charger.getChargingStation() != null) {
            chargerDto.setStationId(charger.getChargingStation().getStationId());
        }
        return chargerDto;
    }
}
