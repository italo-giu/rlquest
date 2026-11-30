from __future__ import annotations
from .reward_config import RewardConfig

import math

import gymnasium as gym
import numpy as np
import pymunk
from gymnasium import spaces

from .levels.level import Level
from .sensors import SENSOR_COUNT, SENSOR_DIRECTIONS, SENSOR_RANGE

AGENT_WIDTH = 0.6
AGENT_HEIGHT = 1.0

MOVE_SPEED = 5.0
JUMP_SPEED = 7.0
MAX_VERTICAL_SPEED = 10.0

GRAVITY = -9.8
FIXED_DT = 1 / 60

FALL_Y = -5.0
GOAL_DISTANCE = 1.00

AGENT_CATEGORY = 0b01
WORLD_CATEGORY = 0b10

WORLD_QUERY_FILTER = pymunk.ShapeFilter(mask=WORLD_CATEGORY)


class PlatformerEnv(gym.Env):

    def __init__(
        self,
        level: Level,
        reward_config: RewardConfig | None = None,
        *,
        max_episode_steps: int
    ):
        super().__init__()

        self.level = level
        self.reward_config = reward_config or RewardConfig()

        if max_episode_steps <= 0:
            raise ValueError(
                "max_episode_steps must be greater than zero"
            )

        self.max_episode_steps = int(
            max_episode_steps
        )

        self.action_space = spaces.Box(
            low=-1.0,
            high=1.0,
            shape=(2,),
            dtype=np.float32
        )

        self.observation_space = spaces.Box(
            low=-1.0,
            high=1.0,
            shape=(SENSOR_COUNT + 5,),
            dtype=np.float32
        )

        self.space = pymunk.Space()
        self.space.gravity = (0, GRAVITY)

        self.episode_steps = 0
        self.previous_progress = 0.0
        self.grounded = False

        self._create_level()
        self._create_agent()

    def _create_level(self) -> None:
        for platform in self.level.platforms:
            body = pymunk.Body(body_type=pymunk.Body.STATIC)
            body.position = (platform.x, platform.y)

            shape = pymunk.Poly.create_box(
                body,
                (platform.width, platform.height)
            )

            shape.friction = 0.0
            shape.elasticity = 0.0

            shape.filter = pymunk.ShapeFilter(
                categories=WORLD_CATEGORY,
                mask=AGENT_CATEGORY
            )

            self.space.add(body, shape)

    def _create_agent(self) -> None:
        self.agent_body = pymunk.Body(
            mass=1.0,
            moment=float("inf")
        )

        self.agent_body.position = (
            self.level.spawn.x,
            self.level.spawn.y
        )

        self.agent_shape = pymunk.Poly.create_box(
            self.agent_body,
            (AGENT_WIDTH, AGENT_HEIGHT)
        )

        self.agent_shape.friction = 0.0
        self.agent_shape.elasticity = 0.0

        self.agent_shape.filter = pymunk.ShapeFilter(
            categories=AGENT_CATEGORY,
            mask=WORLD_CATEGORY
        )

        self.space.add(
            self.agent_body,
            self.agent_shape
        )

    def _is_grounded(self) -> bool:
        x = self.agent_body.position.x
        y = self.agent_body.position.y

        bottom = y - AGENT_HEIGHT / 2

        start = (x, bottom + 0.05)
        end = (x, bottom - 0.10)

        hit = self.space.segment_query_first(
            start,
            end,
            AGENT_WIDTH * 0.35,
            WORLD_QUERY_FILTER
        )

        if hit is None:
            return False

        return hit.normal.y > 0.5

    def get_sensor_distances(self) -> np.ndarray:
        origin = self.agent_body.position

        distances = []

        for direction_x, direction_y in SENSOR_DIRECTIONS:
            end = (
                origin.x + direction_x * SENSOR_RANGE,
                origin.y + direction_y * SENSOR_RANGE
            )

            hit = self.space.segment_query_first(
                origin,
                end,
                0.0,
                WORLD_QUERY_FILTER
            )

            if hit is None:
                distance = SENSOR_RANGE
            else:
                distance = hit.alpha * SENSOR_RANGE

            distances.append(distance)

        return np.asarray(
            distances,
            dtype=np.float32
        )

    def _get_progress(self) -> float:
        total_distance = (
            self.level.goal.x -
            self.level.spawn.x
        )

        if total_distance == 0:
            return 0.0

        progress = (
            self.agent_body.position.x -
            self.level.spawn.x
        ) / total_distance

        return float(
            np.clip(
                progress,
                0.0,
                1.0
            )
        )

    def _get_goal_distance(self) -> float:
        goal_dx = self.level.goal.x - self.agent_body.position.x
        goal_dy = self.level.goal.y - self.agent_body.position.y

        return math.sqrt(
            goal_dx * goal_dx +
            goal_dy * goal_dy
        )

    def _get_observation(self) -> np.ndarray:
        ray_distances = self.get_sensor_distances()

        normalized_rays = (
            ray_distances /
            SENSOR_RANGE
        )

        velocity_x = np.clip(
            self.agent_body.velocity.x / MOVE_SPEED,
            -1.0,
            1.0
        )

        velocity_y = np.clip(
            self.agent_body.velocity.y / MAX_VERTICAL_SPEED,
            -1.0,
            1.0
        )

        goal_x = np.clip(
            (
                self.level.goal.x -
                self.agent_body.position.x
            ) / self.level.width,
            -1.0,
            1.0
        )

        goal_y = np.clip(
            (
                self.level.goal.y -
                self.agent_body.position.y
            ) / self.level.height,
            -1.0,
            1.0
        )

        extra_values = np.asarray(
            [
                velocity_x,
                velocity_y,
                1.0 if self.grounded else 0.0,
                goal_x,
                goal_y
            ],
            dtype=np.float32
        )

        return np.concatenate(
            [
                normalized_rays,
                extra_values
            ]
        ).astype(np.float32)

    def reset(
        self,
        *,
        seed: int | None = None,
        options: dict | None = None
    ):
        super().reset(seed=seed)

        self.agent_body.position = (
            self.level.spawn.x,
            self.level.spawn.y
        )

        self.agent_body.velocity = (0, 0)
        self.agent_body.force = (0, 0)

        self.space.reindex_shapes_for_body(
            self.agent_body
        )

        self.episode_steps = 0
        self.previous_progress = 0.0
        self.grounded = self._is_grounded()

        observation = self._get_observation()

        info = {
            "progress": 0.0,
            "goal_distance": self._get_goal_distance()  
        }

        return observation, info

    def step(self, action: np.ndarray):
        move = float(
            np.clip(
                action[0],
                -1.0,
                1.0
            )
        )

        jump = float(
            np.clip(
                action[1],
                -1.0,
                1.0
            )
        )

        self.grounded = self._is_grounded()

        velocity_y = self.agent_body.velocity.y

        if self.grounded and jump > 0.5:
            velocity_y = JUMP_SPEED

        self.agent_body.velocity = (
            move * MOVE_SPEED,
            velocity_y
        )

        self.space.step(FIXED_DT)

        self.grounded = self._is_grounded()
        self.episode_steps += 1

        progress = self._get_progress()
        progress_delta = (
            progress -
            self.previous_progress
        )

        self.previous_progress = progress

        progress_reward = (
            progress_delta
            * self.reward_config.progress
        )

        step_reward = (
            self.reward_config.step
        )

        goal_reward = 0.0
        fall_reward = 0.0
        timeout_reward = 0.0

        x = self.agent_body.position.x
        y = self.agent_body.position.y

        goal_distance = self._get_goal_distance()

        reached_goal = (
            goal_distance <
            GOAL_DISTANCE
        )

        fell = y < FALL_Y

        terminated = (
            reached_goal or fell
        )

        timed_out = (
            self.episode_steps
            >= self.max_episode_steps
        )

        truncated = (
            timed_out and
            not terminated
        )

        if reached_goal:
            goal_reward = self.reward_config.goal


        if fell:
            fall_reward = self.reward_config.fall

        if truncated:
            timeout_reward = self.reward_config.timeout

        reward = (
            progress_reward +
            step_reward +
            goal_reward +
            fall_reward +
            timeout_reward
        )

        if reached_goal:
            end_reason = "goal"
        elif fell:
            end_reason = "fall"
        elif truncated:
            end_reason = "timeout"
        else:
            end_reason = None

        observation = self._get_observation()

        info = {
            "success": reached_goal,
            "end_reason": end_reason,
            "progress": progress,
            "goal_distance": goal_distance,
            "agent_x": x,
            "agent_y": y,

            "reward_components": {
                "progress": progress_reward,
                "step": step_reward,
                "goal": goal_reward,
                "fall": fall_reward,
                "timeout": timeout_reward
            }
        }

        return (
            observation,
            reward,
            terminated,
            truncated,
            info
        )