package com.phishurloriginals.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;
import java.util.Map;

public class ScanDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScanRequest {
        @NotBlank(message = "URL is required")
        private String url;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScanCompareRequest {
        @NotBlank(message = "First URL is required")
        private String urlA;

        @NotBlank(message = "Second URL is required")
        private String urlB;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class URLFeatureDto {
        private String hostname;
        private Integer urlLength;
        private Integer domainLength;
        private Integer pathLength;
        private Integer queryLength;
        private Integer dotCount;
        private Integer hyphenCount;
        private Integer specialCharacterCount;
        private Integer subdomainCount;
        private Boolean hasIp;
        private Boolean hasHttps;
        private Boolean hasAtSymbol;
        private Integer redirectCount;
        private Integer digitCount;
        private Integer keywordCount;
        private List<String> detectedKeywords;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ThreatIndicatorDto {
        private Long id;
        private String indicator;
        private String severity; // POSITIVE, WARNING, CRITICAL
        private String description;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DomainIntelligenceDto {
        private String domain;
        private String tld;
        private String ipAddress;
        private String dnsResolution;
        private String domainAge;
        private String registrar;
        private String nameservers;
        private String country;
        private String asn;
        private String domainReputation;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConnectionSecurityDto {
        private Boolean httpsEnabled;
        private Boolean certificateValid;
        private String issuer;
        private String expiration;
        private String status;
        private String tlsVersion;
        private String explanation;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WebsiteAnalysisDto {
        private Integer formCount;
        private Boolean hasPasswordField;
        private Boolean hasEmailField;
        private Boolean hasPaymentField;
        private Boolean hasCrossDomainForm;
        private Integer internalLinkCount;
        private Integer externalLinkCount;
        private Integer iframeCount;
        private Boolean hasObfuscatedScript;
        private Boolean isLoginOrVerificationPage;
        private String statusText;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MlAnalysisDto {
        private String prediction;
        private Double probability;
        private String modelVersion;
        private Map<String, Double> featureImportance;
        private String statusText;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScanResponse {
        private Long id;
        private String url;
        private String domain;
        private String classification; // SAFE, SUSPICIOUS, PHISHING, UNKNOWN
        private Integer riskScore;
        private Double confidence;
        private String modelPrediction;
        private String modelVersion;
        private String summaryText;
        private String recommendation;
        private String createdAt;

        private URLFeatureDto urlFeatures;
        private DomainIntelligenceDto domainIntelligence;
        private ConnectionSecurityDto connectionSecurity;
        private WebsiteAnalysisDto websiteAnalysis;
        private MlAnalysisDto mlAnalysis;

        private List<ThreatIndicatorDto> positiveSignals;
        private List<ThreatIndicatorDto> warningSignals;
        private List<ThreatIndicatorDto> criticalSignals;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScanCompareResponse {
        private ScanResponse scanA;
        private ScanResponse scanB;
        private String comparisonSummary;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DashboardStatsDto {
        private long totalScans;
        private long safeCount;
        private long suspiciousCount;
        private long phishingCount;
        private long unknownCount;
        private List<ScanResponse> recentScans;
        private Map<String, Long> threatCategories;
        private Map<String, Long> scanVolumeByDay;
    }
}
