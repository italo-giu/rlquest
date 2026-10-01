import json
import sys
import time

from environment.levels.first_gap import FIRST_GAP
from environment.platformer_env import PlatformerEnv

from protocol import emit, level_message, log, simulation_frame_message


def read_start_config() -> dict:
    config_line = sys.stdin.readline()

    if not config_line:
        raise RuntimeError("Trainer did not receive a start command")

    return json.loads(config_line)


def main() -> None:
    config = read_start_config()

    run_id = config["runId"]
    episodes = config["episodes"]

    log(f"Starting run {run_id} for {episodes} episodes")

    env = PlatformerEnv(FIRST_GAP)

    # Tell Spring and React which real level is being simulated.
    emit(
        level_message(
            run_id,
            FIRST_GAP
        )
    )

    for episode in range(1, episodes + 1):
        observation, info = env.reset()

        terminated = False
        truncated = False
        step = 0
        total_reward = 0.0
        while not terminated and not truncated:
            # Temporary action source until TD3 exists.
            action = env.action_space.sample()

            (
                observation,
                reward,
                terminated,
                truncated,
                info
            ) = env.step(action)

            total_reward += reward
            step += 1

            emit(
                simulation_frame_message(
                    run_id,
                    env,
                    observation,
                    episode,
                    step
                )
            )

            # Temporary: makes it possible to visually watch the test.
            time.sleep(1 / 60)

        log(
            f"Episode {episode} ended: "
            f"{info['end_reason']}"
        )

    env.close()


if __name__ == "__main__":
    main()