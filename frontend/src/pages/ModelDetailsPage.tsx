import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    getModel
} from "../services/models";

import type {
    ActivationName,
    NetworkConfiguration
} from "../types/Run";

import type {
    ModelSummary
} from "../types/Model";

import "./ModelDetailsPage.css";

function ModelDetailsPage() {
    const navigate = useNavigate();
    const { modelId } = useParams();

    const parsedModelId = Number(modelId);

    const [model, setModel] =
        useState<ModelSummary | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        if (
            !Number.isInteger(parsedModelId)
            || parsedModelId <= 0
        ) {
            setError("Invalid model ID.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const loaded =
                    await getModel(parsedModelId);

                if (!cancelled) {
                    setModel(loaded);
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(
                        getErrorMessage(
                            loadError,
                            "Could not load model."
                        )
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
    }, [parsedModelId]);

    if (loading) {
        return (
            <div className="model-details-page">
                <div className="model-details-state">
                    Loading model...
                </div>
            </div>
        );
    }

    if (!model) {
        return (
            <div className="model-details-page">
                <div className="model-details-state error">
                    {error ?? "Model not found."}
                </div>
            </div>
        );
    }

    return (
        <div className="model-details-page">
            <header className="model-details-header">
                <button
                    type="button"
                    className="model-details-back"
                    onClick={() => navigate("/models")}
                >
                    ← Models
                </button>

                <p className="eyebrow">
                    MODEL
                </p>

                <h1>
                    {model.name}
                </h1>

                <p className="page-description">
                    Immutable neural network architecture.
                    This model cannot be modified after creation.
                </p>
            </header>

            <section className="model-details-overview">
                <Detail
                    label="Algorithm"
                    value={model.algorithm}
                />

                <Detail
                    label="Observations"
                    value={String(model.observationSize)}
                />

                <Detail
                    label="Actions"
                    value={String(model.actionSize)}
                />

                <Detail
                    label="Created"
                    value={formatDate(model.createdAt)}
                />
            </section>

            <div className="model-details-networks">
                <NetworkDetails
                    title="Actor"
                    input={`${model.observationSize} observations`}
                    output={`${model.actionSize} actions`}
                    network={model.td3.actorNetwork}
                />

                <NetworkDetails
                    title="Critic"
                    input={
                        `${model.observationSize} observations + ${model.actionSize} actions`
                    }
                    output="1 Q value"
                    network={model.td3.criticNetwork}
                />
            </div>
        </div>
    );
}

function Detail({
    label,
    value
}: {
    label: string;
    value: string;
}) {
    return (
        <div>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

function NetworkDetails({
    title,
    input,
    output,
    network
}: {
    title: string;
    input: string;
    output: string;
    network: NetworkConfiguration;
}) {
    return (
        <section className="model-network-details">
            <div className="model-network-heading">
                <span className="section-label">
                    NETWORK
                </span>

                <h2>{title}</h2>
            </div>

            <ArchitectureNode
                label="Input"
                value={input}
            />

            {network.layers.map((layer, index) => (
                <div key={index}>
                    <div className="model-network-arrow">
                        ↓
                    </div>

                    <ArchitectureNode
                        label={`Hidden ${index + 1}`}
                        value={
                            `${layer.units} · ${formatActivation(layer.activation)}`
                        }
                    />
                </div>
            ))}

            <div className="model-network-arrow">
                ↓
            </div>

            <ArchitectureNode
                label="Output"
                value={output}
            />
        </section>
    );
}

function ArchitectureNode({
    label,
    value
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="model-architecture-node">
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

function formatActivation(
    activation: ActivationName
): string {
    switch (activation) {
        case "relu":
            return "ReLU";

        case "tanh":
            return "Tanh";

        case "elu":
            return "ELU";

        case "leaky_relu":
            return "Leaky ReLU";

        case "gelu":
            return "GELU";

        case "silu":
            return "SiLU";
    }
}

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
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

export default ModelDetailsPage;