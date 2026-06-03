package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.*;
import com.example.AjavaProject.dto.request.CreateChargingStationDto;
import com.example.AjavaProject.entity.Charger;
import com.example.AjavaProject.entity.ChargingStation;
import com.example.AjavaProject.entity.StationOwner;
import com.example.AjavaProject.entity.type.ChargerType;
import com.example.AjavaProject.entity.type.ConnectorType;
import com.example.AjavaProject.repository.ChargerRepository;
import com.example.AjavaProject.repository.ChargingStationRepository;
import com.example.AjavaProject.repository.StationOwnerRepository;
import com.example.AjavaProject.repository.UserRepository;
import com.example.AjavaProject.service.ChargingStationService;
import com.example.AjavaProject.specification.ChargingStationSpecification;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@jakarta.transaction.Transactional
public class ChargingStationServiceimp implements ChargingStationService {
    private final ChargingStationRepository chargingStationRepository;
    private final ChargerRepository chargerRepository;
    private final StationOwnerRepository stationOwnerRepository;
    private final ModelMapper modelMapper;
    private final UserRepository userRepository;

    /**
     * Private helper to convert a ChargingStation entity into a ChargingStationDto,
     * ensuring all child chargers are fully loaded, mapped, and associated.
     * This prevents lazy-loading exceptions and guarantees complete data aggregation.
     */
    private ChargingStationDto convertToDto(ChargingStation chargingStation) {
        if (chargingStation == null) return null;
        ChargingStationDto dto = modelMapper.map(chargingStation, ChargingStationDto.class);
        List<Charger> chargerList = chargerRepository.findChargerByChargingStationStationId(chargingStation.getStationId());
        if (chargerList != null) {
            dto.setChargerDtoList(chargerList.stream()
                    .map(charger -> {
                        ChargerDto chargerDto = modelMapper.map(charger, ChargerDto.class);
                        chargerDto.setStationId(chargingStation.getStationId());
                        return chargerDto;
                    })
                    .collect(Collectors.toList()));
        } else {
            dto.setChargerDtoList(new ArrayList<>());
        }
        return dto;
    }

    @Override
    public ChargingStationDto getChargingStationById(Long chargingStationId){
        ChargingStation chargingStation = chargingStationRepository.findById(chargingStationId)
                .orElseThrow(()->new IllegalArgumentException("station not found with this id : "+chargingStationId));
        return convertToDto(chargingStation);
    }

    @Override
    public ChargingStationDto addChargingStation(Long stationOwnerId, CreateChargingStationDto createChargingStationDto){
        StationOwner stationOwner = stationOwnerRepository.findById(stationOwnerId)
                .orElseThrow(()->new IllegalArgumentException("station owner not found with this id "+stationOwnerId));
        ChargingStation chargingStation = modelMapper.map(createChargingStationDto,ChargingStation.class);
        chargingStation.setStationOwner(stationOwner);
        ChargingStation newChargingStation = chargingStationRepository.save(chargingStation);
        stationOwner.getChargingStationList().add(newChargingStation);
        return convertToDto(newChargingStation);
    }

    @Override
    public ChargingStationDto addChargingStationByAuth(CreateChargingStationDto createChargingStationDto){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        StationOwner stationOwner = stationOwnerRepository.findByEmail(email)
                .orElseThrow(()->new IllegalArgumentException("station owner not found with this email "+email));
        ChargingStation chargingStation = modelMapper.map(createChargingStationDto,ChargingStation.class);
        chargingStation.setStationOwner(stationOwner);
        chargingStation.setStatus(com.example.AjavaProject.entity.type.StationStatus.ACTIVE);
        ChargingStation newChargingStation = chargingStationRepository.save(chargingStation);
        stationOwner.getChargingStationList().add(newChargingStation);
        return convertToDto(newChargingStation);
    }

    @Override
    public ChargingStationDto partialUpdateChargingStationDetails(Long stationId, Map<String,Object> updates){
        ChargingStation chargingStation = chargingStationRepository.findById(stationId)
                .orElseThrow(()->new IllegalArgumentException("station is not found with this id "+stationId));
        updates.forEach((fields,value)->{
            switch(fields){
                case "stationName":
                    chargingStation.setStationName((String)value);
                    break;
                case "address":
                    chargingStation.setAddress((String)value);
                    break;
                case "latitude":
                    chargingStation.setLatitude(Double.parseDouble(value.toString()));
                    break;
                case "longitude":
                    chargingStation.setLongitude(Double.parseDouble(value.toString()));
                    break;
                case "city":
                    chargingStation.setCity((String)value);
                    break;
                case "state":
                    chargingStation.setState((String)value);
                    break;
                case "status":
                    chargingStation.setStatus(com.example.AjavaProject.entity.type.StationStatus.valueOf(value.toString().toUpperCase()));
                    break;
            }
        });
        ChargingStation updatedStation = chargingStationRepository.save(chargingStation);
        return convertToDto(updatedStation);
    }

    @Override
    public void deleteChargingStation(Long stationId){
        ChargingStation chargingStation = chargingStationRepository.findById(stationId)
                .orElseThrow(()->new IllegalArgumentException("station not found with this id "+stationId));
        chargingStationRepository.delete(chargingStation);
    }

    @Override
    public Page<ChargingStationDto> getAllChargingStation(int page,int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Pageable pageable = PageRequest.of(page,size);
        Page<ChargingStation> chargingStations = chargingStationRepository.findAllStationByEmail(email,pageable);
        return chargingStations.map(this::convertToDto);
    }

    @Override
    public Page<NearByStationDto> searchChargingStation(String words, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ChargingStation> chargingStations = chargingStationRepository.searchChargingStation(words, pageable);
        return chargingStations.map(chargingStation -> {
            ChargingStationDto stationDto = convertToDto(chargingStation);
            return NearByStationDto.builder()
                    .stationDto(stationDto)
                    .distanceKm(0.0)
                    .build();
        });
    }

    @Override
    public Page<NearByStationDto> filterStation(StationFilterDto stationFilterDto,int page,int size){
        Pageable pageable = PageRequest.of(page,size);

        Specification<ChargingStation> spec = Specification.where(ChargingStationSpecification.search(stationFilterDto.getWords())).
                and(ChargingStationSpecification.chargerType(stationFilterDto.getChargerType())).
                and(ChargingStationSpecification.connectorType(stationFilterDto.getConnectorType())).
                and(ChargingStationSpecification.city(stationFilterDto.getCity())); 

        Page<ChargingStation> stations = chargingStationRepository.findAll(spec,pageable);
        return stations.map(station->{
            ChargingStationDto stationDto = convertToDto(station);
            List<Charger> chargers = chargerRepository.findAllByChargingStationStationId(station.getStationId());

            List<ChargerType> chargerTypes = chargers.stream()
                            .map(Charger::getChargerType)
                            .distinct()
                            .toList();

            List<ConnectorType> connectorTypes = chargers.stream()
                            .map(charger -> charger.getConnectorType())
                            .distinct()
                            .toList();

            return NearByStationDto.builder().
                    stationDto(stationDto).
                    distanceKm(0).
                    chargerTypes(chargerTypes).
                    connectorTypes(connectorTypes).
                    build();
        });
    }
}
