"""Passive, per-episode telemetry. Never calls the policy or advances the environment."""

from __future__ import annotations

import gzip
import json
import os
from pathlib import Path

from environment.platformer_env import FIXED_DT
from environment.sensors import SENSOR_DIRECTIONS, SENSOR_RANGE
from protocol import level_message


class EpisodeRecorder:
    def __init__(self, run_id: int, level, initial_observation, initial_info):
        self.level = level_message(run_id, level)["level"]
        self.frames: list[dict] = []
        self.jumps = 0
        self.direction_changes = 0
        self.airborne_steps = 0
        self.idle_steps = 0
        self.path_length = 0.0
        self.longest_no_progress_steps = 0
        self._no_progress_steps = 0
        self._direction = 0
        self._pending_direction = 0
        self._pending_steps = 0
        self.reward_components = {
            name: 0.0 for name in ("progress", "step", "goal", "fall", "timeout")
        }
        self._append(0, level.spawn.x, level.spawn.y, initial_observation,
                     0.0, initial_info, None, [])

    def observe(self, step: int, observation, action, reward: float,
                info: dict, was_grounded: bool) -> None:
        previous = self.frames[-1]
        x, y = float(info["agent_x"]), float(info["agent_y"])
        dx, dy = x - previous["agentX"], y - previous["agentY"]
        self.path_length += (dx * dx + dy * dy) ** 0.5

        events = []
        if was_grounded and float(action[1]) > 0.5 and dy > 0:
            self.jumps += 1
            events.append("jump")
        if not bool(observation[-3]):
            self.airborne_steps += 1
        if abs(dx) < 0.01 and abs(dy) < 0.01:
            self.idle_steps += 1
        if float(info["progress"]) <= float(previous["progress"]) + 1e-5:
            self._no_progress_steps += 1
            self.longest_no_progress_steps = max(
                self.longest_no_progress_steps, self._no_progress_steps
            )
        else:
            self._no_progress_steps = 0

        # Ignore tiny movement and require two consecutive steps in a new direction.
        direction = 1 if dx > 0.02 else -1 if dx < -0.02 else 0
        if direction and direction != self._direction:
            if direction == self._pending_direction:
                self._pending_steps += 1
            else:
                self._pending_direction, self._pending_steps = direction, 1
            if self._pending_steps >= 2:
                if self._direction:
                    self.direction_changes += 1
                    events.append("directionChange")
                self._direction = direction
                self._pending_steps = 0
        elif direction == self._direction:
            self._pending_steps = 0

        for name, value in info["reward_components"].items():
            self.reward_components[name] += float(value)
        if info["end_reason"]:
            events.append(str(info["end_reason"]))
        self._append(step, x, y, observation, reward, info, action, events)

    def _append(self, step, x, y, observation, reward, info, action, events):
        self.frames.append({
            "step": step,
            "agentX": float(x), "agentY": float(y),
            "sensors": [
                {"directionX": vx, "directionY": vy,
                 "distance": float(observation[i]) * SENSOR_RANGE}
                for i, (vx, vy) in enumerate(SENSOR_DIRECTIONS)
            ],
            "action": [float(a) for a in action] if action is not None else None,
            "reward": float(reward),
            "progress": float(info["progress"]),
            "goalDistance": float(info["goal_distance"]),
            "events": events
        })

    def metrics(self) -> dict:
        return {
            "jumps": self.jumps,
            "directionChanges": self.direction_changes,
            "airborneDuration": self.airborne_steps * FIXED_DT,
            "idleSteps": self.idle_steps,
            "pathLength": self.path_length,
            "longestNoProgressSteps": self.longest_no_progress_steps,
            "rewardComponents": self.reward_components
        }

    def save(self, directory: Path, stage_index: int, episode: int,
             completion: dict) -> None:
        directory.mkdir(parents=True, exist_ok=True)
        name = f"stage-{stage_index}-episode-{episode}"
        trace = directory / f"{name}.json.gz"
        metadata = directory / f"{name}.meta.json"
        # Publish metadata last: the listing only exposes complete traces.
        temporary_trace = directory / f"{name}.json.gz.tmp"
        with gzip.open(temporary_trace, "wt", encoding="utf-8") as output:
            json.dump({"level": self.level, "frames": self.frames}, output,
                      separators=(",", ":"))
        os.replace(temporary_trace, trace)
        temporary_metadata = directory / f"{name}.meta.json.tmp"
        # Coarse spatial cells let the API skip traces far from a query point.
        cells = sorted({(int(frame["agentX"] // 1), int(frame["agentY"] // 1))
                        for frame in self.frames})
        with temporary_metadata.open("w", encoding="utf-8") as output:
            json.dump({**completion, "visitedCells": cells}, output,
                      separators=(",", ":"))
        os.replace(temporary_metadata, metadata)
