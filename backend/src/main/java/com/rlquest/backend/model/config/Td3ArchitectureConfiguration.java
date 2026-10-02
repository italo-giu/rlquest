package com.rlquest.backend.model.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record Td3ArchitectureConfiguration(
        @NotNull @Valid NetworkConfiguration actorNetwork,
        @NotNull @Valid NetworkConfiguration criticNetwork
) {
}