package com.phishurloriginals.threat;

import com.phishurloriginals.dto.ScanDtos.*;
import com.phishurloriginals.entity.ThreatDatabase;
import com.phishurloriginals.repository.ThreatDatabaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RiskEngineService {

    private final ThreatDatabaseRepository threatDatabaseRepository;

    private static final Set<String> TRUSTED_DOMAINS = Set.of(
            "google.com",
            "microsoft.com",
            "github.com",
            "apple.com",
            "amazon.com",
            "wikipedia.org",
            "youtube.com",
            "facebook.com",
            "instagram.com",
            "linkedin.com",
            "netflix.com",
            "paypal.com",
            "x.com",
            "twitter.com",
            "dropbox.com",
            "cloudflare.com"
    );

    private boolean isTrustedDomain(String domain) {
        if (domain == null || domain.isBlank()) {
            return false;
        }

        String hostname = domain.toLowerCase(Locale.ROOT).trim().replaceFirst("\\.$", "");
        return TRUSTED_DOMAINS.stream().anyMatch(
                trusted -> hostname.equals(trusted) || hostname.endsWith("." + trusted)
        );
    }

    public ScanResponse calculateRiskAndBuildReport(
            URI uri,
            URLFeatureDto features,
            DomainIntelligenceDto domainIntel,
            ConnectionSecurityDto connSecurity,
            WebsiteAnalysisDto websiteAnalysis,
            MlAnalysisDto mlAnalysis
    ) {
        String fullUrl = uri.toString();
        String domain = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.ROOT) : "";

        List<ThreatIndicatorDto> positiveSignals = new ArrayList<>();
        List<ThreatIndicatorDto> warningSignals = new ArrayList<>();
        List<ThreatIndicatorDto> criticalSignals = new ArrayList<>();

        int scorePoints = 0;
        boolean trustedDomain = isTrustedDomain(domain);

        // 1. Check Threat Database Registry
        Optional<ThreatDatabase> threatDbEntry = threatDatabaseRepository.findByDomain(domain);
        if (threatDbEntry.isPresent()) {
            scorePoints += 45;
            criticalSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Known Threat Intelligence Match")
                    .severity("CRITICAL")
                    .description("Domain is listed in phishurloriginals Threat Intelligence database (" + threatDbEntry.get().getCategory() + ").")
                    .build());
        }

        // 2. Machine Learning Signals
        if (!trustedDomain && "PHISHING".equalsIgnoreCase(mlAnalysis.getPrediction())) {
            scorePoints += 35;
            criticalSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Machine Learning Model Flagged Phishing Pattern")
                    .severity("CRITICAL")
                    .description("Random Forest ML model predicted a high-confidence phishing structure (" + (int)(mlAnalysis.getProbability() * 100) + "% probability).")
                    .build());
        } else if (!trustedDomain && "SUSPICIOUS".equalsIgnoreCase(mlAnalysis.getPrediction())) {
            scorePoints += 18;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Machine Learning Model Flagged Suspicious Pattern")
                    .severity("WARNING")
                    .description("Random Forest ML model detected elevated risk factors.")
                    .build());
        }

        // 3. Connection Security (HTTPS / SSL)
        if (Boolean.TRUE.equals(connSecurity.getHttpsEnabled())) {
            positiveSignals.add(ThreatIndicatorDto.builder()
                    .indicator("HTTPS Encrypted Protocol")
                    .severity("POSITIVE")
                    .description("Connection between client and server uses TLS transport encryption.")
                    .build());
        } else {
            scorePoints += 15;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Unencrypted HTTP Transport")
                    .severity("WARNING")
                    .description("Website uses plaintext HTTP protocol. Credentials or data transmitted can be intercepted.")
                    .build());
        }

        // 4. URL Feature Signals
        if (Boolean.TRUE.equals(features.getHasIp())) {
            scorePoints += 25;
            criticalSignals.add(ThreatIndicatorDto.builder()
                    .indicator("IP Address Host")
                    .severity("CRITICAL")
                    .description("Host uses a raw numerical IP address instead of a standard domain name.")
                    .build());
        }

        if (Boolean.TRUE.equals(features.getHasAtSymbol())) {
            scorePoints += 20;
            criticalSignals.add(ThreatIndicatorDto.builder()
                    .indicator("@ Symbol in URL")
                    .severity("CRITICAL")
                    .description("The '@' character causes browsers to ignore preceding authority credentials, often masking destination domains.")
                    .build());
        }

        if (!trustedDomain && features.getSubdomainCount() != null && features.getSubdomainCount() >= 3) {
            scorePoints += 15;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Excessive Subdomains (" + features.getSubdomainCount() + ")")
                    .severity("WARNING")
                    .description("Multiple subdomain levels detected, frequently used to mimic legitimate organization domains.")
                    .build());
        }

        if (!trustedDomain && features.getHyphenCount() != null && features.getHyphenCount() >= 3) {
            scorePoints += 10;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("High Hyphen Frequency (" + features.getHyphenCount() + ")")
                    .severity("WARNING")
                    .description("Excessive hyphens in URL, common in typosquatting or brand imitation.")
                    .build());
        }

        if (!trustedDomain && features.getUrlLength() != null && features.getUrlLength() > 75) {
            scorePoints += 10;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Abnormal URL Length (" + features.getUrlLength() + " chars)")
                    .severity("WARNING")
                    .description("URL exceeds typical length, which may conceal target destination parameters.")
                    .build());
        }

        if (!trustedDomain && features.getDetectedKeywords() != null && !features.getDetectedKeywords().isEmpty()) {
            scorePoints += 12;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Sensitive Keywords Detected")
                    .severity("WARNING")
                    .description("URL contains credential/financial keywords: " + String.join(", ", features.getDetectedKeywords()) + ".")
                    .build());
        }

        // 5. Website Characteristics Signals
        if (Boolean.TRUE.equals(websiteAnalysis.getHasCrossDomainForm())) {
            scorePoints += 25;
            criticalSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Cross-Domain Form Action")
                    .severity("CRITICAL")
                    .description("HTML form submits input data to an external, unrelated third-party domain.")
                    .build());
        }

        if (!trustedDomain && Boolean.TRUE.equals(websiteAnalysis.getHasPasswordField())) {
            if (Boolean.TRUE.equals(websiteAnalysis.getIsLoginOrVerificationPage())) {
                scorePoints += 10;
                warningSignals.add(ThreatIndicatorDto.builder()
                        .indicator("Authentication Form Detected")
                        .severity("WARNING")
                        .description("HTML DOM contains password input fields and credential collection wording.")
                        .build());
            }
        }

        if (!trustedDomain && Boolean.TRUE.equals(websiteAnalysis.getHasObfuscatedScript())) {
            scorePoints += 15;
            warningSignals.add(ThreatIndicatorDto.builder()
                    .indicator("Obfuscated JavaScript Detected")
                    .severity("WARNING")
                    .description("Page source contains string encoding or eval execution functions commonly used to hide malicious logic.")
                    .build());
        }

        // Cap Risk Score between 0 and 100
        int finalScore = Math.min(100, Math.max(0, scorePoints));

        // Determine Classification
        String classification;
        if (finalScore >= 75) {
            classification = "PHISHING";
        } else if (finalScore >= 40) {
            classification = "SUSPICIOUS";
        } else {
            classification = "SAFE";
        }

        // Model confidence rating
        double confidence = mlAnalysis.getProbability() != null ? mlAnalysis.getProbability() : 0.85;

        // Construct human recommendation
        String recommendation;
        if ("PHISHING".equalsIgnoreCase(classification)) {
            recommendation = "CRITICAL RISK: Avoid interacting with this website. Do NOT enter passwords, personal details, or financial credentials under any circumstances.";
        } else if ("SUSPICIOUS".equalsIgnoreCase(classification)) {
            recommendation = "ELEVATED RISK: Exercise extreme caution. Verify the domain carefully before submitting sensitive information.";
        } else {
            recommendation = "LOW RISK: No critical phishing indicators detected. Continue standard safe browsing practices.";
        }

        String summaryText = String.format("Assessed %s as %s with risk score %d/100 based on %d critical, %d warning, and %d positive security signals.",
                domain, classification, finalScore, criticalSignals.size(), warningSignals.size(), positiveSignals.size());

        return ScanResponse.builder()
                .url(fullUrl)
                .domain(domain)
                .classification(classification)
                .riskScore(finalScore)
                .confidence(confidence)
                .modelPrediction(mlAnalysis.getPrediction())
                .modelVersion(mlAnalysis.getModelVersion())
                .summaryText(summaryText)
                .recommendation(recommendation)
                .urlFeatures(features)
                .domainIntelligence(domainIntel)
                .connectionSecurity(connSecurity)
                .websiteAnalysis(websiteAnalysis)
                .mlAnalysis(mlAnalysis)
                .positiveSignals(positiveSignals)
                .warningSignals(warningSignals)
                .criticalSignals(criticalSignals)
                .build();
    }
}
