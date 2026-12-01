import type { LevelView } from "../../types/Simulation";

type Props = {
    level: LevelView;
    selectedPoint: { x: number; y: number } | null;
    onPick: (x: number, y: number) => void;
};

export default function EpisodeMapPicker({ level, selectedPoint, onPick }: Props) {
    return <svg className="episode-map" role="img"
        aria-label={`Map of ${level.name}. Click a location to find episodes that reached it.`}
        viewBox={`0 0 ${level.width} ${level.height}`}
        onClick={event => {
            const matrix = event.currentTarget.getScreenCTM();
            if (!matrix) return;
            const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
            onPick(point.x, level.height - point.y);
        }}>
        <rect width={level.width} height={level.height} fill="#0d1014" />
        <g transform={`translate(0 ${level.height}) scale(1 -1)`}>
            {level.platforms.map((platform, index) => <rect key={index}
                x={platform.x - platform.width / 2} y={platform.y - platform.height / 2}
                width={platform.width} height={platform.height} fill="#e7ff60" />)}
            <circle cx={level.spawn.x} cy={level.spawn.y} r={0.28} fill="#ffffff" />
            <circle cx={level.goal.x} cy={level.goal.y} r={0.32} fill="#55ff88" />
            {selectedPoint && <circle cx={selectedPoint.x} cy={selectedPoint.y}
                r={0.42} fill="none" stroke="#ff805e" strokeWidth={0.11} />}
        </g>
    </svg>;
}
