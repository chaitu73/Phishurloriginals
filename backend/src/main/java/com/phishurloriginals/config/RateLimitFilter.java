package com.phishurloriginals.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;
    private static final int SCAN_LIMIT_PER_MINUTE = 30;
    private static final int AUTH_LIMIT_PER_MINUTE = 10;

    private final Map<String, Deque<Long>> requests = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        boolean scanRequest = "POST".equalsIgnoreCase(request.getMethod())
                && (path.equals("/api/scans") || path.startsWith("/api/scans/compare"));
        boolean authRequest = "POST".equalsIgnoreCase(request.getMethod())
                && path.startsWith("/api/auth/");

        if (!scanRequest && !authRequest) {
            filterChain.doFilter(request, response);
            return;
        }

        int limit = scanRequest ? SCAN_LIMIT_PER_MINUTE : AUTH_LIMIT_PER_MINUTE;
        String key = (request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr())
                + ":" + path;
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = requests.computeIfAbsent(key, ignored -> new ArrayDeque<>());

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() >= WINDOW_MS) {
                timestamps.removeFirst();
            }
            if (timestamps.size() >= limit) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Too many requests. Please retry shortly.\"}");
                return;
            }
            timestamps.addLast(now);
        }

        filterChain.doFilter(request, response);
    }
}
