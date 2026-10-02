package com.rlquest.backend.model;

import com.rlquest.backend.model.config.Td3ArchitectureConfiguration;

import java.time.Instant;

public record ModelResponse(
        Long id,
        String name,
        ModelAlgorithm algorithm,
        int observationSize,
        int actionSize,
        Td3ArchitectureConfiguration architectureConfig,
        Instant createdAt
) {
}