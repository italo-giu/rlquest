package com.rlquest.backend.run.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public record DenseLayerConfiguration(

        @Positive
        int units,

        @NotBlank
        @Pattern(regexp = "relu|tanh|elu|leaky_relu|gelu|silu")
        String activation

) {
}
