package com.phishurloriginals.scanner;

import com.phishurloriginals.dto.ScanDtos.WebsiteAnalysisDto;
import org.springframework.stereotype.Component;

import java.net.URI;

@Component
public class SafeWebpageAnalyzer {

    public WebsiteAnalysisDto analyzeWebpage(URI uri) {
        // Deliberately no HTTP fetch. This prevents the backend from becoming an
        // SSRF/open-fetch service. Page inspection belongs to the browser extension.
        return WebsiteAnalysisDto.builder()
                .formCount(0)
                .hasPasswordField(false)
                .hasEmailField(false)
                .hasPaymentField(false)
                .hasCrossDomainForm(false)
                .internalLinkCount(0)
                .externalLinkCount(0)
                .iframeCount(0)
                .hasObfuscatedScript(false)
                .isLoginOrVerificationPage(false)
                .statusText("URL-only mode: backend does not fetch submitted webpage content")
                .build();
    }
}
