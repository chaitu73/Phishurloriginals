package com.phishurloriginals.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;

public class BulkScanDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BulkScanRequest {
        @NotEmpty(message = "Provide at least one URL")
        @Size(max = 25, message = "A batch can contain at most 25 URLs")
        private List<@NotBlank @Size(max = 2048) String> urls;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BulkScanResult {
        private String url;
        private String domain;
        private String prediction;
        private Double probability;
        private String modelVersion;
        private String message;
    }
}
