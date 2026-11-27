package com.phishurloriginals.service;

import com.phishurloriginals.dto.FeedbackDtos.FeedbackRequest;
import com.phishurloriginals.entity.Scan;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.ScanFeedbackRepository;
import com.phishurloriginals.repository.ScanRepository;
import com.phishurloriginals.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class FeedbackServiceTest {

    private final ScanFeedbackRepository feedbackRepository = mock(ScanFeedbackRepository.class);
    private final ScanRepository scanRepository = mock(ScanRepository.class);
    private final UserRepository userRepository = mock(UserRepository.class);
    private final AuditLogService auditLogService = mock(AuditLogService.class);
    private final FeedbackService service = new FeedbackService(
            feedbackRepository,
            scanRepository,
            userRepository,
            auditLogService
    );

    @Test
    void rejectsFeedbackForAnotherUsersScan() {
        when(userRepository.findByEmail("user@example.test"))
                .thenReturn(Optional.of(User.builder().id(10L).email("user@example.test").build()));
        when(scanRepository.findById(7L))
                .thenReturn(Optional.of(Scan.builder().id(7L).userId(11L).build()));

        assertThrows(ResponseStatusException.class, () -> service.submit(
                7L,
                new FeedbackRequest("PHISHING", "Incorrect result"),
                "user@example.test"
        ));

        verifyNoInteractions(feedbackRepository);
    }

    @Test
    void rejectsSecondFeedbackSubmissionForTheSameScan() {
        when(userRepository.findByEmail("user@example.test"))
                .thenReturn(Optional.of(User.builder().id(10L).email("user@example.test").build()));
        when(scanRepository.findById(7L))
                .thenReturn(Optional.of(Scan.builder().id(7L).userId(10L).build()));
        when(feedbackRepository.existsByScanIdAndUserId(7L, 10L)).thenReturn(true);

        assertThrows(org.springframework.web.server.ResponseStatusException.class, () -> service.submit(
                7L,
                new FeedbackRequest("PHISHING", "Incorrect result"),
                "user@example.test"
        ));

        verify(feedbackRepository, never()).save(any());
    }
}
