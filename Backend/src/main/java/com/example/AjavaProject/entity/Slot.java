package com.example.AjavaProject.entity;

import com.example.AjavaProject.entity.type.SlotStatus;
import jakarta.persistence.*;
import lombok.*;
import org.apache.catalina.connector.Connector;

import java.time.LocalDateTime;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter@Builder

public class Slot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long slotId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    @Enumerated(EnumType.STRING)
    private SlotStatus slotStatus = SlotStatus.AVAILABLE;
    private Double pricePerSlot;

    @ManyToOne
    private Charger charger;
    @OneToOne(mappedBy = "slot",orphanRemoval = true,cascade = CascadeType.ALL)
    private Booking booking;
}
