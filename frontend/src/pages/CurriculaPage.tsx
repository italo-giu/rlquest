import {
    useEffect,
    useState
} from "react";

import type {
    FormEvent
} from "react";


import {
    useNavigate
} from "react-router-dom";


import {
    createCurriculum,
    getCurricula
} from "../services/curricula";


import type {
    CurriculumSummary
} from "../types/Curriculum";


import "./CurriculaPage.css";


function CurriculaPage() {

    const navigate =
        useNavigate();


    const [
        curricula,
        setCurricula
    ] = useState<CurriculumSummary[]>([]);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        loadError,
        setLoadError
    ] = useState<string | null>(null);


    const [
        createModalOpen,
        setCreateModalOpen
    ] = useState(false);


    const [
        newCurriculumName,
        setNewCurriculumName
    ] = useState("");


    const [
        creating,
        setCreating
    ] = useState(false);


    const [
        createError,
        setCreateError
    ] = useState<string | null>(null);


    const [
        highlightedId,
        setHighlightedId
    ] = useState<number | null>(null);


    useEffect(() => {

        let active = true;


        async function loadCurricula() {

            try {

                setLoading(true);
                setLoadError(null);


                const result =
                    await getCurricula();


                if (!active) {
                    return;
                }


                setCurricula(result);

            } catch (error) {

                console.error(
                    "Could not load curricula:",
                    error
                );


                if (!active) {
                    return;
                }


                setLoadError(
                    "Could not load curricula."
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }


        void loadCurricula();


        return () => {
            active = false;
        };

    }, []);


    function openCreateModal() {

        setNewCurriculumName("");

        setCreateError(null);

        setCreateModalOpen(true);
    }


    function closeCreateModal() {

        if (creating) {
            return;
        }


        setCreateModalOpen(false);

        setNewCurriculumName("");

        setCreateError(null);
    }


    async function handleCreateCurriculum() {

        const name =
            newCurriculumName.trim();


        if (name.length === 0) {
            return;
        }


        try {

            setCreating(true);

            setCreateError(null);


            const created =
                await createCurriculum({
                    name
                });


            setCurricula(
                current => [
                    created,
                    ...current
                ]
            );


            setHighlightedId(
                created.id
            );


            setCreateModalOpen(false);

            setNewCurriculumName("");

        } catch (error) {

            console.error(
                "Could not create curriculum:",
                error
            );


            setCreateError(
                "Could not create curriculum."
            );

        } finally {

            setCreating(false);
        }
    }


    function openCurriculum(
        id: number
    ) {

        navigate(
            `/curricula/${id}/edit`
        );
    }


    return (
        <div className="curricula-page">


            <header className="curricula-header">

                <div>

                    <p className="eyebrow">
                        CURRICULA
                    </p>

                    <h1>
                        Training Curricula
                    </h1>

                    <p className="page-description">
                        Build sequences of environments
                        that progressively teach a model
                        new skills.
                    </p>

                </div>


                <button
                    type="button"
                    className="create-curriculum-button"
                    onClick={
                        openCreateModal
                    }
                >
                    + New Curriculum
                </button>

            </header>


            {loading && (

                <div className="curricula-state">

                    <p>
                        Loading curricula...
                    </p>

                </div>

            )}


            {!loading && loadError !== null && (

                <div className="curricula-state curricula-error">

                    <h2>
                        Could not load curricula
                    </h2>

                    <p>
                        {loadError}
                    </p>

                </div>

            )}


            {!loading &&
                loadError === null &&
                curricula.length === 0 && (

                    <div className="curricula-empty">

                        <div className="curricula-empty-icon" />

                        <h2>
                            No curricula yet
                        </h2>

                        <p>
                            Create a curriculum to train one
                            model through a sequence of
                            environments.
                        </p>

                        <button
                            type="button"
                            className="create-curriculum-button"
                            onClick={
                                openCreateModal
                            }
                        >
                            Create your first curriculum
                        </button>

                    </div>

                )}


            {!loading &&
                loadError === null &&
                curricula.length > 0 && (

                    <div className="curricula-grid">

                        {curricula.map(
                            curriculum => (

                                <CurriculumCard

                                    key={
                                        curriculum.id
                                    }

                                    curriculum={
                                        curriculum
                                    }

                                    highlighted={
                                        curriculum.id
                                        === highlightedId
                                    }

                                    onClick={() =>
                                        openCurriculum(
                                            curriculum.id
                                        )
                                    }
                                />

                            )
                        )}

                    </div>

                )}


            {createModalOpen && (

                <CreateCurriculumModal

                    name={
                        newCurriculumName
                    }

                    creating={
                        creating
                    }

                    error={
                        createError
                    }

                    onNameChange={
                        setNewCurriculumName
                    }

                    onCancel={
                        closeCreateModal
                    }

                    onCreate={
                        handleCreateCurriculum
                    }
                />

            )}

        </div>
    );
}


type CurriculumCardProps = {

    curriculum:
        CurriculumSummary;

    highlighted:
        boolean;

    onClick:
        () => void;
};


function CurriculumCard({
    curriculum,
    highlighted,
    onClick
}: CurriculumCardProps) {

    return (
        <button
            type="button"
            className={
                `curriculum-card ${
                    highlighted
                        ? "highlighted"
                        : ""
                }`
            }
            onClick={
                onClick
            }
        >

            <div className="curriculum-card-top">

                <span className="curriculum-card-status draft">
                    Draft
                </span>

                <span className="curriculum-card-arrow">
                    →
                </span>

            </div>


            <div className="curriculum-card-main">

                <h2>
                    {curriculum.name}
                </h2>

                <p>
                    {
                        curriculum.modelId === null
                            ? "No model selected"
                            : "Model selected"
                    }
                </p>

            </div>


            <div className="curriculum-card-stats">

                <div>

                    <span>
                        Training stages
                    </span>

                    <strong>
                        {curriculum.stageCount}
                    </strong>

                </div>


                <div>

                    <span>
                        Model
                    </span>

                    <strong>
                        {
                            curriculum.modelId
                            ?? "—"
                        }
                    </strong>

                </div>

            </div>


            <div className="curriculum-card-footer">

                <span>
                    Updated{" "}
                    {
                        formatDate(
                            curriculum.updatedAt
                        )
                    }
                </span>

                <strong>
                    Open curriculum
                </strong>

            </div>

        </button>
    );
}


type CreateCurriculumModalProps = {

    name:
        string;

    creating:
        boolean;

    error:
        string | null;

    onNameChange:
        (name: string) => void;

    onCancel:
        () => void;

    onCreate:
        () => Promise<void>;
};


function CreateCurriculumModal({
    name,
    creating,
    error,
    onNameChange,
    onCancel,
    onCreate
}: CreateCurriculumModalProps) {

    async function handleSubmit(
        event:
            FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        await onCreate();
    }


    return (
        <div
            className="curriculum-modal-backdrop"
            onMouseDown={
                onCancel
            }
        >

            <form
                className="curriculum-modal"
                onSubmit={
                    handleSubmit
                }
                onMouseDown={
                    event =>
                        event.stopPropagation()
                }
            >

                <div className="curriculum-modal-heading">

                    <p className="eyebrow">
                        NEW CURRICULUM
                    </p>

                    <h2>
                        Create curriculum
                    </h2>

                    <p>
                        Give the curriculum a name.
                        You can configure its model and
                        training stages afterwards.
                    </p>

                </div>


                <label className="curriculum-name-field">

                    <span>
                        Name
                    </span>

                    <input
                        autoFocus
                        type="text"
                        value={
                            name
                        }
                        placeholder={
                            "Jump Fundamentals"
                        }
                        disabled={
                            creating
                        }
                        onChange={
                            event =>
                                onNameChange(
                                    event.target.value
                                )
                        }
                    />

                </label>


                {error !== null && (

                    <p className="curriculum-modal-error">
                        {error}
                    </p>

                )}


                <div className="curriculum-modal-actions">

                    <button
                        type="button"
                        className="secondary-button"
                        disabled={
                            creating
                        }
                        onClick={
                            onCancel
                        }
                    >
                        Cancel
                    </button>


                    <button
                        type="submit"
                        className="create-curriculum-button"
                        disabled={
                            creating
                            ||
                            name.trim().length === 0
                        }
                    >
                        {
                            creating
                                ? "Creating..."
                                : "Create"
                        }
                    </button>

                </div>

            </form>

        </div>
    );
}


function formatDate(
    value: string
): string {

    return new Date(
        value
    ).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


export default CurriculaPage;