package com.rlquest.backend.curriculum.stage.config;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CompletionConfiguration(
        @NotNull
        CompletionMetric metric,

        @DecimalMin("0.0")
        @DecimalMax("1.0")
        double threshold,

        @Positive
        int maxTrainingEpisodes

) {
}