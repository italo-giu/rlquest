package com.rlquest.backend.run.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingRunRepository extends JpaRepository<TrainingRunEntity, Long> {

    List<TrainingRunEntity> findAllByOrderByCreatedAtDesc();

    List<TrainingRunEntity> findAllByStatus(TrainingRunStatus status);

    List<TrainingRunEntity>
    findAllByCurriculum_IdOrderByCreatedAtDesc(
            Long curriculumId
    );
}
