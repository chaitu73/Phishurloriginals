package com.phishurloriginals.service;

import com.phishurloriginals.dto.AdminDtos.*;
import com.phishurloriginals.dto.AuthDtos.UserDto;
import com.phishurloriginals.dto.ScanDtos.ScanResponse;
import com.phishurloriginals.entity.AuditLog;
import com.phishurloriginals.entity.Scan;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.exception.ResourceNotFoundException;
import com.phishurloriginals.repository.AuditLogRepository;
import com.phishurloriginals.repository.ScanRepository;
import com.phishurloriginals.repository.ThreatDatabaseRepository;
import com.phishurloriginals.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ScanRepository scanRepository;
    private final ThreatDatabaseRepository threatDatabaseRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;
    private final RestTemplateBuilder restTemplateBuilder;
    private final ScanAnalyticsService scanAnalyticsService;

    @Value("${phishurloriginals.ml.service-url}")
    private String mlServiceUrl;

    public AdminDashboardStatsDto getAdminStats() {
        long totalUsers = userRepository.count();
        long totalScans = scanRepository.count();
        long phishing = scanRepository.countByClassification("PHISHING");
        long suspicious = scanRepository.countByClassification("SUSPICIOUS");
        long safe = scanRepository.countByClassification("SAFE");
        long threats = threatDatabaseRepository.count();

        Map<String, Long> threatDist = new HashMap<>();
        threatDist.put("Phishing", phishing);
        threatDist.put("Suspicious", suspicious);
        threatDist.put("Safe", safe);

        return AdminDashboardStatsDto.builder()
                .totalUsers(totalUsers)
                .totalScans(totalScans)
                .phishingDetections(phishing)
                .suspiciousDetections(suspicious)
                .safeDetections(safe)
                .threatIntelEntries(threats)
                .scanVolumeByDay(scanAnalyticsService.getDailyScanVolume(null))
                .threatDistribution(threatDist)
                .build();
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(u -> UserDto.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .role(u.getRole())
                .isActive(u.getIsActive())
                .createdAt(u.getCreatedAt().toString())
                .totalScans(scanRepository.findByUserIdOrderByCreatedAtDesc(u.getId()).size())
                .build()).collect(Collectors.toList());
    }

    public UserDto toggleUserActive(Long userId, String adminEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        user.setIsActive(!user.getIsActive());
        userRepository.save(user);

        auditLogService.logAction("USER_STATUS_TOGGLED", "User " + user.getEmail() + " set isActive=" + user.getIsActive(), adminEmail, "127.0.0.1");

        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt().toString())
                .build();
    }

    public Page<SystemLogDto> getSystemLogs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AuditLog> logs = auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);

        return logs.map(l -> SystemLogDto.builder()
                .id(l.getId())
                .action(l.getAction())
                .details(l.getDetails())
                .userEmail(l.getUserEmail())
                .ipAddress(l.getIpAddress())
                .createdAt(l.getCreatedAt().toString())
                .build());
    }

    public Page<ScanResponse> getAllScans(String query, String filter, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String classificationFilter = filter != null && !filter.equalsIgnoreCase("ALL")
                ? filter.toUpperCase(Locale.ROOT)
                : null;
        return scanRepository.searchScans(query, classificationFilter, pageable)
                .map(this::toScanResponse);
    }

    private ScanResponse toScanResponse(Scan scan) {
        return ScanResponse.builder()
                .id(scan.getId())
                .url(scan.getUrl())
                .domain(scan.getDomain())
                .classification(scan.getClassification())
                .riskScore(scan.getRiskScore())
                .confidence(scan.getConfidence())
                .modelPrediction(scan.getModelPrediction())
                .modelVersion(scan.getModelVersion())
                .summaryText(scan.getSummaryText())
                .createdAt(scan.getCreatedAt().toString())
                .build();
    }

    public Object getMlMetrics() {
        try {
            RestTemplate restTemplate = restTemplateBuilder.build();
            return restTemplate.getForObject(mlServiceUrl + "/metrics", Object.class);
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("model_version", "phishurloriginals-URL-RF-v1.0");
            fallback.put("status", "Python ML microservice metrics API is offline or unreachable.");
            return fallback;
        }
    }
}
