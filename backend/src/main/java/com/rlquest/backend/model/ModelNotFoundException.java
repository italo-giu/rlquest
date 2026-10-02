package com.rlquest.backend.model;

public class ModelNotFoundException extends RuntimeException {

    public ModelNotFoundException(long modelId) {
        super("Model " + modelId + " was not found");
    }
}