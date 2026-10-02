package com.rlquest.backend.run.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingRunRepository
        extends JpaRepository<TrainingRunEntity, Long> {
}