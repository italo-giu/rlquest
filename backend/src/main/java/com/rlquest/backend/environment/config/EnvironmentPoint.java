package com.rlquest.backend.environment.config;

import jakarta.validation.constraints.PositiveOrZero;

public record EnvironmentPoint(
        @PositiveOrZero double x,
        @PositiveOrZero double y
) {
}