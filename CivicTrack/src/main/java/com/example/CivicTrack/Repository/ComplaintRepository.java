package com.example.CivicTrack.Repository;

import com.example.CivicTrack.model.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {

    Page<Complaint> findByStatus(Status status, Pageable pageable);

    Page<Complaint> findByCategory(Category category, Pageable pageable);

    @Query("SELECT c FROM Complaint c WHERE " +
            "LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.area) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.road) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.pincode) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Complaint> search(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT c FROM Complaint c WHERE " +
            "LOWER(c.title) LIKE LOWER(CONCAT('%', :title, '%')) " +
            "AND ABS(c.latitude - :lat) < 0.001 " +
            "AND ABS(c.longitude - :lng) < 0.001")
    List<Complaint> findSimilarComplaints(
            @Param("title") String title,
            @Param("lat") Double lat,
            @Param("lng") Double lng
    );

    @Query("SELECT c FROM Complaint c WHERE " +
            "(6371 * acos(cos(radians(:lat)) * cos(radians(c.latitude)) " +
            "* cos(radians(c.longitude) - radians(:lng)) " +
            "+ sin(radians(:lat)) * sin(radians(c.latitude)))) < :radius")
    List<Complaint> findNearby(
            @Param("lat") Double lat,
            @Param("lng") Double lng,
            @Param("radius") Double radius
    );

    long countByUserIdAndCreatedAtAfter(UUID userId, LocalDateTime time);

    long countByStatus(Status status);

    List<Complaint> findByDepartmentId(UUID departmentId);

    List<Complaint> findByUserId(UUID userId);

}