package com.phishurloriginals.scanner;

import com.phishurloriginals.exception.InvalidUrlException;
import com.phishurloriginals.exception.SsrfAttemptException;
import org.springframework.stereotype.Component;

import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.util.Set;
import java.util.regex.Pattern;

@Component
public class UrlSecurityValidator {

    private static final Pattern IP_PATTERN = Pattern.compile(
            "^(\\d{1,3}\\.){3}\\d{1,3}$"
    );

    private static final Set<String> BLOCKED_HOSTNAMES = Set.of(
            "metadata.google.internal",
            "169.254.169.254"
    );

    public URI validateAndNormalize(String rawUrl) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            throw new InvalidUrlException("URL cannot be empty.");
        }

        String input = rawUrl.trim();
        if (input.contains("://")) {
            String schemePrefix = input.substring(0, input.indexOf("://")).toLowerCase();
            if (!schemePrefix.equals("http") && !schemePrefix.equals("https")) {
                throw new InvalidUrlException("Unsupported protocol scheme: " + schemePrefix + ". Only HTTP and HTTPS are permitted.");
            }
        } else {
            input = "https://" + input;
        }

        URI uri;
        try {
            uri = new URI(input).normalize();
        } catch (Exception e) {
            throw new InvalidUrlException("Malformed URL format: " + rawUrl);
        }

        String scheme = uri.getScheme();
        if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
            throw new InvalidUrlException("Unsupported protocol scheme: " + scheme + ". Only HTTP and HTTPS are permitted.");
        }

        String host = uri.getHost();
        if (host == null || host.isEmpty()) {
            throw new InvalidUrlException("Invalid URL: missing host domain name.");
        }

        host = host.toLowerCase();

        // 1. Hostname check
        if (BLOCKED_HOSTNAMES.contains(host)) {
            throw new SsrfAttemptException("SSRF Blocked: Target hostname '" + host + "' is a protected internal address.");
        }

        // 2. Reject cloud metadata and non-routable/protocol addresses.
        // Private, loopback, and localhost addresses are accepted for lexical
        // analysis and are never contacted by the backend scanners.
        if (IP_PATTERN.matcher(host).matches()) {
            validateIpAddress(host);
        }

        return uri;
    }

    private void validateIpAddress(String ipStr) {
        try {
            InetAddress addr = InetAddress.getByName(ipStr);
            if (addr.isAnyLocalAddress()
                    || addr.getHostAddress().startsWith("0.")
                    || addr.getHostAddress().equals("255.255.255.255")
                    || addr.getHostAddress().startsWith("169.254.")
                    || addr.getHostAddress().equals("169.254.169.254")) {
                throw new SsrfAttemptException("SSRF Blocked: Access to cloud metadata or non-routable address (" + ipStr + ") is denied.");
            }
        } catch (UnknownHostException e) {
            throw new InvalidUrlException("Invalid IP address: " + ipStr);
        }
    }

    private boolean isPrivateIp(InetAddress addr) {
        return addr.isLoopbackAddress() ||
               addr.isSiteLocalAddress() ||
               addr.isLinkLocalAddress() ||
               addr.isAnyLocalAddress() ||
               addr.getHostAddress().startsWith("169.254.") ||
               addr.getHostAddress().startsWith("0.") ||
               addr.getHostAddress().equals("255.255.255.255");
    }
}
