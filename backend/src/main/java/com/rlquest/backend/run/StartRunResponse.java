package com.rlquest.backend.run;

import com.rlquest.backend.run.persistence.TrainingRunStatus;

public record StartRunResponse(
        long runId,
        TrainingRunStatus status
) {
}