package com.phishurloriginals.service;

import com.phishurloriginals.dto.ThreatDtos.ThreatDatabaseDto;
import com.phishurloriginals.entity.ThreatDatabase;
import com.phishurloriginals.exception.ResourceNotFoundException;
import com.phishurloriginals.repository.ThreatDatabaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ThreatDatabaseService {

    private final ThreatDatabaseRepository threatDatabaseRepository;
    private final AuditLogService auditLogService;

    public Page<ThreatDatabaseDto> getThreats(String query, String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String categoryFilter = (category != null && !category.equalsIgnoreCase("ALL")) ? category : null;

        Page<ThreatDatabase> threats = threatDatabaseRepository.searchThreats(query, categoryFilter, pageable);

        return threats.map(t -> ThreatDatabaseDto.builder()
                .id(t.getId())
                .url(t.getUrl())
                .domain(t.getDomain())
                .classification(t.getClassification())
                .category(t.getCategory())
                .source(t.getSource())
                .notes(t.getNotes())
                .createdAt(t.getCreatedAt().toString())
                .build());
    }

    public ThreatDatabaseDto addThreat(ThreatDatabaseDto dto, String adminEmail) {
        ThreatDatabase threat = ThreatDatabase.builder()
                .url(dto.getUrl())
                .domain(dto.getDomain().toLowerCase())
                .classification(dto.getClassification())
                .category(dto.getCategory())
                .source(dto.getSource() != null ? dto.getSource() : "Admin Submission")
                .notes(dto.getNotes())
                .build();

        threatDatabaseRepository.save(threat);
        auditLogService.logAction("THREAT_ADDED", "Added threat entry: " + threat.getDomain(), adminEmail, "127.0.0.1");

        dto.setId(threat.getId());
        dto.setCreatedAt(threat.getCreatedAt().toString());
        return dto;
    }

    public ThreatDatabaseDto updateThreat(Long id, ThreatDatabaseDto dto, String adminEmail) {
        ThreatDatabase threat = threatDatabaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Threat record not found with ID: " + id));

        threat.setUrl(dto.getUrl());
        threat.setDomain(dto.getDomain().toLowerCase());
        threat.setClassification(dto.getClassification());
        threat.setCategory(dto.getCategory());
        threat.setSource(dto.getSource());
        threat.setNotes(dto.getNotes());

        threatDatabaseRepository.save(threat);
        auditLogService.logAction("THREAT_UPDATED", "Updated threat entry: " + threat.getDomain(), adminEmail, "127.0.0.1");

        dto.setId(threat.getId());
        return dto;
    }

    public void deleteThreat(Long id, String adminEmail) {
        ThreatDatabase threat = threatDatabaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Threat record not found with ID: " + id));

        threatDatabaseRepository.delete(threat);
        auditLogService.logAction("THREAT_DELETED", "Deleted threat ID: " + id, adminEmail, "127.0.0.1");
    }
}
