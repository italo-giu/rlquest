import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import PlatformerGridEditor
    from "../components/environment/PlatformerGridEditor";

import {
    createEnvironmentVersion,
    getLatestEnvironmentVersion
} from "../services/environments";

import type {
    EnvironmentVersion,
    PlatformerEnvironmentConfiguration
} from "../types/Environment";

import "./PlatformerEnvironmentEditorPage.css";

function PlatformerEnvironmentEditorPage() {
    const navigate = useNavigate();

    const { environmentId } =
        useParams();

    const parsedEnvironmentId =
        Number(environmentId);

    const [
        environment,
        setEnvironment
    ] = useState<EnvironmentVersion | null>(
        null
    );

    const [
        config,
        setConfig
    ] = useState<PlatformerEnvironmentConfiguration | null>(
        null
    );

    const [dirty, setDirty] =
        useState(false);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        if (
            !Number.isInteger(parsedEnvironmentId)
            || parsedEnvironmentId <= 0
        ) {
            setError(
                "Invalid environment ID."
            );

            setLoading(false);

            return;
        }

        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const loaded =
                    await getLatestEnvironmentVersion(
                        parsedEnvironmentId
                    );

                if (cancelled) {
                    return;
                }

                setEnvironment(loaded);

                setConfig(
                    copyConfig(
                        loaded.config
                    )
                );

                setDirty(false);
            } catch (loadError) {
                if (!cancelled) {
                    setError(
                        getErrorMessage(
                            loadError,
                            "Could not load environment."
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
    }, [parsedEnvironmentId]);

    function updateConfig(
        updated: PlatformerEnvironmentConfiguration
    ) {
        setConfig(updated);
        setDirty(true);
    }

    function updateWidth(
        width: number
    ) {
        if (!config) {
            return;
        }

        updateConfig({
            ...config,
            width
        });
    }

    function updateHeight(
        height: number
    ) {
        if (!config) {
            return;
        }

        updateConfig({
            ...config,
            height
        });
    }

    function updateGridSize(
        gridSize: number
    ) {
        if (!config) {
            return;
        }

        updateConfig({
            ...config,
            gridSize
        });
    }

    function discardChanges() {
        if (!environment) {
            return;
        }

        setConfig(
            copyConfig(
                environment.config
            )
        );

        setDirty(false);
        setError(null);
    }

    async function save() {
        if (
            !environment
            || !config
            || saving
            || !dirty
        ) {
            return;
        }

        const validationError =
            validateConfiguration(config);

        if (validationError !== null) {
            setError(validationError);
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const saved =
                await createEnvironmentVersion(
                    environment.environmentId,
                    {
                        config
                    }
                );

            setEnvironment(saved);

            setConfig(
                copyConfig(
                    saved.config
                )
            );

            setDirty(false);
        } catch (saveError) {
            setError(
                getErrorMessage(
                    saveError,
                    "Could not save environment."
                )
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="environment-editor-page">
                <div className="environment-editor-state">
                    Loading environment...
                </div>
            </div>
        );
    }

    if (
        environment === null
        || config === null
    ) {
        return (
            <div className="environment-editor-page">
                <div className="environment-editor-state error">
                    {error ?? "Environment not found."}
                </div>
            </div>
        );
    }

    return (
        <div className="environment-editor-page">
            <header className="environment-editor-header">
                <div>
                    <button
                        type="button"
                        className="environment-back-button"
                        onClick={() =>
                            navigate(
                                "/environments"
                            )
                        }
                    >
                        ← Environments
                    </button>

                    <p className="eyebrow">
                        PLATFORMER ENVIRONMENT
                    </p>

                    <h1>
                        {environment.environmentName}
                    </h1>

                    <p className="page-description">
                        Editing from version{" "}
                        {environment.version}.
                        Saving creates a new immutable
                        version of this environment.
                    </p>
                </div>

                <div className="environment-editor-actions">
                    <button
                        type="button"
                        className="secondary-button"
                        disabled={
                            !dirty
                            || saving
                        }
                        onClick={
                            discardChanges
                        }
                    >
                        Discard
                    </button>

                    <button
                        type="button"
                        className="save-environment-button"
                        disabled={
                            !dirty
                            || saving
                        }
                        onClick={() => {
                            void save();
                        }}
                    >
                        {saving
                            ? "Saving..."
                            : `Save as v${
                                environment.version + 1
                            }`}
                    </button>
                </div>
            </header>

            {error && (
                <div className="environment-editor-error">
                    {error}
                </div>
            )}

            <div className="environment-editor-layout">
                <section className="environment-world-panel">
                    <div className="environment-panel-heading">
                        <div>
                            <span className="section-label">
                                WORLD
                            </span>

                            <h2>
                                Level layout
                            </h2>
                        </div>

                        <span
                            className={
                                dirty
                                    ? "environment-save-state dirty"
                                    : "environment-save-state"
                            }
                        >
                            {dirty
                                ? "Unsaved changes"
                                : `Version ${environment.version}`}
                        </span>
                    </div>

                    <PlatformerGridEditor
                        config={config}
                        onChange={
                            updateConfig
                        }
                    />
                </section>

                <aside className="environment-properties-panel">
                    <div className="environment-panel-heading">
                        <div>
                            <span className="section-label">
                                PROPERTIES
                            </span>

                            <h2>
                                Environment
                            </h2>
                        </div>
                    </div>

                    <div className="environment-property-fields">
                        <label className="environment-property-field">
                            <span>
                                Width
                            </span>

                            <input
                                type="number"
                                min={1}
                                step={1}
                                value={config.width}
                                onChange={event =>
                                    updateWidth(
                                        Number(
                                            event.target.value
                                        )
                                    )
                                }
                            />
                        </label>

                        <label className="environment-property-field">
                            <span>
                                Height
                            </span>

                            <input
                                type="number"
                                min={1}
                                step={1}
                                value={config.height}
                                onChange={event =>
                                    updateHeight(
                                        Number(
                                            event.target.value
                                        )
                                    )
                                }
                            />
                        </label>

                        <label className="environment-property-field">
                            <span>
                                Grid size
                            </span>

                            <select
                                value={config.gridSize}
                                onChange={event =>
                                    updateGridSize(
                                        Number(
                                            event.target.value
                                        )
                                    )
                                }
                            >
                                <option value={0.5}>
                                    0.5
                                </option>

                                <option value={1}>
                                    1
                                </option>

                                <option value={2}>
                                    2
                                </option>
                            </select>
                        </label>
                    </div>

                    <div className="environment-property-summary">
                        <div>
                            <span>
                                Spawn
                            </span>

                            <strong>
                                {formatCoordinate(
                                    config.spawn.x
                                )}
                                ,{" "}
                                {formatCoordinate(
                                    config.spawn.y
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Goal
                            </span>

                            <strong>
                                {formatCoordinate(
                                    config.goal.x
                                )}
                                ,{" "}
                                {formatCoordinate(
                                    config.goal.y
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Platforms
                            </span>

                            <strong>
                                {
                                    config
                                        .platforms
                                        .length
                                }
                            </strong>
                        </div>

                        <div>
                            <span>
                                World size
                            </span>

                            <strong>
                                {config.width}
                                {" × "}
                                {config.height}
                            </strong>
                        </div>
                    </div>

                    <div className="environment-editor-help">
                        <h3>
                            Controls
                        </h3>

                        <p>
                            <strong>
                                Platform
                            </strong>
                            {" — "}
                            click and drag across cells
                            to place a rectangle.
                        </p>

                        <p>
                            <strong>
                                Spawn
                            </strong>
                            {" — "}
                            click a grid cell to move the
                            agent spawn point.
                        </p>

                        <p>
                            <strong>
                                Goal
                            </strong>
                            {" — "}
                            click a grid cell to move the
                            goal.
                        </p>

                        <p>
                            <strong>
                                Erase
                            </strong>
                            {" — "}
                            click a platform to remove it.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}

function validateConfiguration(
    config: PlatformerEnvironmentConfiguration
): string | null {
    if (
        config.width <= 0
        || config.height <= 0
    ) {
        return "World width and height must be greater than zero.";
    }

    if (config.gridSize <= 0) {
        return "Grid size must be greater than zero.";
    }


    if (
        !pointInsideWorld(
            config.spawn.x,
            config.spawn.y,
            config
        )
    ) {
        return "The spawn point must be inside the world.";
    }

    if (
        !pointInsideWorld(
            config.goal.x,
            config.goal.y,
            config
        )
    ) {
        return "The goal must be inside the world.";
    }

    return null;
}

function pointInsideWorld(
    x: number,
    y: number,
    config: PlatformerEnvironmentConfiguration
): boolean {
    return (
        x >= 0
        && x <= config.width
        && y >= 0
        && y <= config.height
    );
}

function copyConfig(
    config: PlatformerEnvironmentConfiguration
): PlatformerEnvironmentConfiguration {
    return {
        ...config,

        spawn: {
            ...config.spawn
        },

        goal: {
            ...config.goal
        },

        platforms:
            config.platforms.map(
                platform => ({
                    ...platform
                })
            )
    };
}

function formatCoordinate(
    value: number
): string {
    return Number.isInteger(value)
        ? value.toString()
        : value.toFixed(1);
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

export default PlatformerEnvironmentEditorPage;