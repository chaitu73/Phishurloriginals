package com.phishurloriginals.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "scans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Scan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(nullable = false)
    private String domain;

    @Column(nullable = false)
    private String classification; // SAFE, SUSPICIOUS, PHISHING, UNKNOWN

    @Column(nullable = false)
    private Integer riskScore; // 0-100

    @Column(nullable = false)
    private Double confidence; // 0.0 - 1.0

    private String modelPrediction;
    private String modelVersion;

    @Column(columnDefinition = "TEXT")
    private String summaryText;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
