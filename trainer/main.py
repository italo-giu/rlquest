import json
import time


for episode in range(1, 11):
    event = {
        "type": "EPISODE_COMPLETED",
        "episode": episode,
        "reward": -200 + episode * 10
    }

    print(json.dumps(event), flush=True)

    time.sleep(0.5)