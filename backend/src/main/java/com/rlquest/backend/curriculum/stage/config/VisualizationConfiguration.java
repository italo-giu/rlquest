package com.rlquest.backend.curriculum.stage.config;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record VisualizationConfiguration(

        boolean enabled,

        @Min(1)
        @Max(240)
        int framesPerSecond

) {
}