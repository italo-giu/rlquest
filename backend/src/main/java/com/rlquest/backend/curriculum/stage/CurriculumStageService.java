package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.curriculum.CurriculumNotFoundException;
import com.rlquest.backend.curriculum.CurriculumRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CurriculumStageService {

    private final CurriculumRepository curriculumRepository;
    private final CurriculumStageRepository stageRepository;

    public CurriculumStageService(
            CurriculumRepository curriculumRepository,
            CurriculumStageRepository stageRepository
    ) {
        this.curriculumRepository = curriculumRepository;
        this.stageRepository = stageRepository;
    }

    @Transactional(readOnly = true)
    public List<CurriculumStageResponse> getAll(long curriculumId) {
        ensureCurriculumExists(curriculumId);

        return stageRepository
                .findAllByCurriculum_IdOrderByPositionAsc(curriculumId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CurriculumStageResponse create(
            long curriculumId,
            CurriculumStageRequest request
    ) {
        CurriculumEntity curriculum = curriculumRepository
                .findByIdForUpdate(curriculumId)
                .orElseThrow(() -> new CurriculumNotFoundException(curriculumId));

        int position = stageRepository
                .findFirstByCurriculum_IdOrderByPositionDesc(curriculumId)
                .map(stage -> stage.getPosition() + 1)
                .orElse(0);

        CurriculumStageEntity stage = new CurriculumStageEntity(
                curriculum,
                position,
                request.name().trim(),
                request.environmentKey().trim(),
                request.environmentVersion(),
                request.environmentConfig(),
                request.rewardConfig(),
                request.trainingConfig(),
                request.evaluationConfig(),
                request.visualizationConfig(),
                request.completionConfig()
        );

        CurriculumStageEntity saved = stageRepository.save(stage);

        curriculum.markUpdated();

        /*
         * Ensures @PrePersist has run and timestamps/ID are available
         * before building the response.
         */
        stageRepository.flush();

        return toResponse(saved);
    }

    @Transactional
    public CurriculumStageResponse update(
            long curriculumId,
            long stageId,
            CurriculumStageRequest request
    ) {
        CurriculumStageEntity stage = getStage(curriculumId, stageId);

        stage.setName(request.name().trim());
        stage.setEnvironmentKey(request.environmentKey().trim());
        stage.setEnvironmentVersion(request.environmentVersion());

        stage.setEnvironmentConfig(request.environmentConfig());
        stage.setRewardConfig(request.rewardConfig());
        stage.setTrainingConfig(request.trainingConfig());
        stage.setEvaluationConfig(request.evaluationConfig());
        stage.setVisualizationConfig(request.visualizationConfig());
        stage.setCompletionConfig(request.completionConfig());

        stage.getCurriculum().markUpdated();

        /*
         * Flush here so @PreUpdate updates updatedAt before we create
         * the response DTO.
         */
        stageRepository.flush();

        return toResponse(stage);
    }

    @Transactional
    public void delete(long curriculumId, long stageId) {
        CurriculumStageEntity stage = getStage(curriculumId, stageId);

        int removedPosition = stage.getPosition();
        CurriculumEntity curriculum = stage.getCurriculum();

        stageRepository.delete(stage);

        /*
         * Remove the row first, then shift subsequent stages down.
         */
        stageRepository.flush();

        stageRepository.shiftPositionsAfterDeletion(
                curriculumId,
                removedPosition
        );

        curriculum.markUpdated();
    }

    private CurriculumStageEntity getStage(long curriculumId, long stageId) {
        return stageRepository
                .findByIdAndCurriculum_Id(stageId, curriculumId)
                .orElseThrow(
                        () -> new CurriculumStageNotFoundException(
                                curriculumId,
                                stageId
                        )
                );
    }

    private void ensureCurriculumExists(long curriculumId) {
        if (!curriculumRepository.existsById(curriculumId)) {
            throw new CurriculumNotFoundException(curriculumId);
        }
    }

    private CurriculumStageResponse toResponse(CurriculumStageEntity stage) {
        return new CurriculumStageResponse(
                stage.getId(),
                stage.getPosition(),
                stage.getName(),
                stage.getEnvironmentKey(),
                stage.getEnvironmentVersion(),
                stage.getEnvironmentConfig(),
                stage.getRewardConfig(),
                stage.getTrainingConfig(),
                stage.getEvaluationConfig(),
                stage.getVisualizationConfig(),
                stage.getCompletionConfig(),
                stage.getCreatedAt(),
                stage.getUpdatedAt()
        );
    }
}