package com.rlforge.backend.training;

public record TrainingEvent(
        String type,
        int episode,
        double reward
) {
}