package com.rlquest.backend.curriculum.stage.config;

import jakarta.validation.constraints.Positive;

public record EvaluationConfiguration(

        @Positive
        int intervalEpisodes,

        @Positive
        int episodes,

        boolean deterministic

) {
}