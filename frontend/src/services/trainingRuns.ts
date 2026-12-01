import type {
    TrainingRun
} from "../types/TrainingRun";

const API_URL = "http://localhost:8080/api";

export type TrainingCommand = "PAUSE" | "RESUME" | "SAVE_CHECKPOINT" | "FINISH_STAGE"
    | "NEXT_STAGE" | "END_SAVE" | "END_DISCARD";

export async function controlTrainingRun(runId: number, command: TrainingCommand): Promise<void> {
    const response = await fetch(`${API_URL}/runs/${runId}/control`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command })
    });
    if (!response.ok) await throwResponseError(response, "Could not control training run");
}

export async function createTrainingRun(
    curriculumId: number
): Promise<TrainingRun> {
    const response = await fetch(
        `${API_URL}/curricula/${curriculumId}/runs`,
        {
            method: "POST"
        }
    );

    return readJson<TrainingRun>(
        response,
        "Could not create training run"
    );
}

export async function startTrainingRun(
    runId: number
): Promise<void> {
    const response = await fetch(
        `${API_URL}/runs/${runId}/start`,
        {
            method: "POST"
        }
    );

    if (!response.ok) {
        await throwResponseError(
            response,
            "Could not start training run"
        );
    }
}

export async function getTrainingRun(
    runId: number
): Promise<TrainingRun> {
    const response = await fetch(
        `${API_URL}/training-runs/${runId}`
    );

    return readJson<TrainingRun>(
        response,
        "Could not load training run"
    );
}

export async function getTrainingRuns(): Promise<TrainingRun[]> {
    const response = await fetch(`${API_URL}/training-runs`);
    return readJson<TrainingRun[]>(response, "Could not load training runs");
}

export async function getActiveTrainingRuns(): Promise<TrainingRun[]> {
    const response = await fetch(`${API_URL}/training-runs/active`);
    return readJson<TrainingRun[]>(response, "Could not load active training run");
}

export async function getCurriculumRuns(
    curriculumId: number
): Promise<TrainingRun[]> {
    const response = await fetch(
        `${API_URL}/curricula/${curriculumId}/runs`
    );

    return readJson<TrainingRun[]>(
        response,
        "Could not load training runs"
    );
}

async function readJson<T>(
    response: Response,
    message: string
): Promise<T> {
    if (!response.ok) {
        await throwResponseError(
            response,
            message
        );
    }

    return response.json() as Promise<T>;
}

async function throwResponseError(
    response: Response,
    message: string
): Promise<never> {
    let serverMessage = "";

    try {
        const body = await response.json() as {
            message?: string;
        };

        if (body.message) {
            serverMessage = `: ${body.message}`;
        }
    } catch {
        // Response was not JSON.
    }

    throw new Error(
        `${message} (${response.status})${serverMessage}`
    );
}
