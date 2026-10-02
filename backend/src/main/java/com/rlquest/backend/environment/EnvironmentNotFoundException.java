package com.rlquest.backend.environment;

public class EnvironmentNotFoundException extends RuntimeException {

    public EnvironmentNotFoundException(long environmentId) {
        super("Environment " + environmentId + " was not found");
    }
}