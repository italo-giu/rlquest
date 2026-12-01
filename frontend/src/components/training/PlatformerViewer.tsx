import { useEffect, useRef } from "react";
import { Application, Graphics } from "pixi.js";

import type { LevelView, SimulationFrame } from "../../types/Simulation";

const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 400;

const PIXELS_PER_UNIT = 35;

type PlatformerViewerProps = {
    level: LevelView;
    frame: SimulationFrame | null;
    zoom?: number;
    onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
    onWorldClick?: (x: number, y: number) => void;
    showSensors?: boolean;
};

function PlatformerViewer({ level, frame, zoom = 1, onCanvasReady, onWorldClick, showSensors = true }: PlatformerViewerProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const frameRef = useRef<SimulationFrame | null>(frame);
    const zoomRef = useRef(zoom);
    const showSensorsRef = useRef(showSensors);
    const canvasReadyRef = useRef(onCanvasReady);
    zoomRef.current = zoom;
    showSensorsRef.current = showSensors;
    canvasReadyRef.current = onCanvasReady;

    useEffect(() => {
        frameRef.current = frame;
    }, [frame]);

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

            if (disposed || currentContainer === null) {
                newApp.destroy({ removeView: true }, { children: true });
                return;
            }

            app = newApp;
            currentContainer.appendChild(newApp.canvas);
            canvasReadyRef.current?.(newApp.canvas);

            for (const platform of level.platforms) {
                const graphic = new Graphics();

                const screenX = worldToScreenX(platform.x - platform.width / 2);
                const screenY = worldToScreenY(platform.y + platform.height / 2);

                const screenWidth = platform.width * PIXELS_PER_UNIT;
                const screenHeight = platform.height * PIXELS_PER_UNIT;

                graphic.rect(screenX, screenY, screenWidth, screenHeight).fill(0xe7ff60);

                newApp.stage.addChild(graphic);
            }

            const goalGraphic = new Graphics();

            const goalRadius = 0.3 * PIXELS_PER_UNIT;

            goalGraphic
                .circle(
                    worldToScreenX(level.goal.x),
                    worldToScreenY(level.goal.y),
                    goalRadius
                )
                .fill(0x55ff88);

            newApp.stage.addChild(goalGraphic);
            
            const agentGraphic = new Graphics();

            agentGraphic
                .rect(
                    0,
                    0,
                    level.agent.width * PIXELS_PER_UNIT,
                    level.agent.height * PIXELS_PER_UNIT
                )
                .fill(0xffffff);

            newApp.stage.addChild(agentGraphic);

            const sensorGraphic = new Graphics();
            newApp.stage.addChild(sensorGraphic);

            newApp.ticker.add(() => {
                const currentFrame = frameRef.current;
                const currentZoom = zoomRef.current;
                newApp.stage.scale.set(currentZoom);
                if (currentZoom > 1 && currentFrame) {
                    newApp.stage.pivot.set(
                        worldToScreenX(currentFrame.agentX),
                        worldToScreenY(currentFrame.agentY)
                    );
                    newApp.stage.position.set(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
                } else {
                    newApp.stage.pivot.set(0, 0);
                    newApp.stage.position.set(0, 0);
                }

                if (currentFrame === null) {
                    agentGraphic.visible = false;
                    sensorGraphic.clear();
                    return;
                }

                agentGraphic.visible = true;

                agentGraphic.x = worldToScreenX(
                    currentFrame.agentX - level.agent.width / 2
                );

                agentGraphic.y = worldToScreenY(
                    currentFrame.agentY + level.agent.height / 2
                );

                if (showSensorsRef.current) drawSensors(sensorGraphic, currentFrame);
                else sensorGraphic.clear();
            });
        }

        initialise().catch((error) => {
            console.error("Could not initialise Pixi:", error);
        });

        return () => {
            disposed = true;
            canvasReadyRef.current?.(null);

            if (app !== null) {
                app.destroy({ removeView: true }, { children: true });
                app = null;
            }
        };
    }, [level]);

    return <div ref={containerRef} className="platformer-viewer"
        style={{ cursor: onWorldClick ? "crosshair" : undefined }}
        onClick={event => {
            if (!onWorldClick) return;
            const canvas = event.currentTarget.querySelector("canvas");
            if (!canvas) return;
            const bounds = canvas.getBoundingClientRect();
            const screenX = (event.clientX - bounds.left) / bounds.width * VIEW_WIDTH;
            const screenY = (event.clientY - bounds.top) / bounds.height * VIEW_HEIGHT;
            onWorldClick(screenX / PIXELS_PER_UNIT,
                (VIEW_HEIGHT - screenY) / PIXELS_PER_UNIT);
        }} />;
}

function drawSensors(graphic: Graphics, frame: SimulationFrame): void {
    graphic.clear();

    if (frame.sensors === undefined) {
        return;
    }

    const startX = worldToScreenX(frame.agentX);
    const startY = worldToScreenY(frame.agentY);

    for (const sensor of frame.sensors) {
        const endWorldX = frame.agentX + sensor.directionX * sensor.distance;
        const endWorldY = frame.agentY + sensor.directionY * sensor.distance;

        const endX = worldToScreenX(endWorldX);
        const endY = worldToScreenY(endWorldY);

        graphic.moveTo(startX, startY).lineTo(endX, endY);
    }

    graphic.stroke({
        color: 0xff5555,
        width: 2
    });
}

function worldToScreenX(x: number): number {
    return x * PIXELS_PER_UNIT;
}

function worldToScreenY(y: number): number {
    return VIEW_HEIGHT - y * PIXELS_PER_UNIT;
}

export default PlatformerViewer;
