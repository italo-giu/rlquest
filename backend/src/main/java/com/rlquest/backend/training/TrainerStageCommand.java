package com.rlquest.backend.training;

import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;
import com.rlquest.backend.environment.EnvironmentType;
import com.rlquest.backend.environment.config.PlatformerEnvironmentConfiguration;

public record TrainerStageCommand(
        long runStageId,
        int position,
        String name,

        long environmentId,
        long environmentVersionId,
        EnvironmentType environmentType,
        PlatformerEnvironmentConfiguration environment,

        RewardConfiguration rewards,
        Td3TrainingConfiguration training,
        EvaluationConfiguration evaluation,
        VisualizationConfiguration visualization,
        CompletionConfiguration completion
) {
}