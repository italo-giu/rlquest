package com.rlquest.backend.run.persistence;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrainingRunLifecycleService {

    private final TrainingRunRepository repository;

    public TrainingRunLifecycleService(TrainingRunRepository repository) {
        this.repository = repository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void stopOrphanedRunsAfterRestart() {
        repository.findAllByStatus(TrainingRunStatus.RUNNING)
                .forEach(TrainingRunEntity::markStopped);
    }

    @Transactional
    public void markRunning(long runId) {
        TrainingRunEntity run = getRun(runId);

        if (run.getStatus() != TrainingRunStatus.PENDING) {
            throw new IllegalStateException(
                    "Training run "
                            + runId
                            + " cannot start from status "
                            + run.getStatus()
            );
        }

        run.markRunning();
    }

    @Transactional
    public void markCompleted(long runId) {
        TrainingRunEntity run = getRun(runId);

        if (run.getStatus() == TrainingRunStatus.RUNNING) {
            run.markCompleted();
        }
    }

    @Transactional
    public void markFailed(long runId) {
        TrainingRunEntity run = getRun(runId);

        if (
                run.getStatus() == TrainingRunStatus.PENDING
                        || run.getStatus() == TrainingRunStatus.RUNNING
        ) {
            run.markFailed();
        }
    }

    @Transactional
    public void markStopped(long runId) {
        TrainingRunEntity run = getRun(runId);
        if (run.getStatus() == TrainingRunStatus.RUNNING) {
            run.markStopped();
        }
    }

    private TrainingRunEntity getRun(long runId) {
        return repository
                .findById(runId)
                .orElseThrow(
                        () -> new TrainingRunNotFoundException(runId)
                );
    }
}
