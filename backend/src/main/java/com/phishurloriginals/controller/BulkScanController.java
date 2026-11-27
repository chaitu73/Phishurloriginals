package com.phishurloriginals.controller;

import com.phishurloriginals.dto.BulkScanDtos.BulkScanRequest;
import com.phishurloriginals.dto.BulkScanDtos.BulkScanResult;
import com.phishurloriginals.service.BulkScanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/scans/bulk")
@RequiredArgsConstructor
public class BulkScanController {

    private final BulkScanService bulkScanService;

    @PostMapping
    public ResponseEntity<List<BulkScanResult>> classifyUrls(
            @Valid @RequestBody BulkScanRequest request
    ) {
        return ResponseEntity.ok(bulkScanService.classifyUrls(request.getUrls()));
    }
}
