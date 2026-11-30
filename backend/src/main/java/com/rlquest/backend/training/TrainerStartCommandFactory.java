package com.rlquest.backend.training;

import com.rlquest.backend.checkpoint.CheckpointStorageService;
import com.rlquest.backend.run.persistence.TrainingRunEntity;
import com.rlquest.backend.run.persistence.TrainingRunNotFoundException;
import com.rlquest.backend.run.persistence.TrainingRunRepository;
import com.rlquest.backend.run.persistence.TrainingRunStageEntity;
import com.rlquest.backend.run.persistence.TrainingRunStageRepository;
import com.rlquest.backend.run.persistence.TrainingRunStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.util.List;

@Service
public class TrainerStartCommandFactory {

    private final TrainingRunRepository runRepository;
    private final TrainingRunStageRepository stageRepository;
    private final CheckpointStorageService checkpointStorageService;

    public TrainerStartCommandFactory(
            TrainingRunRepository runRepository,
            TrainingRunStageRepository stageRepository,
            CheckpointStorageService checkpointStorageService
    ) {
        this.runRepository = runRepository;
        this.stageRepository = stageRepository;
        this.checkpointStorageService = checkpointStorageService;
    }

    @Transactional(readOnly = true)
    public TrainerStartCommand create(long runId) {
        TrainingRunEntity run = runRepository
                .findById(runId)
                .orElseThrow(
                        () -> new TrainingRunNotFoundException(runId)
                );

        if (run.getStatus() != TrainingRunStatus.PENDING) {
            throw new IllegalStateException(
                    "Training run "
                            + runId
                            + " cannot start because its status is "
                            + run.getStatus()
            );
        }

        List<TrainingRunStageEntity> stages = stageRepository
                .findAllByTrainingRun_IdOrderByPositionAsc(runId);

        if (stages.isEmpty()) {
            throw new IllegalStateException(
                    "Training run " + runId + " has no stages"
            );
        }

        var model = run.getModel();

        TrainerModelCommand modelCommand = new TrainerModelCommand(
                model.getId(),
                model.getAlgorithm(),
                model.getObservationSize(),
                model.getActionSize(),
                model.getArchitectureConfig()
        );

        List<TrainerStageCommand> stageCommands = stages
                .stream()
                .map(this::toStageCommand)
                .toList();

        Path checkpointDirectory =
                checkpointStorageService.prepareRunDirectory(runId);

        return new TrainerStartCommand(
                runId,
                run.getSeed(),
                checkpointDirectory.toString(),
                modelCommand,
                stageCommands
        );
    }

    private TrainerStageCommand toStageCommand(
            TrainingRunStageEntity stage
    ) {
        var environmentVersion =
                stage.getEnvironmentVersion();

        var environment =
                environmentVersion.getEnvironment();

        return new TrainerStageCommand(
                stage.getId(),
                stage.getPosition(),
                stage.getName(),

                environment.getId(),
                environmentVersion.getId(),
                environment.getEnvironmentType(),
                environmentVersion.getConfig(),

                stage.getRewardConfig(),
                stage.getTrainingConfig(),
                stage.getEvaluationConfig(),
                stage.getVisualizationConfig(),
                stage.getCompletionConfig()
        );
    }
}