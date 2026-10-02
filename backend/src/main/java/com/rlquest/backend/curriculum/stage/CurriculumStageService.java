package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.curriculum.CurriculumNotFoundException;
import com.rlquest.backend.curriculum.CurriculumRepository;
import com.rlquest.backend.environment.EnvironmentEntity;
import com.rlquest.backend.environment.EnvironmentVersionEntity;
import com.rlquest.backend.environment.EnvironmentVersionNotFoundException;
import com.rlquest.backend.environment.EnvironmentVersionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CurriculumStageService {

    private final CurriculumRepository curriculumRepository;
    private final CurriculumStageRepository stageRepository;
    private final EnvironmentVersionRepository environmentVersionRepository;

    public CurriculumStageService(
            CurriculumRepository curriculumRepository,
            CurriculumStageRepository stageRepository,
            EnvironmentVersionRepository environmentVersionRepository
    ) {
        this.curriculumRepository = curriculumRepository;
        this.stageRepository = stageRepository;
        this.environmentVersionRepository = environmentVersionRepository;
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
    public CurriculumStageResponse create(long curriculumId, CurriculumStageRequest request) {
        CurriculumEntity curriculum = curriculumRepository
                .findByIdForUpdate(curriculumId)
                .orElseThrow(() -> new CurriculumNotFoundException(curriculumId));

        EnvironmentVersionEntity environmentVersion =
                getEnvironmentVersion(request.environmentVersionId());

        int position = stageRepository
                .findFirstByCurriculum_IdOrderByPositionDesc(curriculumId)
                .map(stage -> stage.getPosition() + 1)
                .orElse(0);

        CurriculumStageEntity stage = new CurriculumStageEntity(
                curriculum,
                position,
                request.name().trim(),
                environmentVersion,
                request.rewardConfig(),
                request.trainingConfig(),
                request.evaluationConfig(),
                request.visualizationConfig(),
                request.completionConfig()
        );

        CurriculumStageEntity saved = stageRepository.save(stage);
        curriculum.markUpdated();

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

        EnvironmentVersionEntity environmentVersion =
                getEnvironmentVersion(request.environmentVersionId());

        stage.setName(request.name().trim());
        stage.setEnvironmentVersion(environmentVersion);
        stage.setRewardConfig(request.rewardConfig());
        stage.setTrainingConfig(request.trainingConfig());
        stage.setEvaluationConfig(request.evaluationConfig());
        stage.setVisualizationConfig(request.visualizationConfig());
        stage.setCompletionConfig(request.completionConfig());

        stage.getCurriculum().markUpdated();

        stageRepository.flush();

        return toResponse(stage);
    }

    @Transactional
    public void delete(long curriculumId, long stageId) {
        CurriculumStageEntity stage = getStage(curriculumId, stageId);

        int removedPosition = stage.getPosition();
        CurriculumEntity curriculum = stage.getCurriculum();

        stageRepository.delete(stage);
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

    private EnvironmentVersionEntity getEnvironmentVersion(long environmentVersionId) {
        return environmentVersionRepository
                .findById(environmentVersionId)
                .orElseThrow(
                        () -> new EnvironmentVersionNotFoundException(
                                environmentVersionId
                        )
                );
    }

    private void ensureCurriculumExists(long curriculumId) {
        if (!curriculumRepository.existsById(curriculumId)) {
            throw new CurriculumNotFoundException(curriculumId);
        }
    }

    private CurriculumStageResponse toResponse(CurriculumStageEntity stage) {
        EnvironmentVersionEntity version = stage.getEnvironmentVersion();
        EnvironmentEntity environment = version.getEnvironment();

        EnvironmentReferenceResponse environmentResponse =
                new EnvironmentReferenceResponse(
                        environment.getId(),
                        version.getId(),
                        environment.getName(),
                        environment.getEnvironmentType(),
                        version.getVersion()
                );

        return new CurriculumStageResponse(
                stage.getId(),
                stage.getPosition(),
                stage.getName(),
                environmentResponse,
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