import {
    type FormEvent,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import NetworkArchitectureEditor
    from "../components/model/NetworkArchitectureEditor";

import {
    createModel
} from "../services/models";

import type {
    NetworkConfiguration
} from "../types/Run";

import "./CreateModelPage.css";

const DEFAULT_NETWORK: NetworkConfiguration = {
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
};

function CreateModelPage() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [observationSize, setObservationSize] = useState(37);
    const [actionSize, setActionSize] = useState(2);

    const [actorNetwork, setActorNetwork] =
        useState<NetworkConfiguration>(
            copyNetwork(DEFAULT_NETWORK)
        );

    const [criticNetwork, setCriticNetwork] =
        useState<NetworkConfiguration>(
            copyNetwork(DEFAULT_NETWORK)
        );

    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (trimmedName.length === 0 || creating) {
            return;
        }

        if (observationSize <= 0 || actionSize <= 0) {
            setError(
                "Observation size and action size must be greater than zero."
            );

            return;
        }

        if (
            hasInvalidLayers(actorNetwork)
            || hasInvalidLayers(criticNetwork)
        ) {
            setError(
                "Every hidden layer must contain at least one unit."
            );

            return;
        }

        setCreating(true);
        setError(null);

        try {
            const created = await createModel({
                name: trimmedName,
                algorithm: "TD3",
                observationSize,
                actionSize,

                td3: {
                    actorNetwork,
                    criticNetwork
                }
            });

            navigate(`/models/${created.id}`);
        } catch (createError) {
            setError(
                getErrorMessage(
                    createError,
                    "Could not create model."
                )
            );
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="create-model-page">
            <header className="create-model-header">
                <div>
                    <button
                        type="button"
                        className="create-model-back"
                        onClick={() => navigate("/models")}
                    >
                        ← Models
                    </button>

                    <p className="eyebrow">
                        NEW MODEL
                    </p>

                    <h1>
                        Create neural network
                    </h1>

                    <p className="page-description">
                        Define the architecture once. After
                        creation, this model cannot be edited.
                    </p>
                </div>
            </header>

            {error && (
                <div className="create-model-error">
                    {error}
                </div>
            )}

            <form
                className="create-model-form"
                onSubmit={handleSubmit}
            >
                <section className="model-basic-configuration">
                    <div className="model-configuration-heading">
                        <span className="section-label">
                            MODEL
                        </span>

                        <h2>
                            Definition
                        </h2>
                    </div>

                    <div className="model-basic-fields">
                        <label className="model-field model-name-field">
                            <span>Name</span>

                            <input
                                type="text"
                                value={name}
                                placeholder="Platformer TD3"
                                onChange={event =>
                                    setName(event.target.value)
                                }
                            />
                        </label>

                        <label className="model-field">
                            <span>Algorithm</span>

                            <input
                                type="text"
                                value="TD3"
                                disabled
                            />
                        </label>

                        <label className="model-field">
                            <span>Observation size</span>

                            <input
                                type="number"
                                min={1}
                                step={1}
                                value={observationSize}
                                onChange={event =>
                                    setObservationSize(
                                        Number(event.target.value)
                                    )
                                }
                            />
                        </label>

                        <label className="model-field">
                            <span>Action size</span>

                            <input
                                type="number"
                                min={1}
                                step={1}
                                value={actionSize}
                                onChange={event =>
                                    setActionSize(
                                        Number(event.target.value)
                                    )
                                }
                            />
                        </label>
                    </div>
                </section>

                <NetworkArchitectureEditor
                    title="Actor network"
                    description={
                        "Hidden layers used by the TD3 policy network. The final action output layer is created automatically."
                    }
                    inputLabel={`${observationSize} observations`}
                    outputLabel={`${actionSize} actions`}
                    value={actorNetwork}
                    onChange={setActorNetwork}
                />

                <NetworkArchitectureEditor
                    title="Critic network"
                    description={
                        "Hidden layers used by the TD3 Q networks. TD3 creates two critics automatically."
                    }
                    inputLabel={
                        `${observationSize} observations + ${actionSize} actions`
                    }
                    outputLabel="1 Q value"
                    value={criticNetwork}
                    onChange={setCriticNetwork}
                />

                <footer className="create-model-footer">
                    <div>
                        <strong>
                            Architecture is permanent
                        </strong>

                        <span>
                            To use another architecture,
                            create another model.
                        </span>
                    </div>

                    <button
                        type="submit"
                        className="create-model-submit"
                        disabled={
                            creating
                            || name.trim().length === 0
                        }
                    >
                        {creating
                            ? "Creating..."
                            : "Create Model"}
                    </button>
                </footer>
            </form>
        </div>
    );
}

function copyNetwork(
    network: NetworkConfiguration
): NetworkConfiguration {
    return {
        layers: network.layers.map(layer => ({
            ...layer
        }))
    };
}

function hasInvalidLayers(
    network: NetworkConfiguration
): boolean {
    return (
        network.layers.length === 0
        || network.layers.some(
            layer => layer.units <= 0
        )
    );
}

function getErrorMessage(
    error: unknown,
    fallback: string
): string {
    if (error instanceof Error) {
        return error.message;
    }

    return fallback;
}

export default CreateModelPage;