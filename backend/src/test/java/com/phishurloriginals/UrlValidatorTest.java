package com.phishurloriginals;

import com.phishurloriginals.exception.InvalidUrlException;
import com.phishurloriginals.exception.SsrfAttemptException;
import com.phishurloriginals.scanner.UrlSecurityValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.net.URI;

import static org.junit.jupiter.api.Assertions.*;

class UrlValidatorTest {

    private UrlSecurityValidator validator;

    @BeforeEach
    void setUp() {
        validator = new UrlSecurityValidator();
    }

    @Test
    void testValidHttpsUrl() {
        URI uri = validator.validateAndNormalize("https://example.com/test");
        assertEquals("example.com", uri.getHost());
        assertEquals("https", uri.getScheme());
    }

    @Test
    void testUrlWithoutSchemeNormalizesToHttps() {
        URI uri = validator.validateAndNormalize("google.com");
        assertEquals("google.com", uri.getHost());
        assertEquals("https", uri.getScheme());
    }

    @Test
    void testPrivateUrlsAreAcceptedForLexicalAnalysis() {
        assertEquals("localhost", validator.validateAndNormalize("http://localhost:8080").getHost());
        assertEquals("127.0.0.1", validator.validateAndNormalize("http://127.0.0.1/admin").getHost());
    }

    @Test
    void testSsrfBlocksCloudMetadata() {
        assertThrows(SsrfAttemptException.class, () -> validator.validateAndNormalize("http://169.254.169.254/latest/meta-data/"));
    }

    @Test
    void testInvalidSchemeThrowsException() {
        assertThrows(InvalidUrlException.class, () -> validator.validateAndNormalize("ftp://example.com/file"));
    }
}
