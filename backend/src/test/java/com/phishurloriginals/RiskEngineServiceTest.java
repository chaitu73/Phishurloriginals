package com.phishurloriginals;

import com.phishurloriginals.dto.ScanDtos.*;
import com.phishurloriginals.repository.ThreatDatabaseRepository;
import com.phishurloriginals.threat.RiskEngineService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.net.URI;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

class RiskEngineServiceTest {

    private ThreatDatabaseRepository threatRepo;
    private RiskEngineService riskEngine;

    @BeforeEach
    void setUp() {
        threatRepo = Mockito.mock(ThreatDatabaseRepository.class);
        when(threatRepo.findByDomain(anyString())).thenReturn(Optional.empty());
        riskEngine = new RiskEngineService(threatRepo);
    }

    @Test
    void testPhishingRiskCalculation() throws Exception {
        URI uri = new URI("https://login.secure-bank.account-verify.com/login");
        URLFeatureDto features = URLFeatureDto.builder()
                .urlLength(85)
                .domainLength(35)
                .pathLength(20)
                .subdomainCount(3)
                .hyphenCount(3)
                .hasIp(false)
                .hasHttps(true)
                .hasAtSymbol(false)
                .keywordCount(2)
                .detectedKeywords(List.of("login", "verify"))
                .build();

        DomainIntelligenceDto domainIntel = DomainIntelligenceDto.builder()
                .domain("login.secure-bank.account-verify.com")
                .tld(".com")
                .ipAddress("192.0.2.1")
                .build();

        ConnectionSecurityDto connSecurity = ConnectionSecurityDto.builder()
                .httpsEnabled(true)
                .build();

        WebsiteAnalysisDto website = WebsiteAnalysisDto.builder()
                .hasPasswordField(true)
                .hasCrossDomainForm(true)
                .isLoginOrVerificationPage(true)
                .build();

        MlAnalysisDto ml = MlAnalysisDto.builder()
                .prediction("PHISHING")
                .probability(0.92)
                .modelVersion("phishurloriginals-URL-RF-v1.0")
                .build();

        ScanResponse resp = riskEngine.calculateRiskAndBuildReport(uri, features, domainIntel, connSecurity, website, ml);

        assertEquals("PHISHING", resp.getClassification());
        assertTrue(resp.getRiskScore() >= 75);
        assertNotNull(resp.getCriticalSignals());
        assertFalse(resp.getCriticalSignals().isEmpty());
    }

    @Test
    void testTrustedDomainIsNotFlaggedByCommonWarningSignals() throws Exception {
        URI uri = new URI("https://www.google.com/search?q=account");
        URLFeatureDto features = URLFeatureDto.builder()
                .hostname("www.google.com")
                .urlLength(38)
                .domainLength(14)
                .pathLength(7)
                .subdomainCount(1)
                .hyphenCount(0)
                .hasIp(false)
                .hasHttps(true)
                .hasAtSymbol(false)
                .keywordCount(1)
                .detectedKeywords(List.of("account"))
                .build();
        DomainIntelligenceDto domainIntel = DomainIntelligenceDto.builder()
                .domain("www.google.com")
                .build();
        ConnectionSecurityDto connSecurity = ConnectionSecurityDto.builder()
                .httpsEnabled(true)
                .build();
        WebsiteAnalysisDto website = WebsiteAnalysisDto.builder()
                .hasPasswordField(true)
                .isLoginOrVerificationPage(true)
                .hasObfuscatedScript(false)
                .build();
        MlAnalysisDto ml = MlAnalysisDto.builder()
                .prediction("SAFE")
                .probability(0.01)
                .modelVersion("phishurloriginals-URL-RF-v2.0")
                .build();

        ScanResponse resp = riskEngine.calculateRiskAndBuildReport(
                uri, features, domainIntel, connSecurity, website, ml
        );

        assertEquals("SAFE", resp.getClassification());
        assertEquals(0, resp.getRiskScore());
    }

    @Test
    void testMlOnlyFlagOnCleanHttpsUrlDoesNotForceSuspicious() throws Exception {
        URI uri = new URI("https://example.com");
        URLFeatureDto features = URLFeatureDto.builder()
                .hostname("example.com")
                .urlLength(19)
                .domainLength(11)
                .pathLength(0)
                .subdomainCount(0)
                .hyphenCount(0)
                .hasIp(false)
                .hasHttps(true)
                .hasAtSymbol(false)
                .keywordCount(0)
                .detectedKeywords(List.of())
                .build();
        DomainIntelligenceDto domainIntel = DomainIntelligenceDto.builder()
                .domain("example.com")
                .build();
        ConnectionSecurityDto connSecurity = ConnectionSecurityDto.builder()
                .httpsEnabled(true)
                .build();
        WebsiteAnalysisDto website = WebsiteAnalysisDto.builder()
                .hasPasswordField(false)
                .hasObfuscatedScript(false)
                .build();
        MlAnalysisDto ml = MlAnalysisDto.builder()
                .prediction("PHISHING")
                .probability(0.99)
                .modelVersion("phishurloriginals-URL-RF-v2.0")
                .build();

        ScanResponse resp = riskEngine.calculateRiskAndBuildReport(
                uri, features, domainIntel, connSecurity, website, ml
        );

        assertEquals("SAFE", resp.getClassification());
    }
}
