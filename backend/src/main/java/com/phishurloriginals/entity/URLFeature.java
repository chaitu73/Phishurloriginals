package com.phishurloriginals.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "url_features")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class URLFeature {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long scanId;

    private Integer urlLength;
    private Integer domainLength;
    private Integer pathLength;
    private Integer queryLength;
    private Integer dotCount;
    private Integer hyphenCount;
    private Integer specialCharacterCount;
    private Integer subdomainCount;
    private Boolean hasIp;
    private Boolean hasHttps;
    private Boolean hasAtSymbol;
    private Integer redirectCount;
    private Integer digitCount;
    private Integer keywordCount;
}
