CREATE TABLE models
(
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(120) NOT NULL,

    algorithm VARCHAR(40) NOT NULL,

    observation_size INTEGER NOT NULL
        CHECK (observation_size > 0),

    action_size INTEGER NOT NULL
        CHECK (action_size > 0),

    architecture_config JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL,

    CONSTRAINT chk_model_algorithm
        CHECK (algorithm IN ('TD3')),

    CONSTRAINT chk_model_architecture_object
        CHECK (jsonb_typeof(architecture_config) = 'object')
);

CREATE INDEX idx_models_created_at
    ON models (created_at DESC);

ALTER TABLE curricula
ADD CONSTRAINT fk_curricula_model
    FOREIGN KEY (model_id)
    REFERENCES models(id)
    ON DELETE RESTRICT;