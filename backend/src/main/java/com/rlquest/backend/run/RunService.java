package com.rlquest.backend.run;

import com.rlquest.backend.training.TrainerStartCommand;
import com.rlquest.backend.training.TrainingProcessService;

import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicLong;


@Service
public class RunService {

    private final AtomicLong nextRunId =
            new AtomicLong(1);

    private final TrainingProcessService
            trainingProcessService;


    public RunService(
            TrainingProcessService
                    trainingProcessService
    ) {

        this.trainingProcessService =
                trainingProcessService;
    }


    public StartRunResponse startRun(
            StartRunRequest request
    ) {

        long runId =
                nextRunId.getAndIncrement();


        TrainerStartCommand command =
                new TrainerStartCommand(

                        runId,

                        request.environment(),

                        request.episodes(),

                        request.seed(),

                        request.td3(),

                        request.rewards(),

                        request.visualization()
                );


        trainingProcessService.startTrainer(
                command
        );


        return new StartRunResponse(
                runId,
                RunStatus.RUNNING
        );
    }
}
