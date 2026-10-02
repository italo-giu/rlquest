import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    getModels
} from "../services/models";

import type {
    ModelSummary
} from "../types/Model";

import "./ModelsPage.css";

function ModelsPage() {
    const navigate = useNavigate();

    const [models, setModels] = useState<ModelSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const loadedModels = await getModels();

                if (!cancelled) {
                    setModels(loadedModels);
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(
                        getErrorMessage(
                            loadError,
                            "Could not load models."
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
    }, []);

    return (
        <div className="models-page">
            <header className="models-header">
                <div>
                    <p className="eyebrow">
                        MODELS
                    </p>

                    <h1>
                        Neural Network Models
                    </h1>

                    <p className="page-description">
                        Create immutable model architectures
                        that can be trained through one or
                        more curricula.
                    </p>
                </div>

                <button
                    type="button"
                    className="create-model-button"
                    onClick={() => navigate("/models/new")}
                >
                    + New Model
                </button>
            </header>

            {error && (
                <div className="models-error">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="models-state">
                    Loading models...
                </div>
            ) : models.length === 0 ? (
                <div className="models-empty">
                    <h2>
                        No models yet
                    </h2>

                    <p>
                        Create your first neural network
                        architecture.
                    </p>

                    <button
                        type="button"
                        className="create-model-button"
                        onClick={() => navigate("/models/new")}
                    >
                        Create model
                    </button>
                </div>
            ) : (
                <div className="models-grid">
                    {models.map(model => (
                        <ModelCard
                            key={model.id}
                            model={model}
                            onClick={() =>
                                navigate(`/models/${model.id}`)
                            }
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

type ModelCardProps = {
    model: ModelSummary;
    onClick: () => void;
};

function ModelCard({
    model,
    onClick
}: ModelCardProps) {
    return (
        <button
            type="button"
            className="model-card"
            onClick={onClick}
        >
            <div className="model-card-top">
                <span className="model-algorithm">
                    {model.algorithm}
                </span>

                <span className="model-card-arrow">
                    →
                </span>
            </div>

            <div className="model-card-main">
                <h2>
                    {model.name}
                </h2>

                <p>
                    Immutable neural network architecture
                </p>
            </div>

            <div className="model-network-summary">
                <NetworkSummary
                    label="Actor"
                    layers={model.td3.actorNetwork.layers.map(
                        layer => layer.units
                    )}
                />

                <NetworkSummary
                    label="Critic"
                    layers={model.td3.criticNetwork.layers.map(
                        layer => layer.units
                    )}
                />
            </div>

            <div className="model-card-stats">
                <div>
                    <span>Observations</span>
                    <strong>{model.observationSize}</strong>
                </div>

                <div>
                    <span>Actions</span>
                    <strong>{model.actionSize}</strong>
                </div>

                <div>
                    <span>Created</span>
                    <strong>{formatDate(model.createdAt)}</strong>
                </div>
            </div>
        </button>
    );
}

function NetworkSummary({
    label,
    layers
}: {
    label: string;
    layers: number[];
}) {
    return (
        <div>
            <span>{label}</span>

            <strong>
                {layers.join(" → ")}
            </strong>
        </div>
    );
}

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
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

export default ModelsPage;