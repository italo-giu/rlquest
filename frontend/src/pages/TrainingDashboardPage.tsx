import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import MetricChart from "../components/training/MetricChart";
import PlatformerViewer from "../components/training/PlatformerViewer";

import { METRICS } from "../training/metricDefinitions";
import type { MetricKey } from "../training/metricDefinitions";

import { connectTrainingSocket } from "../services/trainingSocket";
import { getRunLiveState } from "../services/runLiveState";

import type { EpisodeMetricsPoint, TrainingEvent, TrainingSocketMessage } from "../types/Training";
import {
    isLevelChangedMessage,
    isSimulationFrameMessage,
    isTrainingEvent
} from "../types/Training";

import type { LevelView, SimulationFrame } from "../types/Simulation";

import "./TrainingDashboardPage.css";

function TrainingDashboardPage() {
    const { runId } = useParams();

    const [latestEvent, setLatestEvent] = useState<TrainingEvent | null>(null);
    const [level, setLevel] = useState<LevelView | null>(null);
    const [frame, setFrame] = useState<SimulationFrame | null>(null);

    const [metrics, setMetrics] = useState<EpisodeMetricsPoint[]>([]);

    const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>([
        "rollingSuccessRate",
        "reward",
        "staminaUsed"
    ]);

    const [feed, setFeed] = useState<TrainingEvent[]>([]);

    useEffect(() => {
        if (!runId) {
            return;
        }

        const currentRunId = Number(runId);

        if (Number.isNaN(currentRunId)) {
            return;
        }

        let active = true;

        setLatestEvent(null);
        setMetrics([]);
        setFeed([]);
        setLevel(null);
        setFrame(null);

        const socket = connectTrainingSocket((message: TrainingSocketMessage) => {
            if (message.runId !== currentRunId) {
                return;
            }

            if (isLevelChangedMessage(message)) {
                setLevel(message.level);
                setFrame(null);
                return;
            }

            if (isSimulationFrameMessage(message)) {
                setFrame(message.frame);
                return;
            }

            if (!isTrainingEvent(message)) {
                return;
            }

            const event = message;

            setLatestEvent(event);

            if (event.type === "EPISODE_COMPLETED") {
                const point: EpisodeMetricsPoint = {
                    episode: event.episode,
                    ...event.metrics
                };

                setMetrics((previous) => {
                    const updated = [...previous, point];
                    return updated.slice(-500);
                });
            }

            setFeed((previous) => [
                event,
                ...previous
            ].slice(0, 50));
        });

        getRunLiveState(currentRunId)
            .then((state) => {
                if (!active) {
                    return;
                }

                if (state.level !== null) {
                    setLevel((current) => current ?? state.level);
                }

                if (state.frame !== null) {
                    setFrame((current) => current ?? state.frame);
                }
            })
            .catch((error) => {
                console.error("Could not load live training state:", error);
            });

        return () => {
            active = false;
            socket.close();
        };
    }, [runId]);

    function addMetric() {
        const unusedMetric = METRICS.find(
            (metric) => !selectedMetrics.includes(metric.key)
        );

        if (!unusedMetric) {
            return;
        }

        setSelectedMetrics((previous) => [
            ...previous,
            unusedMetric.key
        ]);
    }

    function changeMetric(index: number, metric: MetricKey) {
        setSelectedMetrics((previous) => {
            const updated = [...previous];
            updated[index] = metric;

            return updated;
        });
    }

    function removeMetric(index: number) {
        setSelectedMetrics((previous) =>
            previous.filter((_, itemIndex) => itemIndex !== index)
        );
    }

    const stageNames = [
        "First Steps",
        "First Gap",
        "Double Gap",
        "Tiny Platforms",
        "Final Test"
    ];

    return (
        <div className="training-dashboard">
            <header className="training-header">
                <div>
                    <p className="eyebrow">
                        JUMP FUNDAMENTALS
                    </p>

                    <h1>
                        {latestEvent?.stageName ?? level?.name ?? "Waiting for training ..."}
                    </h1>

                    <p className="page-description">
                        {latestEvent
                            ? `Stage ${latestEvent.stageIndex} of ${latestEvent.totalStages}`
                            : level ? "Environment connected" : "Connecting..."}
                    </p>
                </div>

                <div className="training-actions">
                    <button className="secondary-button" disabled>
                        Pause
                    </button>

                    <button className="secondary-button" disabled>
                        Save Checkpoint
                    </button>

                    <button className="danger-button" disabled>
                        Stop Training
                    </button>
                </div>
            </header>

            <section className="metric-summary">
                <SummaryMetric
                    label="Episode"
                    value={latestEvent ? latestEvent.episode.toLocaleString() : "—"}
                />

                <SummaryMetric
                    label="Success rate"
                    value={
                        latestEvent
                            ? `${(latestEvent.metrics.rollingSuccessRate * 100).toFixed(1)}%`
                            : "—"
                    }
                />

                <SummaryMetric
                    label="Runtime"
                    value={
                        latestEvent
                            ? formatDuration(latestEvent.elapsedSeconds)
                            : "—"
                    }
                />
            </section>

            <div className="training-main-grid">
                {level !== null ? (
                    <PlatformerViewer
                        level={level}
                        frame={frame}
                    />
                ) : (
                    <div className="platformer-viewer">
                        Waiting for environment...
                    </div>
                )}

                <section className="training-feed">
                    <div className="panel-header">
                        <div>
                            <h2>Live Feed</h2>

                            <span>
                                Training events
                            </span>
                        </div>
                    </div>

                    <div className="feed-content">
                        {feed.length === 0 && (
                            <p className="muted">
                                Waiting for training events...
                            </p>
                        )}

                        {feed.map((event) => (
                            <div
                                className="feed-entry"
                                key={`${event.timestamp}-${event.episode}-${event.type}`}
                            >
                                <span>
                                    EP {event.episode}
                                </span>

                                <p>
                                    {event.message}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <section className="graphs-section">
                <div className="section-heading">
                    <div>
                        <h2>Training Metrics</h2>

                        <p>
                            Choose which metrics you want to monitor.
                        </p>
                    </div>

                    <button
                        className="secondary-button"
                        onClick={addMetric}
                    >
                        + Add Graph
                    </button>
                </div>

                <div className="graphs-grid">
                    {selectedMetrics.map((metricKey, index) => {
                        const definition = METRICS.find(
                            (metric) => metric.key === metricKey
                        )!;

                        return (
                            <div
                                className="graph-panel"
                                key={`${index}-${metricKey}`}
                            >
                                <div className="graph-controls">
                                    <select
                                        value={metricKey}
                                        onChange={(event) => {
                                            const newMetric = event.target.value as MetricKey;
                                            changeMetric(index, newMetric);
                                        }}
                                    >
                                        {METRICS.map((metric) => (
                                            <option
                                                key={metric.key}
                                                value={metric.key}
                                            >
                                                {metric.label}
                                            </option>
                                        ))}
                                    </select>

                                    <button onClick={() => removeMetric(index)}>
                                        ×
                                    </button>
                                </div>

                                <MetricChart
                                    data={metrics}
                                    metric={metricKey}
                                    title={definition.label}
                                />
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="curriculum-training-progress">
                <div className="section-heading">
                    <h2>Curriculum</h2>
                </div>

                <div className="training-stage-track">
                    {stageNames.map((stageName, index) => {
                        const stageNumber = index + 1;

                        let status:
                            | "completed"
                            | "active"
                            | "waiting" = "waiting";

                        let value = "—";

                        if (latestEvent) {
                            if (stageNumber < latestEvent.stageIndex) {
                                status = "completed";
                                value = "Complete";
                            } else if (stageNumber === latestEvent.stageIndex) {
                                status = "active";
                                value = `${(
                                    latestEvent.metrics.rollingSuccessRate * 100
                                ).toFixed(0)}%`;
                            }
                        }

                        return (
                            <TrainingStage
                                key={stageName}
                                name={stageName}
                                status={status}
                                value={value}
                            />
                        );
                    })}
                </div>
            </section>
        </div>
    );
}

type SummaryMetricProps = {
    label: string;
    value: string;
};

function SummaryMetric({ label, value }: SummaryMetricProps) {
    return (
        <div>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

type TrainingStageProps = {
    name: string;
    status: "completed" | "active" | "waiting";
    value: string;
};

function TrainingStage({
    name,
    status,
    value
}: TrainingStageProps) {
    return (
        <div className={`training-stage ${status}`}>
            <span className="training-stage-dot" />

            <div>
                <strong>{name}</strong>
                <span>{value}</span>
            </div>
        </div>
    );
}

function formatDuration(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds
        .toString()
        .padStart(2, "0")}`;
}

export default TrainingDashboardPage;