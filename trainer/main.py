import json
import sys
import time

config_line = sys.stdin.readline() #Reads the input sent by the sendStartCommand(process, command); java
config = json.loads(config_line) #JSON -> Python object

run_id = config["runId"]
environment = config["environment"]
episodes = config["episodes"]
learning_rate = config["learningRate"]
gamma = config["gamma"]


for episode in range(1, episodes + 1):

    event = {
        "type": "EPISODE_COMPLETED",
        "runId": run_id,
        "episode": episode,
        "reward": -200 + episode * 10
    }

    print(json.dumps(event), flush=True)

    time.sleep(0.5)