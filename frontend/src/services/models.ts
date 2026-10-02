import type {
    ActivationName,
    DenseLayerConfiguration,
    NetworkConfiguration
} from "../types/Run";

import type {
    CreateModelRequest,
    ModelAlgorithm,
    ModelSummary,
    Td3ModelConfiguration
} from "../types/Model";

const API_URL = "http://localhost:8080/api/models";

type BackendActivationName =
    | "RELU"
    | "TANH"
    | "ELU"
    | "LEAKY_RELU"
    | "GELU"
    | "SILU";

type ModelDto = {
    id: number;
    name: string;
    algorithm: ModelAlgorithm;
    observationSize: number;
    actionSize: number;

    architectureConfig: {
        actorNetwork: {
            layers: {
                units: number;
                activation: BackendActivationName;
            }[];
        };

        criticNetwork: {
            layers: {
                units: number;
                activation: BackendActivationName;
            }[];
        };
    };

    createdAt: string;
};

type CreateModelDto = {
    name: string;
    algorithm: ModelAlgorithm;
    observationSize: number;
    actionSize: number;

    architectureConfig: {
        actorNetwork: {
            layers: {
                units: number;
                activation: BackendActivationName;
            }[];
        };

        criticNetwork: {
            layers: {
                units: number;
                activation: BackendActivationName;
            }[];
        };
    };
};

export async function getModels(): Promise<ModelSummary[]> {
    const response = await fetch(API_URL);

    const models = await readJson<ModelDto[]>(
        response,
        "Could not load models"
    );

    return models.map(fromDto);
}

export async function getModel(modelId: number): Promise<ModelSummary> {
    const response = await fetch(`${API_URL}/${modelId}`);

    const model = await readJson<ModelDto>(
        response,
        "Could not load model"
    );

    return fromDto(model);
}

export async function createModel(
    request: CreateModelRequest
): Promise<ModelSummary> {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(toCreateDto(request))
    });

    const created = await readJson<ModelDto>(
        response,
        "Could not create model"
    );

    return fromDto(created);
}

function toCreateDto(request: CreateModelRequest): CreateModelDto {
    return {
        name: request.name,
        algorithm: request.algorithm,
        observationSize: request.observationSize,
        actionSize: request.actionSize,

        architectureConfig: {
            actorNetwork: toNetworkDto(request.td3.actorNetwork),
            criticNetwork: toNetworkDto(request.td3.criticNetwork)
        }
    };
}

function toNetworkDto(network: NetworkConfiguration) {
    return {
        layers: network.layers.map(layer => ({
            units: layer.units,
            activation: toBackendActivation(layer.activation)
        }))
    };
}

function fromDto(model: ModelDto): ModelSummary {
    const td3: Td3ModelConfiguration = {
        actorNetwork: fromNetworkDto(
            model.architectureConfig.actorNetwork.layers
        ),

        criticNetwork: fromNetworkDto(
            model.architectureConfig.criticNetwork.layers
        )
    };

    return {
        id: model.id,
        name: model.name,
        algorithm: model.algorithm,
        observationSize: model.observationSize,
        actionSize: model.actionSize,
        td3,
        createdAt: model.createdAt
    };
}

function fromNetworkDto(
    layers: {
        units: number;
        activation: BackendActivationName;
    }[]
): NetworkConfiguration {
    return {
        layers: layers.map(
            (layer): DenseLayerConfiguration => ({
                units: layer.units,
                activation: fromBackendActivation(layer.activation)
            })
        )
    };
}

function toBackendActivation(
    activation: ActivationName
): BackendActivationName {
    switch (activation) {
        case "relu":
            return "RELU";

        case "tanh":
            return "TANH";

        case "elu":
            return "ELU";

        case "leaky_relu":
            return "LEAKY_RELU";

        case "gelu":
            return "GELU";

        case "silu":
            return "SILU";
    }
}

function fromBackendActivation(
    activation: BackendActivationName
): ActivationName {
    switch (activation) {
        case "RELU":
            return "relu";

        case "TANH":
            return "tanh";

        case "ELU":
            return "elu";

        case "LEAKY_RELU":
            return "leaky_relu";

        case "GELU":
            return "gelu";

        case "SILU":
            return "silu";
    }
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