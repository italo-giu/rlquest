from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import torch
from torch import nn

from .config import TD3Config
from .networks import Actor, Critic
from .replay_buffer import ReplayBuffer


@dataclass(frozen=True)
class TrainingStats:
    critic_loss: float
    actor_loss: float | None


class TD3Agent:

    CHECKPOINT_VERSION = 1

    def __init__(
        self,
        state_dim: int,
        action_low: np.ndarray,
        action_high: np.ndarray,
        config: TD3Config,
        *,
        device: str | torch.device = "auto",
        seed: int | None = None,
    ) -> None:

        self.config = config

        self.state_dim = int(state_dim)

        self.action_low = np.asarray(
            action_low,
            dtype=np.float32
        ).copy()

        self.action_high = np.asarray(
            action_high,
            dtype=np.float32
        ).copy()

        self.action_dim = int(
            self.action_low.size
        )

        if device == "auto":
            self.device = torch.device(
                "cuda"
                if torch.cuda.is_available()
                else "cpu"
            )
        else:
            self.device = torch.device(
                device
            )

        if seed is not None:

            torch.manual_seed(seed)

            if torch.cuda.is_available():
                torch.cuda.manual_seed_all(
                    seed
                )

        self._rng = np.random.default_rng(
            seed
        )

        # -------------------------
        # Actor
        # -------------------------

        self.actor = Actor(
            self.state_dim,
            self.action_low,
            self.action_high,
            config.actor_network
        ).to(self.device)

        self.actor_target = Actor(
            self.state_dim,
            self.action_low,
            self.action_high,
            config.actor_network
        ).to(self.device)

        self.actor_target.load_state_dict(
            self.actor.state_dict()
        )

        # -------------------------
        # Twin critics
        # -------------------------

        self.critic1 = Critic(
            self.state_dim,
            self.action_dim,
            config.critic_network
        ).to(self.device)

        self.critic2 = Critic(
            self.state_dim,
            self.action_dim,
            config.critic_network
        ).to(self.device)

        self.critic1_target = Critic(
            self.state_dim,
            self.action_dim,
            config.critic_network
        ).to(self.device)

        self.critic2_target = Critic(
            self.state_dim,
            self.action_dim,
            config.critic_network
        ).to(self.device)

        self.critic1_target.load_state_dict(
            self.critic1.state_dict()
        )

        self.critic2_target.load_state_dict(
            self.critic2.state_dict()
        )

        # -------------------------
        # Optimizers
        # -------------------------

        self.actor_optimizer = (
            torch.optim.Adam(
                self.actor.parameters(),
                lr=config.actor_learning_rate
            )
        )

        self.critic1_optimizer = (
            torch.optim.Adam(
                self.critic1.parameters(),
                lr=config.critic_learning_rate
            )
        )

        self.critic2_optimizer = (
            torch.optim.Adam(
                self.critic2.parameters(),
                lr=config.critic_learning_rate
            )
        )

        self.training_updates = 0

    def reconfigure(
        self,
        config: TD3Config
    ) -> None:
        if (
            config.actor_network
            != self.config.actor_network
        ):
            raise ValueError(
                "Actor architecture cannot change during a training run"
            )

        if (
            config.critic_network
            != self.config.critic_network
        ):
            raise ValueError(
                "Critic architecture cannot change during a training run"
            )

        self.config = config

        for param_group in (
            self.actor_optimizer.param_groups
        ):
            param_group["lr"] = (
                config.actor_learning_rate
            )

        for param_group in (
            self.critic1_optimizer.param_groups
        ):
            param_group["lr"] = (
                config.critic_learning_rate
            )

        for param_group in (
            self.critic2_optimizer.param_groups
        ):
            param_group["lr"] = (
                config.critic_learning_rate
            )

        self.training_updates = 0

    def select_action(
        self,
        state: np.ndarray,
        *,
        exploration_noise: float = 0.0,
    ) -> np.ndarray:

        state_tensor = torch.as_tensor(
            state,
            dtype=torch.float32,
            device=self.device
        ).unsqueeze(0)

        with torch.no_grad():
            action = (
                self.actor(state_tensor)
                .squeeze(0)
                .cpu()
                .numpy()
            )

        if exploration_noise > 0:

            action_range = (
                self.action_high
                - self.action_low
            ) / 2.0

            noise = self._rng.normal(
                loc=0.0,
                scale=exploration_noise,
                size=self.action_dim
            ).astype(np.float32)

            action = (
                action
                + noise * action_range
            )

        return np.clip(
            action,
            self.action_low,
            self.action_high
        ).astype(np.float32)

    def train(
        self,
        replay_buffer: ReplayBuffer
    ) -> TrainingStats:

        batch = replay_buffer.sample(
            self.config.batch_size,
            self.device
        )

        # =====================================
        # TD target
        # =====================================

        with torch.no_grad():

            target_action = (
                self.actor_target(
                    batch.next_states
                )
            )

            action_range = torch.as_tensor(
                (
                    self.action_high
                    - self.action_low
                ) / 2.0,
                dtype=torch.float32,
                device=self.device
            )

            policy_noise = (
                torch.randn_like(
                    target_action
                )
                * self.config.policy_noise
                * action_range
            )

            noise_limit = (
                self.config.noise_clip
                * action_range
            )

            policy_noise = torch.max(
                torch.min(
                    policy_noise,
                    noise_limit
                ),
                -noise_limit
            )

            action_low = torch.as_tensor(
                self.action_low,
                dtype=torch.float32,
                device=self.device
            )

            action_high = torch.as_tensor(
                self.action_high,
                dtype=torch.float32,
                device=self.device
            )

            target_action = torch.max(
                torch.min(
                    target_action
                    + policy_noise,
                    action_high
                ),
                action_low
            )

            target_q1 = self.critic1_target(
                batch.next_states,
                target_action
            )

            target_q2 = self.critic2_target(
                batch.next_states,
                target_action
            )

            # use smaller critic estimate.
            target_q = torch.minimum(
                target_q1,
                target_q2
            )

            bellman_target = (
                batch.rewards
                + (
                    1.0
                    - batch.terminated
                )
                * self.config.gamma
                * target_q
            )

        # =====================================
        # Critic updates
        # =====================================

        current_q1 = self.critic1(
            batch.states,
            batch.actions
        )

        current_q2 = self.critic2(
            batch.states,
            batch.actions
        )

        critic1_loss = (
            nn.functional.mse_loss(
                current_q1,
                bellman_target
            )
        )

        critic2_loss = (
            nn.functional.mse_loss(
                current_q2,
                bellman_target
            )
        )

        self.critic1_optimizer.zero_grad(
            set_to_none=True
        )

        critic1_loss.backward()

        self.critic1_optimizer.step()

        self.critic2_optimizer.zero_grad(
            set_to_none=True
        )

        critic2_loss.backward()

        self.critic2_optimizer.step()

        self.training_updates += 1

        actor_loss_value: float | None = None

        # =====================================
        # Delayed actor update
        # =====================================

        if (
            self.training_updates
            % self.config.policy_delay
            == 0
        ):

            actor_actions = self.actor(
                batch.states
            )

            actor_loss = -self.critic1(
                batch.states,
                actor_actions
            ).mean()

            self.actor_optimizer.zero_grad(
                set_to_none=True
            )

            actor_loss.backward()

            self.actor_optimizer.step()

            actor_loss_value = float(
                actor_loss.item()
            )

            self._soft_update(
                self.actor,
                self.actor_target
            )

            self._soft_update(
                self.critic1,
                self.critic1_target
            )

            self._soft_update(
                self.critic2,
                self.critic2_target
            )

        critic_loss = float(
            (
                critic1_loss.item()
                + critic2_loss.item()
            ) / 2.0
        )

        return TrainingStats(
            critic_loss=critic_loss,
            actor_loss=actor_loss_value
        )

    def _soft_update(
        self,
        source: nn.Module,
        target: nn.Module,
    ) -> None:

        tau = self.config.tau

        with torch.no_grad():

            for (
                source_parameter,
                target_parameter
            ) in zip(
                source.parameters(),
                target.parameters()
            ):

                target_parameter.mul_(
                    1.0 - tau
                )

                target_parameter.add_(
                    source_parameter,
                    alpha=tau
                )

    # =========================================
    # Model persistence
    # =========================================

    def save_checkpoint(
        self,
        path: str | Path
    ) -> None:

        checkpoint_path = Path(path)

        checkpoint_path.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        torch.save(
            {
                "version":
                    self.CHECKPOINT_VERSION,

                "algorithm":
                    "TD3",

                "state_dim":
                    self.state_dim,

                "action_low":
                    self.action_low.tolist(),

                "action_high":
                    self.action_high.tolist(),

                "config":
                    self.config.to_dict(),

                "training_updates":
                    self.training_updates,

                "actor":
                    self.actor.state_dict(),

                "actor_target":
                    self.actor_target.state_dict(),

                "critic1":
                    self.critic1.state_dict(),

                "critic2":
                    self.critic2.state_dict(),

                "critic1_target":
                    self.critic1_target.state_dict(),

                "critic2_target":
                    self.critic2_target.state_dict(),

                "actor_optimizer":
                    self.actor_optimizer.state_dict(),

                "critic1_optimizer":
                    self.critic1_optimizer.state_dict(),

                "critic2_optimizer":
                    self.critic2_optimizer.state_dict(),
            },
            checkpoint_path
        )

    def load_checkpoint(
        self,
        path: str | Path,
        *,
        load_optimizers: bool = True,
    ) -> None:

        checkpoint = torch.load(
            Path(path),
            map_location=self.device,
            weights_only=True
        )

        self._validate_checkpoint(
            checkpoint
        )

        self.actor.load_state_dict(
            checkpoint["actor"]
        )

        self.actor_target.load_state_dict(
            checkpoint["actor_target"]
        )

        self.critic1.load_state_dict(
            checkpoint["critic1"]
        )

        self.critic2.load_state_dict(
            checkpoint["critic2"]
        )

        self.critic1_target.load_state_dict(
            checkpoint["critic1_target"]
        )

        self.critic2_target.load_state_dict(
            checkpoint["critic2_target"]
        )

        self.training_updates = int(
            checkpoint["training_updates"]
        )

        if load_optimizers:

            self.actor_optimizer.load_state_dict(
                checkpoint[
                    "actor_optimizer"
                ]
            )

            self.critic1_optimizer.load_state_dict(
                checkpoint[
                    "critic1_optimizer"
                ]
            )

            self.critic2_optimizer.load_state_dict(
                checkpoint[
                    "critic2_optimizer"
                ]
            )

    def _validate_checkpoint(
        self,
        checkpoint: dict[str, Any]
    ) -> None:

        if (
            checkpoint.get("algorithm")
            != "TD3"
        ):
            raise ValueError(
                "Checkpoint is not a TD3 model"
            )

        if (
            int(
                checkpoint.get(
                    "version",
                    -1
                )
            )
            != self.CHECKPOINT_VERSION
        ):
            raise ValueError(
                "Unsupported TD3 checkpoint version"
            )

        if (
            int(checkpoint["state_dim"])
            != self.state_dim
        ):
            raise ValueError(
                "Checkpoint observation size does not match this environment"
            )

        saved_low = np.asarray(
            checkpoint["action_low"],
            dtype=np.float32
        )

        saved_high = np.asarray(
            checkpoint["action_high"],
            dtype=np.float32
        )

        if (
            not np.array_equal(
                saved_low,
                self.action_low
            )
            or not np.array_equal(
                saved_high,
                self.action_high
            )
        ):
            raise ValueError(
                "Checkpoint action space does not match this environment"
            )

        saved_config = TD3Config.from_dict(
            _checkpoint_config_to_wire(
                checkpoint["config"]
            )
        )

        if (
            saved_config.actor_network
            != self.config.actor_network
        ):
            raise ValueError(
                "Checkpoint actor architecture does not match the configured actor"
            )

        if (
            saved_config.critic_network
            != self.config.critic_network
        ):
            raise ValueError(
                "Checkpoint critic architecture does not match the configured critic"
            )


def _checkpoint_config_to_wire(
    config: dict[str, Any]
) -> dict[str, Any]:

    def network(
        network_data: dict[str, Any]
    ) -> dict[str, Any]:

        return {
            "layers": [
                {
                    "units":
                        layer["units"],

                    "activation":
                        layer["activation"]
                }

                for layer
                in network_data["layers"]
            ]
        }

    return {
        "actorNetwork":
            network(
                config["actor_network"]
            ),

        "criticNetwork":
            network(
                config["critic_network"]
            ),

        "actorLearningRate":
            config["actor_learning_rate"],

        "criticLearningRate":
            config["critic_learning_rate"],

        "gamma":
            config["gamma"],

        "tau":
            config["tau"],

        "batchSize":
            config["batch_size"],

        "replayCapacity":
            config["replay_capacity"],

        "learningStarts":
            config["learning_starts"],

        "explorationNoise":
            config["exploration_noise"],

        "policyNoise":
            config["policy_noise"],

        "noiseClip":
            config["noise_clip"],

        "policyDelay":
            config["policy_delay"],
    }