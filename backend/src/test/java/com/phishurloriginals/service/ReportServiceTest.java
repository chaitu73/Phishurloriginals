package com.phishurloriginals.service;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import com.phishurloriginals.dto.ScanDtos.ConnectionSecurityDto;
import com.phishurloriginals.dto.ScanDtos.DomainIntelligenceDto;
import com.phishurloriginals.dto.ScanDtos.ScanResponse;
import com.phishurloriginals.dto.ScanDtos.ThreatIndicatorDto;
import com.phishurloriginals.dto.ScanDtos.URLFeatureDto;
import com.phishurloriginals.dto.ScanDtos.WebsiteAnalysisDto;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ReportServiceTest {

    @Test
    void createsTwoPagePdfWithAccountAndProvidedContactDetails() throws Exception {
        ScanService scanService = mock(ScanService.class);
        UserRepository userRepository = mock(UserRepository.class);
        User user = User.builder()
                .name("Taylor Example")
                .email("taylor@example.com")
                .build();
        ScanResponse scan = ScanResponse.builder()
                .id(17L)
                .domain("example.com")
                .url("https://example.com")
                .classification("SAFE")
                .riskScore(0)
                .confidence(0.98)
                .modelPrediction("SAFE")
                .modelVersion("test-model")
                .createdAt("2026-11-19T10:00:00")
                .summaryText("No major phishing signals were found.")
                .recommendation("Continue standard safe browsing practices.")
                .urlFeatures(URLFeatureDto.builder()
                        .urlLength(19)
                        .domainLength(11)
                        .pathLength(0)
                        .subdomainCount(0)
                        .dotCount(1)
                        .hyphenCount(0)
                        .digitCount(0)
                        .hasHttps(true)
                        .build())
                .domainIntelligence(DomainIntelligenceDto.builder()
                        .dnsResolution("Resolved successfully")
                        .domainReputation("No known threat match")
                        .build())
                .connectionSecurity(ConnectionSecurityDto.builder()
                        .status("Valid certificate")
                        .tlsVersion("TLS 1.3")
                        .build())
                .websiteAnalysis(WebsiteAnalysisDto.builder()
                        .statusText("Page DOM analysis completed")
                        .build())
                .criticalSignals(List.of(ThreatIndicatorDto.builder()
                        .indicator("Cross-domain form")
                        .description("Form action submits credentials to an unrelated domain.")
                        .build()))
                .warningSignals(List.of(
                        ThreatIndicatorDto.builder()
                                .indicator("Sensitive keyword")
                                .description("Credential-related keyword found in the URL.")
                                .build(),
                        ThreatIndicatorDto.builder()
                                .indicator("Unusual URL structure")
                                .description("The address contains an unusual path sequence.")
                                .build()))
                .positiveSignals(List.of(ThreatIndicatorDto.builder()
                        .indicator("HTTPS enabled")
                        .description("The connection uses encrypted HTTPS transport.")
                        .build()))
                .build();
        when(scanService.getScanById(17L, "taylor@example.com", false)).thenReturn(scan);
        when(userRepository.findByEmailIgnoreCase("taylor@example.com"))
                .thenReturn(java.util.Optional.of(user));

        ReportService reportService = new ReportService(scanService, userRepository);
        ByteArrayInputStream pdf = reportService.generatePdfReport(
                17L, "taylor@example.com", false, "+1 555 123 4567"
        );
        PdfReader reader = new PdfReader(pdf.readAllBytes());

        assertEquals(2, reader.getNumberOfPages());
        PdfTextExtractor extractor = new PdfTextExtractor(reader);
        String pageOne = extractor.getTextFromPage(1);
        String pageTwo = extractor.getTextFromPage(2);
        assertTrue(pageOne.contains("Taylor Example"));
        assertTrue(pageOne.contains("taylor@example.com"));
        assertTrue(pageOne.contains("+1 555 123 4567"));
        assertTrue(pageTwo.contains("DETAILED FINDINGS"));
        assertTrue(pageTwo.contains("Cross-domain form"));
        assertTrue(pageTwo.contains("Resolved successfully"));
        reader.close();
    }
}
