package com.phishurloriginals.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

public class ThreatDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ThreatDatabaseDto {
        private Long id;

        @NotBlank(message = "URL is required")
        private String url;

        @NotBlank(message = "Domain is required")
        private String domain;

        @NotBlank(message = "Classification is required")
        private String classification;

        @NotBlank(message = "Category is required")
        private String category;

        private String source;
        private String notes;
        private String createdAt;
    }
}
