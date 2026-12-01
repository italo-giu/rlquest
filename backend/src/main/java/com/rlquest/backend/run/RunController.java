package com.rlquest.backend.run;

import com.rlquest.backend.training.RunLiveState;
import com.rlquest.backend.training.TrainingLiveStateService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/runs")
public class RunController {

    private final RunService runService;
    private final TrainingLiveStateService trainingLiveStateService;

    public RunController(
            RunService runService,
            TrainingLiveStateService trainingLiveStateService
    ) {
        this.runService = runService;
        this.trainingLiveStateService =
                trainingLiveStateService;
    }

    @PostMapping("/{runId}/start")
    public StartRunResponse startRun(
            @PathVariable long runId
    ) {
        return runService.startRun(runId);
    }

    public record ControlRequest(String command) { }

    @PostMapping("/{runId}/control")
    public void controlRun(@PathVariable long runId, @RequestBody ControlRequest request) {
        runService.controlRun(runId, request.command());
    }

    @GetMapping("/{runId}/live-state")
    public RunLiveState getLiveState(
            @PathVariable long runId
    ) {
        return trainingLiveStateService.get(runId);
    }
}
