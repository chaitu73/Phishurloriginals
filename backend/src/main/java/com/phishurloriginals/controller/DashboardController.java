package com.phishurloriginals.controller;

import com.phishurloriginals.dto.ScanDtos.DashboardStatsDto;
import com.phishurloriginals.service.AdminService;
import com.phishurloriginals.service.ScanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ScanService scanService;
    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<DashboardStatsDto> getDashboard(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(scanService.getDashboardStats(email));
    }

    @GetMapping("/model-metrics")
    public ResponseEntity<Object> getModelMetrics() {
        return ResponseEntity.ok(adminService.getMlMetrics());
    }
}
