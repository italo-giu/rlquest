import type {
    CreateCurriculumRequest,
    CurriculumSummary,
    EnvironmentTrainingModule,
    NewEnvironmentTrainingModule
} from "../types/Curriculum";

import type {
    EnvironmentType
} from "../types/Environment";

const API_URL = "http://localhost:8080/api/curricula";

type EnvironmentReferenceDto = {
    environmentId: number;
    environmentVersionId: number;
    name: string;
    type: EnvironmentType;
    version: number;
};

type CurriculumStageDto = {
    id: number;
    position: number;
    name: string;

    environment: EnvironmentReferenceDto;

    rewardConfig: {
        progress: number;
        goal: number;
        fall: number;
        timeout: number;
        step: number;
    };

    trainingConfig: {
        actorLearningRate: number;
        criticLearningRate: number;
        gamma: number;
        tau: number;
        batchSize: number;
        replayCapacity: number;
        learningStarts: number;
        explorationNoise: number;
        policyNoise: number;
        noiseClip: number;
        policyDelay: number;
        maxEpisodeSteps: number;
    };

    evaluationConfig: {
        intervalEpisodes: number;
        episodes: number;
        deterministic: boolean;
    };

    visualizationConfig: {
        enabled: boolean;
        framesPerSecond: number;
    };

    completionConfig: {
        metric: "SUCCESS_RATE";
        threshold: number;
        maxTrainingEpisodes: number;
    };

    createdAt: string;
    updatedAt: string;
};

type CurriculumStageRequestDto = {
    name: string;
    environmentVersionId: number;

    rewardConfig: CurriculumStageDto["rewardConfig"];
    trainingConfig: CurriculumStageDto["trainingConfig"];
    evaluationConfig: CurriculumStageDto["evaluationConfig"];
    visualizationConfig: CurriculumStageDto["visualizationConfig"];
    completionConfig: CurriculumStageDto["completionConfig"];
};

type EditableStage =
    | EnvironmentTrainingModule
    | NewEnvironmentTrainingModule;

export async function getCurricula(): Promise<CurriculumSummary[]> {
    const response = await fetch(API_URL);

    return readJson(
        response,
        "Could not load curricula"
    );
}

export async function getCurriculum(
    id: number
): Promise<CurriculumSummary> {
    const response = await fetch(
        `${API_URL}/${id}`
    );

    return readJson(
        response,
        "Could not load curriculum"
    );
}

export async function createCurriculum(
    request: CreateCurriculumRequest
): Promise<CurriculumSummary> {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
    });

    return readJson(
        response,
        "Could not create curriculum"
    );
}

export async function getCurriculumStages(
    curriculumId: number
): Promise<EnvironmentTrainingModule[]> {
    const response = await fetch(
        `${API_URL}/${curriculumId}/stages`
    );

    const stages = await readJson<CurriculumStageDto[]>(
        response,
        "Could not load curriculum stages"
    );

    return stages.map(fromStageDto);
}

export async function createCurriculumStage(
    curriculumId: number,
    stage: NewEnvironmentTrainingModule
): Promise<EnvironmentTrainingModule> {
    const response = await fetch(
        `${API_URL}/${curriculumId}/stages`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                toStageRequestDto(stage)
            )
        }
    );

    const created = await readJson<CurriculumStageDto>(
        response,
        "Could not create curriculum stage"
    );

    return fromStageDto(created);
}

export async function updateCurriculumStage(
    curriculumId: number,
    stage: EnvironmentTrainingModule
): Promise<EnvironmentTrainingModule> {
    const response = await fetch(
        `${API_URL}/${curriculumId}/stages/${stage.id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                toStageRequestDto(stage)
            )
        }
    );

    const updated = await readJson<CurriculumStageDto>(
        response,
        "Could not update curriculum stage"
    );

    return fromStageDto(updated);
}

export async function deleteCurriculumStage(
    curriculumId: number,
    stageId: number
): Promise<void> {
    const response = await fetch(
        `${API_URL}/${curriculumId}/stages/${stageId}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error(
            `Could not delete curriculum stage (${response.status})`
        );
    }
}

function toStageRequestDto(
    stage: EditableStage
): CurriculumStageRequestDto {
    return {
        name: stage.name,

        environmentVersionId:
            stage.environmentVersionId,

        rewardConfig: {
            ...stage.rewards
        },

        trainingConfig: {
            ...stage.training
        },

        evaluationConfig: {
            intervalEpisodes:
                stage.monitoring.evaluationIntervalEpisodes,

            episodes:
                stage.completion.evaluationEpisodes,

            deterministic: true
        },

        visualizationConfig: {
            enabled: true,

            framesPerSecond:
                stage.monitoring.framesPerSecond
        },

        completionConfig: {
            metric: "SUCCESS_RATE",

            threshold:
                stage.completion.successRateThreshold,

            maxTrainingEpisodes:
                stage.completion.maxTrainingEpisodes
        }
    };
}

function fromStageDto(
    stage: CurriculumStageDto
): EnvironmentTrainingModule {
    return {
        id: stage.id,
        position: stage.position,
        name: stage.name,

        environment:
            stage.environment.name,

        environmentId:
            stage.environment.environmentId,

        environmentVersionId:
            stage.environment.environmentVersionId,

        environmentType:
            stage.environment.type,

        environmentVersion:
            stage.environment.version,

        rewards: {
            ...stage.rewardConfig
        },

        training: {
            ...stage.trainingConfig
        },

        monitoring: {
            evaluationIntervalEpisodes:
                stage.evaluationConfig.intervalEpisodes,

            framesPerSecond:
                stage.visualizationConfig.framesPerSecond
        },

        completion: {
            successRateThreshold:
                stage.completionConfig.threshold,

            evaluationEpisodes:
                stage.evaluationConfig.episodes,

            maxTrainingEpisodes:
                stage.completionConfig.maxTrainingEpisodes
        },

        createdAt: stage.createdAt,
        updatedAt: stage.updatedAt
    };
}

async function readJson<T>(
    response: Response,
    message: string
): Promise<T> {
    if (!response.ok) {
        let serverMessage = "";

        try {
            const body = await response.json() as {
                message?: string;
            };

            if (body.message) {
                serverMessage = `: ${body.message}`;
            }
        } catch {
            // Response did not contain JSON.
        }

        throw new Error(
            `${message} (${response.status})${serverMessage}`
        );
    }

    return response.json() as Promise<T>;
}

export async function setCurriculumModel(
    curriculumId: number,
    modelId: number
): Promise<void> {
    const response = await fetch(
        `http://localhost:8080/api/curricula/${curriculumId}/model`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                modelId
            })
        }
    );

    if (!response.ok) {
        let serverMessage = "";

        try {
            const body = await response.json() as {
                message?: string;
            };

            if (body.message) {
                serverMessage = `: ${body.message}`;
            }
        } catch {
            // Response did not contain JSON.
        }

        throw new Error(
            `Could not select model (${response.status})${serverMessage}`
        );
    }
}