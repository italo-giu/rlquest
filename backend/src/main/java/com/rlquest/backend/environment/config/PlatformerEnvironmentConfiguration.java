package com.rlquest.backend.environment.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record PlatformerEnvironmentConfiguration(

        @Positive
        double width,

        @Positive
        double height,

        @Positive
        double gridSize,

        @NotNull
        @Valid
        EnvironmentPoint spawn,

        @NotNull
        @Valid
        EnvironmentPoint goal,

        @NotNull
        List<@Valid PlatformDefinition> platforms,

        @Min(1)
        int maxEpisodeSteps

) {
}