package com.rlforge.backend.run;

public record StartRunResponse(
        long runId,
        String status
) {
}