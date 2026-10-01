export type SensorDirection = {
    x: number;
    y: number;
};

export type SensorReading = {
    direction: SensorDirection;
    distance: number;
};

export const SENSOR_RANGE = 10;
export const SENSOR_COUNT = 32;

function createSensorDirections(): SensorDirection[] {
    const directions: SensorDirection[] = [];

    for (let i = 0; i < SENSOR_COUNT; i++) {
        const angle = (i / SENSOR_COUNT) * Math.PI * 2;

        directions.push({
            x: Math.cos(angle),
            y: Math.sin(angle)
        });
    }

    return directions;
}

export const SENSOR_DIRECTIONS = createSensorDirections();