package com.phishurloriginals;

import com.phishurloriginals.dto.ScanDtos.URLFeatureDto;
import com.phishurloriginals.scanner.UrlFeatureExtractor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.net.URI;

import static org.junit.jupiter.api.Assertions.*;

class UrlFeatureExtractorTest {

    private UrlFeatureExtractor extractor;

    @BeforeEach
    void setUp() {
        extractor = new UrlFeatureExtractor();
    }

    @Test
    void testExtractFeaturesFromPhishingUrl() throws Exception {
        URI uri = new URI("https://login.secure-bank.verification-account.xyz/update?user=admin@test.com");
        URLFeatureDto dto = extractor.extractFeatures(uri);

        assertTrue(dto.getHasHttps());
        assertFalse(dto.getHasIp());
        assertTrue(dto.getHasAtSymbol());
        assertTrue(dto.getKeywordCount() >= 3);
        assertTrue(dto.getDetectedKeywords().contains("login"));
        assertTrue(dto.getDetectedKeywords().contains("verification"));
    }
}
