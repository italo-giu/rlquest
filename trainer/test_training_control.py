import queue
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from training.runner import EndRun, TrainingRunner


class FakeAgent:
    def save_checkpoint(self, path):
        Path(path).write_bytes(b"saved weights")


class TrainingControlTest(unittest.TestCase):
    def runner(self, directory):
        runner = object.__new__(TrainingRunner)
        runner.config = SimpleNamespace(run_id=1, checkpoint_directory=directory)
        runner.control = SimpleNamespace(commands=queue.Queue())
        runner.agent = FakeAgent()
        runner.current_stage = 1
        runner.current_episode = 200
        runner.paused = False
        runner.finish_stage = False
        runner.waiting_for_stage = False
        runner._status = lambda *args: None
        return runner

    def test_pause_resume_and_explicit_stage_advance(self):
        with tempfile.TemporaryDirectory() as temp:
            runner = self.runner(Path(temp))
            runner.control.commands.put("PAUSE")
            runner.control.commands.put("RESUME")
            runner.control.commands.put("FINISH_STAGE")
            runner._control_point()
            self.assertFalse(runner.paused)
            self.assertTrue(runner.finish_stage)
            runner.control.commands.put("NEXT_STAGE")
            runner._await_next_stage()
            self.assertFalse(runner.waiting_for_stage)

    def test_end_save_and_discard_have_distinct_results(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            runner = self.runner(directory)
            with self.assertRaises(EndRun):
                runner._handle_control("END_SAVE")
            self.assertEqual((directory / "final.pt").read_bytes(), b"saved weights")
            (directory / "stage-1-final.pt").write_bytes(b"old weights")
            (directory / "episodes").mkdir()
            (directory / "episodes" / "trace.json").write_text("replay")
            with self.assertRaises(EndRun):
                runner._handle_control("END_DISCARD")
            self.assertEqual(list(directory.glob("*.pt")), [])
            self.assertTrue((directory / "episodes" / "trace.json").exists())


if __name__ == "__main__":
    unittest.main()
