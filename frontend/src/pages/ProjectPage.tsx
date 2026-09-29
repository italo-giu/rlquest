import { Link, useParams } from "react-router-dom";

function ProjectPage() {
    const { projectId } = useParams();

    return (
        <div>
            <header>
                <p>Project</p>
                <h2>{projectId}</h2>
            </header>

            <section>
                <h3>Environments</h3>

                <div className="environment-card">
                    <h4>Empty Room</h4>
                    <p>Basic navigation training</p>

                    <button>Test</button>
                    <button>Train</button>
                </div>

                <div className="environment-card">
                    <h4>Obstacle Course</h4>
                    <p>Static obstacle navigation</p>

                    <button>Test</button>
                    <button>Train</button>
                </div>

                <button>
                    + Import Environment
                </button>
            </section>

            <section>
                <h3>Agent</h3>

                <p>Algorithm: TD3</p>
                <p>Actor: 256 × 256</p>
                <p>Critic: 256 × 256</p>
            </section>

            <section>
                <h3>Training</h3>

                <Link to={`/projects/${projectId}/runs/new`}>
                    New Training Run
                </Link>
            </section>

            <section>
                <h3>Recent Runs</h3>

                <p>No saved runs yet.</p>
            </section>
        </div>
    );
}

export default ProjectPage;