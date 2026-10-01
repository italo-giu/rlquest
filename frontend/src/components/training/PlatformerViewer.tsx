import { useEffect, useRef } from "react";
import { Application, Graphics } from "pixi.js";

import { getRapier } from "../../simulation/rapier";
import { FIRST_GAP } from "../../simulation/levels/FirstGap";
import { PlatformerWorld } from "../../simulation/PlatformerWorld";
import { flattenObservation } from "../../simulation/Observation";

const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 400;

const AGENT_WIDTH = 0.6;
const AGENT_HEIGHT = 1;

const PIXELS_PER_UNIT = 35;

function PlatformerViewer() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let app: Application | null = null;
        let disposed = false;

        async function initialise() {
            const newApp = new Application();

            await newApp.init({
                width: VIEW_WIDTH,
                height: VIEW_HEIGHT,
                backgroundColor: 0x0d1014
            });

            const currentContainer = containerRef.current;

            /*
             * React may have unmounted the component
             * while Pixi was initializing.
             */
            if (disposed || currentContainer === null) {
                newApp.destroy(
                    { removeView: true },
                    { children: true }
                );

                return;
            }

            /*
             * Only store the application after
             * initialization has completed.
             */
            app = newApp;

            /*
             * Put the Pixi canvas inside the React div.
             */
            currentContainer.appendChild(newApp.canvas);

            /*
             * Draw every platform defined in FIRST_GAP.
             */
            for (const platform of FIRST_GAP.platforms) {
                const graphic = new Graphics();

                /*
                 * Level coordinates describe the CENTER
                 * of the platform.
                 *
                 * Pixi rect coordinates describe
                 * the TOP-LEFT corner.
                 */
                const screenX = worldToScreenX(
                    platform.x - platform.width / 2
                );

                const screenY = worldToScreenY(
                    platform.y + platform.height / 2
                );

                const screenWidth = platform.width * PIXELS_PER_UNIT;
                const screenHeight = platform.height * PIXELS_PER_UNIT;

                graphic
                    .rect(
                        screenX,
                        screenY,
                        screenWidth,
                        screenHeight
                    )
                    .fill(0xe7ff60);

                newApp.stage.addChild(graphic);
            }

            const RAPIER = await getRapier();

            if (disposed) {
                return;
            }

            const simulation = new PlatformerWorld(
                RAPIER,
                FIRST_GAP
            );

            const agentGraphic = new Graphics();

            const agentWidthPixels = AGENT_WIDTH * PIXELS_PER_UNIT;

            const agentHeightPixels = AGENT_HEIGHT * PIXELS_PER_UNIT;

            agentGraphic
                .rect(
                    0,
                    0,
                    agentWidthPixels,
                    agentHeightPixels
                )
                .fill(0xffffff);

            const initialPosition = simulation.getAgentPosition();

            agentGraphic.x = worldToScreenX(
                initialPosition.x - AGENT_WIDTH / 2
            );

            agentGraphic.y = worldToScreenY(
                initialPosition.y + AGENT_HEIGHT / 2
            );
            
            newApp.stage.addChild(agentGraphic);
            
            const sensorGraphic = new Graphics();

            newApp.stage.addChild(sensorGraphic);
            
            let frame = 0;

            newApp.ticker.add(() => {
                simulation.step({
                    left: keys.has("KeyA") ? 1 : 0,
                    right: keys.has("KeyD") ? 1 : 0,
                    jump: keys.has("KeyW") ? 1 : 0
                });

                const position = simulation.getAgentPosition();

                agentGraphic.x = worldToScreenX(
                    position.x - AGENT_WIDTH / 2
                );

                agentGraphic.y = worldToScreenY(
                    position.y + AGENT_HEIGHT / 2
                );

                const readings = simulation.getSensorReadings();
                
                if (frame % 60 === 0) {
                    const observation = simulation.getObservation();

                    const input = flattenObservation(observation);

                    console.log(
                        "Observation length:",
                        input.length
                    );

                    console.log(
                        input
                    );
                }

                frame++; 

                sensorGraphic.clear();

                const startX = worldToScreenX(position.x);

                const startY = worldToScreenY(position.y);

                for (const reading of readings) {
                    const endWorldX =
                        position.x +
                        reading.direction.x *
                        reading.distance;

                    const endWorldY =
                        position.y +
                        reading.direction.y *
                        reading.distance;

                    const endX =
                        worldToScreenX(endWorldX);

                    const endY =
                        worldToScreenY(endWorldY);

                    sensorGraphic
                        .moveTo(startX, startY)
                        .lineTo(endX, endY);
                }

                sensorGraphic.stroke({
                    color: 0xff5555,
                    width: 2
                });
            });
        }

        initialise().catch((error) => {
            console.error(
                "Could not initialise Pixi:",
                error
            );
        });


        function handleKeyDown(
            event: KeyboardEvent
        ) {

            keys.add(
                event.code
            );

        }


        function handleKeyUp(
            event: KeyboardEvent
        ) {

            keys.delete(
                event.code
            );

        }

        const keys = new Set<string>();

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        window.addEventListener(
            "keyup",
            handleKeyUp
        );

        /*
         * Cleanup when the React component disappears.
         */
        return () => {
            disposed = true;

            if (app !== null) {
                app.destroy(
                    { removeView: true },
                    { children: true }
                );

                app = null;
            }

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );

            window.removeEventListener(
                "keyup",
                handleKeyUp
            );
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="platformer-viewer"
        />
    );
}

function worldToScreenX(x: number): number {
    return x * PIXELS_PER_UNIT;
}

function worldToScreenY(y: number): number {
    return VIEW_HEIGHT - y * PIXELS_PER_UNIT;
}



export default PlatformerViewer;