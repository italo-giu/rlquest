package com.rlforge.backend.training;

/**
 * Represents a metric event emitted by a Python training process.
 */
public record TrainingEvent(
        String type,
        long runId,
        int episode,
        double reward
) {
}