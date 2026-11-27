package com.phishurloriginals.repository;

import com.phishurloriginals.entity.ThreatDatabase;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ThreatDatabaseRepository extends JpaRepository<ThreatDatabase, Long> {
    Optional<ThreatDatabase> findByDomain(String domain);
    Optional<ThreatDatabase> findByUrl(String url);

    @Query("SELECT t FROM ThreatDatabase t WHERE " +
           "(:query IS NULL OR LOWER(t.domain) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(t.url) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:category IS NULL OR t.category = :category)")
    Page<ThreatDatabase> searchThreats(@Param("query") String query, @Param("category") String category, Pageable pageable);
}
