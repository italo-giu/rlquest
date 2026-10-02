CREATE TABLE training_runs
(
    id BIGSERIAL PRIMARY KEY,

    curriculum_id BIGINT NOT NULL
        REFERENCES curricula(id)
        ON DELETE RESTRICT,

    model_id BIGINT NOT NULL
        REFERENCES models(id)
        ON DELETE RESTRICT,

    status VARCHAR(30) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL,
    started_at TIMESTAMPTZ NULL,
    finished_at TIMESTAMPTZ NULL,

    CONSTRAINT chk_training_run_status
        CHECK (
            status IN (
                'PENDING',
                'RUNNING',
                'COMPLETED',
                'FAILED',
                'STOPPED'
            )
        )
);

CREATE INDEX idx_training_runs_curriculum
    ON training_runs (
        curriculum_id,
        created_at DESC
    );

CREATE INDEX idx_training_runs_model
    ON training_runs (
        model_id,
        created_at DESC
    );


CREATE TABLE training_run_stages
(
    id BIGSERIAL PRIMARY KEY,

    training_run_id BIGINT NOT NULL
        REFERENCES training_runs(id)
        ON DELETE CASCADE,

    position INTEGER NOT NULL
        CHECK (position >= 0),

    name VARCHAR(120) NOT NULL,

    environment_version_id BIGINT NOT NULL
        REFERENCES environment_versions(id)
        ON DELETE RESTRICT,

    reward_config JSONB NOT NULL,
    training_config JSONB NOT NULL,
    evaluation_config JSONB NOT NULL,
    visualization_config JSONB NOT NULL,
    completion_config JSONB NOT NULL,

    CONSTRAINT uq_training_run_stage_position
        UNIQUE (training_run_id, position),

    CONSTRAINT chk_run_stage_reward_object
        CHECK (jsonb_typeof(reward_config) = 'object'),

    CONSTRAINT chk_run_stage_training_object
        CHECK (jsonb_typeof(training_config) = 'object'),

    CONSTRAINT chk_run_stage_evaluation_object
        CHECK (jsonb_typeof(evaluation_config) = 'object'),

    CONSTRAINT chk_run_stage_visualization_object
        CHECK (jsonb_typeof(visualization_config) = 'object'),

    CONSTRAINT chk_run_stage_completion_object
        CHECK (jsonb_typeof(completion_config) = 'object')
);

CREATE INDEX idx_training_run_stages_run
    ON training_run_stages (
        training_run_id,
        position
    );


CREATE TABLE model_checkpoints
(
    id BIGSERIAL PRIMARY KEY,

    training_run_id BIGINT NOT NULL
        REFERENCES training_runs(id)
        ON DELETE CASCADE,

    training_run_stage_id BIGINT NULL
        REFERENCES training_run_stages(id)
        ON DELETE SET NULL,

    checkpoint_type VARCHAR(30) NOT NULL,

    episode INTEGER NOT NULL
        CHECK (episode >= 0),

    storage_path TEXT NOT NULL,

    file_size_bytes BIGINT NULL
        CHECK (
            file_size_bytes IS NULL
            OR file_size_bytes >= 0
        ),

    sha256 VARCHAR(64) NULL,

    created_at TIMESTAMPTZ NOT NULL,

    CONSTRAINT chk_checkpoint_type
        CHECK (
            checkpoint_type IN (
                'AUTO',
                'MANUAL',
                'STAGE_COMPLETE',
                'FINAL'
            )
        )
);

CREATE INDEX idx_model_checkpoints_run
    ON model_checkpoints (
        training_run_id,
        created_at DESC
    );