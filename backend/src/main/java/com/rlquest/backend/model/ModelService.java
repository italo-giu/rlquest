package com.rlquest.backend.model;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ModelService {

    private final ModelRepository repository;

    public ModelService(ModelRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ModelResponse> getAll() {
        return repository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ModelResponse get(long modelId) {
        ModelEntity model = repository
                .findById(modelId)
                .orElseThrow(
                        () -> new ModelNotFoundException(
                                modelId
                        )
                );

        return toResponse(model);
    }

    @Transactional
    public ModelResponse create(CreateModelRequest request) {
        ModelEntity model = new ModelEntity(
                request.name().trim(),
                request.algorithm(),
                request.observationSize(),
                request.actionSize(),
                request.architectureConfig()
        );

        ModelEntity saved =
                repository.save(model);

        return toResponse(saved);
    }

    private ModelResponse toResponse(ModelEntity model) {
        return new ModelResponse(
                model.getId(),
                model.getName(),
                model.getAlgorithm(),
                model.getObservationSize(),
                model.getActionSize(),
                model.getArchitectureConfig(),
                model.getCreatedAt()
        );
    }
}