"""Commands read off stdin without advancing the simulator or sampling the policy."""

import json
import queue
import sys
import threading

from protocol import log


class ControlChannel:
    def __init__(self) -> None:
        self.commands: queue.Queue[str] = queue.Queue()
        threading.Thread(target=self._read, daemon=True).start()

    def _read(self) -> None:
        for line in sys.stdin:
            try:
                command = json.loads(line)["command"]
                if command in {"PAUSE", "RESUME", "SAVE_CHECKPOINT", "FINISH_STAGE",
                               "NEXT_STAGE", "END_SAVE", "END_DISCARD"}:
                    self.commands.put(command)
            except (ValueError, KeyError, TypeError) as error:
                log(f"Ignoring invalid trainer command: {error}")
