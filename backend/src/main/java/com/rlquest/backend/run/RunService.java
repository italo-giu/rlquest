package com.rlquest.backend.run;

import com.rlquest.backend.run.persistence.TrainingRunLifecycleService;
import com.rlquest.backend.run.persistence.TrainingRunStatus;
import com.rlquest.backend.training.TrainerStartCommand;
import com.rlquest.backend.training.TrainerStartCommandFactory;
import com.rlquest.backend.training.TrainingProcessService;
import org.springframework.stereotype.Service;

@Service
public class RunService {

    private final TrainerStartCommandFactory commandFactory;
    private final TrainingProcessService trainingProcessService;
    private final TrainingRunLifecycleService lifecycleService;

    public RunService(
            TrainerStartCommandFactory commandFactory,
            TrainingProcessService trainingProcessService,
            TrainingRunLifecycleService lifecycleService
    ) {
        this.commandFactory = commandFactory;
        this.trainingProcessService = trainingProcessService;
        this.lifecycleService = lifecycleService;
    }

    public StartRunResponse startRun(long runId) {
        TrainerStartCommand command =
                commandFactory.create(runId);

        try {
            Process process =
                    trainingProcessService.startTrainer(command);

            lifecycleService.markRunning(runId);

            trainingProcessService.monitorTrainer(
                    process,
                    runId
            );

            return new StartRunResponse(
                    runId,
                    TrainingRunStatus.RUNNING
            );
        } catch (RuntimeException exception) {
            lifecycleService.markFailed(runId);
            throw exception;
        }
    }

    public void controlRun(long runId, String command) {
        trainingProcessService.sendControl(runId, command);
    }
}
