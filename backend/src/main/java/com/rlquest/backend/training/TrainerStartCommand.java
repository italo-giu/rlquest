package com.rlquest.backend.training;

import com.rlquest.backend.run.config.RewardConfiguration;
import com.rlquest.backend.run.config.Td3Configuration;
import com.rlquest.backend.run.config.VisualizationConfiguration;

public record TrainerStartCommand(
        long runId,
        String environment,
        int episodes,
        int seed,
        Td3Configuration td3,
        RewardConfiguration rewards,
        VisualizationConfiguration visualization
) {
}
