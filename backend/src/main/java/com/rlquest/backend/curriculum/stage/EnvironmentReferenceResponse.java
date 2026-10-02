package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.environment.EnvironmentType;

public record EnvironmentReferenceResponse(
        Long environmentId,
        Long environmentVersionId,
        String name,
        EnvironmentType type,
        int version
) {
}