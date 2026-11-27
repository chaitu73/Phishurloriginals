package com.phishurloriginals.scanner;

import com.phishurloriginals.dto.ScanDtos.DomainIntelligenceDto;
import org.springframework.stereotype.Component;

import java.net.InetAddress;
import java.net.URI;
import java.util.Locale;

@Component
public class DomainAnalyzer {

    public DomainIntelligenceDto analyzeDomain(URI uri) {
        String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.ROOT) : "";
        if (host.isEmpty()) {
            return DomainIntelligenceDto.builder()
                    .domain("Unknown")
                    .tld("Unavailable")
                    .ipAddress("Unavailable")
                    .dnsResolution("Failed")
                    .domainAge("Unavailable")
                    .registrar("Unavailable")
                    .nameservers("Unavailable")
                    .country("Unavailable")
                    .asn("Unavailable")
                    .domainReputation("Unknown")
                    .build();
        }

        // TLD extraction
        String tld = "Unknown";
        int lastDot = host.lastIndexOf('.');
        if (lastDot != -1 && lastDot < host.length() - 1) {
            tld = host.substring(lastDot + 1);
        }

        String ipAddress = "Unavailable";
        String dnsResolution = "Pending";
        try {
            InetAddress addr = InetAddress.getByName(host);
            ipAddress = addr.getHostAddress();
            dnsResolution = "Resolved Successfully (" + ipAddress + ")";
        } catch (Exception e) {
            dnsResolution = "DNS Resolution Failed (Unresolvable domain)";
        }

        // Domain reputation indicators
        String reputation = "Neutral";
        if (tld.equals("xyz") || tld.equals("top") || tld.equals("tk") || tld.equals("ml") || tld.equals("cf") || tld.equals("work") || tld.equals("click")) {
            reputation = "High Risk TLD Pattern Detected";
        } else if (tld.equals("com") || tld.equals("org") || tld.equals("edu") || tld.equals("gov") || tld.equals("net")) {
            reputation = "Standard TLD Category";
        }

        return DomainIntelligenceDto.builder()
                .domain(host)
                .tld("." + tld)
                .ipAddress(ipAddress)
                .dnsResolution(dnsResolution)
                .domainAge("Unavailable (WHOIS API connection required)")
                .registrar("Unavailable")
                .nameservers("Unavailable")
                .country("Global / CDN")
                .asn("Unavailable")
                .domainReputation(reputation)
                .build();
    }
}
