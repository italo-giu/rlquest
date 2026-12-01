import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createCurriculum, getCurricula } from "../services/curricula";
import { listEpisodeReplays } from "../services/episodeReplays";
import { getModels } from "../services/models";
import { getRunLiveState } from "../services/runLiveState";
import { connectTrainingSocket } from "../services/trainingSocket";
import { getActiveTrainingRuns, getTrainingRuns } from "../services/trainingRuns";
import { isTrainingEvent } from "../types/Training";
import type { CurriculumSummary } from "../types/Curriculum";
import type { ModelSummary } from "../types/Model";
import type { RunControlMessage, TrainingEvent } from "../types/Training";
import type { TrainingRun } from "../types/TrainingRun";
import "./DashboardPage.css";

function DashboardPage() {
    const navigate = useNavigate();
    const [curricula, setCurricula] = useState<CurriculumSummary[]>([]);
    const [models, setModels] = useState<ModelSummary[]>([]);
    const [runs, setRuns] = useState<TrainingRun[]>([]);
    const [active, setActive] = useState<TrainingRun | null>(null);
    const [episodes, setEpisodes] = useState<TrainingEvent[]>([]);
    const [live, setLive] = useState<{ runId: number; stageIndex: number; control: RunControlMessage | null } | null>(null);
    const [loading, setLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [feedFailureId, setFeedFailureId] = useState<number | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [newName, setNewName] = useState("");
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);

    async function createNewCurriculum(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!newName.trim() || creating) return;
        setCreating(true);
        setCreateError(null);
        try {
            const created = await createCurriculum({ name: newName.trim() });
            navigate(`/curricula/${created.id}/edit`);
        } catch (cause) {
            setCreateError(cause instanceof Error ? cause.message : "Could not create curriculum.");
            setCreating(false);
        }
    }

    useEffect(() => {
        let mounted = true;
        async function load() {
            try {
                const [loadedCurricula, loadedModels, loadedRuns, activeRuns] = await Promise.all([
                    getCurricula(), getModels(), getTrainingRuns(), getActiveTrainingRuns().catch(() => [])
                ]);
                if (!mounted) return;
                setCurricula(loadedCurricula);
                setModels(loadedModels);
                setRuns(loadedRuns);
                setActive(activeRuns[0] ?? null);
                setLoaded(true);
                setError(null);
            } catch (cause) {
                if (mounted) setError(cause instanceof Error ? cause.message : "Could not load dashboard.");
            } finally {
                if (mounted) setLoading(false);
            }
        }
        void load();
        const refresh = window.setInterval(() => {
            Promise.all([getTrainingRuns(), getActiveTrainingRuns().catch(() => [])]).then(([loaded, activeRuns]) => {
                if (mounted) { setRuns(loaded); setActive(activeRuns[0] ?? null); setError(null); }
            }).catch(() => {
                if (mounted) setError("Could not refresh training runs. Check the backend connection.");
            });
        }, 5000);
        return () => { mounted = false; window.clearInterval(refresh); };
    }, []);

    const feedRun = active;
    const feedRunId = feedRun?.id;

    useEffect(() => {
        if (!feedRunId) return;
        let mounted = true;
        const refresh = () => {
            listEpisodeReplays(feedRunId).then(history => {
                if (mounted) {
                    setEpisodes(previous => mergeEpisodes(history, previous));
                    setFeedFailureId(null);
                }
            }).catch(() => { if (mounted) setFeedFailureId(feedRunId); });
            getRunLiveState(feedRunId).then(state => {
                if (!mounted) return;
                setLive({ runId: feedRunId, stageIndex: state.stageIndex, control: state.control });
            }).catch(() => { /* Episode history and run status remain available. */ });
        };
        const socket = connectTrainingSocket(message => {
            if (!mounted || message.runId !== feedRunId) return;
            if (message.type === "RUN_CONTROL" && "state" in message) {
                setLive({ runId: feedRunId, stageIndex: message.stageIndex, control: message });
            } else if (isTrainingEvent(message) && message.type === "EPISODE_COMPLETED") {
                setEpisodes(previous => mergeEpisodes(previous, [message]));
                setLive(previous => ({ runId: feedRunId, stageIndex: message.stageIndex,
                    control: previous?.runId === feedRunId ? previous.control : null }));
            }
        });
        refresh();
        const timer = window.setInterval(refresh, 5000);
        return () => { mounted = false; socket.close(); window.clearInterval(timer); };
    }, [feedRunId]);

    const curriculumById = new Map(curricula.map(item => [item.id, item]));
    const modelById = new Map(models.map(item => [item.id, item]));
    const liveStage = live && live.runId === feedRunId ? live.stageIndex : 0;
    const control = live && live.runId === feedRunId ? live.control : null;
    const feedError = feedFailureId === feedRunId;
    const visibleEpisodes = episodes.filter(event => event.runId === feedRunId);
    const latestEpisode = visibleEpisodes[visibleEpisodes.length - 1];
    const stageIndex = liveStage > 0 ? liveStage : latestEpisode?.stageIndex ?? 1;
    const sortedStages = [...(active?.stages ?? [])].sort((a, b) => a.position - b.position);
    const currentStage = sortedStages.find(stage => stage.position + 1 === stageIndex);
    const currentEpisode = [...visibleEpisodes].reverse().find(item => item.stageIndex === stageIndex);

    return <div className="dashboard">
        <header className="dashboard-header">
            <div>
                <p className="eyebrow">RL QUEST</p>
                <h1>Dashboard</h1>
                <p className="page-description">Train agents, build curricula and evaluate what they learn.</p>
            </div>
            <button type="button" className="primary-button" onClick={() => {
                setNewName(""); setCreateError(null); setCreateOpen(true);
            }}>+ New Curriculum</button>
        </header>

        {error && <div className="dashboard-notice" role="alert">
            {error} <button type="button" onClick={() => window.location.reload()}>Retry</button>
        </div>}
        {loading ? <p className="muted">Loading dashboard…</p> : loaded ? <>
            <section className="dashboard-section">
                <div className="section-heading">
                    <h2>Current Training</h2>
                    {active && <span className="live-indicator"><span className="live-dot" />
                        {control?.state === "PAUSED" ? "Paused" : control?.state === "READY" ? "Awaiting next stage" : "Training"}
                    </span>}
                </div>
                {active ? <div className="training-card">
                    <div className="training-main">
                        <div>
                            <p className="card-label">CURRICULUM</p>
                            <h3>{curriculumById.get(active.curriculumId)?.name ?? `Curriculum ${active.curriculumId}`}</h3>
                            <p className="muted">Stage {stageIndex} of {sortedStages.length} · {currentStage?.name ?? "Preparing stage"}</p>
                        </div>
                        <div className="training-stats">
                            <div><span>Episode</span><strong>{currentEpisode?.episode.toLocaleString() ?? "—"}</strong></div>
                            <div><span>Success rate</span><strong>{currentEpisode ? percent(currentEpisode.metrics.rollingSuccessRate) : "—"}</strong></div>
                            <div><span>Elapsed</span><strong>{currentEpisode ? duration(currentEpisode.elapsedSeconds) : "—"}</strong></div>
                        </div>
                    </div>
                    <div className="curriculum-progress" aria-label="Training stages">
                        {sortedStages.map((stage, index) => <div className="progress-item" key={stage.id}>
                            {index > 0 && <span className={`stage-line ${index < stageIndex ? "completed-line" : ""}`} />}
                            <div className={`stage ${index + 1 < stageIndex ? "completed" : index + 1 === stageIndex ? "active" : ""}`}>
                                <span className="stage-marker">{index + 1 < stageIndex ? "✓" : index + 1}</span>
                                <span>{stage.name}</span>
                            </div>
                        </div>)}
                    </div>
                    <div className="training-card-footer">
                        <div><span className="muted">{control?.message ?? "Training run in progress"}</span>
                            <strong>Run #{active.id} · {modelById.get(active.modelId)?.name ?? `Model ${active.modelId}`}</strong></div>
                        <Link to={`/runs/${active.id}`} className="secondary-button">Open live training →</Link>
                    </div>
                </div> : <div className="dashboard-empty">
                    <strong>No training running</strong>
                    <p>Start a run from a curriculum to see its live progress here.</p>
                </div>}
            </section>

            <section className="dashboard-section">
                <div className="section-heading"><h2>Training Feed</h2>
                    {feedRun && <Link className="text-button" to={`/runs/${feedRun.id}`}>Open run #{feedRun.id} →</Link>}
                </div>
                <div className="list-card">
                    {feedError && <p className="dashboard-list-empty" role="alert">Could not load saved episode events.</p>}
                    {!feedError && visibleEpisodes.length === 0 && <p className="dashboard-list-empty">
                        {feedRun ? "Waiting for completed episodes." : "No training run is active."}</p>}
                    {visibleEpisodes.slice(-6).reverse().map(event => <Link className="dashboard-feed-row" key={`${event.runId}:${event.stageIndex}:${event.episode}`}
                        to={`/runs/${event.runId}`}>
                        <span className="feed-time">{formatTime(event.timestamp)}</span>
                        <div><strong>Stage {event.stageIndex} · Episode {event.episode}</strong>
                            <span>{event.message || `${event.metrics.success ? "Success" : "Attempt"} · ${percent(event.metrics.rollingSuccessRate)} rolling success`}</span></div>
                        <span className="feed-link">View run →</span>
                    </Link>)}
                </div>
            </section>

            <section className="dashboard-section">
                <div className="section-heading"><h2>Your Curricula</h2><Link className="text-button" to="/curricula">View all →</Link></div>
                {curricula.length ? <div className="curriculum-grid">{curricula.slice(0, 3).map(curriculum => {
                    const lastRun = runs.find(run => run.curriculumId === curriculum.id);
                    const lastRunStatus = lastRun ? dashboardStatus(lastRun, active) : null;
                    return <Link className="small-card" key={curriculum.id} to={`/curricula/${curriculum.id}`}>
                        <p className="card-label">{curriculum.stageCount} {curriculum.stageCount === 1 ? "STAGE" : "STAGES"}</p>
                        <h3>{curriculum.name}</h3>
                        <p>{curriculum.modelId ? modelById.get(curriculum.modelId)?.name ?? `Model ${curriculum.modelId}` : "No model selected"}</p>
                        <span className={`status ${lastRunStatus === "RUNNING" ? "training" : lastRunStatus === "COMPLETED" ? "complete" : "draft"}`}>
                            {lastRunStatus ? statusLabel(lastRunStatus) : "Draft"}</span>
                    </Link>;
                })}</div> : <div className="dashboard-empty">No curricula yet. <Link to="/curricula">Create one →</Link></div>}
            </section>

            <section className="dashboard-section">
                <div className="section-heading"><h2>Models</h2><Link className="text-button" to="/models">View all →</Link></div>
                <div className="list-card">{models.length ? models.slice(0, 4).map(model =>
                    <Link className="model-row" key={model.id} to={`/models/${model.id}`}>
                        <div><strong>{model.name}</strong><span>{model.algorithm} · {model.observationSize} observations</span></div>
                        <span className="feed-link">Open →</span>
                    </Link>) : <p className="dashboard-list-empty">No models yet.</p>}</div>
            </section>
        </> : null}
        {createOpen && <div className="dashboard-modal-backdrop" onMouseDown={() => { if (!creating) setCreateOpen(false); }}>
            <form className="dashboard-modal" onSubmit={createNewCurriculum} onMouseDown={event => event.stopPropagation()}>
                <h2>Create curriculum</h2>
                <p className="muted">Name the curriculum, then configure its model and stages.</p>
                <label>Name <input autoFocus value={newName} disabled={creating} onChange={event => setNewName(event.target.value)} placeholder="Jump Fundamentals" /></label>
                {createError && <p className="dashboard-form-error" role="alert">{createError}</p>}
                <div className="dashboard-modal-actions">
                    <button type="button" className="small-button" disabled={creating} onClick={() => setCreateOpen(false)}>Cancel</button>
                    <button type="submit" className="primary-button" disabled={creating || !newName.trim()}>{creating ? "Creating…" : "Create"}</button>
                </div>
            </form>
        </div>}
    </div>;
}

function mergeEpisodes(first: TrainingEvent[], second: TrainingEvent[]): TrainingEvent[] {
    const byId = new Map<string, TrainingEvent>();
    for (const event of [...first, ...second]) byId.set(`${event.runId}:${event.stageIndex}:${event.episode}`, event);
    return [...byId.values()].sort((a, b) => a.runId - b.runId || a.stageIndex - b.stageIndex || a.episode - b.episode);
}

function percent(value: number) { return `${Math.round(value * 100)}%`; }
function duration(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
function formatTime(value: string) { return new Date(value).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); }
function statusLabel(status: TrainingRun["status"]) {
    return ({ PENDING: "Pending", RUNNING: "Training", COMPLETED: "Complete", FAILED: "Failed", STOPPED: "Stopped" })[status];
}

function dashboardStatus(run: TrainingRun, active: TrainingRun | null): TrainingRun["status"] {
    return run.status === "RUNNING" && run.id !== active?.id ? "STOPPED" : run.status;
}

export default DashboardPage;
