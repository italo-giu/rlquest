export type EnvironmentType = "PLATFORMER";

export type EnvironmentPoint = {
    x: number;
    y: number;
};

export type PlatformDefinition = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type PlatformerEnvironmentConfiguration = {
    width: number;
    height: number;
    gridSize: number;

    spawn: EnvironmentPoint;
    goal: EnvironmentPoint;

    platforms: PlatformDefinition[];

    maxEpisodeSteps: number;
};

export type EnvironmentSummary = {
    id: number;
    name: string;
    environmentType: EnvironmentType;
    builtIn: boolean;

    latestVersion: number;
    latestVersionId: number;

    createdAt: string;
    updatedAt: string;
};

export type EnvironmentVersion = {
    id: number;
    environmentId: number;
    environmentName: string;
    environmentType: EnvironmentType;
    version: number;
    config: PlatformerEnvironmentConfiguration;
    createdAt: string;
};

export type CreateEnvironmentRequest = {
    name: string;
    environmentType: EnvironmentType;
    config: PlatformerEnvironmentConfiguration;
};

export type CreateEnvironmentVersionRequest = {
    config: PlatformerEnvironmentConfiguration;
};