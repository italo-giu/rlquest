package com.rlquest.backend.run.persistence;

import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;

public record TrainingRunStageResponse(
        Long id,
        int position,
        String name,
        Long environmentId,
        Long environmentVersionId,
        int environmentVersion,
        RewardConfiguration rewardConfig,
        Td3TrainingConfiguration trainingConfig,
        EvaluationConfiguration evaluationConfig,
        VisualizationConfiguration visualizationConfig,
        CompletionConfiguration completionConfig
) {
}