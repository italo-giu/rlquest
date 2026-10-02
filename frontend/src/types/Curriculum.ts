import type { EnvironmentType } from "./Environment";
import type {
    RewardConfiguration,
    Td3TrainingConfiguration
} from "./Run";

export type StageMonitoringConfiguration = {
    evaluationIntervalEpisodes: number;
    framesPerSecond: number;
};

export type StageCompletionConfiguration = {
    successRateThreshold: number;
    evaluationEpisodes: number;
    maxTrainingEpisodes: number;
};

export type EnvironmentTrainingModule = {
    id: number;
    position: number;

    name: string;

    environment: string;
    environmentId: number;
    environmentVersionId: number;
    environmentType: EnvironmentType;
    environmentVersion: number;

    rewards: RewardConfiguration;
    training: Td3TrainingConfiguration;
    monitoring: StageMonitoringConfiguration;
    completion: StageCompletionConfiguration;

    createdAt: string;
    updatedAt: string;
};

export type NewEnvironmentTrainingModule = Omit<
    EnvironmentTrainingModule,
    "id" | "position" | "createdAt" | "updatedAt"
>;

export type CurriculumSummary = {
    id: number;
    name: string;
    modelId: number | null;
    stageCount: number;
    createdAt: string;
    updatedAt: string;
};

export type CurriculumDefinition = CurriculumSummary & {
    modules: EnvironmentTrainingModule[];
};

export type CreateCurriculumRequest = {
    name: string;
};