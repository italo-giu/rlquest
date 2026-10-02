import type {
    EnvironmentTrainingModule
} from "../types/Curriculum";

import {
    DEFAULT_COMPLETION_CONFIGURATION,
    DEFAULT_MONITORING_CONFIGURATION,
    DEFAULT_REWARD_CONFIGURATION,
    DEFAULT_TD3_TRAINING
} from "./trainingDefaults";


export function createTrainingModule(
    environment: string
): EnvironmentTrainingModule {

    return {
        id: crypto.randomUUID(),

        environment,

        rewards: {
            ...DEFAULT_REWARD_CONFIGURATION
        },

        training: {
            ...DEFAULT_TD3_TRAINING
        },

        monitoring: {
            ...DEFAULT_MONITORING_CONFIGURATION
        },

        completion: {
            ...DEFAULT_COMPLETION_CONFIGURATION
        }
    };
}