package com.rlquest.backend.training;

import java.util.List;

public record TrainerStartCommand(
        long runId,
        int seed,
        String checkpointDirectory,
        TrainerModelCommand model,
        List<TrainerStageCommand> stages
) {
}