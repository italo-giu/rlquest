package com.rlquest.backend.run.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingRunStageRepository
        extends JpaRepository<TrainingRunStageEntity, Long> {

    List<TrainingRunStageEntity>
    findAllByTrainingRun_IdOrderByPositionAsc(
            Long trainingRunId
    );
}