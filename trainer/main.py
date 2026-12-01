import json
import sys

from training.config import RunConfig
from training.runner import TrainingRunner
from training.control import ControlChannel


def read_start_config() -> RunConfig:

    config_line = sys.stdin.readline()

    if not config_line:
        raise RuntimeError(
            "Trainer did not receive a start command"
        )

    return RunConfig.from_dict(
        json.loads(config_line)
    )


def main() -> None:

    config = read_start_config()

    TrainingRunner(
        config,
        ControlChannel()
    ).run()


if __name__ == "__main__":
    main()
