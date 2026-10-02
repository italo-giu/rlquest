package com.rlquest.backend.curriculum;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "curricula")
public class CurriculumEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            nullable = false,
            length = 120
    )
    private String name;

    @Column(name = "model_id")
    private Long modelId;

    @Column(
            name = "created_at",
            nullable = false
    )
    private Instant createdAt;

    @Column(
            name = "updated_at",
            nullable = false
    )
    private Instant updatedAt;


    protected CurriculumEntity() {
    }


    public CurriculumEntity(
            String name
    ) {
        this.name = name;
    }


    @PrePersist
    private void onCreate() {

        Instant now = Instant.now();

        this.createdAt = now;
        this.updatedAt = now;
    }


    @PreUpdate
    private void onUpdate() {

        this.updatedAt = Instant.now();
    }


    public Long getId() {
        return id;
    }


    public String getName() {
        return name;
    }


    public void setName(
            String name
    ) {
        this.name = name;
    }


    public Long getModelId() {
        return modelId;
    }


    public void setModelId(
            Long modelId
    ) {
        this.modelId = modelId;
    }


    public Instant getCreatedAt() {
        return createdAt;
    }


    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void markUpdated() {
        this.updatedAt = Instant.now();
    }

}