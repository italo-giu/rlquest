package com.rlquest.backend.curriculum.stage.config;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;

public record Td3TrainingConfiguration(

        @Positive
        double actorLearningRate,

        @Positive
        double criticLearningRate,

        @DecimalMin("0.0")
        @DecimalMax("1.0")
        double gamma,

        @DecimalMin(
                value = "0.0",
                inclusive = false
        )
        @DecimalMax("1.0")
        double tau,

        @Positive
        int batchSize,

        @Positive
        int replayCapacity,

        @Min(0)
        int learningStarts,

        @DecimalMin("0.0")
        double explorationNoise,

        @DecimalMin("0.0")
        double policyNoise,

        @DecimalMin("0.0")
        double noiseClip,

        @Min(1)
        int policyDelay

) {
}