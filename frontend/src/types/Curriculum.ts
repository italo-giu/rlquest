import type {
    RewardConfiguration,
    Td3TrainingConfiguration,
    VisualizationConfiguration
} from "./Run";


export type StageCompletionConfiguration = {
    successRateThreshold: number;
    evaluationEpisodes: number;
    maxTrainingEpisodes: number;
};


export type EnvironmentTrainingModule = {
    id: number;
    position: number;
    environment: string;
    rewards: RewardConfiguration;
    training: Td3TrainingConfiguration;
    monitoring: VisualizationConfiguration;
    completion: StageCompletionConfiguration;
};


export type CurriculumDefinition = {
    id: number;
    name: string;
    modelId: number | null;
    modules: EnvironmentTrainingModule[];
    createdAt: string;
    updatedAt: string;
};


export type CurriculumSummary = {
    id: number;
    name: string;
    modelId: number | null;
    stageCount: number;
    createdAt: string;
    updatedAt: string;
};


export type CreateCurriculumRequest = {
    name: string;
};


