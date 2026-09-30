import RAPIER from "@dimforge/rapier2d-compat";

let initialization: Promise<void> | null = null;

export async function getRapier() {

    if (initialization === null) {

        initialization =
            RAPIER.init();

    }

    await initialization;

    return RAPIER;
}