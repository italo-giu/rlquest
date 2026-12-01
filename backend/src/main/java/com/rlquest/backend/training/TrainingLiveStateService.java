package com.rlquest.backend.training;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.util.concurrent.ConcurrentHashMap;

@Service
public class TrainingLiveStateService {

    private final ConcurrentHashMap<Long, RunLiveState> states =
            new ConcurrentHashMap<>();

    public void accept(JsonNode message) {

        long runId = message.path("runId").asLong();
        String type = message.path("type").asText();

        RunLiveState current = states.getOrDefault(
                runId,
                new RunLiveState(null, null, 0)
        );

        if ("LEVEL_CHANGED".equals(type)) {
            states.put(
                    runId,
                    new RunLiveState(
                            message.get("level"),
                            null,
                            message.path("stageIndex").asInt()
                    )
            );

            return;
        }

        if ("SIMULATION_FRAME".equals(type)) {
            states.put(
                    runId,
                    new RunLiveState(
                            current.level(),
                            message.get("frame"),
                            current.stageIndex()
                    )
            );
        }
    }

    public RunLiveState get(long runId) {
        return states.getOrDefault(
                runId,
                new RunLiveState(null, null, 0)
        );
    }

    public void clear(long runId) {
        states.remove(runId);
    }
}
