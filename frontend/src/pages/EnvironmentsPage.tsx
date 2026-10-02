import {
    type FormEvent,
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    createEnvironment,
    getEnvironments
} from "../services/environments";

import type {
    EnvironmentSummary,
    PlatformerEnvironmentConfiguration
} from "../types/Environment";

import "./EnvironmentsPage.css";

const DEFAULT_PLATFORMER_CONFIG: PlatformerEnvironmentConfiguration = {
    width: 24,
    height: 10,
    gridSize: 1,

    spawn: {
        x: 1.5,
        y: 1.5
    },

    goal: {
        x: 22.5,
        y: 1.5
    },

    platforms: [],
};

function EnvironmentsPage() {
    const navigate = useNavigate();

    const [environments, setEnvironments] =
        useState<EnvironmentSummary[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [createModalOpen, setCreateModalOpen] =
        useState(false);

    const [newEnvironmentName, setNewEnvironmentName] =
        useState("");

    const [creating, setCreating] =
        useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const loaded = await getEnvironments();

                if (!cancelled) {
                    setEnvironments(loaded);
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(
                        getErrorMessage(
                            loadError,
                            "Could not load environments."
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

    function openEnvironment(environmentId: number) {
        navigate(
            `/environments/${environmentId}/edit`
        );
    }

    function openCreateModal() {
        setNewEnvironmentName("");
        setCreateModalOpen(true);
        setError(null);
    }

    function closeCreateModal() {
        if (creating) {
            return;
        }

        setCreateModalOpen(false);
        setNewEnvironmentName("");
    }

    async function handleCreate(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        const name = newEnvironmentName.trim();

        if (name.length === 0 || creating) {
            return;
        }

        setCreating(true);
        setError(null);

        try {
            const created = await createEnvironment({
                name,
                environmentType: "PLATFORMER",
                config: copyConfig(
                    DEFAULT_PLATFORMER_CONFIG
                )
            });

            navigate(
                `/environments/${created.environmentId}/edit`
            );
        } catch (createError) {
            setError(
                getErrorMessage(
                    createError,
                    "Could not create environment."
                )
            );
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="environments-page">
            <header className="environments-header">
                <div>
                    <p className="eyebrow">
                        ENVIRONMENTS
                    </p>

                    <h1>
                        Environment Library
                    </h1>

                    <p className="page-description">
                        Build and manage the worlds your
                        agents can train in. Environments
                        exist independently from curricula
                        and can be reused across training
                        stages.
                    </p>
                </div>

                <button
                    type="button"
                    className="create-environment-button"
                    onClick={openCreateModal}
                >
                    + New Environment
                </button>
            </header>

            {error && (
                <div className="environments-error">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="environments-state">
                    Loading environments...
                </div>
            ) : environments.length === 0 ? (
                <div className="environments-empty">
                    <div className="environments-empty-icon" />

                    <h2>
                        No environments yet
                    </h2>

                    <p>
                        Create your first platformer world
                        and start building its layout.
                    </p>

                    <button
                        type="button"
                        className="create-environment-button"
                        onClick={openCreateModal}
                    >
                        Create environment
                    </button>
                </div>
            ) : (
                <div className="environments-grid">
                    {environments.map(environment => (
                        <EnvironmentCard
                            key={environment.id}
                            environment={environment}
                            onClick={() =>
                                openEnvironment(
                                    environment.id
                                )
                            }
                        />
                    ))}
                </div>
            )}

            {createModalOpen && (
                <div
                    className="environment-modal-backdrop"
                    onMouseDown={closeCreateModal}
                >
                    <form
                        className="environment-modal"
                        onSubmit={handleCreate}
                        onMouseDown={event =>
                            event.stopPropagation()
                        }
                    >
                        <div className="environment-modal-heading">
                            <p className="eyebrow">
                                NEW ENVIRONMENT
                            </p>

                            <h2>
                                Create platformer world
                            </h2>

                            <p>
                                A blank 24 × 10 world will
                                be created. You can build the
                                level in the editor afterwards.
                            </p>
                        </div>

                        <label className="environment-name-field">
                            <span>
                                Name
                            </span>

                            <input
                                autoFocus
                                type="text"
                                value={newEnvironmentName}
                                placeholder="Precision Jumps"
                                disabled={creating}
                                onChange={event =>
                                    setNewEnvironmentName(
                                        event.target.value
                                    )
                                }
                            />
                        </label>

                        <div className="environment-modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                disabled={creating}
                                onClick={closeCreateModal}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="create-environment-button"
                                disabled={
                                    creating
                                    || newEnvironmentName
                                        .trim()
                                        .length === 0
                                }
                            >
                                {creating
                                    ? "Creating..."
                                    : "Create"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

type EnvironmentCardProps = {
    environment: EnvironmentSummary;
    onClick: () => void;
};

function EnvironmentCard({
    environment,
    onClick
}: EnvironmentCardProps) {
    return (
        <button
            type="button"
            className="environment-card"
            onClick={onClick}
        >
            <div className="environment-card-top">
                <span
                    className={
                        environment.builtIn
                            ? "environment-origin built-in"
                            : "environment-origin custom"
                    }
                >
                    {environment.builtIn
                        ? "Built-in"
                        : "Custom"}
                </span>

                <span className="environment-card-arrow">
                    →
                </span>
            </div>

            <div className="environment-card-main">
                <span className="environment-type">
                    {formatEnvironmentType(
                        environment.environmentType
                    )}
                </span>

                <h2>
                    {environment.name}
                </h2>
            </div>

            <div className="environment-card-stats">
                <div>
                    <span>
                        Latest version
                    </span>

                    <strong>
                        v{environment.latestVersion}
                    </strong>
                </div>

                <div>
                    <span>
                        Updated
                    </span>

                    <strong>
                        {formatDate(
                            environment.updatedAt
                        )}
                    </strong>
                </div>
            </div>

            <div className="environment-card-footer">
                <span>
                    Edit environment
                </span>

                <strong>
                    Open editor
                </strong>
            </div>
        </button>
    );
}

function formatEnvironmentType(
    value: string
): string {
    switch (value) {
        case "PLATFORMER":
            return "Platformer";

        default:
            return value;
    }
}

function formatDate(
    value: string
): string {
    return new Date(value).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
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

        platforms: config.platforms.map(
            platform => ({
                ...platform
            })
        )
    };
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

export default EnvironmentsPage;