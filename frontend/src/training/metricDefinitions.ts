export type MetricKey =
    | "reward"
    | "cumulativeSuccesses"
    | "rollingSuccessRate"
    | "maxProgress"
    | "minGoalDistance"
    | "episodeDuration"
    | "criticLoss"
    | "actorLoss"
    | "replaySize"
    | "totalSteps";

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
    },
    {
    key: "criticLoss",
    label: "Critic Loss"
    },
    {
        key: "actorLoss",
        label: "Actor Loss"
    },
    {
        key: "replaySize",
        label: "Replay Buffer Size"
    },
    {
        key: "totalSteps",
        label: "Environment Steps"
    }
];