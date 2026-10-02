package com.rlquest.backend.run.config;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record VisualizationConfiguration(

        @PositiveOrZero
        int evaluationIntervalEpisodes,

        @Positive
        int framesPerSecond

) {
}
