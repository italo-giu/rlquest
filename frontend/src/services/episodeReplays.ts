import type { EpisodeReplay } from "../types/Simulation";
import type { TrainingEvent } from "../types/Training";

const baseUrl = "http://localhost:8080/api/runs";

export async function listEpisodeReplays(runId: number): Promise<TrainingEvent[]> {
    const response = await fetch(`${baseUrl}/${runId}/episodes`);
    if (!response.ok) throw new Error("Could not load episode history");
    return response.json();
}

export async function getEpisodeReplay(
    runId: number, stageIndex: number, episode: number
): Promise<EpisodeReplay> {
    const response = await fetch(
        `${baseUrl}/${runId}/episodes/${stageIndex}/${episode}`
    );
    if (!response.ok) throw new Error("Could not load episode replay");
    return response.json();
}

export type LocationMatch = {
    episode: TrainingEvent;
    step: number;
    distance: number;
};

export async function searchEpisodeReplays(
    runId: number, stageIndex: number, x: number, y: number, radius: number
): Promise<LocationMatch[]> {
    const query = new URLSearchParams({ stageIndex: String(stageIndex), x: String(x), y: String(y), radius: String(radius) });
    const response = await fetch(`${baseUrl}/${runId}/episodes/search?${query}`);
    if (!response.ok) throw new Error("Could not search episode locations");
    return response.json();
}
