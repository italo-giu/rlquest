package com.rlquest.backend.run.persistence;

import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.model.ModelEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "training_runs")
public class TrainingRunEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private int seed;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "curriculum_id", nullable = false)
    private CurriculumEntity curriculum;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private ModelEntity model;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TrainingRunStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    protected TrainingRunEntity() {
    }

    public TrainingRunEntity(
            CurriculumEntity curriculum,
            ModelEntity model,
            int seed
    ) {
        this.curriculum = curriculum;
        this.model = model;
        this.seed = seed;
        this.status = TrainingRunStatus.PENDING;
    }

    @PrePersist
    private void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public int getSeed() {
        return seed;
    }

    public CurriculumEntity getCurriculum() {
        return curriculum;
    }

    public ModelEntity getModel() {
        return model;
    }

    public TrainingRunStatus getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getFinishedAt() {
        return finishedAt;
    }

    public void markRunning() {
        status = TrainingRunStatus.RUNNING;
        startedAt = Instant.now();
    }

    public void markCompleted() {
        status = TrainingRunStatus.COMPLETED;
        finishedAt = Instant.now();
    }

    public void markFailed() {
        status = TrainingRunStatus.FAILED;
        finishedAt = Instant.now();
    }

    public void markStopped() {
        status = TrainingRunStatus.STOPPED;
        finishedAt = Instant.now();
    }
}