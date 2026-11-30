package com.rlquest.backend.training;

import com.rlquest.backend.model.ModelAlgorithm;
import com.rlquest.backend.model.config.Td3ArchitectureConfiguration;

public record TrainerModelCommand(
        long modelId,
        ModelAlgorithm algorithm,
        int observationSize,
        int actionSize,
        Td3ArchitectureConfiguration architecture
) {
}