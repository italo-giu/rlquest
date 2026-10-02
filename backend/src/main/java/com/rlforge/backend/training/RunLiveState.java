package com.rlforge.backend.training;

import tools.jackson.databind.JsonNode;

public record RunLiveState(
        JsonNode level,
        JsonNode frame
) {
}