package com.phishurloriginals.controller;

import com.phishurloriginals.dto.ScanDtos.*;
import com.phishurloriginals.service.ScanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scans")
@RequiredArgsConstructor
public class ScanController {

    private final ScanService scanService;

    @PostMapping
    public ResponseEntity<ScanResponse> createScan(
            @Valid @RequestBody ScanRequest request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(scanService.executeScan(request.getUrl(), email));
    }

    @GetMapping
    public ResponseEntity<Page<ScanResponse>> getUserScans(
            @RequestParam(required = false) String query,
            @RequestParam(required = false, defaultValue = "ALL") String filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication
    ) {
        if (authentication == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(scanService.getUserScans(authentication.getName(), query, filter, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ScanResponse> getScanById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(scanService.getScanById(
                id,
                authentication != null ? authentication.getName() : null,
                isAdmin(authentication)
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScan(@PathVariable Long id, Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        scanService.deleteScan(id, email, isAdmin(authentication));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/compare")
    public ResponseEntity<ScanCompareResponse> compareUrls(
            @Valid @RequestBody ScanCompareRequest request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(scanService.compareUrls(request.getUrlA(), request.getUrlB(), email));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch("ROLE_ADMIN"::equals);
    }
}
