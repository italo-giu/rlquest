package com.rlquest.backend.curriculum;

import com.rlquest.backend.model.ModelRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CurriculumModelService {

    private final CurriculumRepository curriculumRepository;
    private final ModelRepository modelRepository;

    public CurriculumModelService(
            CurriculumRepository curriculumRepository,
            ModelRepository modelRepository
    ) {
        this.curriculumRepository = curriculumRepository;
        this.modelRepository = modelRepository;
    }

    @Transactional
    public CurriculumModelResponse setModel(
            long curriculumId,
            long modelId
    ) {
        CurriculumEntity curriculum = curriculumRepository
                .findByIdForUpdate(curriculumId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Curriculum " + curriculumId + " was not found"
                        )
                );

        if (!modelRepository.existsById(modelId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Model " + modelId + " was not found"
            );
        }

        curriculum.setModelId(modelId);
        curriculum.markUpdated();

        return new CurriculumModelResponse(
                curriculum.getId(),
                modelId
        );
    }
}