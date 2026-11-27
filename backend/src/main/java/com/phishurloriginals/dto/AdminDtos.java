package com.phishurloriginals.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

public class AdminDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AdminDashboardStatsDto {
        private long totalUsers;
        private long totalScans;
        private long phishingDetections;
        private long suspiciousDetections;
        private long safeDetections;
        private long threatIntelEntries;
        private Map<String, Long> scanVolumeByDay;
        private Map<String, Long> threatDistribution;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SystemLogDto {
        private Long id;
        private String action;
        private String details;
        private String userEmail;
        private String ipAddress;
        private String createdAt;
    }
}
