import type {
    LevelView,
    SimulationFrame
} from "./Simulation";

export type LevelChangedMessage = {
    type: "LEVEL_CHANGED";
    runId: number;
    level: LevelView;
};

export type SimulationFrameMessage = {
    type: "SIMULATION_FRAME";
    runId: number;
    frame: SimulationFrame;
};

export type TrainingSocketMessage =
    | TrainingEvent
    | LevelChangedMessage
    | SimulationFrameMessage;

export type EpisodeMetricsPoint =
    EpisodeMetrics & {
        episode: number;
    };


export type TrainingEvent = {
    type: string;

    runId: number;
    episode: number;

    stageIndex: number;
    totalStages: number;
    stageName: string;

    elapsedSeconds: number;

    metrics: EpisodeMetrics;

    message: string;
    timestamp: string;
};

export type EpisodeMetrics = {

    reward: number;
    success: boolean;

    cumulativeSuccesses: number;
    rollingSuccessRate: number;

    maxProgress: number;
    minGoalDistance: number;
    episodeDuration: number;

    criticLoss: number | null;
    actorLoss: number | null;

    replaySize: number;
    totalSteps: number;
};


export function isLevelChangedMessage(
    message: TrainingSocketMessage
): message is LevelChangedMessage {
    return message.type === "LEVEL_CHANGED" && "level" in message;
}

export function isSimulationFrameMessage(
    message: TrainingSocketMessage
): message is SimulationFrameMessage {
    return message.type === "SIMULATION_FRAME" && "frame" in message;
}

export function isTrainingEvent(
    message: TrainingSocketMessage
): message is TrainingEvent {
    return "metrics" in message && "episode" in message;
}