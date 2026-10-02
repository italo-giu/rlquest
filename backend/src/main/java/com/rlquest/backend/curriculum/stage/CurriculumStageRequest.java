package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EnvironmentConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CurriculumStageRequest(

        @NotBlank
        @Size(max = 120)
        String name,

        @NotBlank
        @Size(max = 120)
        String environmentKey,

        @Positive
        int environmentVersion,

        @NotNull
        @Valid
        EnvironmentConfiguration environmentConfig,

        @NotNull
        @Valid
        RewardConfiguration rewardConfig,

        @NotNull
        @Valid
        Td3TrainingConfiguration trainingConfig,

        @NotNull
        @Valid
        EvaluationConfiguration evaluationConfig,

        @NotNull
        @Valid
        VisualizationConfiguration visualizationConfig,

        @NotNull
        @Valid
        CompletionConfiguration completionConfig

) {
}