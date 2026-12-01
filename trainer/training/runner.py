from __future__ import annotations

import time
import queue
from collections import deque

import numpy as np

from agents.replay_buffer import ReplayBuffer
from agents.td3 import TD3Agent, TrainingStats
from environment.platformer_env import FIXED_DT, PlatformerEnv
from protocol import (
    emit,
    episode_completed_message,
    level_message,
    log,
    simulation_frame_message
)

from .config import RunConfig, StageConfig
from .episode_recording import EpisodeRecorder
from .control import ControlChannel


ROLLING_SUCCESS_WINDOW = 100


class EndRun(Exception):
    pass


class TrainingRunner:

    def __init__(self, config: RunConfig, control: ControlChannel) -> None:
        self.config = config
        self.control = control
        self.paused = False
        self.finish_stage = False
        self.waiting_for_stage = False
        self.current_stage = 0
        self.current_episode = 0

        self.agent: TD3Agent | None = None
        self.replay_buffer: ReplayBuffer | None = None

        self.total_steps = 0
        self.stage_steps = 0

        self.cumulative_successes = 0

        self.recent_successes: deque[int] = deque(
            maxlen=ROLLING_SUCCESS_WINDOW
        )

    def run(self) -> None:
        self.config.checkpoint_directory.mkdir(
            parents=True,
            exist_ok=True
        )

        run_start_time = time.perf_counter()

        log(
            f"Starting TD3 run {self.config.run_id} "
            f"with {len(self.config.stages)} curriculum stage(s)"
        )

        try:
            for stage_number, stage in enumerate(self.config.stages, start=1):
                self._run_stage(
                    stage=stage,
                    stage_number=stage_number,
                    total_stages=len(self.config.stages),
                    run_start_time=run_start_time
                )
        except EndRun:
            return

        if self.agent is None:
            raise RuntimeError(
                "Training run completed without creating an agent"
            )

        final_checkpoint = (
            self.config.checkpoint_directory
            / "final.pt"
        )

        self.agent.save_checkpoint(
            final_checkpoint
        )
        self._status("COMPLETED", "Training completed; final weights saved.")

        log(
            f"Saved final checkpoint to {final_checkpoint}"
        )

    def _run_stage(
        self,
        stage: StageConfig,
        stage_number: int,
        total_stages: int,
        run_start_time: float
    ) -> None:
        self.current_stage = stage_number
        self.current_episode = 0
        self.finish_stage = False
        env = self._create_environment(stage)
        evaluation_env = self._create_environment(stage)

        try:
            self._validate_environment(
                stage,
                env
            )

            self._prepare_agent(
                stage,
                env
            )

            self._prepare_stage_state(
                stage,
                env
            )

            emit(
                level_message(
                    self.config.run_id,
                    stage.level,
                    stage_number
                )
            )
            self._status("TRAINING", f"Training stage {stage_number}")

            log(
                f"Starting stage "
                f"{stage_number}/{total_stages}: "
                f"{stage.name} "
                f"(max "
                f"{stage.completion.max_training_episodes} "
                f"episodes)"
            )

            completed = False

            for episode in range(
                1,
                stage.completion.max_training_episodes + 1
            ):
                self.current_episode = episode
                self._control_point()
                metrics, recorder = self._run_training_episode(
                    stage,
                    env,
                    episode
                )

                self._emit_episode_result(
                    stage=stage,
                    stage_number=stage_number,
                    total_stages=total_stages,
                    episode=episode,
                    run_start_time=run_start_time,
                    recorder=recorder,
                    **metrics
                )

                self._control_point()
                if self.finish_stage:
                    completed = True
                    break

                should_evaluate = (
                    episode
                    % stage.evaluation.interval_episodes
                    == 0
                    or episode
                    == stage.completion.max_training_episodes
                )

                if not should_evaluate:
                    continue

                success_rate = self._evaluate_stage(
                    stage=stage,
                    env=evaluation_env,
                    training_episode=episode
                )

                if self.finish_stage:
                    completed = True
                    break

                log(
                    f"Stage {stage_number} evaluation "
                    f"after episode {episode}: "
                    f"success_rate={success_rate:.2%} "
                    f"target={stage.completion.threshold:.2%}"
                )

                if (
                    success_rate
                    >= stage.completion.threshold
                ):
                    completed = True
                    break

            if self.agent is None:
                raise RuntimeError(
                    "Agent was not initialized"
                )

            if completed:
                checkpoint_name = (
                    f"stage-{stage_number}-final.pt"
                )
            else:
                checkpoint_name = (
                    f"stage-{stage_number}-failed.pt"
                )

            checkpoint_path = (
                self.config.checkpoint_directory
                / checkpoint_name
            )

            self.agent.save_checkpoint(
                checkpoint_path
            )

            log(
                f"Saved stage checkpoint to "
                f"{checkpoint_path}"
            )

            if not completed:
                raise RuntimeError(
                    f"Stage {stage_number} "
                    f"'{stage.name}' did not reach "
                    f"the required success rate of "
                    f"{stage.completion.threshold:.2%} "
                    f"within "
                    f"{stage.completion.max_training_episodes} "
                    f"episodes"
                )

            log(
                f"Completed stage "
                f"{stage_number}/{total_stages}: "
                f"{stage.name}"
            )
            self._status("READY", f"Stage {stage_number} saved. Start the next stage when ready.")
            self._await_next_stage()

        finally:
            env.close()
            evaluation_env.close()

    def _create_environment(
        self,
        stage: StageConfig
    ) -> PlatformerEnv:
        return PlatformerEnv(
            stage.level,
            reward_config=stage.rewards,
            max_episode_steps=stage.max_episode_steps
        )

    def _validate_environment(
        self,
        stage: StageConfig,
        env: PlatformerEnv
    ) -> None:
        observation_size = int(
            env.observation_space.shape[0]
        )

        action_size = int(
            env.action_space.shape[0]
        )

        if (
            observation_size
            != self.config.model.observation_size
        ):
            raise ValueError(
                f"Stage '{stage.name}' has observation "
                f"size {observation_size}, but model "
                f"{self.config.model.model_id} expects "
                f"{self.config.model.observation_size}"
            )

        if (
            action_size
            != self.config.model.action_size
        ):
            raise ValueError(
                f"Stage '{stage.name}' has action size "
                f"{action_size}, but model "
                f"{self.config.model.model_id} expects "
                f"{self.config.model.action_size}"
            )

        if self.agent is None:
            return

        if not np.array_equal(
            env.action_space.low,
            self.agent.action_low
        ):
            raise ValueError(
                "Stage action lower bounds do not match "
                "the existing model"
            )

        if not np.array_equal(
            env.action_space.high,
            self.agent.action_high
        ):
            raise ValueError(
                "Stage action upper bounds do not match "
                "the existing model"
            )

    def _prepare_agent(
        self,
        stage: StageConfig,
        env: PlatformerEnv
    ) -> None:
        if self.agent is None:
            self.agent = TD3Agent(
                state_dim=(
                    self.config.model.observation_size
                ),
                action_low=np.asarray(
                    env.action_space.low,
                    dtype=np.float32
                ),
                action_high=np.asarray(
                    env.action_space.high,
                    dtype=np.float32
                ),
                config=stage.td3,
                seed=self.config.seed
            )

            return

        self.agent.reconfigure(
            stage.td3
        )

    def _prepare_stage_state(
        self,
        stage: StageConfig,
        env: PlatformerEnv
    ) -> None:
        self.replay_buffer = ReplayBuffer(
            capacity=stage.td3.replay_capacity,
            state_dim=(
                self.config.model.observation_size
            ),
            action_dim=int(
                env.action_space.shape[0]
            ),
            seed=(
                self.config.seed
                + stage.position
            )
        )

        env.action_space.seed(
            self.config.seed
            + stage.position * 2
        )

        self.stage_steps = 0
        self.cumulative_successes = 0
        self.recent_successes.clear()

    def _run_training_episode(
        self,
        stage: StageConfig,
        env: PlatformerEnv,
        episode: int
    ) -> tuple[dict, EpisodeRecorder]:
        if (
            self.agent is None
            or self.replay_buffer is None
        ):
            raise RuntimeError(
                "Stage training state is not initialized"
            )

        observation, info = env.reset(
            seed=(
                self.config.seed
                + stage.position * 100_000
                + episode
            )
        )
        try:
            recorder = EpisodeRecorder(
                self.config.run_id, stage.level, observation, info
            )
        except Exception as error:
            log(f"Could not start episode recording: {error}")
            recorder = None

        terminated = False
        truncated = False

        step = 0
        total_reward = 0.0

        max_progress = info["progress"]
        min_goal_distance = info["goal_distance"]

        critic_losses: list[float] = []
        actor_losses: list[float] = []

        while (
            not terminated
            and not truncated
        ):
            self._control_point()
            if (
                self.stage_steps
                < stage.td3.learning_starts
            ):
                action = (
                    env.action_space.sample()
                )
            else:
                action = self.agent.select_action(
                    observation,
                    exploration_noise=(
                        stage.td3.exploration_noise
                    )
                )

            was_grounded = env.grounded
            (
                next_observation,
                reward,
                terminated,
                truncated,
                info
            ) = env.step(action)

            self.replay_buffer.add(
                state=observation,
                action=action,
                reward=reward,
                next_state=next_observation,
                terminated=terminated
            )

            observation = next_observation

            self.total_steps += 1
            self.stage_steps += 1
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
                self.stage_steps
                >= stage.td3.learning_starts
                and len(self.replay_buffer)
                >= stage.td3.batch_size
            ):
                stats = self.agent.train(
                    self.replay_buffer
                )

                self._collect_training_stats(
                    stats,
                    critic_losses,
                    actor_losses
                )

            if recorder is not None:
                try:
                    recorder.observe(
                        step, next_observation, action, reward, info, was_grounded
                    )
                except Exception as error:
                    log(f"Could not record episode step: {error}")
                    recorder = None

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
            "steps": step,
            "total_reward": total_reward,
            "success": success,
            "rolling_success_rate":
                rolling_success_rate,
            "max_progress": max_progress,
            "min_goal_distance":
                min_goal_distance,
            "end_reason":
                info["end_reason"],
            "critic_loss": (
                sum(critic_losses)
                / len(critic_losses)
                if critic_losses
                else None
            ),
            "actor_loss": (
                sum(actor_losses)
                / len(actor_losses)
                if actor_losses
                else None
            ),
            "recorded_metrics": recorder.metrics() if recorder else {}
        }, recorder

    @staticmethod
    def _collect_training_stats(
        stats: TrainingStats,
        critic_losses: list[float],
        actor_losses: list[float]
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
        stage: StageConfig,
        stage_number: int,
        total_stages: int,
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
        recorded_metrics: dict,
        recorder: EpisodeRecorder | None
    ) -> None:
        if self.replay_buffer is None:
            raise RuntimeError(
                "Replay buffer is not initialized"
            )

        elapsed_seconds = int(
            time.perf_counter()
            - run_start_time
        )

        completion = episode_completed_message(
                run_id=self.config.run_id,
                episode=episode,
                stage_index=stage_number,
                total_stages=total_stages,
                stage_name=stage.name,
                elapsed_seconds=elapsed_seconds,
                total_reward=total_reward,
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
                total_steps=self.total_steps,
                recorded_metrics=recorded_metrics
            )
        if recorder is not None:
            try:
                recorder.save(
                    self.config.checkpoint_directory / "episodes",
                    stage_number, episode, completion
                )
            except Exception as error:
                log(f"Could not save episode replay: {error}")
        emit(completion)

        log(
            f"Stage {stage_number} "
            f"episode {episode}: "
            f"{end_reason} "
            f"reward={total_reward:.3f} "
            f"training_success_rate="
            f"{rolling_success_rate:.2%} "
            f"replay={len(self.replay_buffer)}"
        )

    def _evaluate_stage(
        self,
        *,
        stage: StageConfig,
        env: PlatformerEnv,
        training_episode: int
    ) -> float:
        if self.agent is None:
            raise RuntimeError(
                "Agent is not initialized"
            )

        successes = 0

        for evaluation_episode in range(
            1,
            stage.evaluation.episodes + 1
        ):
            observation, info = env.reset(
                seed=(
                    self.config.seed
                    + 1_000_000
                    + stage.position * 100_000
                    + training_episode * 1_000
                    + evaluation_episode
                )
            )

            terminated = False
            truncated = False
            step = 0

            while (
                not terminated
                and not truncated
            ):
                self._control_point()
                if self.finish_stage:
                    return 0.0
                if stage.evaluation.deterministic:
                    exploration_noise = 0.0
                else:
                    exploration_noise = (
                        stage.td3.exploration_noise
                    )

                action = self.agent.select_action(
                    observation,
                    exploration_noise=exploration_noise
                )

                (
                    observation,
                    _,
                    terminated,
                    truncated,
                    info
                ) = env.step(action)

                step += 1

                if (
                    stage.visualization.enabled
                    and evaluation_episode == 1
                ):
                    emit(
                        simulation_frame_message(
                            self.config.run_id,
                            env,
                            observation,
                            training_episode,
                            step
                        )
                    )

                    time.sleep(
                        1.0
                        / stage.visualization.frames_per_second
                    )

            if bool(info["success"]):
                successes += 1

        return (
            successes
            / stage.evaluation.episodes
        )

    def _status(self, state: str, message: str) -> None:
        emit({"type": "RUN_CONTROL", "runId": self.config.run_id,
              "stageIndex": self.current_stage, "state": state,
              "message": message})

    def _save_manual(self, name: str) -> None:
        if self.agent is None:
            return
        path = self.config.checkpoint_directory / name
        self.agent.save_checkpoint(path)
        state = "READY" if self.waiting_for_stage else "PAUSED" if self.paused else "TRAINING"
        self._status(state,
                     f"Weights saved at stage {self.current_stage}, episode {self.current_episode}: {path.name}")

    def _end(self, save: bool) -> None:
        if save:
            self._save_manual("final.pt")
        else:
            for checkpoint in self.config.checkpoint_directory.glob("*.pt"):
                checkpoint.unlink()
        self._status("STOPPED", "Training ended; weights saved." if save
                     else "Training ended; run weights discarded.")
        raise EndRun()

    def _handle_control(self, command: str, *, waiting_for_stage: bool = False) -> bool:
        if command == "END_SAVE":
            self._end(True)
        if command == "END_DISCARD":
            self._end(False)
        if command == "SAVE_CHECKPOINT":
            self._save_manual(f"manual-stage-{self.current_stage}-episode-{self.current_episode}.pt")
        if command == "FINISH_STAGE" and not waiting_for_stage:
            self.finish_stage = True
            self._status("TRAINING", "Finishing this stage after the current episode.")
        if command == "PAUSE" and not waiting_for_stage:
            self.paused = True
            self._status("PAUSED", "Training paused.")
        if command == "RESUME" and not waiting_for_stage:
            self.paused = False
            self._status("TRAINING", "Training resumed.")
        return command == "NEXT_STAGE" and waiting_for_stage

    def _control_point(self) -> None:
        while True:
            try:
                command = (self.control.commands.get() if self.paused
                           else self.control.commands.get_nowait())
            except queue.Empty:
                return
            self._handle_control(command)

    def _await_next_stage(self) -> None:
        self.waiting_for_stage = True
        try:
            while True:
                if self._handle_control(self.control.commands.get(), waiting_for_stage=True):
                    return
        finally:
            self.waiting_for_stage = False
