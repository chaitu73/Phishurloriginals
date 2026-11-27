package com.phishurloriginals.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

public class MlDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MlPredictRequest {
        private String domain;
        private int url_length;
        private int domain_length;
        private int path_length;
        private int subdomain_count;
        private int special_character_count;
        private boolean has_ip;
        private boolean has_https;
        private int dot_count;
        private int hyphen_count;
        private int digit_count;
        private int keyword_count;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MlPredictResponse {
        private String prediction;
        private Double probability;
        private String model_version;
        private Map<String, Double> feature_importance_contrib;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MlMetricsResponse {
        private String model_version;
        private String algorithm;
        private Double accuracy;
        private Double precision;
        private Double recall;
        private Double f1_score;
        private Double roc_auc;
        private List<List<Integer>> confusion_matrix;
        private Integer dataset_size;
        private List<String> features_used;
        private Map<String, Double> feature_importances;
        private Map<String, Double> model_comparison;
    }
}
