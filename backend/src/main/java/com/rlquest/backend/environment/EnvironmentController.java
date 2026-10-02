package com.rlquest.backend.environment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/environments")
public class EnvironmentController {

    private final EnvironmentService service;

    public EnvironmentController(EnvironmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<EnvironmentSummary> getAll() {
        return service.getAll();
    }

    @GetMapping("/{environmentId}/versions/latest")
    public EnvironmentVersionResponse getLatestVersion(
            @PathVariable long environmentId
    ) {
        return service.getLatestVersion(environmentId);
    }

    @GetMapping("/{environmentId}/versions/{versionId}")
    public EnvironmentVersionResponse getVersion(
            @PathVariable long environmentId,
            @PathVariable long versionId
    ) {
        return service.getVersion(
                environmentId,
                versionId
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnvironmentVersionResponse create(
            @Valid @RequestBody CreateEnvironmentRequest request
    ) {
        return service.create(request);
    }

    @PostMapping("/{environmentId}/versions")
    @ResponseStatus(HttpStatus.CREATED)
    public EnvironmentVersionResponse createVersion(
            @PathVariable long environmentId,
            @Valid @RequestBody CreateEnvironmentVersionRequest request
    ) {
        return service.createVersion(
                environmentId,
                request
        );
    }
}