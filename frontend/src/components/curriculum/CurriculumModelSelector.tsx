import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    getModels
} from "../../services/models";

import {
    setCurriculumModel
} from "../../services/curricula";

import type {
    ModelSummary
} from "../../types/Model";

import "./CurriculumModelSelector.css";

type Props = {
    curriculumId: number;
    modelId: number | null;

    onModelSelected: (
        model: ModelSummary
    ) => void;
};

function CurriculumModelSelector({
    curriculumId,
    modelId,
    onModelSelected
}: Props) {
    const navigate = useNavigate();

    const [models, setModels] =
        useState<ModelSummary[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [open, setOpen] =
        useState(false);

    const [selectedModelId, setSelectedModelId] =
        useState<number | null>(
            modelId
        );

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const loaded = await getModels();

                if (!cancelled) {
                    setModels(loaded);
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

    useEffect(() => {
        setSelectedModelId(modelId);
    }, [modelId]);

    const currentModel = useMemo(
        () =>
            models.find(
                model => model.id === modelId
            ) ?? null,
        [
            models,
            modelId
        ]
    );

    const pendingModel = useMemo(
        () =>
            models.find(
                model =>
                    model.id
                    === selectedModelId
            ) ?? null,
        [
            models,
            selectedModelId
        ]
    );

    function openSelector() {
        setSelectedModelId(modelId);
        setError(null);
        setOpen(true);
    }

    function closeSelector() {
        if (saving) {
            return;
        }

        setOpen(false);
        setSelectedModelId(modelId);
    }

    async function saveSelection() {
        if (
            selectedModelId === null
            || pendingModel === null
            || saving
        ) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            await setCurriculumModel(
                curriculumId,
                selectedModelId
            );

            onModelSelected(
                pendingModel
            );

            setOpen(false);
        } catch (saveError) {
            setError(
                getErrorMessage(
                    saveError,
                    "Could not select model."
                )
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <section className="curriculum-model">
                <div className="curriculum-model-info">
                    <span className="section-label">
                        MODEL
                    </span>

                    {currentModel ? (
                        <>
                            <h2>
                                {currentModel.name}
                            </h2>

                            <p>
                                {currentModel.algorithm}
                                {" · "}
                                {
                                    currentModel
                                        .observationSize
                                }
                                {" observations · "}
                                {
                                    currentModel
                                        .actionSize
                                }
                                {" actions"}
                            </p>

                            <div className="curriculum-model-networks">
                                <span>
                                    Actor{" "}
                                    <strong>
                                        {formatNetwork(
                                            currentModel
                                                .td3
                                                .actorNetwork
                                                .layers
                                                .map(
                                                    layer =>
                                                        layer.units
                                                )
                                        )}
                                    </strong>
                                </span>

                                <span>
                                    Critic{" "}
                                    <strong>
                                        {formatNetwork(
                                            currentModel
                                                .td3
                                                .criticNetwork
                                                .layers
                                                .map(
                                                    layer =>
                                                        layer.units
                                                )
                                        )}
                                    </strong>
                                </span>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2>
                                No model selected
                            </h2>

                            <p>
                                Choose the neural network
                                that will train through every
                                stage of this curriculum.
                            </p>
                        </>
                    )}

                    {error && (
                        <p className="curriculum-model-error">
                            {error}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={openSelector}
                    disabled={loading}
                >
                    {loading
                        ? "Loading..."
                        : currentModel
                            ? "Change model"
                            : "Select model"}
                </button>
            </section>

            {open && (
                <div
                    className="model-selector-backdrop"
                    onMouseDown={closeSelector}
                >
                    <div
                        className="model-selector-modal"
                        onMouseDown={event =>
                            event.stopPropagation()
                        }
                    >
                        <div className="model-selector-heading">
                            <span className="section-label">
                                CURRICULUM MODEL
                            </span>

                            <h2>
                                Select model
                            </h2>

                            <p>
                                The same model will continue
                                training through every stage
                                of this curriculum.
                            </p>
                        </div>

                        {models.length === 0 ? (
                            <div className="model-selector-empty">
                                <p>
                                    You do not have any
                                    models yet.
                                </p>

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() =>
                                        navigate(
                                            "/models/new"
                                        )
                                    }
                                >
                                    Create model
                                </button>
                            </div>
                        ) : (
                            <div className="model-selector-list">
                                {models.map(model => (
                                    <button
                                        key={model.id}
                                        type="button"
                                        className={
                                            selectedModelId
                                            === model.id
                                                ? "model-selector-option selected"
                                                : "model-selector-option"
                                        }
                                        onClick={() =>
                                            setSelectedModelId(
                                                model.id
                                            )
                                        }
                                    >
                                        <div>
                                            <strong>
                                                {model.name}
                                            </strong>

                                            <span>
                                                {
                                                    model
                                                        .algorithm
                                                }
                                                {" · "}
                                                {
                                                    model
                                                        .observationSize
                                                }
                                                {" obs · "}
                                                {
                                                    model
                                                        .actionSize
                                                }
                                                {" actions"}
                                            </span>
                                        </div>

                                        <div className="model-selector-architecture">
                                            <span>
                                                Actor
                                            </span>

                                            <strong>
                                                {formatNetwork(
                                                    model
                                                        .td3
                                                        .actorNetwork
                                                        .layers
                                                        .map(
                                                            layer =>
                                                                layer.units
                                                        )
                                                )}
                                            </strong>

                                            <span>
                                                Critic
                                            </span>

                                            <strong>
                                                {formatNetwork(
                                                    model
                                                        .td3
                                                        .criticNetwork
                                                        .layers
                                                        .map(
                                                            layer =>
                                                                layer.units
                                                        )
                                                )}
                                            </strong>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {error && (
                            <div className="model-selector-error">
                                {error}
                            </div>
                        )}

                        <div className="model-selector-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                disabled={saving}
                                onClick={closeSelector}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="model-selector-save"
                                disabled={
                                    saving
                                    || selectedModelId === null
                                    || selectedModelId === modelId
                                }
                                onClick={() => {
                                    void saveSelection();
                                }}
                            >
                                {saving
                                    ? "Saving..."
                                    : "Select model"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function formatNetwork(
    layers: number[]
): string {
    return layers.join(" → ");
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

export default CurriculumModelSelector;