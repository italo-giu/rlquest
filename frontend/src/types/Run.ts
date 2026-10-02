export type ActivationName =
    | "relu"
    | "tanh"
    | "elu"
    | "leaky_relu"
    | "gelu"
    | "silu";


export type DenseLayerConfiguration = {
    units: number;
    activation: ActivationName;
};


export type NetworkConfiguration = {
    layers: DenseLayerConfiguration[];
};


export type Td3Configuration = {

    actorNetwork: NetworkConfiguration;
    criticNetwork: NetworkConfiguration;

    actorLearningRate: number;
    criticLearningRate: number;

    gamma: number;
    tau: number;

    batchSize: number;
    replayCapacity: number;
    learningStarts: number;
    maxEpisodeSteps: number;
    explorationNoise: number;

    policyNoise: number;
    noiseClip: number;

    policyDelay: number;
};


export type RewardConfiguration = {
    progress: number;
    goal: number;
    fall: number;
    timeout: number;
    step: number;
};


export type VisualizationConfiguration = {
    evaluationIntervalEpisodes: number;
    framesPerSecond: number;
};


export type StartRunRequest = {

    environment: string;

    episodes: number;

    seed: number;

    td3: Td3Configuration;

    rewards: RewardConfiguration;

    visualization:
        VisualizationConfiguration;
};


export type StartRunResponse = {
    runId: number;
    status: string;
};

export type Td3TrainingConfiguration = Omit<
    Td3Configuration,
    "actorNetwork" | "criticNetwork"
>;