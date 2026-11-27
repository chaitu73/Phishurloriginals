package com.phishurloriginals.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

public class FeedbackDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FeedbackRequest {
        @NotBlank
        @Pattern(regexp = "SAFE|SUSPICIOUS|PHISHING|UNKNOWN")
        private String reportedClassification;

        @Size(max = 2000)
        private String details;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FeedbackResponse {
        private Long id;
        private Long scanId;
        private String url;
        private String predictedClassification;
        private String reportedClassification;
        private String details;
        private String status;
        private String submittedBy;
        private LocalDateTime createdAt;
        private LocalDateTime reviewedAt;
    }
}
