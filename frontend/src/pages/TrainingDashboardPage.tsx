import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import EpisodeMapPicker from "../components/training/EpisodeMapPicker";
import EpisodeReplayPlayer from "../components/training/EpisodeReplayPlayer";
import MetricChart from "../components/training/MetricChart";
import { getEnvironmentVersion } from "../services/environments";
import { getEpisodeReplay, listEpisodeReplays, searchEpisodeReplays } from "../services/episodeReplays";
import type { LocationMatch } from "../services/episodeReplays";
import { getRunLiveState } from "../services/runLiveState";
import { connectTrainingSocket } from "../services/trainingSocket";
import { getTrainingRun, controlTrainingRun } from "../services/trainingRuns";
import type { TrainingCommand } from "../services/trainingRuns";
import { METRICS } from "../training/metricDefinitions";
import type { MetricKey } from "../training/metricDefinitions";
import type { EpisodeReplay, LevelView } from "../types/Simulation";
import type { EpisodeMetricsPoint, TrainingEvent, TrainingSocketMessage, RunControlMessage } from "../types/Training";
import { isLevelChangedMessage, isTrainingEvent } from "../types/Training";
import type { TrainingRun } from "../types/TrainingRun";
import "./TrainingDashboardPage.css";

function TrainingDashboardPage() {
    const { runId } = useParams();
    const [run, setRun] = useState<TrainingRun | null>(null);
    const [levels, setLevels] = useState<Record<number, LevelView>>({});
    const [episodes, setEpisodes] = useState<TrainingEvent[]>([]);
    const [activeStage, setActiveStage] = useState(1);
    const [control, setControl] = useState<RunControlMessage | null>(null);
    const [controlBusy, setControlBusy] = useState(false);
    const [controlError, setControlError] = useState<string | null>(null);
    const [selectedStage, setSelectedStage] = useState(1);
    const [openTabs, setOpenTabs] = useState<number[]>([1]);
    const manuallySelected = useRef(false);
    const [selectedEpisode, setSelectedEpisode] = useState<TrainingEvent | null>(null);
    const [selectedStep, setSelectedStep] = useState(0);
    const [replay, setReplay] = useState<EpisodeReplay | null>(null);
    const [replayError, setReplayError] = useState<string | null>(null);
    const [searchPoint, setSearchPoint] = useState<{ x: number; y: number } | null>(null);
    const [searchRadius, setSearchRadius] = useState(1);
    const [matches, setMatches] = useState<LocationMatch[]>([]);
    const [searchStatus, setSearchStatus] = useState("");
    const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>([
        "rollingSuccessRate", "reward", "maxProgress"
    ]);
    const replaySection = useRef<HTMLElement>(null);

    useEffect(() => {
        const id = Number(runId);
        if (!Number.isInteger(id) || id < 1) return;
        let mounted = true;
        manuallySelected.current = false;
        setRun(null);
        setLevels({});
        setEpisodes([]);
        setActiveStage(1);
        setControl(null);
        setControlError(null);
        setSelectedStage(1);
        setOpenTabs([1]);
        setSelectedEpisode(null);
        setReplay(null);
        setSearchPoint(null);
        setMatches([]);

        getTrainingRun(id).then(async loaded => {
            if (!mounted) return;
            setRun(loaded);
            const versions = await Promise.all(loaded.stages.map(async stage => {
                const version = await getEnvironmentVersion(stage.environmentId, stage.environmentVersionId);
                const config = version.config;
                return [stage.position + 1, {
                    name: stage.name, width: config.width, height: config.height,
                    spawn: config.spawn, goal: config.goal, platforms: config.platforms,
                    agent: { width: 0.6, height: 1 }
                }] as const;
            }));
            if (mounted) setLevels(Object.fromEntries(versions));
        }).catch(error => console.error("Could not load curriculum stages:", error));

        const socket = connectTrainingSocket((message: TrainingSocketMessage) => {
            if (message.runId !== id) return;
            if (message.type === "RUN_CONTROL" && "state" in message) {
                setControl(message);
                if (message.stageIndex > 0) setActiveStage(message.stageIndex);
                return;
            }
            if (isLevelChangedMessage(message)) {
                if (message.stageIndex > 0) setActiveStage(message.stageIndex);
                setLevels(previous => ({ ...previous, [message.stageIndex]: message.level }));
            } else if (isTrainingEvent(message) && message.type === "EPISODE_COMPLETED") {
                setEpisodes(previous => mergeEpisodes(previous, [message]));
                setActiveStage(message.stageIndex);
            }
        });
        getRunLiveState(id).then(state => {
            if (!mounted) return;
            if (state.stageIndex > 0) setActiveStage(state.stageIndex);
            if (state.control) setControl(state.control);
            if (state.level && state.stageIndex > 0) {
                setLevels(previous => ({ ...previous, [state.stageIndex]: state.level! }));
            }
        }).catch(error => console.error("Could not load live stage:", error));
        listEpisodeReplays(id).then(history => {
            if (!mounted) return;
            setEpisodes(previous => mergeEpisodes(history, previous));
            if (history.length) setActiveStage(current =>
                Math.max(current, history[history.length - 1].stageIndex));
        }).catch(error => console.error("Could not load episode history:", error));
        const statusPoll = window.setInterval(() => {
            getTrainingRun(id).then(updated => { if (mounted) setRun(updated); })
                .catch(error => console.error("Could not refresh training run:", error));
        }, 5000);
        return () => { mounted = false; socket.close(); window.clearInterval(statusPoll); };
    }, [runId]);

    useEffect(() => {
        setOpenTabs(previous => previous.includes(activeStage)
            ? previous : [...previous, activeStage].sort((a, b) => a - b));
        if (!manuallySelected.current) setSelectedStage(activeStage);
    }, [activeStage]);

    useEffect(() => {
        if (!selectedEpisode) return;
        let mounted = true;
        getEpisodeReplay(selectedEpisode.runId, selectedEpisode.stageIndex, selectedEpisode.episode)
            .then(result => { if (mounted) { setReplay(result); setReplayError(null); } })
            .catch(() => { if (mounted) setReplayError("This episode's replay is unavailable."); });
        return () => { mounted = false; };
    }, [selectedEpisode]);

    useEffect(() => {
        if (!searchPoint || !runId) return;
        let mounted = true;
        searchEpisodeReplays(Number(runId), selectedStage, searchPoint.x, searchPoint.y, searchRadius)
            .then(results => {
                if (!mounted) return;
                setMatches(results);
                setSearchStatus(results.length + " episode" + (results.length === 1 ? "" : "s") + " visited this area");
            })
            .catch(() => { if (mounted) setSearchStatus("Could not search saved episodes."); });
        return () => { mounted = false; };
    }, [runId, selectedStage, searchPoint, searchRadius, episodes.length]);

    function openStage(index: number) {
        manuallySelected.current = true;
        setOpenTabs(previous => previous.includes(index) ? previous : [...previous, index].sort((a, b) => a - b));
        setSelectedStage(index);
        setSearchPoint(null);
        setMatches([]);
    }

    function selectEpisode(event: TrainingEvent, step = 0) {
        if (selectedEpisode?.runId !== event.runId ||
            selectedEpisode?.stageIndex !== event.stageIndex ||
            selectedEpisode?.episode !== event.episode) setReplay(null);
        setReplayError(null);
        setSelectedEpisode(event);
        setSelectedStep(step);
        requestAnimationFrame(() => replaySection.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }

    async function sendCommand(command: TrainingCommand) {
        if (!runId || controlBusy) return;
        if (command === "END_DISCARD" && !window.confirm(
            "Discard all saved weights for this run? Episode replays will remain available."
        )) return;
        setControlBusy(true);
        setControlError(null);
        try {
            await controlTrainingRun(Number(runId), command);
        } catch (error) {
            setControlError(error instanceof Error ? error.message : "Training command failed");
        } finally {
            setControlBusy(false);
        }
    }

    const stages = [...(run?.stages ?? [])].sort((a, b) => a.position - b.position);
    const stage = stages.find(item => item.position + 1 === selectedStage);
    const stageEpisodes = episodes.filter(item => item.stageIndex === selectedStage);
    const latest = stageEpisodes[stageEpisodes.length - 1];
    const metrics: EpisodeMetricsPoint[] = stageEpisodes.slice(-500).map(event => ({
        episode: event.episode, stageIndex: event.stageIndex, ...event.metrics
    }));
    const shownReplay = selectedEpisode?.stageIndex === selectedStage ? selectedEpisode : null;
    const controlState = control?.state ?? "TRAINING";
    const running = run?.status === "RUNNING" && controlState !== "STOPPED" && controlState !== "COMPLETED";

    return <div className="training-dashboard">
        <header className="training-header">
            <div>
                <p className="eyebrow">TRAINING RUN {runId}</p>
                <h1>Curriculum progress</h1>
                <p className="page-description">Select a stage to inspect its episodes, metrics and map.</p>
            </div>
            <span className="run-status">{run?.status ?? "Loading run…"}</span>
        </header>

        <section className="run-controls" aria-label="Training controls">
            <div className="run-control-state">
                <strong>Stage {activeStage}: {controlState === "READY" ? "Waiting for you to start the next stage" :
                    controlState === "PAUSED" ? "Paused" : controlState === "COMPLETED" ? "Completed" :
                        controlState === "STOPPED" ? "Ended" : "Training"}</strong>
                <span>{control?.message ?? "Training controls become available while the run is active."}</span>
            </div>
            {running && <div className="run-control-buttons">
                {controlState === "TRAINING" && <button disabled={controlBusy}
                    onClick={() => sendCommand("PAUSE")}>Pause</button>}
                {controlState === "PAUSED" && <button disabled={controlBusy}
                    onClick={() => sendCommand("RESUME")}>Resume</button>}
                <button disabled={controlBusy} onClick={() => sendCommand("SAVE_CHECKPOINT")}>Save weights</button>
                {controlState === "TRAINING" && <button disabled={controlBusy}
                    onClick={() => sendCommand("FINISH_STAGE")}>Finish stage & save</button>}
                {controlState === "READY" && <button className="primary-control" disabled={controlBusy}
                    onClick={() => sendCommand("NEXT_STAGE")}>
                    {activeStage === stages.length ? "Complete run" : "Start next stage"}
                </button>}
                <button disabled={controlBusy} onClick={() => sendCommand("END_SAVE")}>End & save</button>
                <button className="discard-control" disabled={controlBusy}
                    onClick={() => sendCommand("END_DISCARD")}>End & discard weights</button>
            </div>}
            {controlError && <p className="run-control-error" role="alert">{controlError}</p>}
        </section>

        <section className="curriculum-overview" aria-label="Curriculum stages">
            <div className="section-heading"><h2>Stages</h2></div>
            <div className="curriculum-node-track">
                {stages.map(item => {
                    const number = item.position + 1;
                    const summary = episodes.filter(event => event.stageIndex === number);
                    const last = summary[summary.length - 1];
                    const status = number < activeStage || (number === activeStage &&
                        (run?.status === "COMPLETED" || controlState === "READY"))
                        ? "completed" : number === activeStage ?
                            (run?.status === "STOPPED" || controlState === "STOPPED" ? "stopped" :
                                run?.status === "FAILED" ? "failed" :
                                    controlState === "PAUSED" ? "paused" : "active") : "waiting";
                    return <button key={item.id} className={"curriculum-node " + status}
                        onClick={() => openStage(number)} aria-label={"Open stage " + number + ": " + item.name}>
                        <span className="node-number">Stage {number}</span>
                        <strong>{item.name}</strong>
                        <span className="node-status"><i aria-hidden="true" />{status === "completed" ?
                            (controlState === "READY" && number === activeStage ? "Saved · Awaiting next stage" : "Completed") :
                            status === "paused" ? "Paused" : status === "stopped" ? "Ended" :
                                status === "failed" ? "Failed" : status === "active" ? "Training now" : "Not started"}</span>
                        <small>{summary.length} / {item.completionConfig.maxTrainingEpisodes} episodes</small>
                        <small>Target {(item.completionConfig.threshold * 100).toFixed(0)}% success
                            {last ? " · Latest " + (last.metrics.rollingSuccessRate * 100).toFixed(0) + "%" : ""}</small>
                    </button>;
                })}
            </div>
        </section>

        <div className="stage-tabs" role="tablist" aria-label="Open curriculum stages">
            {openTabs.filter(index => stages.some(item => item.position + 1 === index)).map(index =>
                <button key={index} role="tab" aria-selected={selectedStage === index}
                    className={selectedStage === index ? "selected" : ""}
                    onClick={() => openStage(index)}>
                    Stage {index}: {stages[index - 1]?.name}
                </button>)}
        </div>

        {stage ? <div className="stage-window" role="tabpanel">
            <div className="stage-window-header">
                <div><h2>{stage.name}</h2><p>Stage {selectedStage} of {stages.length} · Environment version {stage.environmentVersion}</p></div>
                {selectedStage !== activeStage && <button className="secondary-button"
                    onClick={() => openStage(activeStage)}>Go to current stage</button>}
            </div>
            <section className="metric-summary">
                <SummaryMetric label="Episode" value={latest ? String(latest.episode) : "—"} />
                <SummaryMetric label="Success rate" value={latest ? (latest.metrics.rollingSuccessRate * 100).toFixed(1) + "%" : "—"} />
                <SummaryMetric label="Target" value={(stage.completionConfig.threshold * 100).toFixed(0) + "%"} />
                <SummaryMetric label="Run time at latest episode" value={latest ? formatDuration(latest.elapsedSeconds) : "—"} />
            </section>
            <div className="training-main-grid">
                <section className="stage-map-panel">
                    <div className="panel-header"><div><h2>Find episodes on the map</h2>
                        <span>Click a location in this stage's environment</span></div></div>
                    {levels[selectedStage] ? <EpisodeMapPicker level={levels[selectedStage]}
                        selectedPoint={searchPoint} onPick={(x, y) => {
                            setMatches([]);
                            setSearchStatus("Searching saved episodes…");
                            setSearchPoint({ x, y });
                        }} /> : <p className="muted">Loading environment map…</p>}
                </section>
                <section className="training-feed">
                    <div className="panel-header"><div><h2>Stage feed</h2><span>Completed episodes</span></div></div>
                    <div className="feed-content">
                        {stageEpisodes.length === 0 && <p className="muted">Waiting for training events…</p>}
                        {stageEpisodes.slice(-50).reverse().map(event => <div className="feed-entry"
                            key={event.stageIndex + ":" + event.episode}>
                            <span>EP {event.episode}</span><p>{event.message}</p>
                        </div>)}
                    </div>
                </section>
            </div>
            <section className="episode-replay-section" ref={replaySection}>
                <div className="section-heading">
                    <div><h2>Episode Replay</h2><p>Select a point in a graph or choose an episode.</p></div>
                    <select aria-label="Choose an episode replay"
                        value={shownReplay ? String(shownReplay.episode) : ""}
                        onChange={event => {
                            const selected = stageEpisodes.find(item => item.episode === Number(event.target.value));
                            if (selected) selectEpisode(selected);
                        }}>
                        <option value="">Choose episode</option>
                        {stageEpisodes.map(item => <option key={item.episode} value={item.episode}>
                            Episode {item.episode} · {item.metrics.success ? "Success" : "Failed"}
                        </option>)}
                    </select>
                </div>
                {searchPoint && <div className="episode-location-results">
                    <div><strong>Near ({searchPoint.x.toFixed(1)}, {searchPoint.y.toFixed(1)})</strong>
                        <label>Radius <select value={searchRadius} onChange={event => setSearchRadius(Number(event.target.value))}>
                            {[0.5, 1, 2, 4].map(value => <option key={value} value={value}>{value} units</option>)}
                        </select></label>
                        <button onClick={() => { setSearchPoint(null); setMatches([]); }}>Clear</button></div>
                    <p>{searchStatus}</p>
                    <div className="episode-location-list">
                        {matches.slice(0, 100).map(match => <button key={match.episode.episode}
                            onClick={() => selectEpisode(match.episode, match.step)}>
                            Episode {match.episode.episode}
                            <span>Step {match.step} · {match.distance.toFixed(2)} units away</span>
                        </button>)}
                    </div>
                </div>}
                {shownReplay && replay
                    ? <EpisodeReplayPlayer key={shownReplay.stageIndex + ":" + shownReplay.episode + ":" + selectedStep}
                        replay={replay} episode={shownReplay} initialStep={selectedStep} />
                    : <div className="episode-replay-placeholder">
                        {replayError && shownReplay ? replayError : shownReplay ? "Loading replay…" :
                            "Choose an episode to watch its recorded behaviour."}
                    </div>}
            </section>
            <section className="graphs-section">
                <div className="section-heading"><div><h2>Training metrics</h2><p>Episodes in stage {selectedStage}</p></div>
                    <button className="secondary-button" onClick={() => {
                        const unused = METRICS.find(metric => !selectedMetrics.includes(metric.key));
                        if (unused) setSelectedMetrics(previous => [...previous, unused.key]);
                    }}>+ Add Graph</button></div>
                <div className="graphs-grid">{selectedMetrics.map((key, index) =>
                    <div className="graph-panel" key={index + ":" + key}>
                        <div className="graph-controls">
                            <select value={key} onChange={event => setSelectedMetrics(previous =>
                                previous.map((item, position) => position === index ? event.target.value as MetricKey : item))}>
                                {METRICS.map(metric => <option key={metric.key} value={metric.key}>{metric.label}</option>)}
                            </select>
                            <button aria-label="Remove graph" onClick={() => setSelectedMetrics(previous =>
                                previous.filter((_, position) => position !== index))}>×</button>
                        </div>
                        <MetricChart data={metrics} metric={key} title={METRICS.find(metric => metric.key === key)?.label ?? key}
                            onSelect={point => {
                                const event = stageEpisodes.find(item => item.episode === point.episode);
                                if (event) selectEpisode(event);
                            }} />
                    </div>)}</div>
            </section>
        </div> : <div className="episode-replay-placeholder">Loading curriculum…</div>}
    </div>;
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
    return <div><span>{label}</span><strong>{value}</strong></div>;
}

function mergeEpisodes(first: TrainingEvent[], second: TrainingEvent[]) {
    const byId = new Map<string, TrainingEvent>();
    for (const event of [...first, ...second]) {
        byId.set(event.stageIndex + ":" + event.episode, event);
    }
    return [...byId.values()].sort((a, b) =>
        a.stageIndex - b.stageIndex || a.episode - b.episode);
}

function formatDuration(seconds: number) {
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export default TrainingDashboardPage;
