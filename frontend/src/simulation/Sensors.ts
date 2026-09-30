export type SensorDirection = {
    x: number;
    y: number;
};

export type SensorReading = {
    direction: SensorDirection;
    distance: number;
};

export const SENSOR_RANGE = 5;

function normalize(
    x: number,
    y: number
): SensorDirection {
    const length = Math.sqrt(x * x + y * y);

    return {
        x: x / length,
        y: y / length
    };
}

export const SENSOR_DIRECTIONS: SensorDirection[] = [
    normalize(1, 0),
    normalize(-1, 0),

    normalize(0, 1),
    normalize(0, -1),

    normalize(1, 1),
    normalize(-1, 1),

    normalize(1, -1),
    normalize(-1, -1)
];