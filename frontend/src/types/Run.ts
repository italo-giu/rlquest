//Corresponds to Java "public record StartRunRequest(...)"
export type StartRunRequest = {
    environment: string;
    episodes: number;
    learningRate: number;
    gamma: number;
};

//Corresponds to Java "public record StartRunResponse(...)"
export type StartRunResponse = {
    runId: number;
    status: string;
};