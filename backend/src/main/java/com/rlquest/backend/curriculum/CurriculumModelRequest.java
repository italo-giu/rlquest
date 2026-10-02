package com.rlquest.backend.curriculum;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CurriculumModelRequest(
        @NotNull @Positive Long modelId
) {
}