from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class RewardConfig:
    progress: float = 1.0
    goal: float = 10.0
    fall: float = -2.0
    timeout: float = -1.0
    step: float = -0.0005

    @classmethod
    def from_dict(
        cls,
        data: dict[str, Any] | None
    ) -> RewardConfig:

        if not data:
            return cls()

        return cls(
            progress=float(
                data.get(
                    "progress",
                    1.0
                )
            ),

            goal=float(
                data.get(
                    "goal",
                    10.0
                )
            ),

            fall=float(
                data.get(
                    "fall",
                    -2.0
                )
            ),

            timeout=float(
                data.get(
                    "timeout",
                    -1.0
                )
            ),

            step=float(
                data.get(
                    "step",
                    -0.0005
                )
            )
        )