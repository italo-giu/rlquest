import {
    useEffect,
    useState
} from "react";

import {
    useParams
} from "react-router-dom";

import {
    getCurriculum
} from "../services/curricula";

import type {
    CurriculumSummary
} from "../types/Curriculum";

import "./CurriculumBuilderPage.css";


function CurriculumBuilderPage() {

    const { curriculumId } =
        useParams();


    const [
        curriculum,
        setCurriculum
    ] = useState<CurriculumSummary | null>(
        null
    );


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        notFound,
        setNotFound
    ] = useState(false);


    const [
        error,
        setError
    ] = useState<string | null>(
        null
    );


    useEffect(() => {

        if (!curriculumId) {

            setLoading(false);
            setNotFound(true);

            return;
        }


        const id =
            Number(curriculumId);


        if (Number.isNaN(id)) {

            setLoading(false);
            setNotFound(true);

            return;
        }


        let active = true;


        async function loadCurriculum() {

            try {

                setLoading(true);
                setNotFound(false);
                setError(null);


                const result =
                    await getCurriculum(id);


                if (!active) {
                    return;
                }


                setCurriculum(
                    result
                );

            } catch (error) {

                console.error(
                    "Could not load curriculum:",
                    error
                );


                if (!active) {
                    return;
                }


                setCurriculum(null);


                if (
                    error instanceof Error
                    &&
                    error.message.includes("404")
                ) {

                    setNotFound(true);

                } else {

                    setError(
                        "Could not load curriculum."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }


        void loadCurriculum();


        return () => {
            active = false;
        };

    }, [curriculumId]);


    if (loading) {

        return (
            <div className="curriculum-builder">

                <div className="empty-training-stages">

                    <h2>
                        Loading curriculum...
                    </h2>

                </div>

            </div>
        );
    }


    if (notFound) {

        return (
            <div className="curriculum-builder">

                <div className="empty-training-stages">

                    <h2>
                        Curriculum not found
                    </h2>

                    <p>
                        This curriculum does not exist
                        or may have been removed.
                    </p>

                </div>

            </div>
        );
    }


    if (
        error !== null
        ||
        curriculum === null
    ) {

        return (
            <div className="curriculum-builder">

                <div className="empty-training-stages">

                    <h2>
                        Could not load curriculum
                    </h2>

                    <p>
                        {
                            error
                            ?? "An unexpected error occurred."
                        }
                    </p>

                </div>

            </div>
        );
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
                    Train one model through a sequence
                    of environments, carrying what it
                    learns from one stage into the next.
                </p>

            </header>


            <section className="curriculum-model">

                <div className="curriculum-model-info">

                    <span className="section-label">
                        MODEL
                    </span>


                    {curriculum.modelId === null ? (

                        <>

                            <h2>
                                No model selected
                            </h2>

                            <p>
                                Choose the model whose
                                weights will be trained
                                throughout this curriculum.
                            </p>

                        </>

                    ) : (

                        <>

                            <h2>
                                Model selected
                            </h2>

                            <p>
                                Model {curriculum.modelId}
                            </p>

                        </>

                    )}

                </div>


                <button
                    type="button"
                    className="secondary-button"
                    disabled
                >
                    Select model
                </button>

            </section>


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
                            Each stage trains the same
                            model using its own environment,
                            reward function, training
                            parameters and completion
                            criteria.
                        </p>

                    </div>

                </div>


                {curriculum.stageCount === 0 ? (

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

                    <div className="empty-training-stages">

                        <h3>
                            {
                                curriculum.stageCount
                            } training {
                                curriculum.stageCount === 1
                                    ? "stage"
                                    : "stages"
                            }
                        </h3>

                        <p>
                            Stage configuration will appear
                            here once the curriculum stage API
                            is connected.
                        </p>

                    </div>

                )}


                <button
                    type="button"
                    className="add-training-stage"
                    disabled
                >
                    + Add training stage
                </button>

            </section>


            <footer className="curriculum-builder-footer">

                <div>

                    <span>
                        {curriculum.stageCount}
                    </span>

                    {
                        curriculum.stageCount === 1
                            ? " training stage"
                            : " training stages"
                    }

                </div>


                <button
                    type="button"
                    className="start-training-button"
                    disabled={
                        curriculum.modelId === null
                        ||
                        curriculum.stageCount === 0
                    }
                >
                    Start Curriculum →
                </button>

            </footer>


        </div>
    );
}


export default CurriculumBuilderPage;