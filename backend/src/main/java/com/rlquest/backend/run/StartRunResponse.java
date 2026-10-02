package com.rlquest.backend.run;

/**
 * Response returned after a training run has been created.
 */
public record StartRunResponse(
        long runId,
        RunStatus status
) {
}
