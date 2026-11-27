package com.phishurloriginals.repository;

import com.phishurloriginals.entity.ScanFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ScanFeedbackRepository extends JpaRepository<ScanFeedback, Long> {
    boolean existsByScanIdAndUserId(Long scanId, Long userId);

    Page<ScanFeedback> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
