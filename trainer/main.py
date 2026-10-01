import json
import sys
import time

from collections import deque

from environment.levels.first_gap import FIRST_GAP
from environment.platformer_env import FIXED_DT, PlatformerEnv

from protocol import (
    emit,
    episode_completed_message,
    level_message,
    log,
    simulation_frame_message
)


ROLLING_SUCCESS_WINDOW = 100


def read_start_config() -> dict:
    config_line = sys.stdin.readline()

    if not config_line:
        raise RuntimeError(
            "Trainer did not receive a start command"
        )

    return json.loads(config_line)


def main() -> None:
    config = read_start_config()

    run_id = config["runId"]
    episodes = config["episodes"]

    log(
        f"Starting run {run_id} "
        f"for {episodes} episodes"
    )

    env = PlatformerEnv(FIRST_GAP)

    emit(
        level_message(
            run_id,
            FIRST_GAP
        )
    )

    run_start_time = time.perf_counter()

    cumulative_successes = 0
    recent_successes = deque(
        maxlen=ROLLING_SUCCESS_WINDOW
    )

    for episode in range(1, episodes + 1):
        observation, info = env.reset()

        terminated = False
        truncated = False

        step = 0
        total_reward = 0.0

        max_progress = info["progress"]
        min_goal_distance = info["goal_distance"]

        while not terminated and not truncated:
            # Temporary action source.
            # TD3 will replace this later.
            action = env.action_space.sample()

            (
                observation,
                reward,
                terminated,
                truncated,
                info
            ) = env.step(action)

            step += 1
            total_reward += reward

            max_progress = max(
                max_progress,
                info["progress"]
            )

            min_goal_distance = min(
                min_goal_distance,
                info["goal_distance"]
            )

            emit(
                simulation_frame_message(
                    run_id,
                    env,
                    observation,
                    episode,
                    step
                )
            )


        success = info["success"]

        if success:
            cumulative_successes += 1

        recent_successes.append(
            1 if success else 0
        )

        rolling_success_rate = (
            sum(recent_successes) /
            len(recent_successes)
        )

        elapsed_seconds = int(
            time.perf_counter() -
            run_start_time
        )

        episode_duration = (
            step *
            FIXED_DT
        )

        emit(
            episode_completed_message(
                run_id=run_id,
                episode=episode,

                # Temporary until curriculum execution exists.
                stage_index=2,
                total_stages=5,
                stage_name=FIRST_GAP.name,

                elapsed_seconds=elapsed_seconds,
                total_reward=total_reward,
                success=success,
                cumulative_successes=cumulative_successes,
                rolling_success_rate=rolling_success_rate,
                max_progress=max_progress,
                min_goal_distance=min_goal_distance,
                episode_duration=episode_duration,
                end_reason=info["end_reason"]
            )
        )

        log(
            f"Episode {episode} ended: "
            f"{info['end_reason']} "
            f"reward={total_reward:.3f} "
            f"success_rate={rolling_success_rate:.2%}"
        )

    env.close()


if __name__ == "__main__":
    main()