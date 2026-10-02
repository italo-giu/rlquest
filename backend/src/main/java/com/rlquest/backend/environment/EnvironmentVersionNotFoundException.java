package com.rlquest.backend.environment;

public class EnvironmentVersionNotFoundException extends RuntimeException {

    public EnvironmentVersionNotFoundException(long versionId) {
        super("Environment version " + versionId + " was not found");
    }

    public EnvironmentVersionNotFoundException(long environmentId, long versionId) {
        super(
                "Environment version "
                        + versionId
                        + " was not found for environment "
                        + environmentId
        );
    }
}