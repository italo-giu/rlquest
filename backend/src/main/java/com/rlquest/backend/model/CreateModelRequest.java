package com.rlquest.backend.model;

import com.rlquest.backend.model.config.Td3ArchitectureConfiguration;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CreateModelRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull ModelAlgorithm algorithm,
        @Positive int observationSize,
        @Positive int actionSize,
        @NotNull @Valid Td3ArchitectureConfiguration architectureConfig
) {
}