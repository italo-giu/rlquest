package com.rlquest.backend.run.persistence;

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
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "training_run_stages")
public class TrainingRunStageEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "training_run_id", nullable = false)
    private TrainingRunEntity trainingRun;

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

    protected TrainingRunStageEntity() {
    }

    public TrainingRunStageEntity(
            TrainingRunEntity trainingRun,
            int position,
            String name,
            EnvironmentVersionEntity environmentVersion,
            RewardConfiguration rewardConfig,
            Td3TrainingConfiguration trainingConfig,
            EvaluationConfiguration evaluationConfig,
            VisualizationConfiguration visualizationConfig,
            CompletionConfiguration completionConfig
    ) {
        this.trainingRun = trainingRun;
        this.position = position;
        this.name = name;
        this.environmentVersion = environmentVersion;
        this.rewardConfig = rewardConfig;
        this.trainingConfig = trainingConfig;
        this.evaluationConfig = evaluationConfig;
        this.visualizationConfig = visualizationConfig;
        this.completionConfig = completionConfig;
    }

    public Long getId() {
        return id;
    }

    public TrainingRunEntity getTrainingRun() {
        return trainingRun;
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
}