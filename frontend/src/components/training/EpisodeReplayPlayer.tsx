import { useEffect, useRef, useState } from "react";
import PlatformerViewer from "./PlatformerViewer";
import type { EpisodeReplay } from "../../types/Simulation";
import type { TrainingEvent } from "../../types/Training";

type Props = { replay: EpisodeReplay; episode: TrainingEvent; initialStep?: number };

export default function EpisodeReplayPlayer({ replay, episode, initialStep = 0 }: Props) {
    const [index, setIndex] = useState(() => Math.max(0,
        replay.frames.findIndex(frame => frame.step >= initialStep)));
    const [playing, setPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [zoom, setZoom] = useState(1);
    const [showSensors, setShowSensors] = useState(true);
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);
    const [exporting, setExporting] = useState(false);
    const container = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement | null>(null);
    const recorder = useRef<MediaRecorder | null>(null);
    const last = replay.frames.length - 1;

    useEffect(() => {
        if (!playing || last <= 0) return;
        let animation = 0;
        let previousTime: number | null = null;
        let fractionalSteps = 0;
        const tick = (now: number) => {
            if (previousTime !== null) {
                fractionalSteps += Math.min(now - previousTime, 250) * 60 * speed / 1000;
                const advance = Math.floor(fractionalSteps);
                if (advance) {
                    fractionalSteps -= advance;
                    setIndex(current => Math.min(current + advance, last));
                }
            }
            previousTime = now;
            animation = requestAnimationFrame(tick);
        };
        animation = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(animation);
    }, [playing, speed, last]);

    useEffect(() => {
        if (index < last || !playing) return;
        const animation = requestAnimationFrame(() => {
            setPlaying(false);
            if (recorder.current?.state === "recording") recorder.current.stop();
        });
        return () => cancelAnimationFrame(animation);
    }, [index, last, playing]);

    useEffect(() => () => {
        if (recorder.current?.state === "recording") recorder.current.stop();
    }, []);

    const frame = replay.frames[index] ?? null;

    async function exportVideo() {
        const surface = canvas.current;
        if (!surface || !surface.captureStream || typeof MediaRecorder === "undefined") return;
        const stream = surface.captureStream(30);
        const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
            .find(type => MediaRecorder.isTypeSupported(type));
        if (!mimeType) { stream.getTracks().forEach(track => track.stop()); return; }
        const chunks: BlobPart[] = [];
        const recording = new MediaRecorder(stream, { mimeType });
        recorder.current = recording;
        recording.ondataavailable = event => {
            if (event.data.size) chunks.push(event.data);
        };
        recording.onstop = () => {
            stream.getTracks().forEach(track => track.stop());
            const url = URL.createObjectURL(new Blob(chunks, { type: mimeType }));
            const link = document.createElement("a");
            link.href = url;
            link.download = `run-${episode.runId}-stage-${episode.stageIndex}-episode-${episode.episode}.webm`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 60_000);
            recorder.current = null;
            setExporting(false);
        };
        setPlaying(false);
        setIndex(0);
        setSpeed(1);
        setExporting(true);
        // Give Pixi a frame to draw the first recorded position.
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        recording.start();
        setPlaying(true);
    }

    return (
        <div className="episode-player" ref={container}>
            <header className="episode-player-header">
                <div>
                    <strong>Stage {episode.stageIndex} · Episode {episode.episode}</strong>
                    <span>{episode.stageName} · {episode.metrics.success ? "Goal reached" : episode.message}</span>
                </div>
                <span>Run {episode.runId}</span>
            </header>
            <div className="episode-player-screen">
                <PlatformerViewer level={replay.level} frame={frame} zoom={zoom} showSensors={showSensors}
                    onCanvasReady={element => { canvas.current = element; }} />
            </div>
            <div className="episode-player-controls">
                <div className="episode-timeline">
                    {hoverIndex !== null && (
                        <div className="episode-timeline-preview"
                            style={{ left: `${Math.min(90, Math.max(10, hoverIndex / Math.max(1, last) * 100))}%` }}>
                            <PlatformerViewer level={replay.level} frame={replay.frames[hoverIndex]} showSensors={showSensors} />
                            <span>Step {replay.frames[hoverIndex].step}</span>
                        </div>
                    )}
                    <input type="range" min={0} max={Math.max(0, last)} value={index}
                        aria-label="Seek episode replay"
                        onChange={event => setIndex(Number(event.target.value))}
                        onMouseMove={event => {
                            const bounds = event.currentTarget.getBoundingClientRect();
                            setHoverIndex(Math.min(last, Math.max(0,
                                Math.round((event.clientX - bounds.left) / bounds.width * last))));
                        }} onMouseLeave={() => setHoverIndex(null)} />
                    <div className="episode-event-marks" aria-hidden="true">
                        {replay.frames.map((item, position) => item.events.length > 0 && (
                            <span key={position} title={`${item.events.join(", ")} · step ${item.step}`}
                                style={{ left: `${position / Math.max(1, last) * 100}%` }} />
                        ))}
                    </div>
                </div>
                <div className="episode-player-toolbar">
                    <button onClick={() => {
                        if (index >= last) setIndex(0);
                        setPlaying(!playing);
                    }} disabled={last <= 0 || exporting} aria-label={playing ? "Pause" : "Play"}>
                        {playing ? "Pause" : "Play"}
                    </button>
                    <span>Step {frame?.step ?? 0} / {last}</span>
                    <span className="episode-toolbar-spacer" />
                    <button onClick={() => setShowSensors(value => !value)}
                        aria-pressed={showSensors} aria-label={showSensors ? "Hide sensor rays" : "Show sensor rays"}>
                        Sensors {showSensors ? "on" : "off"}
                    </button>
                    <button onClick={() => setZoom(value => Math.max(1, value - 0.5))}
                        aria-label="Zoom out">−</button>
                    <span>{zoom}× zoom</span>
                    <button onClick={() => setZoom(value => Math.min(3, value + 0.5))}
                        aria-label="Zoom in">+</button>
                    <label className="episode-speed" title="Playback settings">⚙ Speed
                        <select value={speed} disabled={exporting}
                            onChange={event => setSpeed(Number(event.target.value))}
                            aria-label="Replay speed">
                            {[0.25, 0.5, 1, 2, 4].map(value =>
                                <option key={value} value={value}>{value}×</option>) }
                        </select>
                    </label>
                    <button onClick={() => container.current?.requestFullscreen()}
                        aria-label="Fullscreen">⛶</button>
                </div>
            </div>
            <div className="episode-replay-details">
                <span>Reward {episode.metrics.reward.toFixed(2)}</span>
                <span>Jumps {episode.metrics.jumps ?? "—"}</span>
                <span>Direction changes {episode.metrics.directionChanges ?? "—"}</span>
                <span>Duration {episode.metrics.episodeDuration.toFixed(1)}s</span>
                <span>Airborne {episode.metrics.airborneDuration?.toFixed(1) ?? "—"}s</span>
                <span>Distance {episode.metrics.pathLength?.toFixed(1) ?? "—"}</span>
                <span>Idle steps {episode.metrics.idleSteps ?? "—"}</span>
                <span>Longest stall {episode.metrics.longestNoProgressSteps ?? "—"} steps</span>
                <span>Closest to goal {episode.metrics.minGoalDistance.toFixed(1)}</span>
                {Object.entries(episode.metrics.rewardComponents ?? {}).map(([name, value]) =>
                    <span key={name}>{name} reward {value.toFixed(2)}</span>)}
                <span>Step reward {frame?.reward.toFixed(2) ?? "—"}</span>
                <span>Action {frame?.action?.map(value => value.toFixed(2)).join(", ") ?? "—"}</span>
                <button onClick={exportVideo} disabled={exporting || last <= 0}>
                    {exporting ? "Recording video…" : "Export WebM video"}
                </button>
            </div>
        </div>
    );
}
