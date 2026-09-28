package com.rlforge.backend.training;

public record TrainerStartCommand(
        long runId,
        String environment,
        int episodes,
        double learningRate,
        double gamma
) {
}