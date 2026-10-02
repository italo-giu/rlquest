from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import torch


@dataclass(frozen=True)
class ReplayBatch:
    states: torch.Tensor
    actions: torch.Tensor
    rewards: torch.Tensor
    next_states: torch.Tensor
    terminated: torch.Tensor


class ReplayBuffer:

    def __init__(
        self,
        capacity: int,
        state_dim: int,
        action_dim: int,
        seed: int | None = None,
    ) -> None:

        if capacity <= 0:
            raise ValueError(
                "Replay buffer capacity must be greater than zero"
            )

        self.capacity = capacity

        self._states = np.empty(
            (capacity, state_dim),
            dtype=np.float32
        )

        self._actions = np.empty(
            (capacity, action_dim),
            dtype=np.float32
        )

        self._rewards = np.empty(
            (capacity, 1),
            dtype=np.float32
        )

        self._next_states = np.empty(
            (capacity, state_dim),
            dtype=np.float32
        )

        self._terminated = np.empty(
            (capacity, 1),
            dtype=np.float32
        )

        self._position = 0
        self._size = 0

        self._rng = np.random.default_rng(
            seed
        )

    def __len__(self) -> int:
        return self._size

    def add(
        self,
        state: np.ndarray,
        action: np.ndarray,
        reward: float,
        next_state: np.ndarray,
        terminated: bool,
    ) -> None:

        index = self._position

        self._states[index] = state
        self._actions[index] = action

        self._rewards[index, 0] = reward

        self._next_states[index] = (
            next_state
        )

        self._terminated[index, 0] = (
            float(terminated)
        )

        self._position = (
            self._position + 1
        ) % self.capacity

        self._size = min(
            self._size + 1,
            self.capacity
        )

    def sample(
        self,
        batch_size: int,
        device: torch.device,
    ) -> ReplayBatch:

        if batch_size > self._size:
            raise ValueError(
                f"Cannot sample {batch_size} transitions "
                f"from a buffer of size {self._size}"
            )

        indices = self._rng.integers(
            low=0,
            high=self._size,
            size=batch_size
        )

        return ReplayBatch(
            states=torch.as_tensor(
                self._states[indices],
                device=device
            ),

            actions=torch.as_tensor(
                self._actions[indices],
                device=device
            ),

            rewards=torch.as_tensor(
                self._rewards[indices],
                device=device
            ),

            next_states=torch.as_tensor(
                self._next_states[indices],
                device=device
            ),

            terminated=torch.as_tensor(
                self._terminated[indices],
                device=device
            )
        )