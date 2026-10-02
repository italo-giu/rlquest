ALTER TABLE curriculum_stages
ADD COLUMN environment_version_id BIGINT;

UPDATE curriculum_stages
SET environment_version_id = (
    SELECT ev.id
    FROM environment_versions ev
    JOIN environments e
        ON e.id = ev.environment_id
    WHERE e.name = 'First Gap'
      AND e.built_in = TRUE
      AND ev.version = 1
    LIMIT 1
);

ALTER TABLE curriculum_stages
ALTER COLUMN environment_version_id SET NOT NULL;

ALTER TABLE curriculum_stages
ADD CONSTRAINT fk_curriculum_stage_environment_version
    FOREIGN KEY (environment_version_id)
    REFERENCES environment_versions(id);

CREATE INDEX idx_curriculum_stages_environment_version
    ON curriculum_stages(environment_version_id);

ALTER TABLE curriculum_stages
DROP COLUMN environment_key;

ALTER TABLE curriculum_stages
DROP COLUMN environment_version;

ALTER TABLE curriculum_stages
DROP COLUMN environment_config;