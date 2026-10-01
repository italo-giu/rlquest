import math

SENSOR_COUNT = 32
SENSOR_RANGE = 10.0

SENSOR_DIRECTIONS = tuple(
    (
        math.cos((i / SENSOR_COUNT) * math.pi * 2),
        math.sin((i / SENSOR_COUNT) * math.pi * 2)
    )
    for i in range(SENSOR_COUNT)
)