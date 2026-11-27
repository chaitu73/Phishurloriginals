package com.phishurloriginals.repository;

import com.phishurloriginals.entity.ThreatIndicator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ThreatIndicatorRepository extends JpaRepository<ThreatIndicator, Long> {
    List<ThreatIndicator> findByScanId(Long scanId);
    void deleteByScanId(Long scanId);
}
