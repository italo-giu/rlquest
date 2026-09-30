export type EpisodeMetrics = {
    reward: number;
    success: boolean;

    cumulativeSuccesses: number;
    rollingSuccessRate: number;

    staminaUsed: number;
    maxProgress: number;
    minGoalDistance: number;
    episodeDuration: number;
};


export type EpisodeMetricsPoint =
    EpisodeMetrics & {
        episode: number;
    };


export type TrainingEvent = {
    type: string;

    runId: number;
    episode: number;

    stageIndex: number;
    totalStages: number;
    stageName: string;

    elapsedSeconds: number;

    metrics: EpisodeMetrics;

    message: string;
    timestamp: string;
};