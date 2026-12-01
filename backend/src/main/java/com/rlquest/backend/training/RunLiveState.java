package com.rlquest.backend.training;

import tools.jackson.databind.JsonNode;

public record RunLiveState(
        JsonNode level,
        JsonNode frame,
        int stageIndex,
        JsonNode control
) {
}
