import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    createTrainingRun,
    startTrainingRun
} from "../services/trainingRuns";

import EnvironmentTrainingModuleEditor
    from "../components/curriculum/EnvironmentTrainingModuleEditor";

import {
    createCurriculumStage,
    deleteCurriculumStage,
    getCurriculum,
    getCurriculumStages,
    updateCurriculumStage
} from "../services/curricula";

import {
    getEnvironments
} from "../services/environments";

import CurriculumModelSelector
    from "../components/curriculum/CurriculumModelSelector";

import {
    createTrainingModule
} from "../training/createTrainingModule";

import type {
    CurriculumSummary,
    EnvironmentTrainingModule
} from "../types/Curriculum";

import type {
    EnvironmentSummary
} from "../types/Environment";

import "./CurriculumBuilderPage.css";

function CurriculumBuilderPage() {
    const { curriculumId } = useParams();
    const navigate = useNavigate();
    
    const [curriculum, setCurriculum] = useState<CurriculumSummary | null>(null);

    const [modules, setModules] = useState<EnvironmentTrainingModule[]>([]);

    const [environments, setEnvironments] = useState<EnvironmentSummary[]>([]);

    const [
        selectedEnvironmentId,
        setSelectedEnvironmentId
    ] = useState<number | null>(null);

    const [dirtyStageIds, setDirtyStageIds] =
        useState<Set<number>>(new Set());

    const [savingStageIds, setSavingStageIds] =
        useState<Set<number>>(new Set());

    const [addingStage, setAddingStage] =
        useState(false);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const parsedCurriculumId =
        Number(curriculumId);


    const [startingTraining, setStartingTraining] = useState(false);

    useEffect(() => {
        if (
            !Number.isInteger(parsedCurriculumId)
            || parsedCurriculumId <= 0
        ) {
            setError("Invalid curriculum ID.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const [
                    loadedCurriculum,
                    loadedStages,
                    loadedEnvironments
                ] = await Promise.all([
                    getCurriculum(
                        parsedCurriculumId
                    ),
                    getCurriculumStages(
                        parsedCurriculumId
                    ),
                    getEnvironments()
                ]);

                if (cancelled) {
                    return;
                }

                setCurriculum(
                    loadedCurriculum
                );

                setModules(
                    loadedStages
                );

                setEnvironments(
                    loadedEnvironments
                );

                setSelectedEnvironmentId(
                    loadedEnvironments[0]?.id
                    ?? null
                );

                setDirtyStageIds(
                    new Set()
                );
            } catch (loadError) {
                if (cancelled) {
                    return;
                }

                setError(
                    getErrorMessage(
                        loadError,
                        "Could not load curriculum."
                    )
                );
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
    }, [parsedCurriculumId]);

    function updateModule(
        updatedModule: EnvironmentTrainingModule
    ) {
        setModules(previous =>
            previous.map(module =>
                module.id === updatedModule.id
                    ? updatedModule
                    : module
            )
        );

        setDirtyStageIds(previous => {
            const updated = new Set(previous);

            updated.add(
                updatedModule.id
            );

            return updated;
        });
    }

    async function saveModule(
        stageId: number
    ) {
        const module = modules.find(
            item => item.id === stageId
        );

        if (!module) {
            return;
        }

        setSavingStageIds(previous => {
            const updated = new Set(previous);

            updated.add(stageId);

            return updated;
        });

        setError(null);

        try {
            const saved =
                await updateCurriculumStage(
                    parsedCurriculumId,
                    module
                );

            setModules(previous =>
                previous.map(item =>
                    item.id === saved.id
                        ? saved
                        : item
                )
            );

            setDirtyStageIds(previous => {
                const updated =
                    new Set(previous);

                updated.delete(stageId);

                return updated;
            });

            await refreshCurriculumSummary();
        } catch (saveError) {
            setError(
                getErrorMessage(
                    saveError,
                    "Could not save training stage."
                )
            );
        } finally {
            setSavingStageIds(previous => {
                const updated =
                    new Set(previous);

                updated.delete(stageId);

                return updated;
            });
        }
    }

    async function addModule() {
        if (selectedEnvironmentId === null) {
            return;
        }

        const environment =
            environments.find(
                item =>
                    item.id ===
                    selectedEnvironmentId
            );

        if (!environment) {
            return;
        }

        setAddingStage(true);
        setError(null);

        try {
            const draft =
                createTrainingModule(
                    environment
                );

            const created =
                await createCurriculumStage(
                    parsedCurriculumId,
                    draft
                );

            setModules(previous => [
                ...previous,
                created
            ]);

            await refreshCurriculumSummary();
        } catch (addError) {
            setError(
                getErrorMessage(
                    addError,
                    "Could not add training stage."
                )
            );
        } finally {
            setAddingStage(false);
        }
    }

    async function removeModule(
        stageId: number
    ) {
        setError(null);

        try {
            await deleteCurriculumStage(
                parsedCurriculumId,
                stageId
            );

            const [
                updatedCurriculum,
                updatedStages
            ] = await Promise.all([
                getCurriculum(
                    parsedCurriculumId
                ),
                getCurriculumStages(
                    parsedCurriculumId
                )
            ]);

            setCurriculum(
                updatedCurriculum
            );

            setModules(
                updatedStages
            );

            setDirtyStageIds(previous => {
                const updated =
                    new Set(previous);

                updated.delete(stageId);

                return updated;
            });
        } catch (removeError) {
            setError(
                getErrorMessage(
                    removeError,
                    "Could not remove training stage."
                )
            );
        }
    }

    async function refreshCurriculumSummary() {
        const updated =
            await getCurriculum(
                parsedCurriculumId
            );

        setCurriculum(updated);
    }

    async function startCurriculum() {
        if (
            startingTraining
            || curriculum === null
            || curriculum.modelId === null
            || modules.length === 0
        ) {
            return;
        }

        if (dirtyStageIds.size > 0) {
            setError(
                "Save all training stage changes before starting the curriculum."
            );
            return;
        }

        setStartingTraining(true);
        setError(null);

        try {
            const run = await createTrainingRun(
                parsedCurriculumId
            );

            await startTrainingRun(run.id);

            navigate(`/runs/${run.id}`);
        } catch (startError) {
            setError(
                getErrorMessage(
                    startError,
                    "Could not start curriculum."
                )
            );
        } finally {
            setStartingTraining(false);
        }
    }

    if (loading) {
        return (
            <div className="curriculum-builder">
                <div className="curricula-state">
                    Loading curriculum...
                </div>
            </div>
        );
    }

    if (error && curriculum === null) {
        return (
            <div className="curriculum-builder">
                <div className="curricula-state curricula-error">
                    {error}
                </div>
            </div>
        );
    }

    if (!curriculum) {
        return null;
    }

    return (
        <div className="curriculum-builder">
            <header className="curriculum-builder-header">
                <p className="eyebrow">
                    CURRICULUM
                </p>

                <h1>
                    {curriculum.name}
                </h1>

                <p className="page-description">
                    Train one model through a sequence of
                    environments, carrying what it learns
                    from one stage into the next.
                </p>
            </header>

                <CurriculumModelSelector
                    curriculumId={curriculum.id}
                    modelId={curriculum.modelId}
                    onModelSelected={model => {
                        setCurriculum(current => {
                            if (current === null) {
                                return null;
                            }

                            return {
                                ...current,
                                modelId: model.id
                            };
                        });
                    }}
                />

            <section className="curriculum-stages">
                <div className="section-heading">
                    <div>
                        <span className="section-label">
                            TRAINING SEQUENCE
                        </span>

                        <h2>
                            Environment training stages
                        </h2>

                        <p>
                            Each stage trains the same model
                            using its own environment, reward
                            function, training parameters and
                            completion criteria.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="curriculum-builder-error">
                        {error}
                    </div>
                )}

                {modules.length === 0 ? (
                    <div className="empty-training-stages">
                        <h3>
                            No training stages yet
                        </h3>

                        <p>
                            Add the first environment that
                            this model should learn.
                        </p>
                    </div>
                ) : (
                    <div className="training-stage-list">
                        {modules.map(
                            (module, index) => {
                                const dirty =
                                    dirtyStageIds.has(
                                        module.id
                                    );

                                const saving =
                                    savingStageIds.has(
                                        module.id
                                    );

                                return (
                                    <div
                                        className="training-stage-editor-wrapper"
                                        key={module.id}
                                    >
                                        <EnvironmentTrainingModuleEditor
                                            index={index}
                                            module={module}
                                            onChange={updateModule}
                                            onRemove={() => {
                                                void removeModule(
                                                    module.id
                                                );
                                            }}
                                        />

                                        <div className="training-stage-save-row">
                                            <span
                                                className={
                                                    dirty
                                                        ? "stage-save-state dirty"
                                                        : "stage-save-state"
                                                }
                                            >
                                                {dirty
                                                    ? "Unsaved changes"
                                                    : "Saved"}
                                            </span>

                                            <button
                                                type="button"
                                                className="secondary-button"
                                                disabled={
                                                    !dirty
                                                    || saving
                                                }
                                                onClick={() => {
                                                    void saveModule(
                                                        module.id
                                                    );
                                                }}
                                            >
                                                {saving
                                                    ? "Saving..."
                                                    : "Save changes"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                )}

                {environments.length > 0 ? (
                    <>
                        <label className="configuration-field">
                            <span>
                                Environment
                            </span>

                            <select
                                value={
                                    selectedEnvironmentId
                                    ?? ""
                                }
                                onChange={event =>
                                    setSelectedEnvironmentId(
                                        Number(
                                            event.target.value
                                        )
                                    )
                                }
                            >
                                {environments.map(
                                    environment => (
                                        <option
                                            key={environment.id}
                                            value={environment.id}
                                        >
                                            {environment.name}
                                            {" "}
                                            (v
                                            {environment.latestVersion}
                                            )
                                        </option>
                                    )
                                )}
                            </select>
                        </label>

                        <button
                            type="button"
                            className="add-training-stage"
                            disabled={
                                addingStage
                                || selectedEnvironmentId === null
                            }
                            onClick={() => {
                                void addModule();
                            }}
                        >
                            {addingStage
                                ? "Adding stage..."
                                : "+ Add training stage"}
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        className="add-training-stage"
                        disabled
                    >
                        No environments available
                    </button>
                )}
            </section>

            <footer className="curriculum-builder-footer">
                <div>
                    <span>
                        {modules.length}
                    </span>

                    {modules.length === 1
                        ? "training stage"
                        : "training stages"}
                </div>

                    <button
                        type="button"
                        className="start-training-button"
                        disabled={
                            startingTraining
                            || curriculum.modelId === null
                            || modules.length === 0
                            || dirtyStageIds.size > 0
                        }
                        onClick={() => {
                            void startCurriculum();
                        }}
                    >
                        {startingTraining
                            ? "Starting..."
                            : "Start Curriculum →"}
                    </button>
            </footer>
        </div>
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

export default CurriculumBuilderPage;
