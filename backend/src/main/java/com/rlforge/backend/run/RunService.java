package com.rlforge.backend.run;

import com.rlforge.backend.training.MockTrainingService;
import com.rlforge.backend.training.TrainerStartCommand;
import com.rlforge.backend.training.TrainingProcessService;
import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicLong;

@Service
public class RunService {

    private final AtomicLong nextRunId = new AtomicLong(1);
    private final TrainingProcessService trainingProcessService;
    private final MockTrainingService mockTrainingService;

    public RunService(TrainingProcessService trainingProcessService, MockTrainingService mockTrainingService) {
        this.trainingProcessService = trainingProcessService;
        this.mockTrainingService = mockTrainingService;
    }

    /**
     * Starts a new reinforcement learning training run.
     *
     * <p>A unique run ID is generated and the Python trainer process is started.
     * The method returns immediately, training resumes in the background</p>
     *
     * @param request configuration for the training run
     * @return information about the newly started run
     */
    public StartRunResponse startRun(StartRunRequest request) {

        long runId = nextRunId.getAndIncrement(); //Atomic so that it increments safely.

//        TrainerStartCommand command = new TrainerStartCommand(
//                runId,
//                request.environment(),
//                request.episodes(),
//                request.learningRate(),
//                request.gamma()
//        );
//
//        trainingProcessService.startTrainer(command);

        mockTrainingService.startTraining(runId, request.episodes()); //fake run, for testing frontend
        return new StartRunResponse(
                runId,
                RunStatus.RUNNING
        );
    }
}