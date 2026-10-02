UPDATE curriculum_stages
SET training_config =
    training_config || '{"maxEpisodeSteps": 350}'::jsonb
WHERE NOT training_config ? 'maxEpisodeSteps';

UPDATE environment_versions
SET config =
    config - 'maxEpisodeSteps'
WHERE config ? 'maxEpisodeSteps';