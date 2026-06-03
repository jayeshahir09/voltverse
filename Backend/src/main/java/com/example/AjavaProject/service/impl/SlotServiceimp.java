package com.example.AjavaProject.service.impl;

import com.example.AjavaProject.dto.SlotDto;
import com.example.AjavaProject.dto.request.CreateSlotRequestDto;
import com.example.AjavaProject.entity.Charger;
import com.example.AjavaProject.entity.Slot;
import com.example.AjavaProject.entity.type.SlotStatus;
import com.example.AjavaProject.repository.ChargerRepository;
import com.example.AjavaProject.repository.SlotRepository;
import com.example.AjavaProject.service.SlotService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SlotServiceimp implements SlotService {
    private final SlotRepository slotRepository;
    private final ChargerRepository chargerRepository;
    private final ModelMapper modelMapper;

    public SlotDto createSlot(Long chargerId, CreateSlotRequestDto createSlotRequestDto){
        Charger charger = chargerRepository.findById(chargerId).orElseThrow(()->new IllegalArgumentException("Charger not found with this id "+chargerId));
        Slot slot = modelMapper.map(createSlotRequestDto,Slot.class);
        slot.setCharger(charger);
        slot.setSlotStatus(SlotStatus.AVAILABLE);
        Slot newSlot = slotRepository.save(slot);
        SlotDto slotDto = modelMapper.map(newSlot,SlotDto.class);
        return slotDto;
    }

    public Page<SlotDto> getAllSlot(Long chargerId,int page,int size){
        Pageable pageable = PageRequest.of(page,size);
        Page<Slot> slotList = slotRepository.findAllSlotsByChargerChargerId(chargerId,pageable);
        return slotList.map(slot -> modelMapper.map(slot,SlotDto.class));
    }

    public List<SlotDto> getAllSlotByDate(Long chargerId, LocalDate date){
        if(date.equals(LocalDate.now())){
            LocalTime time = LocalTime.now();
            List<Slot> slots = slotRepository.findAllSlotsByToday(chargerId,date,time);
            return slots.stream().map((slot)->modelMapper.map(slot,SlotDto.class)).toList();
        }
        List<Slot> slotList = slotRepository.findAllSlotsByChargerAndDate(chargerId,date);
        return slotList.stream().map(slot->modelMapper.map(slot,SlotDto.class)).toList();
    }

    public SlotDto partialUpdateSlot(Long slotId, java.util.Map<String,Object> updates){
        Slot slot = slotRepository.findById(slotId).orElseThrow(()->new IllegalArgumentException("slot is not found with this id "+slotId));
        updates.forEach((fields,value)->{
            switch(fields){
                case "slotStatus":
                    slot.setSlotStatus(SlotStatus.valueOf(value.toString()));
                    break;
                case "pricePerSlot":
                    slot.setPricePerSlot(Double.valueOf(value.toString()));
                    break;
                default:
                    throw new IllegalArgumentException("field not found");
            }
        });
        slotRepository.save(slot);
        return modelMapper.map(slot,SlotDto.class);
    }

    public void deleteSlot(Long slotId){
        slotRepository.deleteById(slotId);
    }

    @Override
    public List<SlotDto> generateSlotsForDate(Long chargerId, LocalDate date) {
        Charger charger = chargerRepository.findById(chargerId).orElseThrow(() -> new IllegalArgumentException("Charger not found"));
        
        List<Slot> existing = slotRepository.findAllSlotsByChargerAndDate(chargerId, date);
        if (!existing.isEmpty()) {
            return existing.stream().map(s -> modelMapper.map(s, SlotDto.class)).collect(java.util.stream.Collectors.toList());
        }

        List<Slot> newSlots = new java.util.ArrayList<>();
        for (int i = 0; i < 24; i++) {
            Slot slot = new Slot();
            slot.setCharger(charger);
            slot.setStartTime(date.atTime(i, 0));
            slot.setEndTime(date.atTime(i, 59, 59));
            slot.setSlotStatus(SlotStatus.AVAILABLE);
            slot.setPricePerSlot(charger.getPricePerUnit());
            newSlots.add(slot);
        }
        
        List<Slot> saved = slotRepository.saveAll(newSlots);
        return saved.stream().map(s -> modelMapper.map(s, SlotDto.class)).collect(java.util.stream.Collectors.toList());
    }
    @Override
    public void generateSlotsForRange(Long chargerId, LocalDate startDate, LocalDate endDate) {
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            generateSlotsForDate(chargerId, current);
            current = current.plusDays(1);
        }
    }
}
