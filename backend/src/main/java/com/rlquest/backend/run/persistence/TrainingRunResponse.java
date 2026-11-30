package com.rlquest.backend.run.persistence;

import java.time.Instant;
import java.util.List;

public record TrainingRunResponse(
        Long id,
        Long curriculumId,
        Long modelId,
        TrainingRunStatus status,
        Instant createdAt,
        Instant startedAt,
        Instant finishedAt,
        List<TrainingRunStageResponse> stages
) {
}