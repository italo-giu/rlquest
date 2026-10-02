package com.rlquest.backend.run.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record NetworkConfiguration(
        @NotEmpty
        List<@Valid DenseLayerConfiguration> layers
) {
}
