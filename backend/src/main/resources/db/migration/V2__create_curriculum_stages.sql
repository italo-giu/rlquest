CREATE TABLE curriculum_stages
(
    id BIGSERIAL PRIMARY KEY,

    curriculum_id BIGINT NOT NULL
        REFERENCES curricula(id)
        ON DELETE CASCADE,

    position INTEGER NOT NULL
        CHECK (position >= 0),

    name VARCHAR(120) NOT NULL,

    environment_key VARCHAR(120) NOT NULL,

    environment_version INTEGER NOT NULL
        CHECK (environment_version > 0),

    environment_config JSONB NOT NULL,
    reward_config JSONB NOT NULL,
    training_config JSONB NOT NULL,
    evaluation_config JSONB NOT NULL,
    visualization_config JSONB NOT NULL,
    completion_config JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,

    CONSTRAINT uq_curriculum_stage_position
        UNIQUE (curriculum_id, position)
        DEFERRABLE INITIALLY DEFERRED,

    CONSTRAINT chk_environment_config_object
        CHECK (jsonb_typeof(environment_config) = 'object'),

    CONSTRAINT chk_reward_config_object
        CHECK (jsonb_typeof(reward_config) = 'object'),

    CONSTRAINT chk_training_config_object
        CHECK (jsonb_typeof(training_config) = 'object'),

    CONSTRAINT chk_evaluation_config_object
        CHECK (jsonb_typeof(evaluation_config) = 'object'),

    CONSTRAINT chk_visualization_config_object
        CHECK (jsonb_typeof(visualization_config) = 'object'),

    CONSTRAINT chk_completion_config_object
        CHECK (jsonb_typeof(completion_config) = 'object')
);

CREATE INDEX idx_curriculum_stages_curriculum
    ON curriculum_stages (
        curriculum_id,
        position
    );