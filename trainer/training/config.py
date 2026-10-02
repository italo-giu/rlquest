from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from agents.config import TD3Config
from environment.reward_config import (
    RewardConfig
)


@dataclass(frozen=True)
class VisualizationConfig:
    evaluation_interval_episodes: int = 50
    frames_per_second: int = 60

    def __post_init__(self) -> None:

        if (
            self.evaluation_interval_episodes
            < 0
        ):
            raise ValueError(
                "evaluation_interval_episodes cannot be negative"
            )

        if self.frames_per_second <= 0:
            raise ValueError(
                "frames_per_second must be greater than zero"
            )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any] | None
    ) -> VisualizationConfig:

        if not data:
            return cls()

        return cls(
            evaluation_interval_episodes=int(
                data.get(
                    "evaluationIntervalEpisodes",
                    50
                )
            ),

            frames_per_second=int(
                data.get(
                    "framesPerSecond",
                    60
                )
            )
        )


@dataclass(frozen=True)
class RunConfig:
    run_id: int
    environment: str
    episodes: int
    seed: int

    td3: TD3Config
    rewards: RewardConfig
    visualization: VisualizationConfig

    def __post_init__(self) -> None:

        if self.run_id <= 0:
            raise ValueError(
                "runId must be greater than zero"
            )

        if self.episodes <= 0:
            raise ValueError(
                "episodes must be greater than zero"
            )

        if self.seed < 0:
            raise ValueError(
                "seed cannot be negative"
            )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any]
    ) -> RunConfig:

        return cls(
            run_id=int(
                data["runId"]
            ),

            environment=str(
                data["environment"]
            ),

            episodes=int(
                data["episodes"]
            ),

            seed=int(
                data.get(
                    "seed",
                    42
                )
            ),

            td3=TD3Config.from_dict(
                data.get("td3")
            ),

            rewards=RewardConfig.from_dict(
                data.get("rewards")
            ),

            visualization=(
                VisualizationConfig.from_dict(
                    data.get(
                        "visualization"
                    )
                )
            )
        )