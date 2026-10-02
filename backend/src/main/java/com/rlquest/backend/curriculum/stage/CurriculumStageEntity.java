package com.rlquest.backend.curriculum.stage;

import com.rlquest.backend.curriculum.CurriculumEntity;
import com.rlquest.backend.curriculum.stage.config.CompletionConfiguration;
import com.rlquest.backend.curriculum.stage.config.EnvironmentConfiguration;
import com.rlquest.backend.curriculum.stage.config.EvaluationConfiguration;
import com.rlquest.backend.curriculum.stage.config.RewardConfiguration;
import com.rlquest.backend.curriculum.stage.config.Td3TrainingConfiguration;
import com.rlquest.backend.curriculum.stage.config.VisualizationConfiguration;
import jakarta.persistence.*;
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

    @Column(name = "environment_key", nullable = false, length = 120)
    private String environmentKey;

    @Column(name = "environment_version", nullable = false)
    private int environmentVersion;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "environment_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private EnvironmentConfiguration environmentConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "reward_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private RewardConfiguration rewardConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "training_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private Td3TrainingConfiguration trainingConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "evaluation_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private EvaluationConfiguration evaluationConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "visualization_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private VisualizationConfiguration visualizationConfig;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "completion_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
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
            String environmentKey,
            int environmentVersion,
            EnvironmentConfiguration environmentConfig,
            RewardConfiguration rewardConfig,
            Td3TrainingConfiguration trainingConfig,
            EvaluationConfiguration evaluationConfig,
            VisualizationConfiguration visualizationConfig,
            CompletionConfiguration completionConfig
    ) {
        this.curriculum = curriculum;
        this.position = position;
        this.name = name;
        this.environmentKey = environmentKey;
        this.environmentVersion = environmentVersion;
        this.environmentConfig = environmentConfig;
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

    public void setPosition(int position) {
        this.position = position;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEnvironmentKey() {
        return environmentKey;
    }

    public void setEnvironmentKey(String environmentKey) {
        this.environmentKey = environmentKey;
    }

    public int getEnvironmentVersion() {
        return environmentVersion;
    }

    public void setEnvironmentVersion(int environmentVersion) {
        this.environmentVersion = environmentVersion;
    }

    public EnvironmentConfiguration getEnvironmentConfig() {
        return environmentConfig;
    }

    public void setEnvironmentConfig(EnvironmentConfiguration environmentConfig) {
        this.environmentConfig = environmentConfig;
    }

    public RewardConfiguration getRewardConfig() {
        return rewardConfig;
    }

    public void setRewardConfig(RewardConfiguration rewardConfig) {
        this.rewardConfig = rewardConfig;
    }

    public Td3TrainingConfiguration getTrainingConfig() {
        return trainingConfig;
    }

    public void setTrainingConfig(Td3TrainingConfiguration trainingConfig) {
        this.trainingConfig = trainingConfig;
    }

    public EvaluationConfiguration getEvaluationConfig() {
        return evaluationConfig;
    }

    public void setEvaluationConfig(EvaluationConfiguration evaluationConfig) {
        this.evaluationConfig = evaluationConfig;
    }

    public VisualizationConfiguration getVisualizationConfig() {
        return visualizationConfig;
    }

    public void setVisualizationConfig(VisualizationConfiguration visualizationConfig) {
        this.visualizationConfig = visualizationConfig;
    }

    public CompletionConfiguration getCompletionConfig() {
        return completionConfig;
    }

    public void setCompletionConfig(CompletionConfiguration completionConfig) {
        this.completionConfig = completionConfig;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}