from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: float
    y: float

@dataclass(frozen=True)
class Platform:
    x: float
    y: float
    width: float
    height: float

@dataclass(frozen=True)
class Level:
    name: str
    width: float
    height: float

    spawn: Point
    goal: Point

    platforms: tuple[Platform, ...]