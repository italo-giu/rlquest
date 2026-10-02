package com.rlquest.backend.curriculum;

import java.time.Instant;

public record CurriculumSummary(

        Long id,
        String name,
        Long modelId,
        int stageCount,
        Instant createdAt,
        Instant updatedAt

) {
}