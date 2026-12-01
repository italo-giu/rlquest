package com.rlquest.backend.run;

import com.rlquest.backend.run.persistence.TrainingRunStatus;
import com.rlquest.backend.training.TrainerStartCommand;
import com.rlquest.backend.training.TrainerStartCommandFactory;
import com.rlquest.backend.training.TrainingProcessService;
import org.springframework.stereotype.Service;

@Service
public class RunService {

    private final TrainerStartCommandFactory commandFactory;
    private final TrainingProcessService trainingProcessService;

    public RunService(
            TrainerStartCommandFactory commandFactory,
            TrainingProcessService trainingProcessService
    ) {
        this.commandFactory = commandFactory;
        this.trainingProcessService = trainingProcessService;
    }

    public StartRunResponse startRun(long runId) {
        TrainerStartCommand command =
                commandFactory.create(runId);

        Process process = trainingProcessService.startTrainer(command);
        trainingProcessService.monitorTrainer(process, runId);
        return new StartRunResponse(runId, TrainingRunStatus.RUNNING);
    }

    public void controlRun(long runId, String command) {
        trainingProcessService.sendControl(runId, command);
    }
}
