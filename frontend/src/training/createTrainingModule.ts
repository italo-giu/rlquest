import type {
    NewEnvironmentTrainingModule
} from "../types/Curriculum";

import type {
    EnvironmentSummary
} from "../types/Environment";

import {
    DEFAULT_COMPLETION_CONFIGURATION,
    DEFAULT_MONITORING_CONFIGURATION,
    DEFAULT_REWARD_CONFIGURATION,
    DEFAULT_TD3_TRAINING
} from "./trainingDefaults";

export function createTrainingModule(
    environment: EnvironmentSummary
): NewEnvironmentTrainingModule {
    return {
        name: environment.name,

        environment: environment.name,
        environmentId: environment.id,
        environmentVersionId:
            environment.latestVersionId,
        environmentType:
            environment.environmentType,
        environmentVersion:
            environment.latestVersion,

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