package com.rlquest.backend.run.persistence;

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

    public TrainingRunController(TrainingRunService service) {
        this.service = service;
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
}