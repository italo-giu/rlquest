package com.rlquest.backend.run.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record Td3Configuration(

        @Valid
        @NotNull
        NetworkConfiguration actorNetwork,

        @Valid
        @NotNull
        NetworkConfiguration criticNetwork,

        @Positive
        double actorLearningRate,

        @Positive
        double criticLearningRate,

        @DecimalMin("0.0")
        @DecimalMax("1.0")
        double gamma,

        @DecimalMin(value = "0.0", inclusive = false)
        @DecimalMax("1.0")
        double tau,

        @Positive
        int batchSize,

        @Positive
        int replayCapacity,

        @PositiveOrZero
        int learningStarts,

        @PositiveOrZero
        double explorationNoise,

        @PositiveOrZero
        double policyNoise,

        @PositiveOrZero
        double noiseClip,

        @Positive
        int policyDelay

) {
}
