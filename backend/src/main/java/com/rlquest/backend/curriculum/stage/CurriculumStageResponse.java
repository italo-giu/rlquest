package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EnvironmentConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;

import java.time.Instant;

public record CurriculumStageResponse(
        Long id,
        int position,
        String name,
        String environmentKey,
        int environmentVersion,
        EnvironmentConfiguration environmentConfig,
        RewardConfiguration rewardConfig,
        Td3TrainingConfiguration trainingConfig,
        EvaluationConfiguration evaluationConfig,
        VisualizationConfiguration visualizationConfig,
        CompletionConfiguration completionConfig,
        Instant createdAt,
        Instant updatedAt
) {
}