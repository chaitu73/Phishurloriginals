package com.phishurloriginals.controller;

import com.phishurloriginals.dto.AdminDtos.*;
import com.phishurloriginals.dto.AuthDtos.UserDto;
import com.phishurloriginals.dto.FeedbackDtos.FeedbackResponse;
import com.phishurloriginals.dto.ScanDtos.ScanResponse;
import com.phishurloriginals.service.AdminService;
import com.phishurloriginals.service.FeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final FeedbackService feedbackService;

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardStatsDto> getAdminStats() {
        return ResponseEntity.ok(adminService.getAdminStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/scans")
    public ResponseEntity<Page<ScanResponse>> getAllScans(
            @RequestParam(required = false) String query,
            @RequestParam(required = false, defaultValue = "ALL") String filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size
    ) {
        return ResponseEntity.ok(adminService.getAllScans(query, filter, page, size));
    }

    @PatchMapping("/users/{id}")
    public ResponseEntity<UserDto> toggleUserActive(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(adminService.toggleUserActive(id, authentication.getName()));
    }

    @GetMapping("/logs")
    public ResponseEntity<Page<SystemLogDto>> getSystemLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.getSystemLogs(page, size));
    }

    @GetMapping("/model")
    public ResponseEntity<Object> getMlMetrics() {
        return ResponseEntity.ok(adminService.getMlMetrics());
    }

    @GetMapping("/feedback")
    public ResponseEntity<Page<FeedbackResponse>> getFeedback(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(feedbackService.getAll(page, size));
    }

    @PatchMapping("/feedback/{id}")
    public ResponseEntity<FeedbackResponse> reviewFeedback(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(feedbackService.markReviewed(id, authentication.getName()));
    }
}
