CREATE TABLE environments
(
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(120) NOT NULL,

    environment_type VARCHAR(80) NOT NULL,

    built_in BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE environment_versions
(
    id BIGSERIAL PRIMARY KEY,

    environment_id BIGINT NOT NULL
        REFERENCES environments(id)
        ON DELETE CASCADE,

    version INTEGER NOT NULL
        CHECK (version > 0),

    config JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL,

    CONSTRAINT uq_environment_version
        UNIQUE (environment_id, version),

    CONSTRAINT chk_environment_version_config_object
        CHECK (jsonb_typeof(config) = 'object')
);

CREATE INDEX idx_environment_versions_environment
    ON environment_versions (
        environment_id,
        version DESC
    );