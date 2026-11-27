package com.phishurloriginals.repository;

import com.phishurloriginals.entity.URLFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface URLFeatureRepository extends JpaRepository<URLFeature, Long> {
    Optional<URLFeature> findByScanId(Long scanId);
}
