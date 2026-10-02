from __future__ import annotations

from .first_gap import FIRST_GAP
from .level import Level


_LEVELS: dict[str, Level] = {
    FIRST_GAP.name: FIRST_GAP,
}


def get_level(name: str) -> Level:
    try:
        return _LEVELS[name]

    except KeyError as exc:
        available = ", ".join(
            sorted(_LEVELS)
        )

        raise ValueError(
            f"Unknown environment '{name}'. "
            f"Available environments: {available}"
        ) from exc