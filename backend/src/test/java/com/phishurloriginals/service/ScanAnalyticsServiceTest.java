package com.phishurloriginals.service;

import com.phishurloriginals.repository.ScanRepository;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ScanAnalyticsServiceTest {

    private final ScanRepository scanRepository = mock(ScanRepository.class);
    private final ScanAnalyticsService service = new ScanAnalyticsService(scanRepository);

    @Test
    void buildsSevenDayUserActivityFromDatabaseCounts() {
        when(scanRepository.countByUserIdAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                eq(42L), any(), any()
        )).thenReturn(3L);

        var volume = service.getDailyScanVolume(42L);

        assertEquals(7, volume.size());
        assertEquals(21L, volume.values().stream().mapToLong(Long::longValue).sum());
        verify(scanRepository, times(7))
                .countByUserIdAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(eq(42L), any(), any());
        verifyNoMoreInteractions(scanRepository);
    }

    @Test
    void buildsAdminActivityFromGlobalDatabaseCounts() {
        when(scanRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(any(), any()))
                .thenReturn(2L);

        var volume = service.getDailyScanVolume(null);

        assertEquals(7, volume.size());
        assertEquals(14L, volume.values().stream().mapToLong(Long::longValue).sum());
        verify(scanRepository, times(7))
                .countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(any(), any());
    }
}
