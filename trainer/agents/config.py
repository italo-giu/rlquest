from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any

SUPPORTED_ACTIVATIONS = {
    "relu",
    "tanh",
    "elu",
    "leaky_relu",
    "gelu",
    "silu",
}

@dataclass(frozen=True)
class DenseLayerConfig:
    units: int
    activation: str = "relu"

    def __post_init__(self) -> None:
        if self.units <= 0:
            raise ValueError("Layer units must be greater than zero")

        normalized = self.activation.lower()

        if normalized not in SUPPORTED_ACTIVATIONS:
            raise ValueError(
                f"Unsupported activation '{self.activation}'. "
                f"Supported activations: {sorted(SUPPORTED_ACTIVATIONS)}"
            )

        object.__setattr__(
            self,
            "activation",
            normalized
        )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any]
    ) -> DenseLayerConfig:
        return cls(
            units=int(data["units"]),
            activation=str(
                data.get("activation", "relu")
            )
        )


@dataclass(frozen=True)
class NetworkConfig:
    layers: tuple[DenseLayerConfig, ...]

    def __post_init__(self) -> None:
        if not self.layers:
            raise ValueError(
                "A network must contain at least one hidden layer"
            )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any]
    ) -> NetworkConfig:

        raw_layers = data.get("layers")

        if (
            not isinstance(raw_layers, list)
            or not raw_layers
        ):
            raise ValueError(
                "Network config requires a non-empty 'layers' list"
            )

        return cls(
            layers=tuple(
                DenseLayerConfig.from_dict(layer)
                for layer in raw_layers
            )
        )


DEFAULT_NETWORK = NetworkConfig(
    layers=(
        DenseLayerConfig(
            units=256,
            activation="relu"
        ),
        DenseLayerConfig(
            units=256,
            activation="relu"
        ),
    )
)


@dataclass(frozen=True)
class TD3Config:
    actor_network: NetworkConfig = field(
        default_factory=lambda: DEFAULT_NETWORK
    )

    critic_network: NetworkConfig = field(
        default_factory=lambda: DEFAULT_NETWORK
    )

    actor_learning_rate: float = 3e-4
    critic_learning_rate: float = 3e-4

    gamma: float = 0.99
    tau: float = 0.005

    batch_size: int = 256
    replay_capacity: int = 100_000
    learning_starts: int = 2_000

    exploration_noise: float = 0.1
    policy_noise: float = 0.2
    noise_clip: float = 0.5
    policy_delay: int = 2

    def __post_init__(self) -> None:

        if (
            self.actor_learning_rate <= 0
            or self.critic_learning_rate <= 0
        ):
            raise ValueError(
                "Learning rates must be greater than zero"
            )

        if not 0.0 <= self.gamma <= 1.0:
            raise ValueError(
                "gamma must be between 0 and 1"
            )

        if not 0.0 < self.tau <= 1.0:
            raise ValueError(
                "tau must be greater than 0 and at most 1"
            )

        if self.batch_size <= 0:
            raise ValueError(
                "batch_size must be greater than zero"
            )

        if self.replay_capacity < self.batch_size:
            raise ValueError(
                "replay_capacity must be at least batch_size"
            )

        if self.learning_starts < 0:
            raise ValueError(
                "learning_starts cannot be negative"
            )

        if (
            self.exploration_noise < 0
            or self.policy_noise < 0
        ):
            raise ValueError(
                "Noise values cannot be negative"
            )

        if self.noise_clip < 0:
            raise ValueError(
                "noise_clip cannot be negative"
            )

        if self.policy_delay <= 0:
            raise ValueError(
                "policy_delay must be greater than zero"
            )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any] | None
    ) -> TD3Config:

        if not data:
            return cls()

        actor_network = NetworkConfig.from_dict(
            data.get(
                "actorNetwork",
                {
                    "layers": [
                        {
                            "units": 256,
                            "activation": "relu"
                        },
                        {
                            "units": 256,
                            "activation": "relu"
                        }
                    ]
                }
            )
        )

        critic_network = NetworkConfig.from_dict(
            data.get(
                "criticNetwork",
                {
                    "layers": [
                        {
                            "units": 256,
                            "activation": "relu"
                        },
                        {
                            "units": 256,
                            "activation": "relu"
                        }
                    ]
                }
            )
        )

        return cls(
            actor_network=actor_network,
            critic_network=critic_network,

            actor_learning_rate=float(
                data.get(
                    "actorLearningRate",
                    3e-4
                )
            ),

            critic_learning_rate=float(
                data.get(
                    "criticLearningRate",
                    3e-4
                )
            ),

            gamma=float(
                data.get("gamma", 0.99)
            ),

            tau=float(
                data.get("tau", 0.005)
            ),

            batch_size=int(
                data.get("batchSize", 256)
            ),

            replay_capacity=int(
                data.get(
                    "replayCapacity",
                    100_000
                )
            ),

            learning_starts=int(
                data.get(
                    "learningStarts",
                    2_000
                )
            ),

            exploration_noise=float(
                data.get(
                    "explorationNoise",
                    0.1
                )
            ),

            policy_noise=float(
                data.get(
                    "policyNoise",
                    0.2
                )
            ),

            noise_clip=float(
                data.get(
                    "noiseClip",
                    0.5
                )
            ),

            policy_delay=int(
                data.get(
                    "policyDelay",
                    2
                )
            )
        )

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)