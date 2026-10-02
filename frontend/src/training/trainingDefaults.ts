import type {
    RewardConfiguration,
    Td3Configuration,
    VisualizationConfiguration
} from "../types/Run";


export const DEFAULT_TD3_CONFIGURATION:
    Td3Configuration = {

    actorNetwork: {
        layers: [
            {
                units: 64,
                activation: "relu"
            },
            {
                units: 64,
                activation: "relu"
            }
        ]
    },

    criticNetwork: {
        layers: [
            {
                units: 64,
                activation: "relu"
            },
            {
                units: 64,
                activation: "relu"
            }
        ]
    },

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

    policyDelay: 2
};


export const DEFAULT_REWARD_CONFIGURATION:
    RewardConfiguration = {

    progress: 2.0,
    goal: 10.0,
    fall: -2.0,
    timeout: -2.0,
    step: -0.0005
};


export const DEFAULT_VISUALIZATION_CONFIGURATION:
    VisualizationConfiguration = {

    evaluationIntervalEpisodes: 50,
    framesPerSecond: 60
};