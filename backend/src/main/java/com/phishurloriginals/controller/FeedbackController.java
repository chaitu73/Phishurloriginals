package com.phishurloriginals.controller;

import com.phishurloriginals.dto.FeedbackDtos.FeedbackRequest;
import com.phishurloriginals.dto.FeedbackDtos.FeedbackResponse;
import com.phishurloriginals.service.FeedbackService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scans/{scanId}/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final FeedbackService feedbackService;

    @PostMapping
    public ResponseEntity<FeedbackResponse> submit(
            @PathVariable Long scanId,
            @Valid @RequestBody FeedbackRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(feedbackService.submit(scanId, request, authentication.getName()));
    }
}
