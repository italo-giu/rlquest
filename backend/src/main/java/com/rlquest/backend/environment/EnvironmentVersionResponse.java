package com.rlquest.backend.environment;

import com.rlquest.backend.environment.config.PlatformerEnvironmentConfiguration;

import java.time.Instant;

public record EnvironmentVersionResponse(
        Long id,
        Long environmentId,
        String environmentName,
        EnvironmentType environmentType,
        int version,
        PlatformerEnvironmentConfiguration config,
        Instant createdAt
) {
}