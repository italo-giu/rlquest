import type {
    ActivationName,
    NetworkConfiguration
} from "./Run";

export type ModelAlgorithm = "TD3";

export type Td3ModelConfiguration = {
    actorNetwork: NetworkConfiguration;
    criticNetwork: NetworkConfiguration;
};

export type ModelSummary = {
    id: number;
    name: string;
    algorithm: ModelAlgorithm;
    observationSize: number;
    actionSize: number;
    td3: Td3ModelConfiguration;
    createdAt: string;
};

export type CreateModelRequest = {
    name: string;
    algorithm: ModelAlgorithm;
    observationSize: number;
    actionSize: number;
    td3: Td3ModelConfiguration;
};

export const MODEL_ACTIVATIONS: ActivationName[] = [
    "relu",
    "tanh",
    "elu",
    "leaky_relu",
    "gelu",
    "silu"
];