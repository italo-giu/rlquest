import type { LevelView, SimulationFrame } from "../types/Simulation";

export type RunLiveState = {
    level: LevelView | null;
    frame: SimulationFrame | null;
    stageIndex: number;
};

export async function getRunLiveState(
    runId: number
): Promise<RunLiveState> {
    const response = await fetch(
        `http://localhost:8080/api/runs/${runId}/live-state`
    );

    if (!response.ok) {
        throw new Error("Could not load live run state");
    }

    return response.json();
}
