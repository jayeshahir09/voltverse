package com.example.AjavaProject.controller;

import com.example.AjavaProject.dto.ChargerDto;
import com.example.AjavaProject.dto.request.CreateChargerRequestDto;
import com.example.AjavaProject.repository.ChargerRepository;
import com.example.AjavaProject.service.ChargerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/charger")
@CrossOrigin(origins="http://localhost:5173")
public class ChargerController {
    private final ChargerService chargerService;

    @PostMapping("/{stationId}")
    public ResponseEntity<ChargerDto> createCharger(@PathVariable Long stationId,
                                                    @Valid @RequestBody CreateChargerRequestDto createChargerRequestDto){
        return ResponseEntity.status(HttpStatus.CREATED).body(chargerService.createCharger(stationId,createChargerRequestDto));
    }

    @GetMapping("/{stationId}")
    public ResponseEntity<List<ChargerDto>> getAllCharger(@PathVariable Long stationId){
        return ResponseEntity.ok(chargerService.getAllCharger(stationId));
    }

    @GetMapping("/getCharger/{chargerId}")
    public ResponseEntity<ChargerDto> getChargerById(@PathVariable Long chargerId){
        return ResponseEntity.ok(chargerService.getChargerById(chargerId));
    }
    @PatchMapping("/{chargerId}")
    public ResponseEntity<ChargerDto> partialUpdate(@PathVariable Long chargerId,@RequestBody Map<String,Object> updates){
        return ResponseEntity.ok(chargerService.partialUpdateChargerDetails(chargerId,updates));
    }

    @DeleteMapping("/{chargerId}")
    public ResponseEntity<String> deleteCharger(@PathVariable Long chargerId){
        chargerService.deleteCharger(chargerId);
        return ResponseEntity.ok("charger is deleted");
    }
    
}
