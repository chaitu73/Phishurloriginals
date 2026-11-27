package com.phishurloriginals.service;

import com.phishurloriginals.dto.ScanDtos.*;
import com.phishurloriginals.entity.Scan;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.ml.MlPredictionService;
import com.phishurloriginals.repository.*;
import com.phishurloriginals.scanner.*;
import com.phishurloriginals.threat.RiskEngineService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScanServiceAccessTest {

    @Mock private UrlSecurityValidator securityValidator;
    @Mock private UrlFeatureExtractor featureExtractor;
    @Mock private DomainAnalyzer domainAnalyzer;
    @Mock private SafeWebpageAnalyzer safeWebpageAnalyzer;
    @Mock private SslCertificateInspector sslCertificateInspector;
    @Mock private MlPredictionService mlPredictionService;
    @Mock private RiskEngineService riskEngineService;
    @Mock private ScanRepository scanRepository;
    @Mock private URLFeatureRepository urlFeatureRepository;
    @Mock private ThreatIndicatorRepository threatIndicatorRepository;
    @Mock private UserRepository userRepository;
    @Mock private AuditLogService auditLogService;
    @Mock private ScanAnalyticsService scanAnalyticsService;

    @InjectMocks private ScanService scanService;

    @Test
    void deniesReadingAnotherUsersScan() {
        when(scanRepository.findById(7L))
                .thenReturn(Optional.of(Scan.builder().id(7L).userId(10L).build()));
        when(userRepository.findByEmail("other@example.test"))
                .thenReturn(Optional.of(User.builder().id(11L).build()));

        assertThrows(ResponseStatusException.class,
                () -> scanService.getScanById(7L, "other@example.test", false));

        verifyNoInteractions(featureExtractor, domainAnalyzer, sslCertificateInspector, safeWebpageAnalyzer);
    }

    @Test
    void deniesDeletingAnotherUsersScan() {
        when(scanRepository.findById(7L))
                .thenReturn(Optional.of(Scan.builder().id(7L).userId(10L).build()));
        when(userRepository.findByEmail("other@example.test"))
                .thenReturn(Optional.of(User.builder().id(11L).build()));

        assertThrows(ResponseStatusException.class,
                () -> scanService.deleteScan(7L, "other@example.test", false));

        verify(scanRepository, never()).delete(any(Scan.class));
        verifyNoInteractions(threatIndicatorRepository);
    }

    @Test
    void filtersScanHistoryByTheAuthenticatedUser() {
        when(userRepository.findByEmail("user@example.test"))
                .thenReturn(Optional.of(User.builder().id(10L).build()));
        when(scanRepository.searchUserScans(eq(10L), isNull(), isNull(), any(Pageable.class)))
                .thenReturn(Page.empty());

        scanService.getUserScans("user@example.test", null, "ALL", 0, 10);

        verify(scanRepository).searchUserScans(eq(10L), isNull(), isNull(), any(Pageable.class));
    }

    @Test
    void allowsAdminToReadAnotherUsersScan() {
        Scan scan = Scan.builder()
                .id(7L)
                .userId(10L)
                .url("https://example.test")
                .domain("example.test")
                .createdAt(LocalDateTime.now())
                .build();
        when(scanRepository.findById(7L)).thenReturn(Optional.of(scan));
        when(featureExtractor.extractFeatures(any())).thenReturn(URLFeatureDto.builder().build());
        when(domainAnalyzer.analyzeDomain(any())).thenReturn(DomainIntelligenceDto.builder().build());
        when(sslCertificateInspector.inspectConnection(any())).thenReturn(ConnectionSecurityDto.builder().build());
        when(safeWebpageAnalyzer.analyzeWebpage(any())).thenReturn(WebsiteAnalysisDto.builder().build());
        when(riskEngineService.calculateRiskAndBuildReport(any(), any(), any(), any(), any(), any()))
                .thenReturn(ScanResponse.builder().build());

        scanService.getScanById(7L, "admin@example.test", true);

        verifyNoInteractions(userRepository);
    }
}
