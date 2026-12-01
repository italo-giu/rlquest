package com.rlquest.backend.run.persistence;

import com.rlquest.backend.training.TrainingProcessService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TrainingRunController {

    private final TrainingRunService service;
    private final TrainingProcessService processService;

    public TrainingRunController(TrainingRunService service, TrainingProcessService processService) {
        this.service = service;
        this.processService = processService;
    }

    @PostMapping("/curricula/{curriculumId}/runs")
    @ResponseStatus(HttpStatus.CREATED)
    public TrainingRunResponse create(@PathVariable long curriculumId) {
        return service.create(curriculumId);
    }

    @GetMapping("/curricula/{curriculumId}/runs")
    public List<TrainingRunResponse> getForCurriculum(@PathVariable long curriculumId) {
        return service.getForCurriculum(
                curriculumId
        );
    }

    @GetMapping("/training-runs/{runId}")
    public TrainingRunResponse get(@PathVariable long runId) {
        return service.get(runId);
    }

    @GetMapping("/training-runs")
    public List<TrainingRunResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/training-runs/active")
    public List<TrainingRunResponse> getActive() {
        Long runId = processService.activeRunId();
        return runId == null ? List.of() : List.of(service.get(runId));
    }
}
