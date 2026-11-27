package com.phishurloriginals.service;

import com.phishurloriginals.dto.FeedbackDtos.FeedbackRequest;
import com.phishurloriginals.dto.FeedbackDtos.FeedbackResponse;
import com.phishurloriginals.entity.Scan;
import com.phishurloriginals.entity.ScanFeedback;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.exception.ResourceNotFoundException;
import com.phishurloriginals.repository.ScanFeedbackRepository;
import com.phishurloriginals.repository.ScanRepository;
import com.phishurloriginals.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Objects;

import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.FORBIDDEN;

@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final ScanFeedbackRepository feedbackRepository;
    private final ScanRepository scanRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public FeedbackResponse submit(Long scanId, FeedbackRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Scan scan = scanRepository.findById(scanId)
                .orElseThrow(() -> new ResourceNotFoundException("Scan report not found"));

        if (!Objects.equals(scan.getUserId(), user.getId())) {
            throw new ResponseStatusException(FORBIDDEN, "You can only submit feedback for your own scans");
        }
        if (feedbackRepository.existsByScanIdAndUserId(scanId, user.getId())) {
            throw new ResponseStatusException(CONFLICT, "Feedback has already been submitted for this scan");
        }

        ScanFeedback feedback = ScanFeedback.builder()
                .scanId(scanId)
                .userId(user.getId())
                .url(scan.getUrl())
                .predictedClassification(scan.getClassification())
                .reportedClassification(request.getReportedClassification())
                .details(request.getDetails() == null ? "" : request.getDetails().trim())
                .status("PENDING")
                .build();
        feedbackRepository.save(feedback);
        auditLogService.logAction("SCAN_FEEDBACK_SUBMITTED", "Feedback submitted for scan ID: " + scanId, email, "127.0.0.1");
        return toResponse(feedback, user.getEmail());
    }

    @Transactional(readOnly = true)
    public Page<FeedbackResponse> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return feedbackRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(feedback -> {
                    String email = userRepository.findById(feedback.getUserId())
                            .map(User::getEmail)
                            .orElse("Deleted user");
                    return toResponse(feedback, email);
                });
    }

    @Transactional
    public FeedbackResponse markReviewed(Long id, String adminEmail) {
        ScanFeedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found"));
        if (!"REVIEWED".equals(feedback.getStatus())) {
            feedback.setStatus("REVIEWED");
            feedback.setReviewedAt(LocalDateTime.now());
            feedbackRepository.save(feedback);
            auditLogService.logAction("SCAN_FEEDBACK_REVIEWED", "Reviewed feedback ID: " + id, adminEmail, "127.0.0.1");
        }
        String email = userRepository.findById(feedback.getUserId())
                .map(User::getEmail)
                .orElse("Deleted user");
        return toResponse(feedback, email);
    }

    private FeedbackResponse toResponse(ScanFeedback feedback, String submittedBy) {
        return FeedbackResponse.builder()
                .id(feedback.getId())
                .scanId(feedback.getScanId())
                .url(feedback.getUrl())
                .predictedClassification(feedback.getPredictedClassification())
                .reportedClassification(feedback.getReportedClassification())
                .details(feedback.getDetails())
                .status(feedback.getStatus())
                .submittedBy(submittedBy)
                .createdAt(feedback.getCreatedAt())
                .reviewedAt(feedback.getReviewedAt())
                .build();
    }
}
