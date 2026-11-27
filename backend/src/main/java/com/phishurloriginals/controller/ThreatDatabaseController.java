package com.phishurloriginals.controller;

import com.phishurloriginals.dto.ThreatDtos.ThreatDatabaseDto;
import com.phishurloriginals.service.ThreatDatabaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/threats")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@RequiredArgsConstructor
public class ThreatDatabaseController {

    private final ThreatDatabaseService threatDatabaseService;

    @GetMapping
    public ResponseEntity<Page<ThreatDatabaseDto>> getThreats(
            @RequestParam(required = false) String query,
            @RequestParam(required = false, defaultValue = "ALL") String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(threatDatabaseService.getThreats(query, category, page, size));
    }

    @PostMapping
    public ResponseEntity<ThreatDatabaseDto> addThreat(
            @Valid @RequestBody ThreatDatabaseDto dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(threatDatabaseService.addThreat(dto, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ThreatDatabaseDto> updateThreat(
            @PathVariable Long id,
            @Valid @RequestBody ThreatDatabaseDto dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(threatDatabaseService.updateThreat(id, dto, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteThreat(@PathVariable Long id, Authentication authentication) {
        threatDatabaseService.deleteThreat(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
