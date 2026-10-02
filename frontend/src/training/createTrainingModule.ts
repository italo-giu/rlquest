import type {
    NewEnvironmentTrainingModule
} from "../types/Curriculum";

import {
    DEFAULT_COMPLETION_CONFIGURATION,
    DEFAULT_MONITORING_CONFIGURATION,
    DEFAULT_REWARD_CONFIGURATION,
    DEFAULT_TD3_TRAINING
} from "./trainingDefaults";

export type AvailableEnvironment = "First Gap";

export function createTrainingModule(
    environment: AvailableEnvironment
): NewEnvironmentTrainingModule {
    switch (environment) {
        case "First Gap":
            return {
                name: "First Gap",

                environment: "First Gap",
                environmentKey: "first-gap",
                environmentVersion: 1,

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
}