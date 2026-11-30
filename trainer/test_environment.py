from gymnasium.utils.env_checker import check_env

from environment.levels.first_gap import FIRST_GAP
from environment.platformer_env import PlatformerEnv


env = PlatformerEnv(
    FIRST_GAP,
    max_episode_steps=350
)

check_env(env)

observation, info = env.reset(seed=42)

print("Observation shape:", observation.shape)
print("Initial observation:", observation)

for step in range(5000):
    action = env.action_space.sample()

    (
        observation,
        reward,
        terminated,
        truncated,
        info
    ) = env.step(action)

    if step % 60 == 0:
        print(
            f"step={step}, "
            f"x={info['agent_x']:.2f}, "
            f"y={info['agent_y']:.2f}, "
            f"progress={info['progress']:.2f}, "
            f"reward={reward:.4f}"
        )

    if terminated or truncated:
        print(
            "Episode finished:",
            info["end_reason"]
        )

        observation, info = env.reset()

env.close()