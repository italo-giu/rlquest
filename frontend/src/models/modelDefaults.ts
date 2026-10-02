import type {
    Td3ModelConfiguration
} from "../types/Model";


export const DEFAULT_TD3_MODEL:
    Td3ModelConfiguration = {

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
    }
};