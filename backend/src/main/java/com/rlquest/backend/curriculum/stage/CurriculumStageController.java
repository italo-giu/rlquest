package com.rlquest.backend.curriculum.stage;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/curricula/{curriculumId}/stages")
public class CurriculumStageController {

    private final CurriculumStageService service;

    public CurriculumStageController(CurriculumStageService service) {
        this.service = service;
    }

    @GetMapping
    public List<CurriculumStageResponse> getAll(
            @PathVariable long curriculumId
    ) {
        return service.getAll(curriculumId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CurriculumStageResponse create(
            @PathVariable long curriculumId,
            @Valid @RequestBody CurriculumStageRequest request
    ) {
        return service.create(curriculumId, request);
    }

    @PutMapping("/{stageId}")
    public CurriculumStageResponse update(
            @PathVariable long curriculumId,
            @PathVariable long stageId,
            @Valid @RequestBody CurriculumStageRequest request
    ) {
        return service.update(
                curriculumId,
                stageId,
                request
        );
    }

    @DeleteMapping("/{stageId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable long curriculumId,
            @PathVariable long stageId
    ) {
        service.delete(
                curriculumId,
                stageId
        );
    }
}