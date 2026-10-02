package com.rlquest.backend.curriculum;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/curricula")
public class CurriculumModelController {

    private final CurriculumModelService service;

    public CurriculumModelController(CurriculumModelService service) {
        this.service = service;
    }

    @PutMapping("/{curriculumId}/model")
    public CurriculumModelResponse setModel(
            @PathVariable long curriculumId,
            @Valid @RequestBody CurriculumModelRequest request
    ) {
        return service.setModel(
                curriculumId,
                request.modelId()
        );
    }
}