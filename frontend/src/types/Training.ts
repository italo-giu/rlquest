export type TrainingEvent = {
    type: string;
    runId: number;
    episode: number;
    reward: number;
};