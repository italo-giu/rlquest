import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import MetricChart from "../components/training/MetricChart";
import PlatformerViewer from "../components/training/PlatformerViewer";
import EpisodeReplayPlayer from "../components/training/EpisodeReplayPlayer";

import { METRICS } from "../training/metricDefinitions";
import type { MetricKey } from "../training/metricDefinitions";

import { connectTrainingSocket } from "../services/trainingSocket";
import { getRunLiveState } from "../services/runLiveState";
import { getEpisodeReplay, listEpisodeReplays, searchEpisodeReplays } from "../services/episodeReplays";
import type { LocationMatch } from "../services/episodeReplays";

import type { EpisodeMetricsPoint, TrainingEvent, TrainingSocketMessage } from "../types/Training";
import {
    isLevelChangedMessage,
    isSimulationFrameMessage,
    isTrainingEvent
} from "../types/Training";

import type { EpisodeReplay, LevelView, SimulationFrame } from "../types/Simulation";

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
        "maxProgress"
    ]);

    const [feed, setFeed] = useState<TrainingEvent[]>([]);
    const [episodes, setEpisodes] = useState<TrainingEvent[]>([]);
    const [selectedEpisode, setSelectedEpisode] = useState<TrainingEvent | null>(null);
    const [replay, setReplay] = useState<EpisodeReplay | null>(null);
    const [replayError, setReplayError] = useState<string | null>(null);
    const [selectedStep, setSelectedStep] = useState(0);
    const [searchPoint, setSearchPoint] = useState<{ x: number; y: number } | null>(null);
    const [searchRadius, setSearchRadius] = useState(1);
    const [locationMatches, setLocationMatches] = useState<LocationMatch[]>([]);
    const [searchStatus, setSearchStatus] = useState("");
    const replaySection = useRef<HTMLElement>(null);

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
        setEpisodes([]);
        setSelectedEpisode(null);
        setReplay(null);
        setSearchPoint(null);
        setLocationMatches([]);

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
                    stageIndex: event.stageIndex,
                    ...event.metrics
                };

                setEpisodes(previous => mergeEpisodes(previous, [event]));
                setMetrics(previous => {
                    const updated = previous.filter(item =>
                        item.stageIndex !== point.stageIndex || item.episode !== point.episode);
                    return [...updated, point].sort(compareEpisodes).slice(-500);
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

        listEpisodeReplays(currentRunId)
            .then(history => {
                if (!active) return;
                setEpisodes(previous => mergeEpisodes(history, previous));
                setMetrics(previous => {
                    const historyPoints = history.map(event => ({
                        episode: event.episode, stageIndex: event.stageIndex, ...event.metrics
                    }));
                    const keys = new Set(previous.map(item => `${item.stageIndex}:${item.episode}`));
                    return [...historyPoints.filter(item => !keys.has(`${item.stageIndex}:${item.episode}`)),
                        ...previous].sort(compareEpisodes).slice(-500);
                });
                if (history.length) setLatestEvent(current => current ?? history[history.length - 1]);
            })
            .catch(error => console.error("Could not load episode history:", error));

        return () => {
            active = false;
            socket.close();
        };
    }, [runId]);

    useEffect(() => {
        if (!selectedEpisode) return;
        let active = true;
        getEpisodeReplay(selectedEpisode.runId, selectedEpisode.stageIndex, selectedEpisode.episode)
            .then(result => { if (active) { setReplay(result); setReplayError(null); } })
            .catch(() => { if (active) setReplayError("This episode's replay is unavailable."); });
        return () => { active = false; };
    }, [selectedEpisode]);

    useEffect(() => {
        if (!searchPoint || !runId) return;
        let active = true;
        searchEpisodeReplays(Number(runId), searchPoint.x, searchPoint.y, searchRadius)
            .then(matches => {
                if (!active) return;
                setLocationMatches(matches);
                setSearchStatus(`${matches.length} episode${matches.length === 1 ? "" : "s"} visited this area`);
            })
            .catch(() => { if (active) setSearchStatus("Could not search saved episodes."); });
        return () => { active = false; };
    }, [runId, searchPoint, searchRadius, episodes.length]);

    function selectEpisode(event: TrainingEvent, step = 0) {
        if (selectedEpisode?.runId !== event.runId ||
            selectedEpisode?.stageIndex !== event.stageIndex ||
            selectedEpisode?.episode !== event.episode) {
            setReplay(null);
        }
        setReplayError(null);
        setSelectedEpisode(event);
        setSelectedStep(step);
        requestAnimationFrame(() => replaySection.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }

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
                    <div className="live-environment">
                        <PlatformerViewer
                            level={level}
                            frame={frame}
                            onWorldClick={(x, y) => {
                                setSearchStatus("Searching saved episodes…");
                                setLocationMatches([]);
                                setSearchPoint({ x, y });
                            }}
                        />
                        <span>Click a location to find episodes that reached it.</span>
                    </div>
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

            <section className="episode-replay-section" ref={replaySection}>
                <div className="section-heading">
                    <div>
                        <h2>Episode Replay</h2>
                        <p>Select an episode from a graph or the list to inspect its behaviour.</p>
                    </div>
                    <select aria-label="Choose an episode replay" value={selectedEpisode
                        ? `${selectedEpisode.stageIndex}:${selectedEpisode.episode}` : ""}
                        onChange={event => {
                            const selected = episodes.find(item =>
                                `${item.stageIndex}:${item.episode}` === event.target.value);
                            if (selected) selectEpisode(selected);
                        }}>
                        <option value="">Choose episode</option>
                        {episodes.map(item => <option
                            key={`${item.stageIndex}:${item.episode}`}
                            value={`${item.stageIndex}:${item.episode}`}>
                            Stage {item.stageIndex} · Episode {item.episode} · {item.metrics.success ? "Success" : "Failed"}
                        </option>)}
                    </select>
                </div>
                {searchPoint && <div className="episode-location-results">
                    <div>
                        <strong>Near ({searchPoint.x.toFixed(1)}, {searchPoint.y.toFixed(1)})</strong>
                        <label> Radius <select value={searchRadius} onChange={event =>
                            setSearchRadius(Number(event.target.value))}>
                            {[0.5, 1, 2, 4].map(value =>
                                <option key={value} value={value}>{value} units</option>)}
                        </select></label>
                        <button onClick={() => { setSearchPoint(null); setLocationMatches([]); }}>Clear</button>
                    </div>
                    <p>{searchStatus}</p>
                    <div className="episode-location-list">
                        {locationMatches.slice(0, 100).map(match =>
                            <button key={`${match.episode.stageIndex}:${match.episode.episode}`}
                                onClick={() => selectEpisode(match.episode, match.step)}>
                                Stage {match.episode.stageIndex} · Episode {match.episode.episode}
                                <span>Step {match.step} · {match.distance.toFixed(2)} units away</span>
                            </button>)}
                    </div>
                    {locationMatches.length > 100 && <p>Showing the closest 100 episodes.</p>}
                </div>}
                {replay && selectedEpisode ? (
                    <EpisodeReplayPlayer
                        key={`${selectedEpisode.stageIndex}:${selectedEpisode.episode}:${selectedStep}`}
                        replay={replay} episode={selectedEpisode} initialStep={selectedStep} />
                ) : <div className="episode-replay-placeholder">
                    {replayError ?? (selectedEpisode ? "Loading replay…" :
                        "Completed training episodes will appear here. Click a graph to watch one.")}
                </div>}
            </section>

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
                                    onSelect={point => {
                                        const episode = episodes.find(item =>
                                            item.stageIndex === point.stageIndex && item.episode === point.episode);
                                        if (episode) selectEpisode(episode);
                                    }}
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

function compareEpisodes(a: { stageIndex: number; episode: number },
                         b: { stageIndex: number; episode: number }) {
    return a.stageIndex - b.stageIndex || a.episode - b.episode;
}

function mergeEpisodes(first: TrainingEvent[], second: TrainingEvent[]) {
    const byId = new Map<string, TrainingEvent>();
    for (const event of [...first, ...second]) {
        byId.set(`${event.stageIndex}:${event.episode}`, event);
    }
    return [...byId.values()].sort(compareEpisodes);
}
