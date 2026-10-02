INSERT INTO environments (
    name,
    environment_type,
    built_in,
    created_at,
    updated_at
)
VALUES (
    'First Gap',
    'PLATFORMER',
    TRUE,
    NOW(),
    NOW()
);

INSERT INTO environment_versions (
    environment_id,
    version,
    config,
    created_at
)
SELECT
    id,
    1,
    '{
        "width": 24,
        "height": 10,
        "gridSize": 1,
        "spawn": {
            "x": 2,
            "y": 2
        },
        "goal": {
            "x": 21,
            "y": 2
        },
        "platforms": [
            {
                "x": 5,
                "y": 0,
                "width": 10,
                "height": 1
            },
            {
                "x": 18,
                "y": 0,
                "width": 10,
                "height": 1
            }
        ],
        "maxEpisodeSteps": 350
    }'::jsonb,
    NOW()
FROM environments
WHERE name = 'First Gap'
  AND built_in = TRUE;