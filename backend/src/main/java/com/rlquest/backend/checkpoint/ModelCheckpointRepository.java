package com.rlquest.backend.checkpoint;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ModelCheckpointRepository
        extends JpaRepository<ModelCheckpointEntity, Long> {

    List<ModelCheckpointEntity>
    findAllByTrainingRun_IdOrderByCreatedAtDesc(
            Long trainingRunId
    );
}