import type {
    RewardConfiguration,
    Td3TrainingConfiguration
} from "./Run";

export type TrainingRunStatus =
    | "PENDING"
    | "RUNNING"
    | "COMPLETED"
    | "FAILED"
    | "STOPPED";

export type TrainingRunStage = {
    id: number;
    position: number;
    name: string;

    environmentId: number;
    environmentVersionId: number;
    environmentVersion: number;

    rewardConfig: RewardConfiguration;
    trainingConfig: Td3TrainingConfiguration;

    evaluationConfig: {
        intervalEpisodes: number;
        episodes: number;
        deterministic: boolean;
    };

    visualizationConfig: {
        enabled: boolean;
        framesPerSecond: number;
    };

    completionConfig: {
        metric: "SUCCESS_RATE";
        threshold: number;
        maxTrainingEpisodes: number;
    };
};

export type TrainingRun = {
    id: number;
    curriculumId: number;
    modelId: number;

    status: TrainingRunStatus;

    createdAt: string;
    startedAt: string | null;
    finishedAt: string | null;

    stages: TrainingRunStage[];
};