import type {
    NetworkConfiguration
} from "./Run";


export type ModelAlgorithm = "TD3";


export type Td3ModelConfiguration = {
    actorNetwork: NetworkConfiguration;
    criticNetwork: NetworkConfiguration;
};


export type ModelSummary = {
    id: string;
    name: string;

    algorithm: ModelAlgorithm;

    td3: Td3ModelConfiguration;

    observationSize: number;
    actionSize: number;
};