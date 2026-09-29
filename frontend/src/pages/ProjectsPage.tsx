import { Link } from "react-router-dom";

function ProjectsPage() {
    return (
        <div>
            <header>
                <h2>Projects</h2>
                <p>
                    Build, train and evaluate reinforcement
                    learning agents.
                </p>
            </header>

            <section className="project-grid">

                <Link
                    to="/projects/drone-3d"
                    className="project-card"
                >
                    <h3>Drone 3D</h3>
                    <p>TD3 · Continuous control</p>
                    <p>3 environments</p>
                </Link>

                <Link
                    to="/projects/moon-lander-2d"
                    className="project-card"
                >
                    <h3>Moon Lander 2D</h3>
                    <p>TD3 · Continuous control</p>
                    <p>1 environment</p>
                </Link>

                <button className="project-card">
                    + New Project
                </button>

            </section>
        </div>
    );
}

export default ProjectsPage;