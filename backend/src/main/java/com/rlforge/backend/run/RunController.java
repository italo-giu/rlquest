package com.rlforge.backend.run;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/runs")
public class RunController {

    private final RunService runService;

    public RunController(RunService runService) {
        this.runService = runService;
    }


    /**
     * Creates and starts a new reinforcement learning training run.
     *
     * @param request validated training configuration supplied by the client
     * @return the ID and initial status of the created run
     */
    @PostMapping
    public StartRunResponse startRun(
            @Valid @RequestBody StartRunRequest request
    ) {
        return runService.startRun(request);
    }
}