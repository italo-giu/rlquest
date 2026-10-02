package com.rlquest.backend.environment;

import com.rlquest.backend.environment.config.PlatformerEnvironmentConfiguration;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record CreateEnvironmentVersionRequest(

        @NotNull
        @Valid
        PlatformerEnvironmentConfiguration config

) {
}