package com.example.AjavaProject.repository;

import com.example.AjavaProject.dto.NearbyStation;
import com.example.AjavaProject.entity.ChargingStation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChargingStationRepository extends JpaRepository<ChargingStation,Long>,
        JpaSpecificationExecutor<ChargingStation> {
    @Query("SELECT s FROM ChargingStation s WHERE s.stationOwner.email = :email")
    Page<ChargingStation> findAllStationByEmail(@Param("email") String email, Pageable pageable);

    @Query("""
SELECT s FROM ChargingStation s WHERE LOWER(s.stationName) LIKE LOWER(CONCAT('%',:words,'%'))
OR LOWER(s.address) LIKE LOWER(CONCAT('%',:words,'%')) OR LOWER(s.city) LIKE LOWER(CONCAT('%',:words,'%'))
OR LOWER(s.state) LIKE LOWER(CONCAT('%',:words,'%'))
""")
    Page<ChargingStation> searchChargingStation(String words, Pageable pageable);

    @Query("""
SELECT new com.example.AjavaProject.dto.NearbyStation(
    s,
    (6371 * acos(
        cos(radians(:lat)) * cos(radians(s.latitude)) *
        cos(radians(s.longitude) - radians(:lng)) +
        sin(radians(:lat)) * sin(radians(s.latitude))
    ))
)
FROM ChargingStation s
ORDER BY
(6371 * acos(
    cos(radians(:lat)) * cos(radians(s.latitude)) *
    cos(radians(s.longitude) - radians(:lng)) +
    sin(radians(:lat)) * sin(radians(s.latitude))
))
""")
    Page<NearbyStation> findNearChargingStation(@Param("lat") Double lat, @Param("lng") Double lng, Pageable pageable);

//    @Query("select c from charging_station c WHERE LOWER(c.connector_type) = LOWER(:connectorType) " +
//            "AND LOWER(c.charger_type) = LOWER(:chargerType) " +
//            "AND (6371 * acos(\n" +
//            "        cos(radians(:lat)) * cos(radians(s.latitude)) *\n" +
//            "        cos(radians(s.longitude) - radians(:lng)) +\n" +
//            "        sin(radians(:lat)) * sin(radians(s.latitude))\n" +
//            "    ))\n" +
//            ") " )
//    Page<ChargingStation> filterConnectorTypeChargerTypeAndDistance(
//            @Param("connectorType")String connectorType,
//            @Param("chargerType")String chargerType,
//            @Param("distance") Integer distance,
//            @Param("lat") Double lat,
//            @Param("lng") Double lng,
//            Pageable pageable);
}
