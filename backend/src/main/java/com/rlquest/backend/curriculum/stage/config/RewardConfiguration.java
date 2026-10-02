package com.rlquest.backend.curriculum.stage.config;

public record RewardConfiguration(
        double progress,
        double goal,
        double fall,
        double timeout,
        double step
) {
}