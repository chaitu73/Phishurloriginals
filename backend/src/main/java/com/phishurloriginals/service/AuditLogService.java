package com.phishurloriginals.service;

import com.phishurloriginals.entity.AuditLog;
import com.phishurloriginals.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public void logAction(String action, String details, String userEmail, String ipAddress) {
        AuditLog log = AuditLog.builder()
                .action(action)
                .details(details)
                .userEmail(userEmail != null ? userEmail : "ANONYMOUS")
                .ipAddress(ipAddress != null ? ipAddress : "0.0.0.0")
                .build();
        auditLogRepository.save(log);
    }
}
