package com.phishurloriginals.ml;

import com.phishurloriginals.dto.MlDtos.MlPredictRequest;
import com.phishurloriginals.dto.MlDtos.MlPredictResponse;
import com.phishurloriginals.dto.ScanDtos.MlAnalysisDto;
import com.phishurloriginals.dto.ScanDtos.URLFeatureDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

@Service
@Slf4j
public class MlPredictionService {

    private final RestTemplate restTemplate;

    @Value("${phishurloriginals.ml.service-url}")
    private String mlServiceUrl;

    public MlPredictionService(RestTemplateBuilder builder) {
        this.restTemplate = builder
                .setConnectTimeout(Duration.ofSeconds(3))
                .setReadTimeout(Duration.ofSeconds(4))
                .build();
    }

    public MlAnalysisDto predict(URLFeatureDto features) {
        try {
            MlPredictRequest req = MlPredictRequest.builder()
                    .domain(features.getHostname())
                    .url_length(features.getUrlLength() != null ? features.getUrlLength() : 0)
                    .domain_length(features.getDomainLength() != null ? features.getDomainLength() : 0)
                    .path_length(features.getPathLength() != null ? features.getPathLength() : 0)
                    .subdomain_count(features.getSubdomainCount() != null ? features.getSubdomainCount() : 0)
                    .special_character_count(features.getSpecialCharacterCount() != null ? features.getSpecialCharacterCount() : 0)
                    .has_ip(Boolean.TRUE.equals(features.getHasIp()))
                    .has_https(Boolean.TRUE.equals(features.getHasHttps()))
                    .dot_count(features.getDotCount() != null ? features.getDotCount() : 0)
                    .hyphen_count(features.getHyphenCount() != null ? features.getHyphenCount() : 0)
                    .digit_count(features.getDigitCount() != null ? features.getDigitCount() : 0)
                    .keyword_count(features.getKeywordCount() != null ? features.getKeywordCount() : 0)
                    .build();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<MlPredictRequest> entity = new HttpEntity<>(req, headers);

            String url = mlServiceUrl + "/predict";
            MlPredictResponse resp = restTemplate.postForObject(url, entity, MlPredictResponse.class);

            if (resp != null) {
                return MlAnalysisDto.builder()
                        .prediction(resp.getPrediction())
                        .probability(resp.getProbability())
                        .modelVersion(resp.getModel_version())
                        .featureImportance(resp.getFeature_importance_contrib())
                        .statusText("ML microservice prediction completed successfully (" + (int)(resp.getProbability() * 100) + "% confidence)")
                        .build();
            }
        } catch (Exception e) {
            log.warn("ML microservice call failed: {}. Falling back to UNKNOWN.", e.getMessage());
        }

        return MlAnalysisDto.builder()
                .prediction("UNKNOWN")
                .probability(0.50)
                .modelVersion("Unavailable")
                .statusText("ML analysis unavailable (Microservice unreachable)")
                .build();
    }
}
