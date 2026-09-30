import type { Level } from "./Level";

export const FIRST_GAP: Level = {
    name: "First Gap",

    width: 24,
    height: 10,

    spawn: {
        x: 2,
        y: 2
    },

    goal: {
        x: 21,
        y: 2
    },

    platforms: [
        {
            x: 4,
            y: 0.5,
            width: 8,
            height: 1
        },

        {
            x: 17,
            y: 0.5,
            width: 10,
            height: 1
        }
    ]
};