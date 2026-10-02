package com.rlquest.backend.curriculum;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/curricula")
public class CurriculumController {

    private final CurriculumService service;


    public CurriculumController(CurriculumService service) {
        this.service = service;
    }


    @GetMapping
    public List<CurriculumSummary> getAll() {

        return service.getAll();
    }


    @GetMapping("/{id}")
    public CurriculumSummary get(@PathVariable long id) {
        return service.get(id);
    }


    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CurriculumSummary create(@Valid @RequestBody CreateCurriculumRequest request) {

        return service.create(request);
    }
}