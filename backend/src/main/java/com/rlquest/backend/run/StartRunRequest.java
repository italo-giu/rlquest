package com.rlquest.backend.run;

import com.rlquest.backend.run.config.RewardConfiguration;
import com.rlquest.backend.run.config.Td3Configuration;
import com.rlquest.backend.run.config.VisualizationConfiguration;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record StartRunRequest(

        @NotBlank
        String environment,

        @Positive
        int episodes,

        @PositiveOrZero
        int seed,

        @Valid
        @NotNull
        Td3Configuration td3,

        @Valid
        @NotNull
        RewardConfiguration rewards,

        @Valid
        @NotNull
        VisualizationConfiguration visualization

) {
}
