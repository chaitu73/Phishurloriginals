package com.phishurloriginals.repository;

import com.phishurloriginals.entity.Scan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ScanRepository extends JpaRepository<Scan, Long> {
    List<Scan> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<Scan> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<Scan> findAllByOrderByCreatedAtDesc();

    long countByUserId(Long userId);

    long countByUserIdAndClassification(Long userId, String classification);

    long countByUserIdAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
            Long userId,
            LocalDateTime start,
            LocalDateTime end
    );

    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(LocalDateTime start, LocalDateTime end);

    long countByClassification(String classification);
    
    @Query("SELECT s FROM Scan s WHERE " +
           "(:classification IS NULL OR s.classification = :classification) AND " +
           "(:query IS NULL OR LOWER(s.url) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(s.domain) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Scan> searchScans(@Param("query") String query, @Param("classification") String classification, Pageable pageable);

    @Query("SELECT s FROM Scan s WHERE s.userId = :userId AND " +
           "(:classification IS NULL OR s.classification = :classification) AND " +
           "(:query IS NULL OR LOWER(s.url) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(s.domain) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Scan> searchUserScans(
            @Param("userId") Long userId,
            @Param("query") String query,
            @Param("classification") String classification,
            Pageable pageable
    );
}
