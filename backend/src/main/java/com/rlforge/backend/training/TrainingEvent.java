package com.rlforge.backend.training;

import java.time.Instant;

/**
 * Represents a metric event emitted by a Python training process.
 */
public record TrainingEvent(
        String type,
        long runId,

        int episode,

        int stageIndex,
        int totalStages,
        String stageName,

        long elapsedSeconds,

        EpisodeMetrics metrics,

        String message,

        Instant timestamp
) {
}