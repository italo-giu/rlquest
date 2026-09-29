import "./DashboardPage.css";
import { Link } from "react-router-dom";

function DashboardPage() {
    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">
                        RL FORGE
                    </p>

                    <h1>Dashboard</h1>

                    <p className="page-description">
                        Train agents, build curricula and evaluate
                        what they learn.
                    </p>
                </div>

                <button className="primary-button">
                    + New Curriculum
                </button>
            </header>


            <section className="dashboard-section">

                <div className="section-heading">
                    <h2>Current Training</h2>

                    <span className="live-indicator">
                        <span className="live-dot" />
                        Training
                    </span>
                </div>

                <div className="training-card">

                    <div className="training-main">

                        <div>
                            <p className="card-label">
                                CURRICULUM
                            </p>

                            <h3>Jump Fundamentals</h3>

                            <p className="muted">
                                Stage 3 of 5 · Double Gap
                            </p>
                        </div>

                        <div className="training-stats">

                            <div>
                                <span>Episode</span>
                                <strong>8,421</strong>
                            </div>

                            <div>
                                <span>Success rate</span>
                                <strong>73%</strong>
                            </div>

                            <div>
                                <span>Runtime</span>
                                <strong>34:18</strong>
                            </div>

                        </div>

                    </div>


                    <div className="curriculum-progress">

                        <div className="stage completed">
                            <span className="stage-marker">✓</span>
                            <span>First Steps</span>
                        </div>

                        <div className="stage-line completed-line" />

                        <div className="stage completed">
                            <span className="stage-marker">✓</span>
                            <span>First Gap</span>
                        </div>

                        <div className="stage-line completed-line" />

                        <div className="stage active">
                            <span className="stage-marker">3</span>
                            <span>Double Gap</span>
                        </div>

                        <div className="stage-line" />

                        <div className="stage">
                            <span className="stage-marker">4</span>
                            <span>Tiny Platforms</span>
                        </div>

                        <div className="stage-line" />

                        <div className="stage">
                            <span className="stage-marker">5</span>
                            <span>Final Test</span>
                        </div>

                    </div>


                    <div className="training-card-footer">

                        <div>
                            <span className="muted">
                                Last evaluation
                            </span>

                            <strong>
                                78% success · 2 min ago
                            </strong>
                        </div>
                        <Link
                            to="/curricula/jump-fundamentals" className="secondary-button"
                        >
                            Open Curriculum
                        </Link>

                    </div>

                </div>

            </section>


            <section className="dashboard-section">

                <div className="section-heading">
                    <h2>Your Curricula</h2>

                    <button className="text-button">
                        View all →
                    </button>
                </div>

                <div className="curriculum-grid">

                    <article className="small-card">
                        <p className="card-label">
                            5 STAGES
                        </p>

                        <h3>Jump Fundamentals</h3>

                        <p>
                            First Steps → First Gap → Double Gap
                        </p>

                        <span className="status training">
                            Training
                        </span>
                    </article>


                    <article className="small-card">
                        <p className="card-label">
                            4 STAGES
                        </p>

                        <h3>Precision Movement</h3>

                        <p>
                            Movement → Thin Path → Tiny Platforms
                        </p>

                        <span className="status complete">
                            Complete
                        </span>
                    </article>


                    <article className="small-card">
                        <p className="card-label">
                            7 STAGES
                        </p>

                        <h3>Gauntlet Prep</h3>

                        <p>
                            A curriculum combining advanced skills.
                        </p>

                        <span className="status draft">
                            Draft
                        </span>
                    </article>

                </div>

            </section>


            <div className="dashboard-columns">

                <section className="dashboard-section">

                    <div className="section-heading">
                        <h2>Saved Models</h2>

                        <button className="text-button">
                            View all →
                        </button>
                    </div>

                    <div className="list-card">

                        <div className="model-row">

                            <div>
                                <strong>Jump Agent v3</strong>

                                <span>
                                    Jump Fundamentals
                                </span>
                            </div>

                            <div className="model-result">
                                <strong>87%</strong>
                                <span>final success</span>
                            </div>

                            <button className="small-button">
                                Test
                            </button>

                        </div>


                        <div className="model-row">

                            <div>
                                <strong>Precision v2</strong>

                                <span>
                                    Precision Movement
                                </span>
                            </div>

                            <div className="model-result">
                                <strong>71%</strong>
                                <span>final success</span>
                            </div>

                            <button className="small-button">
                                Test
                            </button>

                        </div>

                    </div>

                </section>


                <section className="dashboard-section">

                    <div className="section-heading">
                        <h2>Recent Evaluations</h2>

                        <button className="text-button">
                            View all →
                        </button>
                    </div>

                    <div className="list-card">

                        <div className="evaluation-row">

                            <div>
                                <strong>Jump Agent v3</strong>

                                <span>
                                    Double Gap
                                </span>
                            </div>

                            <div>
                                <strong>92 / 100</strong>
                                <span>successful</span>
                            </div>

                        </div>


                        <div className="evaluation-row">

                            <div>
                                <strong>Precision v2</strong>

                                <span>
                                    Thin Path
                                </span>
                            </div>

                            <div>
                                <strong>78 / 100</strong>
                                <span>successful</span>
                            </div>

                        </div>

                    </div>

                </section>

            </div>

        </div>
    );
}

export default DashboardPage;