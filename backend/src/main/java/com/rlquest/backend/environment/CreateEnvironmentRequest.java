package com.rlquest.backend.environment;

import com.rlquest.backend.environment.config.PlatformerEnvironmentConfiguration;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateEnvironmentRequest(

        @NotBlank
        @Size(max = 120)
        String name,

        @NotNull
        EnvironmentType environmentType,

        @NotNull
        @Valid
        PlatformerEnvironmentConfiguration config

) {
}