import type {
    RewardConfiguration,
    Td3TrainingConfiguration
} from "../types/Run";

import type {
    StageCompletionConfiguration,
    StageMonitoringConfiguration
} from "../types/Curriculum";

export const DEFAULT_REWARD_CONFIGURATION: RewardConfiguration = {
    progress: 2.0,
    goal: 10.0,
    fall: -2.0,
    timeout: -2.0,
    step: -0.0005
};

export const DEFAULT_TD3_TRAINING: Td3TrainingConfiguration = {
    actorLearningRate: 0.0003,
    criticLearningRate: 0.0003,

    gamma: 0.99,
    tau: 0.005,

    batchSize: 256,
    replayCapacity: 100000,
    learningStarts: 2000,

    explorationNoise: 0.1,
    policyNoise: 0.2,
    noiseClip: 0.5,

    policyDelay: 2,

    maxEpisodeSteps: 350
};

export const DEFAULT_MONITORING_CONFIGURATION: StageMonitoringConfiguration = {
    evaluationIntervalEpisodes: 50,
    framesPerSecond: 60
};

export const DEFAULT_COMPLETION_CONFIGURATION: StageCompletionConfiguration = {
    successRateThreshold: 0.9,
    evaluationEpisodes: 20,
    maxTrainingEpisodes: 500
};