package com.phishurloriginals.scanner;

import com.phishurloriginals.dto.ScanDtos.ConnectionSecurityDto;
import org.springframework.stereotype.Component;

import java.net.URI;

@Component
public class SslCertificateInspector {

    public ConnectionSecurityDto inspectConnection(URI uri) {
        boolean isHttps = "https".equalsIgnoreCase(uri.getScheme());
        if (!isHttps) {
            return ConnectionSecurityDto.builder()
                    .httpsEnabled(false)
                    .certificateValid(false)
                    .issuer("None (Unencrypted HTTP)")
                    .expiration("N/A")
                    .status("Insecure HTTP connection - data transmitted in plaintext")
                    .tlsVersion("None")
                    .explanation("HTTP connections do not encrypt traffic; HTTPS does not guarantee legitimacy.")
                    .build();
        }

        // Scheme-only analysis: do not open network connections from the backend.
        return ConnectionSecurityDto.builder()
                .httpsEnabled(true)
                .certificateValid(false)
                .issuer("Not verified (backend URL-only mode)")
                .expiration("Unavailable")
                .status("HTTPS scheme detected; certificate not contacted")
                .tlsVersion("Unknown")
                .explanation("HTTPS indicates intended transport encryption, but HTTPS does not prove legitimacy.")
                .build();
    }
}
