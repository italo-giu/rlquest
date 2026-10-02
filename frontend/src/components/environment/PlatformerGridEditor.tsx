import {
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
    useState
} from "react";

import type {
    PlatformDefinition,
    PlatformerEnvironmentConfiguration
} from "../../types/Environment";

import "./PlatformerGridEditor.css";

type EditorTool =
    | "platform"
    | "spawn"
    | "goal"
    | "erase";

type GridCell = {
    column: number;
    row: number;
};

type PlatformerGridEditorProps = {
    config: PlatformerEnvironmentConfiguration;

    onChange: (
        config: PlatformerEnvironmentConfiguration
    ) => void;
};

function PlatformerGridEditor({
    config,
    onChange
}: PlatformerGridEditorProps) {
    const [tool, setTool] = useState<EditorTool>("platform");

    const [dragStart, setDragStart] = useState<GridCell | null>(null);

    const [dragCurrent, setDragCurrent] = useState<GridCell | null>(null);

    const columns = Math.max(
        1,
        Math.round(
            config.width / config.gridSize
        )
    );

    const rows = Math.max(
        1,
        Math.round(
            config.height / config.gridSize
        )
    );

    const gridStyle = {
        aspectRatio:
            `${config.width} / ${config.height}`,

        "--grid-columns":
            columns.toString(),

        "--grid-rows":
            rows.toString()
    } as CSSProperties;

    function handlePointerDown(
        event: ReactPointerEvent<HTMLDivElement>
    ) {
        event.preventDefault();

        event.currentTarget.setPointerCapture(
            event.pointerId
        );

        const cell =
            getCellFromPointer(
                event,
                config
            );

        switch (tool) {
            case "platform":
                setDragStart(cell);
                setDragCurrent(cell);
                break;

            case "spawn":
                onChange({
                    ...config,

                    spawn:
                        getCellCenter(
                            cell,
                            config.gridSize
                        )
                });
                break;

            case "goal":
                onChange({
                    ...config,

                    goal:
                        getCellCenter(
                            cell,
                            config.gridSize
                        )
                });
                break;

            case "erase":
                erasePlatform(cell);
                break;
        }
    }

    function handlePointerMove(
        event: ReactPointerEvent<HTMLDivElement>
    ) {
        if (
            tool !== "platform"
            || dragStart === null
        ) {
            return;
        }

        setDragCurrent(
            getCellFromPointer(
                event,
                config
            )
        );
    }

    function handlePointerUp(
        event: ReactPointerEvent<HTMLDivElement>
    ) {
        if (
            tool !== "platform"
            || dragStart === null
        ) {
            return;
        }

        const end =
            getCellFromPointer(
                event,
                config
            );

        const platform =
            createPlatformFromCells(
                dragStart,
                end,
                config.gridSize
            );

        onChange({
            ...config,

            platforms: [
                ...config.platforms,
                platform
            ]
        });

        setDragStart(null);
        setDragCurrent(null);
    }

    function erasePlatform(
        cell: GridCell
    ) {
        const point =
            getCellCenter(
                cell,
                config.gridSize
            );

        const index =
            config.platforms.findIndex(
                platform =>
                    pointInsidePlatform(
                        point.x,
                        point.y,
                        platform
                    )
            );

        if (index < 0) {
            return;
        }

        onChange({
            ...config,

            platforms:
                config.platforms.filter(
                    (_, platformIndex) =>
                        platformIndex !== index
                )
        });
    }

    const preview =
        dragStart !== null
        && dragCurrent !== null
            ? createPlatformFromCells(
                dragStart,
                dragCurrent,
                config.gridSize
            )
            : null;

    return (
        <div className="platformer-grid-editor">
            <div className="platformer-editor-toolbar">
                <ToolButton
                    active={tool === "platform"}
                    label="Platform"
                    onClick={() =>
                        setTool("platform")
                    }
                />

                <ToolButton
                    active={tool === "spawn"}
                    label="Spawn"
                    onClick={() =>
                        setTool("spawn")
                    }
                />

                <ToolButton
                    active={tool === "goal"}
                    label="Goal"
                    onClick={() =>
                        setTool("goal")
                    }
                />

                <ToolButton
                    active={tool === "erase"}
                    label="Erase"
                    onClick={() =>
                        setTool("erase")
                    }
                />
            </div>

            <div
                className={`platformer-grid tool-${tool}`}
                style={gridStyle}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
            >
                {config.platforms.map(
                    (platform, index) => (
                        <div
                            className="platformer-platform"
                            key={
                                `${index}-${platform.x}-${platform.y}`
                            }
                            style={
                                getPlatformStyle(
                                    platform,
                                    config
                                )
                            }
                        />
                    )
                )}

                {preview !== null && (
                    <div
                        className="platformer-platform platform-preview"
                        style={
                            getPlatformStyle(
                                preview,
                                config
                            )
                        }
                    />
                )}

                <div
                    className="platformer-marker spawn-marker"
                    style={
                        getPointStyle(
                            config.spawn.x,
                            config.spawn.y,
                            config
                        )
                    }
                >
                    S
                </div>

                <div
                    className="platformer-marker goal-marker"
                    style={
                        getPointStyle(
                            config.goal.x,
                            config.goal.y,
                            config
                        )
                    }
                >
                    G
                </div>
            </div>

            <div className="platformer-editor-status">
                <span>
                    Tool:{" "}
                    <strong>
                        {tool}
                    </strong>
                </span>

                <span>
                    Platforms:{" "}
                    <strong>
                        {config.platforms.length}
                    </strong>
                </span>

                <span>
                    Grid:{" "}
                    <strong>
                        {columns} × {rows}
                    </strong>
                </span>
            </div>
        </div>
    );
}

type ToolButtonProps = {
    active: boolean;
    label: string;
    onClick: () => void;
};

function ToolButton({
    active,
    label,
    onClick
}: ToolButtonProps) {
    return (
        <button
            type="button"
            className={
                active
                    ? "platformer-tool active"
                    : "platformer-tool"
            }
            onClick={onClick}
        >
            {label}
        </button>
    );
}

function getCellFromPointer(
    event: ReactPointerEvent<HTMLDivElement>,
    config: PlatformerEnvironmentConfiguration
): GridCell {
    const bounds =
        event.currentTarget
            .getBoundingClientRect();

    const normalizedX =
        clamp(
            (event.clientX - bounds.left)
            / bounds.width,
            0,
            0.999999
        );

    const normalizedY =
        clamp(
            (
                bounds.bottom
                - event.clientY
            )
            / bounds.height,
            0,
            0.999999
        );

    const worldX =
        normalizedX * config.width;

    const worldY =
        normalizedY * config.height;

    return {
        column: Math.floor(
            worldX / config.gridSize
        ),

        row: Math.floor(
            worldY / config.gridSize
        )
    };
}

function getCellCenter(
    cell: GridCell,
    gridSize: number
) {
    return {
        x:
            (
                cell.column
                + 0.5
            )
            * gridSize,

        y:
            (
                cell.row
                + 0.5
            )
            * gridSize
    };
}

function createPlatformFromCells(
    first: GridCell,
    second: GridCell,
    gridSize: number
): PlatformDefinition {
    const minColumn =
        Math.min(
            first.column,
            second.column
        );

    const maxColumn =
        Math.max(
            first.column,
            second.column
        );

    const minRow =
        Math.min(
            first.row,
            second.row
        );

    const maxRow =
        Math.max(
            first.row,
            second.row
        );

    const widthCells =
        maxColumn - minColumn + 1;

    const heightCells =
        maxRow - minRow + 1;

    return {
        x:
            (
                minColumn
                + widthCells / 2
            )
            * gridSize,

        y:
            (
                minRow
                + heightCells / 2
            )
            * gridSize,

        width:
            widthCells * gridSize,

        height:
            heightCells * gridSize
    };
}

function pointInsidePlatform(
    x: number,
    y: number,
    platform: PlatformDefinition
): boolean {
    const left =
        platform.x - platform.width / 2;

    const right =
        platform.x + platform.width / 2;

    const bottom =
        platform.y - platform.height / 2;

    const top =
        platform.y + platform.height / 2;

    return (
        x >= left
        && x <= right
        && y >= bottom
        && y <= top
    );
}

function getPlatformStyle(
    platform: PlatformDefinition,
    config: PlatformerEnvironmentConfiguration
): CSSProperties {
    return {
        left:
            `${
                (
                    platform.x
                    - platform.width / 2
                )
                / config.width
                * 100
            }%`,

        bottom:
            `${
                (
                    platform.y
                    - platform.height / 2
                )
                / config.height
                * 100
            }%`,

        width:
            `${
                platform.width
                / config.width
                * 100
            }%`,

        height:
            `${
                platform.height
                / config.height
                * 100
            }%`
    };
}

function getPointStyle(
    x: number,
    y: number,
    config: PlatformerEnvironmentConfiguration
): CSSProperties {
    return {
        left:
            `${
                x
                / config.width
                * 100
            }%`,

        bottom:
            `${
                y
                / config.height
                * 100
            }%`
    };
}

function clamp(
    value: number,
    minimum: number,
    maximum: number
): number {
    return Math.max(
        minimum,
        Math.min(
            maximum,
            value
        )
    );
}

export default PlatformerGridEditor;