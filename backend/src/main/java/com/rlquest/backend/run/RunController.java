package com.rlquest.backend.run;

import com.rlquest.backend.training.RunLiveState;
import com.rlquest.backend.training.TrainingLiveStateService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/runs")
public class RunController {

    private final RunService runService;
    private final TrainingLiveStateService trainingLiveStateService;

    public RunController(RunService runService, TrainingLiveStateService trainingLiveStateService) {
        this.runService = runService;
        this.trainingLiveStateService = trainingLiveStateService;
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

    @GetMapping("/{runId}/live-state")
    public RunLiveState getLiveState(
            @PathVariable long runId
    ) {
        return trainingLiveStateService.get(runId);
    }

}
