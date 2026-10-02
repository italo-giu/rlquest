package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;
import com.rlquest.backend.environment.EnvironmentVersionEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "curriculum_stages")
public class CurriculumStageEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "curriculum_id", nullable = false)
    private CurriculumEntity curriculum;

    @Column(nullable = false)
    private int position;

    @Column(nullable = false, length = 120)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "environment_version_id", nullable = false)
    private EnvironmentVersionEntity environmentVersion;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "reward_config", nullable = false, columnDefinition = "jsonb")
    private RewardConfiguration rewardConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "training_config", nullable = false, columnDefinition = "jsonb")
    private Td3TrainingConfiguration trainingConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "evaluation_config", nullable = false, columnDefinition = "jsonb")
    private EvaluationConfiguration evaluationConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "visualization_config", nullable = false, columnDefinition = "jsonb")
    private VisualizationConfiguration visualizationConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "completion_config", nullable = false, columnDefinition = "jsonb")
    private CompletionConfiguration completionConfig;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CurriculumStageEntity() {
    }

    public CurriculumStageEntity(
            CurriculumEntity curriculum,
            int position,
            String name,
            EnvironmentVersionEntity environmentVersion,
            RewardConfiguration rewardConfig,
            Td3TrainingConfiguration trainingConfig,
            EvaluationConfiguration evaluationConfig,
            VisualizationConfiguration visualizationConfig,
            CompletionConfiguration completionConfig
    ) {
        this.curriculum = curriculum;
        this.position = position;
        this.name = name;
        this.environmentVersion = environmentVersion;
        this.rewardConfig = rewardConfig;
        this.trainingConfig = trainingConfig;
        this.evaluationConfig = evaluationConfig;
        this.visualizationConfig = visualizationConfig;
        this.completionConfig = completionConfig;
    }

    @PrePersist
    private void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    private void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public CurriculumEntity getCurriculum() {
        return curriculum;
    }

    public int getPosition() {
        return position;
    }

    public String getName() {
        return name;
    }

    public EnvironmentVersionEntity getEnvironmentVersion() {
        return environmentVersion;
    }

    public RewardConfiguration getRewardConfig() {
        return rewardConfig;
    }

    public Td3TrainingConfiguration getTrainingConfig() {
        return trainingConfig;
    }

    public EvaluationConfiguration getEvaluationConfig() {
        return evaluationConfig;
    }

    public VisualizationConfiguration getVisualizationConfig() {
        return visualizationConfig;
    }

    public CompletionConfiguration getCompletionConfig() {
        return completionConfig;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setPosition(int position) {
        this.position = position;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setEnvironmentVersion(EnvironmentVersionEntity environmentVersion) {
        this.environmentVersion = environmentVersion;
    }

    public void setRewardConfig(RewardConfiguration rewardConfig) {
        this.rewardConfig = rewardConfig;
    }

    public void setTrainingConfig(Td3TrainingConfiguration trainingConfig) {
        this.trainingConfig = trainingConfig;
    }

    public void setEvaluationConfig(EvaluationConfiguration evaluationConfig) {
        this.evaluationConfig = evaluationConfig;
    }

    public void setVisualizationConfig(VisualizationConfiguration visualizationConfig) {
        this.visualizationConfig = visualizationConfig;
    }

    public void setCompletionConfig(CompletionConfiguration completionConfig) {
        this.completionConfig = completionConfig;
    }
}