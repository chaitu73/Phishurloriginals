package com.phishurloriginals.service;

import com.phishurloriginals.repository.ScanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ScanAnalyticsService {

    private static final DateTimeFormatter DAY_LABEL = DateTimeFormatter.ofPattern("MMM d");

    private final ScanRepository scanRepository;

    public Map<String, Long> getDailyScanVolume(Long userId) {
        Map<String, Long> volumeByDay = new LinkedHashMap<>();
        LocalDate firstDay = LocalDate.now().minusDays(6);

        for (int dayOffset = 0; dayOffset < 7; dayOffset++) {
            LocalDate day = firstDay.plusDays(dayOffset);
            LocalDateTime start = day.atStartOfDay();
            LocalDateTime end = day.plusDays(1).atStartOfDay();
            long count = userId == null
                    ? scanRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(start, end)
                    : scanRepository.countByUserIdAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(userId, start, end);
            volumeByDay.put(day.format(DAY_LABEL), count);
        }
        return volumeByDay;
    }
}
