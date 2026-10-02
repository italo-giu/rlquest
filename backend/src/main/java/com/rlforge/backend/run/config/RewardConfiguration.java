package com.rlforge.backend.run.config;

public record RewardConfiguration(
        double progress,
        double goal,
        double fall,
        double timeout,
        double step
) {
}