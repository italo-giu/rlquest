import json
import sys

from environment.platformer_env import AGENT_HEIGHT, AGENT_WIDTH
from environment.sensors import SENSOR_DIRECTIONS, SENSOR_RANGE
from datetime import datetime, timezone

def emit(message: dict) -> None:
    print(
        json.dumps(message, separators=(",", ":")),
        flush=True
    )

def log(message: str) -> None:
    print(
        message,
        file=sys.stderr,
        flush=True
    )

def level_message(run_id: int, level, stage_index: int | None = None) -> dict:
    return {
        "type": "LEVEL_CHANGED",
        "runId": run_id,
        "stageIndex": stage_index,

        "level": {
            "name": level.name,
            "width": level.width,
            "height": level.height,

            "spawn": {
                "x": level.spawn.x,
                "y": level.spawn.y
            },

            "goal": {
                "x": level.goal.x,
                "y": level.goal.y
            },

            "agent": {
                "width": AGENT_WIDTH,
                "height": AGENT_HEIGHT
            },

            "platforms": [
                {
                    "x": platform.x,
                    "y": platform.y,
                    "width": platform.width,
                    "height": platform.height
                }
                for platform in level.platforms
            ]
        }
    }

def simulation_frame_message(
    run_id: int,
    env,
    observation,
    episode: int,
    step: int
) -> dict:

    sensors = []

    for index, direction in enumerate(SENSOR_DIRECTIONS):
        direction_x, direction_y = direction

        normalized_distance = float(
            observation[index]
        )

        sensors.append({
            "directionX": direction_x,
            "directionY": direction_y,
            "distance": normalized_distance * SENSOR_RANGE
        })

    return {
        "type": "SIMULATION_FRAME",
        "runId": run_id,

        "frame": {
            "episode": episode,
            "step": step,

            "agentX": float(
                env.agent_body.position.x
            ),

            "agentY": float(
                env.agent_body.position.y
            ),

            "sensors": sensors
        }
    }

def episode_completed_message(
    run_id: int,
    episode: int,
    stage_index: int,
    total_stages: int,
    stage_name: str,
    elapsed_seconds: int,
    total_reward: float,
    success: bool,
    cumulative_successes: int,
    rolling_success_rate: float,
    max_progress: float,
    min_goal_distance: float,
    episode_duration: float,
    end_reason: str | None,
    critic_loss: float | None = None,
    actor_loss: float | None = None,
    replay_size: int = 0,
    total_steps: int = 0,
    recorded_metrics: dict | None = None
) -> dict:

    return {
        "type": "EPISODE_COMPLETED",
        "runId": run_id,
        "episode": episode,

        "stageIndex": stage_index,
        "totalStages": total_stages,
        "stageName": stage_name,

        "elapsedSeconds": elapsed_seconds,

        "metrics": {
            "reward": total_reward,
            "success": success,
            "cumulativeSuccesses": cumulative_successes,
            "rollingSuccessRate": rolling_success_rate,
            "maxProgress": max_progress,
            "minGoalDistance": min_goal_distance,
            "episodeDuration": episode_duration,
            "criticLoss": critic_loss,
            "actorLoss": actor_loss,
            "replaySize": replay_size,
            "totalSteps": total_steps,
            **(recorded_metrics or {})
        },

        "message": (
            f"Episode {episode} finished: "
            f"{end_reason or 'unknown'}"
        ),

        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    }

