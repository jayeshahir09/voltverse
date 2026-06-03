package com.example.AjavaProject.service;

import com.example.AjavaProject.dto.SlotDto;
import com.example.AjavaProject.dto.request.CreateSlotRequestDto;
import org.springframework.data.domain.Page;

import java.time.LocalDate;
import java.util.List;

public interface SlotService {
    public SlotDto createSlot(Long chargerId, CreateSlotRequestDto createSlotRequestDto);
    public Page<SlotDto> getAllSlot(Long chargerId, int page, int size);
    public List<SlotDto> getAllSlotByDate(Long ChargerId, LocalDate date);
    public SlotDto partialUpdateSlot(Long slotId, java.util.Map<String,Object> updates);
    public void deleteSlot(Long slotId);
    public List<SlotDto> generateSlotsForDate(Long chargerId, LocalDate date);
    public void generateSlotsForRange(Long chargerId, LocalDate startDate, LocalDate endDate);
}
