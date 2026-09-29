package com.rlforge.backend.training;

public record EpisodeMetrics(
        double reward,
        boolean success,
        int cumulativeSuccesses,
        double rollingSuccessRate,
        double staminaUsed,
        double maxProgress,
        double minGoalDistance,
        double episodeDuration
) {
}