package com.phishurloriginals.service;

import com.phishurloriginals.dto.BulkScanDtos.BulkScanResult;
import com.phishurloriginals.dto.ScanDtos.MlAnalysisDto;
import com.phishurloriginals.dto.ScanDtos.URLFeatureDto;
import com.phishurloriginals.ml.MlPredictionService;
import com.phishurloriginals.scanner.UrlFeatureExtractor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class BulkScanService {

    private static final Pattern HTTP_SCHEME = Pattern.compile("^https?://", Pattern.CASE_INSENSITIVE);
    private static final String INVALID_URL_MESSAGE = "Enter a valid HTTP or HTTPS URL with a hostname.";

    private final UrlFeatureExtractor featureExtractor;
    private final MlPredictionService mlPredictionService;

    public List<BulkScanResult> classifyUrls(List<String> urls) {
        return urls.stream().map(this::classifyUrl).toList();
    }

    private BulkScanResult classifyUrl(String rawUrl) {
        URI uri;
        try {
            String candidate = rawUrl.trim();
            if (!HTTP_SCHEME.matcher(candidate).find()) {
                candidate = "https://" + candidate;
            }
            uri = new URI(candidate);
            if (!("http".equalsIgnoreCase(uri.getScheme()) || "https".equalsIgnoreCase(uri.getScheme()))
                    || uri.getHost() == null
                    || uri.getRawUserInfo() != null) {
                return invalidResult(rawUrl);
            }
        } catch (URISyntaxException | IllegalArgumentException exception) {
            return invalidResult(rawUrl);
        }

        URLFeatureDto features = featureExtractor.extractFeatures(uri);
        MlAnalysisDto prediction = mlPredictionService.predict(features);
        return BulkScanResult.builder()
                .url(uri.toString())
                .domain(uri.getHost().toLowerCase(Locale.ROOT))
                .prediction(prediction.getPrediction())
                .probability(prediction.getProbability())
                .modelVersion(prediction.getModelVersion())
                .message(prediction.getStatusText())
                .build();
    }

    private BulkScanResult invalidResult(String rawUrl) {
        return BulkScanResult.builder()
                .url(rawUrl)
                .prediction("INVALID_URL")
                .message(INVALID_URL_MESSAGE)
                .build();
    }
}
