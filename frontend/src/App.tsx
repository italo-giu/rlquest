import { useState } from "react";
import { startRun } from "./services/api";
import type { StartRunResponse } from "./types/Run";

function App() {
  const [environment, setEnvironment] = useState("Pendulum-v1");
  const [episodes, setEpisodes] = useState(100);
  const [learningRate, setLearningRate] = useState(0.0003);
  const [gamma, setGamma] = useState(0.99);
  const [run, setRun] = useState<StartRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);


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

        setRun(response);

    } catch {
        setError("Could not start training.");
    } finally {
        setIsStarting(false);
    }
}

  return (
      <main>
            <h1>RL Forge</h1>
            <p>Configure and monitor reinforcement learning experiments.</p>

            <section>
                <h2>New Training Run</h2>

                <label>
                    Environment
                    <input
                        value={environment}
                        onChange={(event) =>
                            setEnvironment(event.target.value)
                        }
                    />
                </label>

                <label>
                    Episodes
                    <input
                        type="number"
                        value={episodes}
                        onChange={(event) =>
                            setEpisodes(Number(event.target.value))
                        }
                    />
                </label>

                <label>
                    Learning Rate
                    <input
                        type="number"
                        step="0.0001"
                        value={learningRate}
                        onChange={(event) =>
                            setLearningRate(Number(event.target.value))
                        }
                    />
                </label>

                <label>
                    Gamma
                    <input
                        type="number"
                        step="0.01"
                        value={gamma}
                        onChange={(event) =>
                            setGamma(Number(event.target.value))
                        }
                    />
                </label>

                <button
                    onClick={handleStartTraining}
                    disabled={isStarting}
                >
                    {isStarting ? "Starting..." : "Start Training"}
                </button>

                {run && (
                    <div>
                        <h3>Training Started</h3>
                        <p>Run #{run.runId}</p>
                        <p>Status: {run.status}</p>
                    </div>
                )}

                {error && (
                    <p>{error}</p>
                )}
                
            </section>
        </main>
  )
}

export default App
