package com.rlforge.backend.run;

import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicLong;

@Service
public class RunService {

    private final AtomicLong nextRunId = new AtomicLong(1);

    public StartRunResponse startRun(StartRunRequest request) {

        long runId = nextRunId.getAndIncrement(); //Atomic so that it increments safely.

        return new StartRunResponse(
                runId,
                RunStatus.RUNNING
        );
    }
}