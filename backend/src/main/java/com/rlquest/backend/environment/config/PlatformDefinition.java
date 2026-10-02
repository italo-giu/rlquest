package com.rlquest.backend.environment.config;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record PlatformDefinition(
        @PositiveOrZero double x,
        @PositiveOrZero double y,
        @Positive double width,
        @Positive double height
) {
}