package com.rlquest.backend.run.persistence;

import com.rlquest.backend.checkpoint.CheckpointStorageService;
import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.curriculum.CurriculumRepository;
import com.rlquest.backend.curriculum.stage.CurriculumStageEntity;
import com.rlquest.backend.curriculum.stage.CurriculumStageRepository;
import com.rlquest.backend.model.ModelEntity;
import com.rlquest.backend.model.ModelRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TrainingRunService {

    private final CurriculumRepository curriculumRepository;
    private final CurriculumStageRepository stageRepository;
    private final ModelRepository modelRepository;
    private final TrainingRunRepository runRepository;
    private final TrainingRunStageRepository runStageRepository;
    private final CheckpointStorageService checkpointStorageService;
    private static final int DEFAULT_SEED = 42;
    public TrainingRunService(
            CurriculumRepository curriculumRepository,
            CurriculumStageRepository stageRepository,
            ModelRepository modelRepository,
            TrainingRunRepository runRepository,
            TrainingRunStageRepository runStageRepository,
            CheckpointStorageService checkpointStorageService
    ) {
        this.curriculumRepository = curriculumRepository;
        this.stageRepository = stageRepository;
        this.modelRepository = modelRepository;
        this.runRepository = runRepository;
        this.runStageRepository = runStageRepository;
        this.checkpointStorageService = checkpointStorageService;
    }

    @Transactional
    public TrainingRunResponse create(long curriculumId) {
        CurriculumEntity curriculum = curriculumRepository
                .findByIdForUpdate(curriculumId)
                .orElseThrow(
                        () -> new CurriculumNotReadyException(
                                "Curriculum " + curriculumId + " was not found"
                        )
                );

        Long modelId = curriculum.getModelId();

        if (modelId == null) {
            throw new CurriculumNotReadyException(
                    "Select a model before starting training"
            );
        }

        ModelEntity model = modelRepository
                .findById(modelId)
                .orElseThrow(
                        () -> new CurriculumNotReadyException(
                                "The selected model no longer exists"
                        )
                );

        List<CurriculumStageEntity> stages =
                stageRepository
                        .findAllByCurriculum_IdOrderByPositionAsc(
                                curriculumId
                        );

        if (stages.isEmpty()) {
            throw new CurriculumNotReadyException(
                    "Add at least one training stage before starting training"
            );
        }

        TrainingRunEntity run =
                runRepository.saveAndFlush(
                        new TrainingRunEntity(
                                curriculum,
                                model,
                                DEFAULT_SEED
                        )
                );

        List<TrainingRunStageEntity> snapshots =
                stages.stream()
                        .map(
                                stage ->
                                        createSnapshot(
                                                run,
                                                stage
                                        )
                        )
                        .toList();

        runStageRepository.saveAll(snapshots);
        runStageRepository.flush();

        checkpointStorageService.prepareRunDirectory(
                run.getId()
        );

        return toResponse(
                run,
                snapshots
        );
    }

    @Transactional(readOnly = true)
    public TrainingRunResponse get(long runId) {
        TrainingRunEntity run = runRepository
                .findById(runId)
                .orElseThrow(
                        () -> new TrainingRunNotFoundException(
                                runId
                        )
                );

        List<TrainingRunStageEntity> stages =
                runStageRepository
                        .findAllByTrainingRun_IdOrderByPositionAsc(
                                runId
                        );

        return toResponse(
                run,
                stages
        );
    }

    @Transactional(readOnly = true)
    public List<TrainingRunResponse> getAll() {
        return runRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(run -> toResponse(run, runStageRepository
                        .findAllByTrainingRun_IdOrderByPositionAsc(run.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TrainingRunResponse> getForCurriculum(
            long curriculumId
    ) {
        return runRepository
                .findAllByCurriculum_IdOrderByCreatedAtDesc(
                        curriculumId
                )
                .stream()
                .map(run -> {
                    List<TrainingRunStageEntity> stages =
                            runStageRepository
                                    .findAllByTrainingRun_IdOrderByPositionAsc(
                                            run.getId()
                                    );

                    return toResponse(
                            run,
                            stages
                    );
                })
                .toList();
    }

    private TrainingRunStageEntity createSnapshot(
            TrainingRunEntity run,
            CurriculumStageEntity stage
    ) {
        return new TrainingRunStageEntity(
                run,
                stage.getPosition(),
                stage.getName(),
                stage.getEnvironmentVersion(),
                stage.getRewardConfig(),
                stage.getTrainingConfig(),
                stage.getEvaluationConfig(),
                stage.getVisualizationConfig(),
                stage.getCompletionConfig()
        );
    }

    private TrainingRunResponse toResponse(
            TrainingRunEntity run,
            List<TrainingRunStageEntity> stages
    ) {
        return new TrainingRunResponse(
                run.getId(),
                run.getCurriculum().getId(),
                run.getModel().getId(),
                run.getStatus(),
                run.getCreatedAt(),
                run.getStartedAt(),
                run.getFinishedAt(),
                stages.stream()
                        .map(this::toStageResponse)
                        .toList()
        );
    }

    private TrainingRunStageResponse toStageResponse(
            TrainingRunStageEntity stage
    ) {
        var environmentVersion =
                stage.getEnvironmentVersion();

        return new TrainingRunStageResponse(
                stage.getId(),
                stage.getPosition(),
                stage.getName(),
                environmentVersion
                        .getEnvironment()
                        .getId(),
                environmentVersion.getId(),
                environmentVersion.getVersion(),
                stage.getRewardConfig(),
                stage.getTrainingConfig(),
                stage.getEvaluationConfig(),
                stage.getVisualizationConfig(),
                stage.getCompletionConfig()
        );
    }
}
