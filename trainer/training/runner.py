from __future__ import annotations

import time
from collections import deque

import numpy as np

from agents.replay_buffer import ReplayBuffer
from agents.td3 import (
    TD3Agent,
    TrainingStats
)
from environment.levels.registry import (
    get_level
)
from environment.platformer_env import (
    FIXED_DT,
    PlatformerEnv
)
from protocol import (
    emit,
    episode_completed_message,
    level_message,
    log,
    simulation_frame_message
)

from .config import RunConfig


ROLLING_SUCCESS_WINDOW = 100


class TrainingRunner:

    def __init__(
        self,
        config: RunConfig
    ) -> None:

        self.config = config

        self.level = get_level(
            config.environment
        )

        self.env = PlatformerEnv(
            self.level,
            reward_config=config.rewards
        )

        self.evaluation_env = PlatformerEnv(
            self.level,
            reward_config=config.rewards
        )

        state_dim = int(
            self.env.observation_space.shape[0]
        )

        action_low = np.asarray(
            self.env.action_space.low,
            dtype=np.float32
        )

        action_high = np.asarray(
            self.env.action_space.high,
            dtype=np.float32
        )

        self.agent = TD3Agent(
            state_dim=state_dim,
            action_low=action_low,
            action_high=action_high,
            config=config.td3,
            seed=config.seed
        )

        self.env.action_space.seed(
            config.seed
        )

        self.evaluation_env.action_space.seed(
            config.seed + 1
        )

        self.replay_buffer = ReplayBuffer(
            capacity=(
                config.td3.replay_capacity
            ),
            state_dim=state_dim,
            action_dim=int(
                self.env.action_space.shape[0]
            ),
            seed=config.seed
        )

        self.total_steps = 0
        self.cumulative_successes = 0

        self.recent_successes: deque[int] = (
            deque(
                maxlen=ROLLING_SUCCESS_WINDOW
            )
        )

    def run(self) -> None:

        emit(
            level_message(
                self.config.run_id,
                self.level
            )
        )

        run_start_time = (
            time.perf_counter()
        )

        log(
            f"Starting TD3 run "
            f"{self.config.run_id} "
            f"on {self.level.name} "
            f"for {self.config.episodes} "
            f"episodes using "
            f"{self.agent.device}"
        )

        try:

            for episode in range(
                1,
                self.config.episodes + 1
            ):

                metrics = (
                    self._run_training_episode(
                        episode
                    )
                )

                self._emit_episode_result(
                    episode=episode,
                    run_start_time=run_start_time,
                    **metrics
                )

                interval = (
                    self.config
                    .visualization
                    .evaluation_interval_episodes
                )

                if (
                    interval > 0
                    and episode % interval == 0
                ):
                    self._run_visual_evaluation(
                        episode
                    )

        finally:
            self.env.close()
            self.evaluation_env.close()

    def _run_training_episode(
        self,
        episode: int
    ) -> dict:

        observation, info = (
            self.env.reset(
                seed=(
                    self.config.seed
                    + episode
                )
            )
        )

        terminated = False
        truncated = False

        step = 0
        total_reward = 0.0

        max_progress = info["progress"]

        min_goal_distance = (
            info["goal_distance"]
        )

        critic_losses: list[float] = []
        actor_losses: list[float] = []

        while (
            not terminated
            and not truncated
        ):

            # First gather diverse experience
            # with random actions.
            if (
                self.total_steps
                < self.config.td3.learning_starts
            ):
                action = (
                    self.env.action_space.sample()
                )

            else:
                action = (
                    self.agent.select_action(
                        observation,
                        exploration_noise=(
                            self.config
                            .td3
                            .exploration_noise
                        )
                    )
                )

            (
                next_observation,
                reward,
                terminated,
                truncated,
                info
            ) = self.env.step(action)

            self.replay_buffer.add(
                state=observation,
                action=action,
                reward=reward,
                next_state=next_observation,

                # Important:
                # truncation is NOT a true
                # terminal MDP state.
                terminated=terminated
            )

            observation = next_observation

            self.total_steps += 1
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

            if (
                self.total_steps
                >= self.config.td3.learning_starts

                and len(self.replay_buffer)
                >= self.config.td3.batch_size
            ):

                stats = self.agent.train(
                    self.replay_buffer
                )

                self._collect_training_stats(
                    stats,
                    critic_losses,
                    actor_losses
                )

        success = bool(
            info["success"]
        )

        if success:
            self.cumulative_successes += 1

        self.recent_successes.append(
            1 if success else 0
        )

        rolling_success_rate = (
            sum(self.recent_successes)
            / len(self.recent_successes)
        )

        return {
            "steps":
                step,

            "total_reward":
                total_reward,

            "success":
                success,

            "rolling_success_rate":
                rolling_success_rate,

            "max_progress":
                max_progress,

            "min_goal_distance":
                min_goal_distance,

            "end_reason":
                info["end_reason"],

            "critic_loss":
                (
                    sum(critic_losses)
                    / len(critic_losses)
                    if critic_losses
                    else None
                ),

            "actor_loss":
                (
                    sum(actor_losses)
                    / len(actor_losses)
                    if actor_losses
                    else None
                )
        }

    @staticmethod
    def _collect_training_stats(
        stats: TrainingStats,
        critic_losses: list[float],
        actor_losses: list[float],
    ) -> None:

        critic_losses.append(
            stats.critic_loss
        )

        if stats.actor_loss is not None:
            actor_losses.append(
                stats.actor_loss
            )

    def _emit_episode_result(
        self,
        *,
        episode: int,
        run_start_time: float,
        steps: int,
        total_reward: float,
        success: bool,
        rolling_success_rate: float,
        max_progress: float,
        min_goal_distance: float,
        end_reason: str | None,
        critic_loss: float | None,
        actor_loss: float | None,
    ) -> None:

        elapsed_seconds = int(
            time.perf_counter()
            - run_start_time
        )

        emit(
            episode_completed_message(
                run_id=self.config.run_id,
                episode=episode,

                stage_index=1,
                total_stages=1,
                stage_name=self.level.name,

                elapsed_seconds=(
                    elapsed_seconds
                ),

                total_reward=(
                    total_reward
                ),

                success=success,

                cumulative_successes=(
                    self.cumulative_successes
                ),

                rolling_success_rate=(
                    rolling_success_rate
                ),

                max_progress=max_progress,

                min_goal_distance=(
                    min_goal_distance
                ),

                episode_duration=(
                    steps * FIXED_DT
                ),

                end_reason=end_reason,

                critic_loss=critic_loss,
                actor_loss=actor_loss,

                replay_size=len(
                    self.replay_buffer
                ),

                total_steps=self.total_steps
            )
        )

        log(
            f"Episode {episode}: "
            f"{end_reason} "
            f"reward={total_reward:.3f} "
            f"success_rate="
            f"{rolling_success_rate:.2%} "
            f"replay="
            f"{len(self.replay_buffer)}"
        )

    def _run_visual_evaluation(
        self,
        episode: int
    ) -> None:

        observation, _ = (
            self.evaluation_env.reset(
                seed=(
                    self.config.seed
                    + 1_000_000
                    + episode
                )
            )
        )

        terminated = False
        truncated = False
        step = 0

        frame_delay = (
            1.0
            / self.config
            .visualization
            .frames_per_second
        )

        while (
            not terminated
            and not truncated
        ):

            # No exploration noise here.
            action = (
                self.agent.select_action(
                    observation
                )
            )

            (
                observation,
                _,
                terminated,
                truncated,
                _
            ) = self.evaluation_env.step(
                action
            )

            step += 1

            emit(
                simulation_frame_message(
                    self.config.run_id,
                    self.evaluation_env,
                    observation,
                    episode,
                    step
                )
            )

            time.sleep(
                frame_delay
            )