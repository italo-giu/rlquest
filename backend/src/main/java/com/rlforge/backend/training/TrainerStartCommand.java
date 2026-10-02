package com.rlforge.backend.training;

import com.rlforge.backend.run.config.RewardConfiguration;
import com.rlforge.backend.run.config.Td3Configuration;
import com.rlforge.backend.run.config.VisualizationConfiguration;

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