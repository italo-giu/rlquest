export type PointView = {
    x: number;
    y: number;
};

export type PlatformView = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type AgentView = {
    width: number;
    height: number;
};

export type LevelView = {
    name: string;
    width: number;
    height: number;

    spawn: PointView;
    goal: PointView;

    agent: AgentView;

    platforms: PlatformView[];
};

export type SensorView = {
    directionX: number;
    directionY: number;
    distance: number;
};

export type SimulationFrame = {
    episode: number;
    step: number;

    agentX: number;
    agentY: number;

    sensors?: SensorView[];
};

export type RecordedFrame = SimulationFrame & {
    action: number[] | null;
    reward: number;
    progress: number;
    goalDistance: number;
    events: string[];
};

export type EpisodeReplay = {
    level: LevelView;
    frames: RecordedFrame[];
};
