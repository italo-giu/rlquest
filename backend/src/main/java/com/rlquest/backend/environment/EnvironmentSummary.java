package com.rlquest.backend.environment;

import java.time.Instant;

public record EnvironmentSummary(
        Long id,
        String name,
        EnvironmentType environmentType,
        boolean builtIn,
        int latestVersion,
        Long latestVersionId,
        Instant createdAt,
        Instant updatedAt
) {
}