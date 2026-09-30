export type Platform = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type Point = {
    x: number;
    y: number;
};

export type Level = {
    name: string;

    width: number;
    height: number;

    spawn: Point;
    goal: Point;

    platforms: Platform[];
};