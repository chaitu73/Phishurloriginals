package com.phishurloriginals.service;

import com.phishurloriginals.dto.ScanDtos.*;
import com.phishurloriginals.entity.*;
import com.phishurloriginals.exception.ResourceNotFoundException;
import com.phishurloriginals.ml.MlPredictionService;
import com.phishurloriginals.repository.*;
import com.phishurloriginals.scanner.DomainAnalyzer;
import com.phishurloriginals.scanner.SafeWebpageAnalyzer;
import com.phishurloriginals.scanner.SslCertificateInspector;
import com.phishurloriginals.scanner.UrlFeatureExtractor;
import com.phishurloriginals.scanner.UrlSecurityValidator;
import com.phishurloriginals.threat.RiskEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.*;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
@RequiredArgsConstructor
public class ScanService {

    private final UrlSecurityValidator securityValidator;
    private final UrlFeatureExtractor featureExtractor;
    private final DomainAnalyzer domainAnalyzer;
    private final SafeWebpageAnalyzer safeWebpageAnalyzer;
    private final SslCertificateInspector sslCertificateInspector;
    private final MlPredictionService mlPredictionService;
    private final RiskEngineService riskEngineService;

    private final ScanRepository scanRepository;
    private final URLFeatureRepository urlFeatureRepository;
    private final ThreatIndicatorRepository threatIndicatorRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final ScanAnalyticsService scanAnalyticsService;

    @Transactional
    public ScanResponse executeScan(String rawUrl, String currentUserEmail) {
        // Step 1: SSRF Security Validation & URL Normalization
        URI uri = securityValidator.validateAndNormalize(rawUrl);
        String fullUrl = uri.toString();
        String domain = uri.getHost().toLowerCase();

        // Step 2: Extract URL Features
        URLFeatureDto urlFeatures = featureExtractor.extractFeatures(uri);

        // Step 3: Domain Analysis
        DomainIntelligenceDto domainIntel = domainAnalyzer.analyzeDomain(uri);

        // Step 4: Live Connection Security Analysis (HTTPS / TLS Certificate Inspection)
        ConnectionSecurityDto connSecurity = sslCertificateInspector.inspectConnection(uri);

        // Step 5: Safe Webpage DOM Analysis
        WebsiteAnalysisDto websiteAnalysis = safeWebpageAnalyzer.analyzeWebpage(uri);

        // Step 6: ML Prediction via Microservice
        MlAnalysisDto mlAnalysis = mlPredictionService.predict(urlFeatures);

        // Step 7: Risk Engine Calculation & Threat Indicator Generation
        ScanResponse report = riskEngineService.calculateRiskAndBuildReport(
                uri, urlFeatures, domainIntel, connSecurity, websiteAnalysis, mlAnalysis
        );

        // Step 8: Store scan result in the database
        Long userId = null;
        if (currentUserEmail != null) {
            Optional<User> u = userRepository.findByEmail(currentUserEmail);
            if (u.isPresent()) {
                userId = u.get().getId();
            }
        }

        Scan scan = Scan.builder()
                .userId(userId)
                .url(fullUrl)
                .domain(domain)
                .classification(report.getClassification())
                .riskScore(report.getRiskScore())
                .confidence(report.getConfidence())
                .modelPrediction(report.getModelPrediction())
                .modelVersion(report.getModelVersion())
                .summaryText(report.getSummaryText())
                .build();

        scanRepository.save(scan);
        report.setId(scan.getId());
        report.setCreatedAt(scan.getCreatedAt().toString());

        // Save URLFeature entity
        URLFeature featureEntity = URLFeature.builder()
                .scanId(scan.getId())
                .urlLength(urlFeatures.getUrlLength())
                .domainLength(urlFeatures.getDomainLength())
                .pathLength(urlFeatures.getPathLength())
                .queryLength(urlFeatures.getQueryLength())
                .dotCount(urlFeatures.getDotCount())
                .hyphenCount(urlFeatures.getHyphenCount())
                .specialCharacterCount(urlFeatures.getSpecialCharacterCount())
                .subdomainCount(urlFeatures.getSubdomainCount())
                .hasIp(urlFeatures.getHasIp())
                .hasHttps(urlFeatures.getHasHttps())
                .hasAtSymbol(urlFeatures.getHasAtSymbol())
                .redirectCount(urlFeatures.getRedirectCount())
                .digitCount(urlFeatures.getDigitCount())
                .keywordCount(urlFeatures.getKeywordCount())
                .build();
        urlFeatureRepository.save(featureEntity);

        // Save ThreatIndicator entities
        saveIndicators(scan.getId(), report.getPositiveSignals());
        saveIndicators(scan.getId(), report.getWarningSignals());
        saveIndicators(scan.getId(), report.getCriticalSignals());

        auditLogService.logAction("SCAN_EXECUTED", "URL scanned: " + domain + " -> " + report.getClassification() + " (" + report.getRiskScore() + "/100)", currentUserEmail, "127.0.0.1");

        return report;
    }

    private void saveIndicators(Long scanId, List<ThreatIndicatorDto> indicators) {
        if (indicators != null) {
            for (ThreatIndicatorDto dto : indicators) {
                ThreatIndicator entity = ThreatIndicator.builder()
                        .scanId(scanId)
                        .indicator(dto.getIndicator())
                        .severity(dto.getSeverity())
                        .description(dto.getDescription())
                        .build();
                threatIndicatorRepository.save(entity);
            }
        }
    }

    public ScanResponse getScanById(Long id, String currentUserEmail, boolean isAdmin) {
        Scan scan = scanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scan report not found with ID: " + id));
        verifyScanAccess(scan, currentUserEmail, isAdmin);

        URI uri;
        try {
            uri = new URI(scan.getUrl());
        } catch (Exception e) {
            uri = URI.create("https://" + scan.getDomain());
        }

        URLFeatureDto urlFeatures = featureExtractor.extractFeatures(uri);
        DomainIntelligenceDto domainIntel = domainAnalyzer.analyzeDomain(uri);
        ConnectionSecurityDto connSecurity = sslCertificateInspector.inspectConnection(uri);
        WebsiteAnalysisDto websiteAnalysis = safeWebpageAnalyzer.analyzeWebpage(uri);

        MlAnalysisDto mlAnalysis = MlAnalysisDto.builder()
                .prediction(scan.getModelPrediction() != null ? scan.getModelPrediction() : scan.getClassification())
                .probability(scan.getConfidence())
                .modelVersion(scan.getModelVersion())
                .statusText("ML analysis retrieved from scan record")
                .build();

        ScanResponse resp = riskEngineService.calculateRiskAndBuildReport(
                uri, urlFeatures, domainIntel, connSecurity, websiteAnalysis, mlAnalysis
        );

        resp.setId(scan.getId());
        resp.setCreatedAt(scan.getCreatedAt().toString());
        return resp;
    }

    public Page<ScanResponse> getUserScans(String email, String query, String filter, int page, int size) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Pageable pageable = PageRequest.of(page, size);
        String classificationFilter = (filter != null && !filter.equalsIgnoreCase("ALL")) ? filter.toUpperCase() : null;

        Page<Scan> scans = scanRepository.searchUserScans(user.getId(), query, classificationFilter, pageable);

        return scans.map(s -> ScanResponse.builder()
                .id(s.getId())
                .url(s.getUrl())
                .domain(s.getDomain())
                .classification(s.getClassification())
                .riskScore(s.getRiskScore())
                .confidence(s.getConfidence())
                .modelPrediction(s.getModelPrediction())
                .modelVersion(s.getModelVersion())
                .summaryText(s.getSummaryText())
                .createdAt(s.getCreatedAt().toString())
                .build());
    }

    public ScanCompareResponse compareUrls(String urlA, String urlB, String currentUserEmail) {
        ScanResponse respA = executeScan(urlA, currentUserEmail);
        ScanResponse respB = executeScan(urlB, currentUserEmail);

        String summary = String.format("Comparison: %s (%d/100 risk, %s) vs %s (%d/100 risk, %s). Note that lower risk score does not guarantee absolute safety.",
                respA.getDomain(), respA.getRiskScore(), respA.getClassification(),
                respB.getDomain(), respB.getRiskScore(), respB.getClassification());

        return ScanCompareResponse.builder()
                .scanA(respA)
                .scanB(respB)
                .comparisonSummary(summary)
                .build();
    }

    @Transactional
    public void deleteScan(Long scanId, String currentUserEmail, boolean isAdmin) {
        Scan scan = scanRepository.findById(scanId)
                .orElseThrow(() -> new ResourceNotFoundException("Scan record not found"));
        verifyScanAccess(scan, currentUserEmail, isAdmin);

        threatIndicatorRepository.deleteByScanId(scanId);
        scanRepository.delete(scan);
        auditLogService.logAction("SCAN_DELETED", "Deleted scan ID: " + scanId, currentUserEmail, "127.0.0.1");
    }

    public DashboardStatsDto getDashboardStats(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Long userId = user.getId();
        long total = scanRepository.countByUserId(userId);
        long safe = scanRepository.countByUserIdAndClassification(userId, "SAFE");
        long suspicious = scanRepository.countByUserIdAndClassification(userId, "SUSPICIOUS");
        long phishing = scanRepository.countByUserIdAndClassification(userId, "PHISHING");
        long unknown = scanRepository.countByUserIdAndClassification(userId, "UNKNOWN");

        List<Scan> recent = scanRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 10))
                .getContent();
        List<ScanResponse> recentDtos = recent.stream().limit(10).map(s -> ScanResponse.builder()
                .id(s.getId())
                .url(s.getUrl())
                .domain(s.getDomain())
                .classification(s.getClassification())
                .riskScore(s.getRiskScore())
                .confidence(s.getConfidence())
                .createdAt(s.getCreatedAt().toString())
                .build()).collect(Collectors.toList());

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        categoryCounts.put("Phishing", phishing);
        categoryCounts.put("Suspicious", suspicious);
        categoryCounts.put("Safe", safe);
        categoryCounts.put("Unknown", unknown);

        return DashboardStatsDto.builder()
                .totalScans(total)
                .safeCount(safe)
                .suspiciousCount(suspicious)
                .phishingCount(phishing)
                .unknownCount(unknown)
                .recentScans(recentDtos)
                .threatCategories(categoryCounts)
                .scanVolumeByDay(scanAnalyticsService.getDailyScanVolume(userId))
                .build();
    }

    private void verifyScanAccess(Scan scan, String currentUserEmail, boolean isAdmin) {
        if (isAdmin) {
            return;
        }
        if (currentUserEmail == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Authentication is required");
        }
        User user = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!Objects.equals(scan.getUserId(), user.getId())) {
            throw new ResponseStatusException(FORBIDDEN, "You can only access your own scans");
        }
    }
}
