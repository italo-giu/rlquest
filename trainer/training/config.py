from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

from agents.config import TD3Config
from environment.levels.level import Level
from environment.reward_config import RewardConfig


@dataclass(frozen=True)
class ModelConfig:
    model_id: int
    algorithm: str
    observation_size: int
    action_size: int
    architecture: dict[str, Any]

    def __post_init__(self) -> None:
        if self.model_id <= 0:
            raise ValueError("modelId must be greater than zero")

        if self.algorithm != "TD3":
            raise ValueError(f"Unsupported algorithm: {self.algorithm}")

        if self.observation_size <= 0:
            raise ValueError("observationSize must be greater than zero")

        if self.action_size <= 0:
            raise ValueError("actionSize must be greater than zero")

        if "actorNetwork" not in self.architecture:
            raise ValueError("Model architecture requires actorNetwork")

        if "criticNetwork" not in self.architecture:
            raise ValueError("Model architecture requires criticNetwork")

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ModelConfig:
        return cls(
            model_id=int(data["modelId"]),
            algorithm=str(data["algorithm"]),
            observation_size=int(data["observationSize"]),
            action_size=int(data["actionSize"]),
            architecture=dict(data["architecture"])
        )


@dataclass(frozen=True)
class EvaluationConfig:
    interval_episodes: int
    episodes: int
    deterministic: bool

    def __post_init__(self) -> None:
        if self.interval_episodes <= 0:
            raise ValueError(
                "evaluation.intervalEpisodes must be greater than zero"
            )

        if self.episodes <= 0:
            raise ValueError(
                "evaluation.episodes must be greater than zero"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> EvaluationConfig:
        return cls(
            interval_episodes=int(data["intervalEpisodes"]),
            episodes=int(data["episodes"]),
            deterministic=bool(data.get("deterministic", True))
        )


@dataclass(frozen=True)
class VisualizationConfig:
    enabled: bool
    frames_per_second: int

    def __post_init__(self) -> None:
        if self.frames_per_second <= 0:
            raise ValueError(
                "visualization.framesPerSecond must be greater than zero"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> VisualizationConfig:
        return cls(
            enabled=bool(data.get("enabled", True)),
            frames_per_second=int(data.get("framesPerSecond", 60))
        )


@dataclass(frozen=True)
class CompletionConfig:
    metric: str
    threshold: float
    max_training_episodes: int

    def __post_init__(self) -> None:
        if self.metric != "SUCCESS_RATE":
            raise ValueError(
                f"Unsupported completion metric: {self.metric}"
            )

        if not 0.0 <= self.threshold <= 1.0:
            raise ValueError(
                "completion threshold must be between 0 and 1"
            )

        if self.max_training_episodes <= 0:
            raise ValueError(
                "completion.maxTrainingEpisodes must be greater than zero"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CompletionConfig:
        threshold = data.get(
            "threshold",
            data.get("successRateThreshold")
        )

        if threshold is None:
            raise ValueError(
                "completion requires a success-rate threshold"
            )

        return cls(
            metric=str(data.get("metric", "SUCCESS_RATE")),
            threshold=float(threshold),
            max_training_episodes=int(data["maxTrainingEpisodes"])
        )


@dataclass(frozen=True)
class StageConfig:
    run_stage_id: int
    position: int
    name: str

    environment_id: int
    environment_version_id: int
    environment_type: str

    level: Level

    rewards: RewardConfig
    td3: TD3Config
    max_episode_steps: int

    evaluation: EvaluationConfig
    visualization: VisualizationConfig
    completion: CompletionConfig

    def __post_init__(self) -> None:
        if self.run_stage_id <= 0:
            raise ValueError(
                "runStageId must be greater than zero"
            )

        if self.position < 0:
            raise ValueError(
                "stage position cannot be negative"
            )

        if self.environment_id <= 0:
            raise ValueError(
                "environmentId must be greater than zero"
            )

        if self.environment_version_id <= 0:
            raise ValueError(
                "environmentVersionId must be greater than zero"
            )

        if self.environment_type != "PLATFORMER":
            raise ValueError(
                f"Unsupported environment type: {self.environment_type}"
            )

        if self.max_episode_steps <= 0:
            raise ValueError(
                "training.maxEpisodeSteps must be greater than zero"
            )

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any],
        model: ModelConfig
    ) -> StageConfig:
        training = dict(data["training"])

        td3_data = dict(training)
        td3_data["actorNetwork"] = model.architecture["actorNetwork"]
        td3_data["criticNetwork"] = model.architecture["criticNetwork"]

        return cls(
            run_stage_id=int(data["runStageId"]),
            position=int(data["position"]),
            name=str(data["name"]),
            environment_id=int(data["environmentId"]),
            environment_version_id=int(data["environmentVersionId"]),
            environment_type=str(data["environmentType"]),
            level=Level.from_dict(
                str(data["name"]),
                dict(data["environment"])
            ),
            rewards=RewardConfig.from_dict(
                data.get("rewards")
            ),
            td3=TD3Config.from_dict(td3_data),
            max_episode_steps=int(
                training["maxEpisodeSteps"]
            ),
            evaluation=EvaluationConfig.from_dict(
                dict(data["evaluation"])
            ),
            visualization=VisualizationConfig.from_dict(
                dict(data["visualization"])
            ),
            completion=CompletionConfig.from_dict(
                dict(data["completion"])
            )
        )


@dataclass(frozen=True)
class RunConfig:
    run_id: int
    seed: int
    checkpoint_directory: Path
    model: ModelConfig
    stages: tuple[StageConfig, ...]

    def __post_init__(self) -> None:
        if self.run_id <= 0:
            raise ValueError(
                "runId must be greater than zero"
            )

        if self.seed < 0:
            raise ValueError(
                "seed cannot be negative"
            )

        if not self.stages:
            raise ValueError(
                "Training run must contain at least one stage"
            )

        expected_positions = tuple(
            range(len(self.stages))
        )

        actual_positions = tuple(
            stage.position
            for stage in self.stages
        )

        if actual_positions != expected_positions:
            raise ValueError(
                "Stage positions must be contiguous from zero. "
                f"Got {actual_positions}"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RunConfig:
        model = ModelConfig.from_dict(
            dict(data["model"])
        )

        raw_stages = data.get("stages")

        if not isinstance(raw_stages, list) or not raw_stages:
            raise ValueError(
                "Run config requires a non-empty stages list"
            )

        raw_stages = sorted(
            raw_stages,
            key=lambda stage: int(stage["position"])
        )

        stages = tuple(
            StageConfig.from_dict(
                dict(stage),
                model
            )
            for stage in raw_stages
        )

        return cls(
            run_id=int(data["runId"]),
            seed=int(data.get("seed", 42)),
            checkpoint_directory=Path(
                data["checkpointDirectory"]
            ),
            model=model,
            stages=stages
        )