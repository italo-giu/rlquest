import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { startRun } from "../services/api";

function NewRunPage() {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [environment, setEnvironment] =
        useState("Pendulum-v1");

    const [episodes, setEpisodes] =
        useState(100);

    const [learningRate, setLearningRate] =
        useState(0.0003);

    const [gamma, setGamma] =
        useState(0.99);

    const [isStarting, setIsStarting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    async function handleStartTraining() {
        try {
            setIsStarting(true);
            setError(null);

            const response = await startRun({
                environment,
                episodes,
                learningRate,
                gamma
            });

            navigate(`/runs/${response.runId}`);

        } catch {
            setError("Could not start training.");
        } finally {
            setIsStarting(false);
        }
    }

    return (
        <div>
            <p>{projectId}</p>
            <h2>New Training Run</h2>

            {/* Your existing inputs go here */}

            <button
                onClick={handleStartTraining}
                disabled={isStarting}
            >
                {isStarting
                    ? "Starting..."
                    : "Start Training"}
            </button>

            {error && <p>{error}</p>}
        </div>
    );
}

export default NewRunPage;