export type Observation = {
    rays: number[]; // 8Ray valyues normaliezed from 0 to 1

    velocityX: number; //Agent velocity x
    velocityY: number; //Agent velocity y

    grounded: boolean; //If the agent is on the floor

    goalX: number; //position of goal
    goalY: number;
};

export function flattenObservation(observation: Observation): number[] {
    return [
        ...observation.rays,

        observation.velocityX,
        observation.velocityY,

        observation.grounded ? 1 : 0,

        observation.goalX,
        observation.goalY
    ];
}