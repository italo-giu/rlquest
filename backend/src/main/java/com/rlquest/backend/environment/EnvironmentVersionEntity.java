package com.rlquest.backend.environment;

import com.rlquest.backend.environment.config.PlatformerEnvironmentConfiguration;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(
        name = "environment_versions",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_environment_version",
                columnNames = {
                        "environment_id",
                        "version"
                }
        )
)
public class EnvironmentVersionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "environment_id", nullable = false)
    private EnvironmentEntity environment;

    @Column(nullable = false)
    private int version;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            nullable = false,
            columnDefinition = "jsonb"
    )
    private PlatformerEnvironmentConfiguration config;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected EnvironmentVersionEntity() {
    }

    public EnvironmentVersionEntity(
            EnvironmentEntity environment,
            int version,
            PlatformerEnvironmentConfiguration config
    ) {
        this.environment = environment;
        this.version = version;
        this.config = config;
    }

    @PrePersist
    private void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public EnvironmentEntity getEnvironment() {
        return environment;
    }

    public int getVersion() {
        return version;
    }

    public PlatformerEnvironmentConfiguration getConfig() {
        return config;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}