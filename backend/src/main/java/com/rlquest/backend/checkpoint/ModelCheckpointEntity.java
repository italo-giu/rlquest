package com.rlquest.backend.checkpoint;

import com.rlquest.backend.run.persistence.TrainingRunEntity;
import com.rlquest.backend.run.persistence.TrainingRunStageEntity;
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
@Table(name = "model_checkpoints")
public class ModelCheckpointEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "training_run_id", nullable = false)
    private TrainingRunEntity trainingRun;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "training_run_stage_id")
    private TrainingRunStageEntity trainingRunStage;

    @Enumerated(EnumType.STRING)
    @Column(name = "checkpoint_type", nullable = false, length = 30)
    private CheckpointType checkpointType;

    @Column(nullable = false)
    private int episode;

    @Column(name = "storage_path", nullable = false)
    private String storagePath;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column(length = 64)
    private String sha256;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected ModelCheckpointEntity() {
    }

    public ModelCheckpointEntity(
            TrainingRunEntity trainingRun,
            TrainingRunStageEntity trainingRunStage,
            CheckpointType checkpointType,
            int episode,
            String storagePath,
            Long fileSizeBytes,
            String sha256
    ) {
        this.trainingRun = trainingRun;
        this.trainingRunStage = trainingRunStage;
        this.checkpointType = checkpointType;
        this.episode = episode;
        this.storagePath = storagePath;
        this.fileSizeBytes = fileSizeBytes;
        this.sha256 = sha256;
    }

    @PrePersist
    private void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public TrainingRunEntity getTrainingRun() {
        return trainingRun;
    }

    public TrainingRunStageEntity getTrainingRunStage() {
        return trainingRunStage;
    }

    public CheckpointType getCheckpointType() {
        return checkpointType;
    }

    public int getEpisode() {
        return episode;
    }

    public String getStoragePath() {
        return storagePath;
    }

    public Long getFileSizeBytes() {
        return fileSizeBytes;
    }

    public String getSha256() {
        return sha256;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}