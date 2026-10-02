package com.rlquest.backend.model;

import com.rlquest.backend.model.config.Td3ArchitectureConfiguration;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "models")
public class ModelEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ModelAlgorithm algorithm;

    @Column(name = "observation_size", nullable = false)
    private int observationSize;

    @Column(name = "action_size", nullable = false)
    private int actionSize;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "architecture_config",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private Td3ArchitectureConfiguration architectureConfig;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected ModelEntity() {
    }

    public ModelEntity(
            String name,
            ModelAlgorithm algorithm,
            int observationSize,
            int actionSize,
            Td3ArchitectureConfiguration architectureConfig
    ) {
        this.name = name;
        this.algorithm = algorithm;
        this.observationSize = observationSize;
        this.actionSize = actionSize;
        this.architectureConfig = architectureConfig;
    }

    @PrePersist
    private void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public ModelAlgorithm getAlgorithm() {
        return algorithm;
    }

    public int getObservationSize() {
        return observationSize;
    }

    public int getActionSize() {
        return actionSize;
    }

    public Td3ArchitectureConfiguration getArchitectureConfig() {
        return architectureConfig;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}