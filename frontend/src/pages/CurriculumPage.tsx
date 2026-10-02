import {
    Link,
    useNavigate,
    useParams
} from "react-router-dom";

import {
    DEFAULT_REWARD_CONFIGURATION,
    DEFAULT_TD3_CONFIGURATION,
    DEFAULT_VISUALIZATION_CONFIGURATION
} from "../training/trainingDefaults";

import { useState } from "react";

import { startRun } from "../services/api";

import "./CurriculumPage.css";


function CurriculumPage() {

    const { curriculumId } = useParams();

    const navigate = useNavigate();

    const [isStarting, setIsStarting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);


    async function handleStartTraining() {

        if (!curriculumId) {
            return;
        }

        try {

            setIsStarting(true);
            setError(null);


            const response = await startRun({
                environment: "First Gap",
                episodes: 500,
                seed: 42,
                td3: DEFAULT_TD3_CONFIGURATION,
                rewards: DEFAULT_REWARD_CONFIGURATION,
                visualization: DEFAULT_VISUALIZATION_CONFIGURATION
            });


            navigate(
                `/curricula/${curriculumId}/runs/${response.runId}`
            );

        } catch (error) {

            console.error(
                "Could not start training:",
                error
            );

            setError(
                "Could not start training."
            );

        } finally {

            setIsStarting(false);

        }
    }


    return (
        <div className="curriculum-page">

            <header className="curriculum-header">

                <div>

                    <p className="eyebrow">
                        CURRICULUM
                    </p>

                    <h1>
                        Jump Fundamentals
                    </h1>

                    <p className="page-description">
                        Teach the agent basic movement and
                        progressively harder jumping skills.
                    </p>

                </div>

                <span className="curriculum-status">
                    Draft
                </span>

            </header>


            <nav className="curriculum-tabs">

                <Link
                    to={`/curricula/${curriculumId}`}
                    className="active"
                >
                    Overview
                </Link>


                <button
                    type="button"
                    className="curriculum-tab-button"
                    onClick={handleStartTraining}
                    disabled={isStarting}
                >
                    {isStarting
                        ? "Starting..."
                        : "Training"}
                </button>


                <Link
                    to={
                        `/curricula/${curriculumId}/configuration`
                    }
                >
                    Configuration
                </Link>

            </nav>


            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}


            <section className="curriculum-summary">

                <div>
                    <span>Stages</span>
                    <strong>5</strong>
                </div>

                <div>
                    <span>Target challenge</span>
                    <strong>Final Test</strong>
                </div>

                <div>
                    <span>Mastery threshold</span>
                    <strong>80%</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong>Ready</strong>
                </div>

            </section>


            <section className="curriculum-section">

                <div className="section-heading">

                    <div>

                        <h2>
                            Curriculum
                        </h2>

                        <p>
                            The agent trains through each
                            challenge in sequence.
                        </p>

                    </div>

                </div>


                <div className="curriculum-map">

                    <div className="curriculum-stage">

                        <div className="stage-number">
                            1
                        </div>

                        <div>
                            <strong>
                                First Steps
                            </strong>

                            <span>
                                Basic movement
                            </span>
                        </div>

                    </div>


                    <div className="curriculum-connector" />


                    <div className="curriculum-stage">

                        <div className="stage-number">
                            2
                        </div>

                        <div>
                            <strong>
                                First Gap
                            </strong>

                            <span>
                                Jump timing
                            </span>
                        </div>

                    </div>


                    <div className="curriculum-connector" />


                    <div className="curriculum-stage">

                        <div className="stage-number">
                            3
                        </div>

                        <div>
                            <strong>
                                Double Gap
                            </strong>

                            <span>
                                Repeated jumps
                            </span>
                        </div>

                    </div>


                    <div className="curriculum-connector" />


                    <div className="curriculum-stage">

                        <div className="stage-number">
                            4
                        </div>

                        <div>
                            <strong>
                                Tiny Platforms
                            </strong>

                            <span>
                                Precision movement
                            </span>
                        </div>

                    </div>


                    <div className="curriculum-connector" />


                    <div className="curriculum-stage">

                        <div className="stage-number">
                            5
                        </div>

                        <div>
                            <strong>
                                Final Test
                            </strong>

                            <span>
                                Combined skills
                            </span>
                        </div>

                    </div>

                </div>

            </section>


            <section className="curriculum-section">

                <div className="section-heading">
                    <h2>
                        Start Training
                    </h2>
                </div>


                <div className="current-stage-card">

                    <div>

                        <p className="card-label">
                            CURRICULUM
                        </p>

                        <h3>
                            Jump Fundamentals
                        </h3>

                        <p className="muted">
                            Train the agent through all five
                            stages and monitor its progress
                            from the live training dashboard.
                        </p>

                    </div>


                    <div className="mastery">

                        <div className="mastery-header">
                            <span>
                                Episodes
                            </span>

                            <strong>
                                500
                            </strong>
                        </div>

                        <div className="mastery-header">
                            <span>
                                Learning rate
                            </span>

                            <strong>
                                0.0003
                            </strong>
                        </div>

                        <div className="mastery-header">
                            <span>
                                Gamma
                            </span>

                            <strong>
                                0.99
                            </strong>
                        </div>

                    </div>


                    <button
                        type="button"
                        className="open-training-button"
                        onClick={handleStartTraining}
                        disabled={isStarting}
                    >
                        {isStarting
                            ? "Starting Training..."
                            : "Start Training →"}
                    </button>

                </div>

            </section>


            <section className="curriculum-section">

                <div className="section-heading">
                    <h2>
                        Stages
                    </h2>
                </div>


                <div className="stage-list">

                    <StageRow
                        number={1}
                        name="First Steps"
                        skill="Basic movement"
                        mastery="80%"
                    />

                    <StageRow
                        number={2}
                        name="First Gap"
                        skill="Jump timing"
                        mastery="80%"
                    />

                    <StageRow
                        number={3}
                        name="Double Gap"
                        skill="Repeated jumps"
                        mastery="80%"
                    />

                    <StageRow
                        number={4}
                        name="Tiny Platforms"
                        skill="Precision movement"
                        mastery="80%"
                    />

                    <StageRow
                        number={5}
                        name="Final Test"
                        skill="Combined skills"
                        mastery="80%"
                    />

                </div>

            </section>

        </div>
    );
}


type StageRowProps = {
    number: number;
    name: string;
    skill: string;
    mastery: string;
};


function StageRow({
    number,
    name,
    skill,
    mastery
}: StageRowProps) {

    return (
        <div className="stage-row">

            <span className="stage-index">
                {number}
            </span>

            <strong>
                {name}
            </strong>

            <span className="stage-row-status">
                {skill}
            </span>

            <span>
                {mastery}
            </span>

        </div>
    );
}


export default CurriculumPage;