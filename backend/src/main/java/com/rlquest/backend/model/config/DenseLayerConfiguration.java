package com.rlquest.backend.model.config;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DenseLayerConfiguration(
        @Positive int units,
        @NotNull ActivationName activation
) {
}