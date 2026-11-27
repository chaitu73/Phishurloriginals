package com.phishurloriginals.scanner;

import com.phishurloriginals.dto.ScanDtos.URLFeatureDto;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.util.*;
import java.util.regex.Pattern;

@Component
public class UrlFeatureExtractor {

    private static final Set<String> SUSPICIOUS_KEYWORDS = Set.of(
            "login", "signin", "verify", "verification", "secure", "security",
            "account", "password", "update", "confirm", "authentication",
            "banking", "wallet", "payment", "bonus", "free", "urgent",
            "paypal", "appleid", "microsoft", "google", "netflix", "amazon", "support"
    );

    private static final Pattern IP_PATTERN = Pattern.compile("^(\\d{1,3}\\.){3}\\d{1,3}$");

    public URLFeatureDto extractFeatures(URI uri) {
        String fullUrl = uri.toString();
        String host = uri.getHost() != null ? uri.getHost() : "";
        String path = uri.getPath() != null ? uri.getPath() : "";
        String query = uri.getQuery() != null ? uri.getQuery() : "";

        int urlLength = fullUrl.length();
        int domainLength = host.length();
        int pathLength = path.length();
        int queryLength = query.length();

        int dotCount = countOccurrences(fullUrl, '.');
        int hyphenCount = countOccurrences(fullUrl, '-');
        int specialCharCount = countSpecialCharacters(fullUrl);
        int digitCount = countDigits(fullUrl);
        boolean hasIp = IP_PATTERN.matcher(host).matches();
        boolean hasHttps = "https".equalsIgnoreCase(uri.getScheme());
        boolean hasAtSymbol = fullUrl.contains("@");

        // Subdomain count estimation
        int subdomainCount = 0;
        if (!hasIp && !host.isEmpty()) {
            String[] parts = host.split("\\.");
            subdomainCount = Math.max(0, parts.length - 2);
        }

        // Keywords detection
        List<String> foundKeywords = new ArrayList<>();
        String lowerUrl = fullUrl.toLowerCase();
        for (String kw : SUSPICIOUS_KEYWORDS) {
            if (lowerUrl.contains(kw)) {
                foundKeywords.add(kw);
            }
        }

        return URLFeatureDto.builder()
                .hostname(host)
                .urlLength(urlLength)
                .domainLength(domainLength)
                .pathLength(pathLength)
                .queryLength(queryLength)
                .dotCount(dotCount)
                .hyphenCount(hyphenCount)
                .specialCharacterCount(specialCharCount)
                .subdomainCount(subdomainCount)
                .hasIp(hasIp)
                .hasHttps(hasHttps)
                .hasAtSymbol(hasAtSymbol)
                .redirectCount(0)
                .digitCount(digitCount)
                .keywordCount(foundKeywords.size())
                .detectedKeywords(foundKeywords)
                .build();
    }

    private int countOccurrences(String text, char target) {
        int count = 0;
        for (int i = 0; i < text.length(); i++) {
            if (text.charAt(i) == target) count++;
        }
        return count;
    }

    private int countSpecialCharacters(String text) {
        int count = 0;
        for (char c : text.toCharArray()) {
            if (!Character.isLetterOrDigit(c) && c != '/' && c != ':' && c != '.') {
                count++;
            }
        }
        return count;
    }

    private int countDigits(String text) {
        int count = 0;
        for (char c : text.toCharArray()) {
            if (Character.isDigit(c)) count++;
        }
        return count;
    }
}
