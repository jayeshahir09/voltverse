package com.example.AjavaProject.repository;

import com.example.AjavaProject.entity.Charger;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChargerRepository extends JpaRepository<Charger,Long> {
    List<Charger> findChargerByChargingStationStationId(Long chargingStationId);

    List<Charger> findAllByChargingStationStationId(Long chargingStationStationId);
}
