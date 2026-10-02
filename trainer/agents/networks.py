from __future__ import annotations

from collections.abc import Callable

import numpy as np
import torch
from torch import nn

from .config import NetworkConfig


def _activation_factory(
    name: str
) -> Callable[[], nn.Module]:

    activations: dict[
        str,
        Callable[[], nn.Module]
    ] = {
        "relu": nn.ReLU,
        "tanh": nn.Tanh,
        "elu": nn.ELU,
        "leaky_relu": nn.LeakyReLU,
        "gelu": nn.GELU,
        "silu": nn.SiLU,
    }

    try:
        return activations[name]

    except KeyError as exc:
        raise ValueError(
            f"Unsupported activation: {name}"
        ) from exc


def build_hidden_network(
    input_dim: int,
    config: NetworkConfig,
) -> tuple[nn.Sequential, int]:

    modules: list[nn.Module] = []

    current_dim = input_dim

    for layer in config.layers:

        modules.append(
            nn.Linear(
                current_dim,
                layer.units
            )
        )

        modules.append(
            _activation_factory(
                layer.activation
            )()
        )

        current_dim = layer.units

    return (
        nn.Sequential(*modules),
        current_dim
    )


class Actor(nn.Module):

    def __init__(
        self,
        state_dim: int,
        action_low: np.ndarray,
        action_high: np.ndarray,
        network_config: NetworkConfig,
    ) -> None:

        super().__init__()

        action_low = np.asarray(
            action_low,
            dtype=np.float32
        )

        action_high = np.asarray(
            action_high,
            dtype=np.float32
        )

        if action_low.shape != action_high.shape:
            raise ValueError(
                "Action lower/upper bounds must have the same shape"
            )

        if np.any(action_high <= action_low):
            raise ValueError(
                "Each action upper bound must be greater than its lower bound"
            )

        self.hidden, final_dim = (
            build_hidden_network(
                state_dim,
                network_config
            )
        )

        self.output = nn.Linear(
            final_dim,
            action_low.size
        )

        action_scale = (
            action_high - action_low
        ) / 2.0

        action_bias = (
            action_high + action_low
        ) / 2.0

        self.register_buffer(
            "action_scale",
            torch.as_tensor(
                action_scale,
                dtype=torch.float32
            )
        )

        self.register_buffer(
            "action_bias",
            torch.as_tensor(
                action_bias,
                dtype=torch.float32
            )
        )

    def forward(
        self,
        state: torch.Tensor
    ) -> torch.Tensor:

        hidden = self.hidden(state)

        normalized_action = torch.tanh(
            self.output(hidden)
        )

        return (
            normalized_action
            * self.action_scale
            + self.action_bias
        )


class Critic(nn.Module):

    def __init__(
        self,
        state_dim: int,
        action_dim: int,
        network_config: NetworkConfig,
    ) -> None:

        super().__init__()

        self.hidden, final_dim = (
            build_hidden_network(
                state_dim + action_dim,
                network_config
            )
        )

        self.output = nn.Linear(
            final_dim,
            1
        )

    def forward(
        self,
        state: torch.Tensor,
        action: torch.Tensor,
    ) -> torch.Tensor:

        state_action = torch.cat(
            (state, action),
            dim=-1
        )

        return self.output(
            self.hidden(state_action)
        )