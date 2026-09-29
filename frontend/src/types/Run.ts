//Corresponds to "public record StartRunRequest(...)"
export type StartRunRequest = {
    environment: string;
    episodes: number;
    learningRate: number;
    gamma: number;
};

//Corresponds to "public record StartRunResponse(...)"
export type StartRunResponse = {
    runId: number;
    status: string;
};