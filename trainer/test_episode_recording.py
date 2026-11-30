"""Recording must leave environment transitions and actions unchanged."""

import gzip
import json
import tempfile
import unittest
from pathlib import Path

import numpy as np

from environment.levels.first_gap import FIRST_GAP
from environment.platformer_env import PlatformerEnv
from training.episode_recording import EpisodeRecorder


class EpisodeRecordingTest(unittest.TestCase):
    def test_recording_is_observational_and_persistent(self):
        observed = PlatformerEnv(FIRST_GAP, max_episode_steps=100)
        baseline = PlatformerEnv(FIRST_GAP, max_episode_steps=100)
        try:
            observation, info = observed.reset(seed=123)
            baseline_observation, baseline_info = baseline.reset(seed=123)
            np.testing.assert_array_equal(observation, baseline_observation)
            self.assertEqual(info, baseline_info)
            recorder = EpisodeRecorder(1, FIRST_GAP, observation, info)

            for step in range(1, 101):
                action = np.array([1.0 if step < 55 else -1.0,
                                   1.0 if step % 20 == 1 else -1.0], dtype=np.float32)
                was_grounded = observed.grounded
                next_state, reward, terminated, truncated, info = observed.step(action)
                recorder.observe(step, next_state, action, reward, info, was_grounded)
                comparison = baseline.step(action)
                np.testing.assert_array_equal(next_state, comparison[0])
                self.assertEqual((reward, terminated, truncated, info), comparison[1:])
                if terminated or truncated:
                    break

            self.assertEqual(len(recorder.frames), step + 1)
            self.assertEqual(recorder.frames[-1]["step"], step)
            with tempfile.TemporaryDirectory() as temp:
                directory = Path(temp)
                recorder.save(directory, 1, 1, {"episode": 1})
                with gzip.open(directory / "stage-1-episode-1.json.gz", "rt") as saved:
                    self.assertEqual(len(json.load(saved)["frames"]), step + 1)
                self.assertEqual(json.loads((directory / "stage-1-episode-1.meta.json")
                                            .read_text())["episode"], 1)
        finally:
            observed.close()
            baseline.close()


if __name__ == "__main__":
    unittest.main()
