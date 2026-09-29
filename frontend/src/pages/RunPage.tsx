import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { connectTrainingSocket } from "../services/trainingSocket";
import type { TrainingEvent } from "../types/Training";

function RunPage() {
    const { runId } = useParams();

    const [latestEvent, setLatestEvent] =
        useState<TrainingEvent | null>(null);

    useEffect(() => {
        const socket = connectTrainingSocket(
            (event) => {

                if (String(event.runId) === runId) {
                    setLatestEvent(event);
                }

            }
        );

        return () => {
            socket.close();
        };

    }, [runId]);

    return (
        <div>

            <header>
                <p>Training Run</p>
                <h2>Run #{runId}</h2>
                <p>Training</p>
            </header>

            {latestEvent ? (
                <section>
                    <h3>Live Training</h3>

                    <p>
                        Episode: {latestEvent.episode}
                    </p>

                    <p>
                        Reward: {latestEvent.reward}
                    </p>
                </section>
            ) : (
                <p>Waiting for training data...</p>
            )}

        </div>
    );
}

export default RunPage;