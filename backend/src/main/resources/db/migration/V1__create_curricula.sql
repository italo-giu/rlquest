CREATE TABLE curricula
(
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    model_id BIGINT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_curricula_updated_at
    ON curricula (updated_at DESC);