package com.rlquest.backend.run.persistence;

public class TrainingRunNotFoundException extends RuntimeException {

    public TrainingRunNotFoundException(long runId) {
        super("Training run " + runId + " was not found");
    }
}