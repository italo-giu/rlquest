from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class Point:
    x: float
    y: float

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Point:
        return cls(
            x=float(data["x"]),
            y=float(data["y"])
        )


@dataclass(frozen=True)
class Platform:
    x: float
    y: float
    width: float
    height: float

    def __post_init__(self) -> None:
        if self.width <= 0:
            raise ValueError(
                "Platform width must be greater than zero"
            )

        if self.height <= 0:
            raise ValueError(
                "Platform height must be greater than zero"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Platform:
        return cls(
            x=float(data["x"]),
            y=float(data["y"]),
            width=float(data["width"]),
            height=float(data["height"])
        )


@dataclass(frozen=True)
class Level:
    name: str
    width: float
    height: float
    spawn: Point
    goal: Point
    platforms: tuple[Platform, ...]

    def __post_init__(self) -> None:
        if self.width <= 0:
            raise ValueError(
                "Level width must be greater than zero"
            )

        if self.height <= 0:
            raise ValueError(
                "Level height must be greater than zero"
            )

    @classmethod
    def from_dict(
        cls,
        name: str,
        data: dict[str, Any]
    ) -> Level:
        platforms = data.get("platforms")

        if not isinstance(platforms, list):
            raise ValueError(
                "Environment config requires a platforms list"
            )

        return cls(
            name=name,
            width=float(data["width"]),
            height=float(data["height"]),
            spawn=Point.from_dict(
                data["spawn"]
            ),
            goal=Point.from_dict(
                data["goal"]
            ),
            platforms=tuple(
                Platform.from_dict(platform)
                for platform in platforms
            )
        )