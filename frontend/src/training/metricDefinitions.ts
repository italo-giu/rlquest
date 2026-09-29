export type MetricKey =
    | "reward"
    | "cumulativeSuccesses"
    | "rollingSuccessRate"
    | "staminaUsed"
    | "maxProgress"
    | "minGoalDistance"
    | "episodeDuration";

export type MetricDefinition = {
    key: MetricKey;
    label: string;
    unit?: string;
};

export const METRICS: MetricDefinition[] = [
    {
        key: "reward",
        label: "Episode Reward"
    },
    {
        key: "cumulativeSuccesses",
        label: "Cumulative Successes"
    },
    {
        key: "rollingSuccessRate",
        label: "Success Rate",
        unit: "%"
    },
    {
        key: "staminaUsed",
        label: "Stamina Used"
    },
    {
        key: "maxProgress",
        label: "Maximum Progress",
        unit: "%"
    },
    {
        key: "minGoalDistance",
        label: "Closest Distance to Goal"
    },
    {
        key: "episodeDuration",
        label: "Episode Duration",
        unit: "s"
    }
];