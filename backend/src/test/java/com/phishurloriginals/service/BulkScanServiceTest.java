package com.phishurloriginals.service;

import com.phishurloriginals.dto.ScanDtos.MlAnalysisDto;
import com.phishurloriginals.ml.MlPredictionService;
import com.phishurloriginals.scanner.UrlFeatureExtractor;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BulkScanServiceTest {

    private final MlPredictionService mlPredictionService = mock(MlPredictionService.class);
    private final BulkScanService service = new BulkScanService(
            new UrlFeatureExtractor(),
            mlPredictionService
    );

    @Test
    void classifiesUrlStructureWithoutRequestingTheTargetWebsite() {
        when(mlPredictionService.predict(any())).thenReturn(MlAnalysisDto.builder()
                .prediction("PHISHING")
                .probability(0.91)
                .modelVersion("test-model")
                .statusText("Prediction completed")
                .build());

        var result = service.classifyUrls(List.of("example.test/login")).get(0);

        assertEquals("https://example.test/login", result.getUrl());
        assertEquals("example.test", result.getDomain());
        assertEquals("PHISHING", result.getPrediction());
        verify(mlPredictionService).predict(any());
    }

    @Test
    void returnsInvalidUrlRowsWithoutCallingTheModel() {
        var result = service.classifyUrls(List.of("javascript:alert(1)")).get(0);

        assertEquals("INVALID_URL", result.getPrediction());
        assertNull(result.getDomain());
        verifyNoInteractions(mlPredictionService);
    }
}
